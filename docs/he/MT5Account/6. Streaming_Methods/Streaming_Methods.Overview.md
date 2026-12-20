# MT5Account — מתודות סטרימינג — סקירה

> סטרימים בזמן אמת: ticks, עסקאות, עדכוני רווח, יומן טרנזקציות. בעמוד הזה בוחרים את ה-API הנכון למנויים חיים.

## 📁 מה נמצא כאן

### עדכוני מחיר בזמן אמת

* **[on_symbol_tick](./on_symbol_tick.md)** — סטרים tick בזמן אמת לסימבולים.

### אירועי מסחר

* **[on_trade](./on_trade.md)** — שינויים בפוזיציה/הזמנה (פתיחה, סגירה, שינוי).
* **[on_trade_transaction](./on_trade_transaction.md)** — יומן טרנזקציות מפורט (audit trail מלא).

### מעקב פוזיציות

* **[on_position_profit](./on_position_profit.md)** — עדכוני רווח/הפסד תקופתיים.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** — רשימות tickets תקופתיות (קל משקל).

---

## 📚 מדריכים שלב-אחר-שלב

**הערה:** מתודות סטרימינג מבוססות async generators. לדוגמאות asyncio וטיפול באירועים — בעמודי המתודות.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** — דוגמאות סטרימינג tick
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** — מעקב אירועי מסחר
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** — יומן טרנזקציות
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** — מעקב רווח/הפסד
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** — מעקב tickets

---

## 🧭 במילים פשוטות

* **on_symbol_tick** → **מחירים חיים** לסימבולים (Bid, Ask, volume).
* **on_trade** → **אירועי מסחר** (פתיחה/סגירה/שינוי פוזיציה).
* **on_trade_transaction** → **יומן audit** מפורט לכל פעולת מסחר.
* **on_position_profit** → **עדכוני רווח/הפסד** תקופתיים לפוזיציות פתוחות.
* **on_positions_and_pending_orders_tickets** → **רשימות tickets** תקופתיות (מעקב קל).

> כלל אצבע: **מחירים חיים** → `on_symbol_tick`; **התראות מסחר** → `on_trade`; **audit מפורט** → `on_trade_transaction`; **מעקב רווח** → `on_position_profit`.

---

## בחירה מהירה

| אם אתם צריכים... | השתמשו ב- | מחזיר (async stream) | קלט עיקרי |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| ticks מחיר בזמן אמת | `on_symbol_tick` | OnSymbolTickData | רשימת שמות סימבולים |
| התראות אירועי מסחר | `on_trade` | OnTradeData | *(אין)* |
| יומן audit מפורט | `on_trade_transaction` | OnTradeTransactionData | *(אין)* |
| עדכוני רווח/הפסד | `on_position_profit` | OnPositionProfitData | מרווח (ms), דגל ignore_empty |
| שינויי רשימת tickets | `on_positions_and_pending_orders_tickets` | OnPositionsAndPendingOrdersTicketsData | מרווח (ms) |

---

## ℹ️ הפניות ומלכודות נפוצות

* **סטרימינג = async generators** — צרכו ב-`async for`.
* **ביטול** — `asyncio.Event` ו-`event.set()` לעצירה מסודרת.
* **לא `await` בודד** — מתודות סטרימינג מחזירות generators; לא קוראים עם `await` פשוט.
* **on_symbol_tick** — תדירות גבוהה, הרבה עדכונים בשנייה.
* **on_trade** — בכל אירוע מסחר (פתיחה, סגירה, שינוי, מחיקה).
* **on_trade_transaction** — הכי מפורט, כל סוגי הטרנזקציות.
* **on_position_profit** — עדכונים במרווחים (למשל כל 500ms).
* **ניהול משאבים** — בטלו סטרימים בסיום.
* **שגיאות** — חריגות; עטפו ב-try/except.
* **חיבור מחדש** — מובנה דרך `execute_stream_with_reconnect`.

---

## 🟢 קטעי קוד מינימליים

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream live ticks for EURUSD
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
        print("Stopping...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Monitor trade events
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
                print(f"New positions: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Closed positions: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Monitor position profit/loss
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
# Monitor position tickets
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
            print(f"Open positions: {len(update.position_tickets)}")
            print(f"Pending orders: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Detailed transaction log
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
            print(f"Transaction: Order #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, State: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Multiple streams with cancellation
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
            print(f"[TRADE] Event received")

    try:
        # Run multiple streams concurrently
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stop all after 30 seconds
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Using cancellation event for graceful shutdown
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
        """Wait for Ctrl+C and trigger cancellation"""
        try:
            await asyncio.Event().wait()  # Wait forever
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Create task for keyboard interrupt handling
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream with cancellation support
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nGracefully stopping stream...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 ראו גם

* **Account info:** [account_summary](../1.%20Account_Information/account_summary.md) - get current account state
* **Positions:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - get current positions snapshot
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - get current price snapshot
