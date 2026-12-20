# 实时推送持仓盈亏

> **请求：** 订阅持仓的实时盈亏更新。

**API 信息：**

* **Python API：** `MT5Account.on_position_profit(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.SubscriptionService`
* **Proto 定义：** `OnPositionProfit`（定义于 `mt5-term-api-subscriptions.proto`）

### RPC

* **服务：** `mt5_term_api.SubscriptionService`
* **方法：** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **底层客户端（自动生成）：** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 核心要点

* **功能：** 定期推送持仓盈亏更新的数据流。
* **用途。** 监控 P/L、实现止损逻辑并跟踪账户表现。
* **定期更新。** 按设定的时间间隔发送更新（例如每 500 毫秒）。

---

## 🎯 用途

可用于：

* 实时监控持仓的盈亏
* 实现动态止损和止盈逻辑
* 实时跟踪账户表现
* 设置盈亏提醒
* 构建实时盈亏看板
* 及时检测持仓变化

---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OnPositionProfit - 工作原理](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time profit updates for open positions.

        生成：
            OnPositionProfitData: Profit update data.
        """
```

**请求消息：**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // 轮询间隔（毫秒）
  bool ignore_empty_data = 2;           // 跳过没有变化的数据帧（默认值：true）
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | 向服务器轮询的间隔（毫秒）   |
| `ignore_empty`       | `bool`                         | 跳过没有变化的数据帧（默认：True）    |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消数据流ing 的事件（可选）          |

---

## ⬆️ 输出 - 异步生成器

返回一个异步生成器，并逐个生成 `OnPositionProfitData` 对象。

**OnPositionProfitData 字段：**

| 字段                         | 类型                                   | 描述                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Update type                          |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| 新开持仓               |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| 盈亏发生变化的仓位        |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| 已平仓位                     |
| `account_info`                | `OnEventAccountInfo`                   | 当前账户信息          |
| `terminal_instance_guid_id`   | `str`                                  | 终端实例标识符         |

**OnPositionProfitPositionInfo 字段：**

| 字段             | 类型     | 描述                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | 仓位在列表中的索引               |
| `ticket`          | `uint64` | 仓位 ticket 编号                   |
| `profit`          | `double` | 当前盈亏                      |
| `position_symbol` | `string` | 交易品种                           |

**OnEventAccountInfo 字段：**

| 字段             | 类型     | 描述                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | 账户余额                          |
| `equity`          | `double` | 账户净值                           |
| `profit`          | `double` | 总盈利                             |
| `margin`          | `double` | Used margin                              |
| `margin_free`     | `double` | Free margin                              |

**仓位类型枚举（SUB_ENUM_POSITION_TYPE）：**

| 名称                      | 值 | 描述                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | 买入仓位（做多）                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | 卖出仓位（做空）                |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# 访问枚举值
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 流式方法都内置了保护机制，可通过 `execute_stream_with_reconnect` 自动处理暂时性 gRPC 错误 并重连。
* **异步生成器：** 此方法返回异步生成器，请使用 `async for` 读取数据。
* **轮询间隔：** 根据需要选择间隔；间隔越短，更新越频繁，但负载也越高。
* **忽略空更新：** 设置 `ignore_empty=True`，在内容未变化时跳过更新（推荐）。
* **三个列表：** 每次更新包含 `new_positions`、`updated_positions` 和 `deleted_positions`。
* **账户信息：** 每次更新都会包含当前账户余额、净值和保证金。
* **资源管理：** 使用完毕后务必取消数据流，以释放资源。

---

## 🔗 使用示例

### 1）监控所有仓位的盈亏

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # 每 500 毫秒轮询一次，跳过空更新
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 新增仓位
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] 仓位 #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L={pos.profit:.2f}")

            # 已更新仓位（盈亏发生变化）
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] 仓位 #{pos.ticket} ({pos.position_symbol}): "
                          f"P/L={pos.profit:.2f}")

            # 已平仓位
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] 仓位 #{pos.ticket} ({pos.position_symbol}): "
                          f"最终盈亏={pos.profit:.2f}")

            # 账户摘要
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] 余额={acc.balance:.2f}, "
                      f"净值={acc.equity:.2f}, 盈利={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("正在停止数据流……")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2）实时总盈亏看板

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 跟踪所有仓位
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # 添加新仓位
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 更新现有仓位
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # 移除已平仓位
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # 计算总盈亏
            total_profit = sum(profit for _, profit in positions.values())

            # 显示看板
            print("\033[2J\033[H")  # 清屏
            print("=" * 60)
            print(f"实时盈亏看板")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"余额：  ${acc.balance:,.2f}")
                print(f"净值：   ${acc.equity:,.2f}")
                print(f"保证金：   ${acc.margin:,.2f}")
                print(f"可用保证金：     ${acc.free_margin:,.2f}")
                print(f"盈亏：   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\n持仓： {len(positions)}")
            print(f"总盈亏： ${total_profit:,.2f}\n")

            # 显示各个仓位
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\n正在停止看板……")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3）达到盈利目标后自动止损

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 检查已更新仓位是否达到盈利目标
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] 盈利已达到目标： #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # 平仓
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Close all
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[SUCCESS] 仓位 #{pos.ticket} 已平仓")
                    else:
                        print(f"[FAILED] 无法平仓 #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\n正在停止自动止盈……")

    finally:
        await account.channel.close()

# 仓位盈利达到 $100 时平仓
asyncio.run(auto_take_profit(100.0))
```

### 4）亏损限额保护

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # 检查是否出现过大亏损
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] 亏损已超过限制： #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # 紧急平仓
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # 紧急平仓时允许更高滑点
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] 仓位 #{pos.ticket} 已平仓")
                    else:
                        print(f"[FAILED] 无法平仓: {result.error.description}")

    except KeyboardInterrupt:
        print("\n正在停止亏损保护……")

    finally:
        await account.channel.close()

# 仓位亏损超过 $50 时平仓
asyncio.run(loss_limit_protection(-50.0))
```

### 5）盈亏统计跟踪器

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 统计数据存储
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # 添加新仓位
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # 更新统计数据
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # 标记已删除的仓位
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # 输出统计数据
        print("\n" + "=" * 70)
        print("盈亏统计报告")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\n仓位 #{ticket} ({s['symbol']}) - {status}")
            print(f"  最大盈利：    ${s['max_profit']:>10,.2f}")
            print(f"  最大亏损：      ${s['max_loss']:>10,.2f}")
            print(f"  更新次数：       {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  最终盈亏：     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  当前盈亏：   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 跟踪统计数据 5 分钟
asyncio.run(track_pnl_stats(300))
```

### 6）账户总盈利提醒

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # 检查是否达到目标
                if total_profit >= target and not alerted:
                    print(f"\n[TARGET REACHED]")
                    print(f"账户总盈利： ${total_profit:.2f}")
                    print(f"余额： ${update.account_info.balance:.2f}")
                    print(f"净值： ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # 显示进度
                progress = (total_profit / target) * 100
                print(f"\r盈亏： ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% 占目标的)", end="")

    except KeyboardInterrupt:
        print("\n正在停止提醒……")

    finally:
        await account.channel.close()

# 总盈利达到 $500 时发出提醒
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 另请参阅

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 获取完整仓位详情（快照）
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Close positions
* [OnSymbolTick](./on_symbol_tick.md) - 接收价格更新的数据流
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 获取账户信息（快照）
