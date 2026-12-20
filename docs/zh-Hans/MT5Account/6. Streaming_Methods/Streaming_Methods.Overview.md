# MT5Account - 流式方法概览

> 实时数据流包括 tick、交易事件、盈亏更新和事务日志。本页介绍如何选择合适的 API 进行实时订阅。

## 📁 本节内容

### 实时价格更新

* **[on_symbol_tick](./on_symbol_tick.md)** - 交易品种的实时 tick 数据流。

### 交易事件

* **[on_trade](./on_trade.md)** - 持仓/订单变化（开立、平仓、修改）。
* **[on_trade_transaction](./on_trade_transaction.md)** - 详细交易事务日志（完整审计记录）。

### 仓位监控

* **[on_position_profit](./on_position_profit.md)** - 定期盈亏更新。
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - 定期推送 ticket 列表（轻量）。

---

## 📚 分步教程

**注意：** 流式方法均基于异步生成器。各方法页面提供 asyncio 用法和事件处理的详细示例。

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - tick 流式处理示例详解
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - 交易事件监控示例
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - 交易事务日志示例
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - 盈亏监控示例
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ticket 跟踪示例

---

## 🧭 简明说明

* **on_symbol_tick** -> 为交易品种**实时推送价格**（Bid、Ask 和交易量更新）。
* **on_trade** -> **监控交易事件**（持仓开仓/平仓/修改）。
* **on_trade_transaction** -> 记录所有交易操作的**详细审计日志**。
* **on_position_profit** -> 定期推送持仓的**盈亏更新**。
* **on_positions_and_pending_orders_tickets** -> **定期推送 ticket 列表** （轻量监控）.

> 简单记忆：需要**实时价格**用 `on_symbol_tick`；需要**交易通知**用 `on_trade`；需要**详细审计记录**用 `on_trade_transaction`；需要**盈亏监控**用 `on_position_profit`。

---

## 快速选择

| 如果你需要……                                   | 使用                                         | 返回值（异步数据流）             | 主要输入                          |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| 实时价格 tick                            | `on_symbol_tick`                            | OnSymbolTickData                   | 交易品种名称列表                |
| 交易事件通知                        | `on_trade`                                  | OnTradeData                        | *（无）*                            |
| 详细交易事务审计日志                   | `on_trade_transaction`                      | OnTradeTransactionData             | *（无）*                            |
| 实时盈亏更新                    | `on_position_profit`                        | OnPositionProfitData               | 间隔（毫秒）、ignore_empty 标志    |
| ticket 列表实时变化                    | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | 间隔（毫秒）                   |

---

## ℹ️ 交叉引用与注意事项

* **Streaming = 异步生成器** - 方法返回异步生成器，请使用 `async for` 接收数据。
* **取消** - 使用 `asyncio.Event` 并调用 `event.set()`，即可正常停止数据流。
* **异步生成器（不能使用 `await`）** - 流式方法返回异步生成器，应使用 `async for` 接收数据，不能直接使用普通的 `await` 调用。
* **on_symbol_tick** - 市场活跃时，每秒可能产生大量更新。
* **on_trade** - 每次交易事件（开仓、平仓、修改、删除）都会触发。
* **on_trade_transaction** - 信息最全面，包含所有事务类型和状态。
* **on_position_profit** - 按指定间隔定期推送更新（例如每 500 毫秒一次）。
* **资源管理** - 使用完毕后务必取消数据流，以关闭连接并释放资源。
* **错误处理** - 发生错误时会抛出异常；请使用 try/except 进行错误处理。
* **自动重连** - 所有数据流都内置了重连机制，可通过 `execute_stream_with_reconnect`.

---

## 🟢 最简示例

```python
import asyncio
from MetaRpcMT5 import MT5Account

# 订阅 EURUSD 实时 tick
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("正在停止……")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# 监控交易事件
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"新增仓位： {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"已平仓位： {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# 监控仓位盈亏
async def monitor_pnl():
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
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# 监控仓位编号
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"持仓： {len(update.position_tickets)}")
            print(f"挂单： {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# 详细交易事务日志
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"交易事务：订单 #{tx.order_ticket}, "
                  f"成交 #{tx.deal_ticket}, 状态： {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# 支持取消的多个数据流
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] 已收到事件")

    try:
        # 并发运行多个数据流
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stop all after 30 秒
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# 使用取消事件安全关闭
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """等待 Ctrl+C 并触发取消"""
        try:
            await asyncio.Event().wait()  # 无限等待
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # 创建用于处理键盘中断的任务
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # 启动支持取消的数据流
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\n正在安全停止数据流……")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 另请参阅

* **账户信息：** [account_summary](../1.%20Account_Information/account_summary.md) - 获取当前账户状态
* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 获取当前仓位快照
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 获取当前价格快照
