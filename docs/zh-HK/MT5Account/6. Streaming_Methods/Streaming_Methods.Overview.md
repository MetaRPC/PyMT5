# MT5Account - Streaming 方法 - 總覽

> 即時串流：tick、成交、盈虧更新、交易日誌。用本頁揀啱即時訂閱嘅 API。

## 📁 呢度有咩

### 即時價格更新

* **[on_symbol_tick](./on_symbol_tick.md)** - 商品的即時 tick 串流。

### 交易事件

* **[on_trade](./on_trade.md)** - 部位/訂單異動（開倉、平倉、修改）。
* **[on_trade_transaction](./on_trade_transaction.md)** - 詳細的交易記錄（完整稽核軌跡）。

### 部位監控

* **[on_position_profit](./on_position_profit.md)** - 定期的獲利/虧損更新。
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - 定期的 ticket 清單（輕量）。

---

## 📚 逐步教程

**注意：** Streaming 方法係建基於 async generator 嘅 API。請睇各方法頁，了解 asyncio 模式同事件處理嘅詳盡範例。

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - 詳細的 tick 串流範例
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - 交易事件監控模式
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - 交易記錄範例
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - P/L 監控模式
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - ticket 追蹤範例

---

## 🧭 用白話講

* **on_symbol_tick** -> 為商品**串流即時價格**（bid、ask、成交量更新）。
* **on_trade** -> **監控交易事件**（部位開倉/平倉/修改）。
* **on_trade_transaction** -> 所有交易操作的**詳細稽核記錄**。
* **on_position_profit** -> 未平倉部位的**定期 P/L 更新**。
* **on_positions_and_pending_orders_tickets** -> **定期 ticket 清單**（輕量監控）。

> 實用貼士：需要**即時價格** -> `on_symbol_tick`；需要**交易通知** -> `on_trade`；需要**詳細稽核** -> `on_trade_transaction`；需要 **P/L 監控** -> `on_position_profit`。

---

## 快速揀

| 若你要...                                       | 用                                        | 返回（async stream）              | 主要輸入                            |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| 即時價格 tick                                     | `on_symbol_tick`                            | OnSymbolTickData                   | 品種名稱清單                        |
| 交易事件通知                                      | `on_trade`                                  | OnTradeData                        | *(無)*                              |
| 詳細交易稽核記錄                                  | `on_trade_transaction`                      | OnTradeTransactionData             | *(無)*                              |
| 即時獲利/虧損更新                                 | `on_position_profit`                        | OnPositionProfitData               | 間隔 (ms)、ignore_empty 旗標        |
| 即時 ticket 清單異動                              | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | 間隔 (ms)                       |

---

## ℹ️ 交叉參考同注意事項

* **串流 = async generator** - 方法返回 async generator，用 `async for` 來消費資料。
* **取消** - 用 `asyncio.Event` 並呼叫 `event.set()` 以優雅地停止串流。
* **Async generator（而非 `await`）** - Streaming 方法返回 async generator，以 `async for` 消費，而非用單純的 `await` 呼叫。
* **on_symbol_tick** - 高頻率，每秒可能產生許多次更新。
* **on_trade** - 每個交易事件（開倉、平倉、修改、刪除）都會觸發。
* **on_trade_transaction** - 最詳細，包含所有交易類型與狀態。
* **on_position_profit** - 以指定間隔定期更新（例如每 500ms）。
* **資源管理** - 用完後一定要取消串流，以關閉連線並釋放資源。
* **error 處理** - error 會以例外的形式拋出 - 以 try/except 包覆來處理 error。
* **自動重連** - 所有串流皆透過 `execute_stream_with_reconnect` 內建重連機制。

---

## 🟢 最細範例片段

```python
import asyncio
from MetaRpcMT5 import MT5Account

# 串流 EURUSD 的即時 tick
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
        print("停止緊…")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# 監控交易事件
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
                print(f"新部位: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"已平倉部位: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# 監控部位獲利/虧損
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
# 監控部位 ticket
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
            print(f"未平倉部位: {len(update.position_tickets)}")
            print(f"掛單: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# 詳細交易記錄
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
            print(f"交易: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, 狀態: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# 多個串流搭配取消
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
        # 同時執行多個串流
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # 30 秒後全部停止
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# 用 cancellation event 優雅收工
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
        """等待 Ctrl+C 並觸發取消"""
        try:
            await asyncio.Event().wait()  # 永久等待
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # 建立處理鍵盤中斷的 task
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # 支援取消的串流
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\n優雅咁停止緊串流...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 可以睇埋

* **帳戶資訊：** [account_summary](../1.%20Account_Information/account_summary.md) - 攞目前帳戶狀態
* **部位：** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 攞目前部位快照
* **品種資訊：** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 攞目前價格快照
