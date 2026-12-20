# 推送持仓和挂单 ticket ID

> **请求：** 订阅持仓和挂单的 ticket ID 的定期更新。

**API 信息：**

* **Python API：** `MT5Account.on_positions_and_pending_orders_tickets(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.SubscriptionService`
* **Proto 定义：** `OnPositionsAndPendingOrdersTickets`（定义于 `mt5-term-api-subscriptions.proto`）

### RPC

* **服务：** `mt5_term_api.SubscriptionService`
* **方法：** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **底层客户端（自动生成）：** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 核心要点

* **功能：** 定期推送持仓和挂单 ticket ID 的数据流。
* **用途。** 轻量监控持仓和订单，无需获取完整数据也能及时发现变化。
* **定期更新。** 按设定的时间间隔发送快照（例如每 1000 毫秒）。

---

## 🎯 用途

可用于：

* 监控持仓数和订单数的变化
* 检测新开仓位（出现新 ticket）的情况
* 检测持仓已平仓（ticket 消失）的情况
* 只需要 ticket ID 时，可用此轻量方法替代 `on_trade`
* 无需获取完整仓位数据即可跟踪 ticket 生命周期
* 构建高效的变化检测系统


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to updates of position and pending order ticket IDs.

        生成：
            OnPositionsAndPendingOrdersTicketsData: Snapshot of tickets.
        """
```

**请求消息：**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // 轮询间隔（毫秒）
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | 轮询间隔（毫秒）              |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消数据流ing 的事件（可选）          |

---

## ⬆️ 输出 - 异步生成器

返回一个异步生成器，并逐个生成 `OnPositionsAndPendingOrdersTicketsData` 对象。

**OnPositionsAndPendingOrdersTicketsData 字段：**

| 字段                         | 类型                          | 描述                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | 持仓 ticket ID 列表     |
| `pending_order_tickets`       | `repeated uint64`             | 挂单 ticket ID 列表     |
| `server_time`                 | `google.protobuf.Timestamp`   | 服务器时间戳                     |
| `terminal_instance_guid_id`   | `str`                         | 终端实例标识符         |


---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OnPositionsAndPendingOrdersTickets - 工作原理](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 流式方法都内置了保护机制，可通过 `execute_stream_with_reconnect` 自动处理暂时性 gRPC 错误 并重连。
* **异步生成器：** 此方法返回异步生成器，请使用 `async for` 读取数据。
* **定期快照：** 每次更新都是完整快照，并非增量变化。
* **轻量：** 只返回 ticket ID；不需要完整持仓/订单数据时使用。
* **变化检测：** 对比前后两次更新中的 ticket 列表，识别新开或已平仓位。
* **轮询间隔：** 根据需要选择间隔；间隔越短，更新越频繁。
* **资源占用低：** 比 `on_trade` 或 `on_position_profit` 轻量得多。

---

## 🔗 使用示例

### 1）监控 ticket 变化

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # 每秒轮询一次
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # 检测新仓位
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] 仓位数： {new_positions}")

            # 检测已平仓位
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] 仓位数： {closed_positions}")

            # 检测新挂单
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] 订单数： {new_orders}")

            # 检测已移除的挂单
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] 订单数： {removed_orders}")

            # 显示当前状态
            print(f"[STATUS] 仓位数： {len(current_positions)}, "
                  f"订单数： {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("正在停止监控……")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2）仓位数量变化提醒

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # 发生变化时发出提醒
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} 个仓位已开立")
                print(f"   仓位总数： {current_count}")
                print(f"   仓位编号： {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} 个持仓已平仓")
                print(f"   剩余仓位数： {current_count}")
                print(f"   仓位编号： {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\n正在停止提醒……")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3）跟踪持仓/订单统计

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 更新最大计数
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # 统计开仓/平仓次数
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # 输出统计数据
        print("\n" + "=" * 60)
        print("仓位编号统计报告")
        print("=" * 60)
        print(f"持续时间：          {duration_seconds} 秒")
        print(f"收到的更新：  {stats['updates']}")
        print(f"最大仓位数：     {stats['max_positions']}")
        print(f"最大订单数：        {stats['max_orders']}")
        print(f"开仓总数：      {stats['total_opened']}")
        print(f"平仓总数：      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 跟踪 5 分钟
asyncio.run(track_ticket_statistics(300))
```

### 4）仓位数量限制器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] 已达到仓位数量限制！")
                print(f"   当前仓位数： {position_count}/{max_positions}")
                print(f"   仓位编号： {list(update.position_tickets)}")
                print(f"   [BLOCK] 应阻止开立新仓位\n")
            else:
                available = max_positions - position_count
                print(f"[OK] 仓位数： {position_count}/{max_positions} "
                      f"({available}个可用名额)")

    except KeyboardInterrupt:
        print("\n正在停止数量限制器……")

    finally:
        await account.channel.close()

# 持仓达到 5 个或更多时发出提醒
asyncio.run(position_count_limiter(5))
```

### 5）将 ticket 变化记录到文件

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # 记录新仓位
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 仓位已开立： {ticket}")

                # 记录已平仓位
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 持仓已平仓： {ticket}")

                # 记录新订单
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 订单已创建： {ticket}")

                # 记录已移除的订单
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] 订单已移除： {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\n正在停止日志记录器……")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6）轻量级仓位监控看板

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # 清屏
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"仓位监控看板")
            print("=" * 70)
            print(f"运行时间：     {runtime}")
            print(f"服务器时间： {server_time}")
            print(f"最近更新： {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\n持仓： {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. 仓位编号 #{ticket}")
            else:
                print("  （无）")

            print(f"\n挂单： {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. 仓位编号 #{ticket}")
            else:
                print("  （无）")

            print("\n" + "=" * 70)
            print("按 Ctrl+C 停止")

    except KeyboardInterrupt:
        print("\n\n正在停止看板……")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 另请参阅

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - 获取 ticket 快照（单次）
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 获取完整仓位数据（单次）
* [OnTrade](./on_trade.md) - 接收详细交易事件的数据流
* [OnPositionProfit](./on_position_profit.md) - 接收仓位盈亏更新的数据流
