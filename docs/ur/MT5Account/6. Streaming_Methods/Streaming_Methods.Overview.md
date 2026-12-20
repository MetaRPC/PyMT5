# MT5Account — Streaming Methods — جائزہ

> رئیل ٹائم سٹریمز: ticks، trades، profit اپڈیٹس، transaction log۔ رئیل ٹائم سبسکرپشنز کے لیے درست API یہیں سے منتخب کریں۔

## 📁 یہاں کیا ہے

### رئیل ٹائم قیمتوں کے اپڈیٹ

* **[on_symbol_tick](./on_symbol_tick.md)** — symbols کے لیے رئیل ٹائم tick سٹریم۔

### ٹریڈنگ ایونٹس

* **[on_trade](./on_trade.md)** — پوزیشن/آرڈر کی تبدیلیاں (کھلنا، بند ہونا، ترمیم)۔
* **[on_trade_transaction](./on_trade_transaction.md)** — تفصیلی transaction log (مکمل audit trail)۔

### پوزیشن مانیٹرنگ

* **[on_position_profit](./on_position_profit.md)** — وقفے وقفے سے منافع/نقصان کے اپڈیٹ۔
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** — وقفے وقفے سے ticket فہرستیں (ہلکی نگرانی)۔

---

## 📚 مرحلہ وار سبق

**نوٹ:** Streaming methods async generator والی APIs ہیں۔ asyncio پیٹرن اور event handling کی تفصیلی مثالیں ہر method کے صفحے پر دیکھیں۔

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** — tick streaming کی تفصیلی مثالیں
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** — trade event مانیٹرنگ کے پیٹرن
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** — transaction logging کی مثالیں
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** — P/L مانیٹرنگ کے پیٹرن
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** — ticket ٹریکنگ کی مثالیں

---

## 🧭 سادہ رہنما

* **on_symbol_tick** → symbols کے لیے **لائیو قیمتیں سٹریم** کریں (bid، ask، volume اپڈیٹس)۔
* **on_trade** → **trade ایونٹس** مانیٹر کریں (پوزیشن کھلنا/بند/ترمیم)۔
* **on_trade_transaction** → تمام ٹریڈنگ آپریشنز کا **تفصیلی audit log**۔
* **on_position_profit** → کھلی پوزیشنز کے لیے **وقفے وقفے سے P/L اپڈیٹ**۔
* **on_positions_and_pending_orders_tickets** → **وقفے وقفے سے ticket فہرستیں** (ہلکی نگرانی)۔

> اصولی رہنما: **لائیو قیمتیں** چاہیں → `on_symbol_tick`؛ **trade نوٹیفیکیشن** → `on_trade`؛ **تفصیلی audit** → `on_trade_transaction`؛ **P/L مانیٹرنگ** → `on_position_profit`۔

---

## فوری انتخاب

| اگر آپ کو چاہیے… | استعمال کریں | واپسی (async stream) | اہم ان پٹ |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| رئیل ٹائم price ticks | `on_symbol_tick` | OnSymbolTickData | Symbol ناموں کی فہرست |
| Trade event نوٹیفیکیشن | `on_trade` | OnTradeData | *(کوئی نہیں)* |
| تفصیلی transaction audit log | `on_trade_transaction` | OnTradeTransactionData | *(کوئی نہیں)* |
| رئیل ٹائم منافع/نقصان اپڈیٹ | `on_position_profit` | OnPositionProfitData | Interval (ms)، ignore_empty flag |
| رئیل ٹائم ticket فہرست کی تبدیلیاں | `on_positions_and_pending_orders_tickets` | OnPositionsAndPendingOrdersTicketsData | Interval (ms) |

---

## ℹ️ کراس‑حوالہ اور احتیاط

* **Streaming = async generators** — methods async generator لوٹاتے ہیں؛ ڈیٹا کھانے کے لیے `async for` استعمال کریں۔
* **منسوخی** — `asyncio.Event` پاس کریں اور سٹریم بند کرنے کے لیے `event.set()` کال کریں۔
* **Async generators (`await` نہیں)** — streaming methods async generator لوٹاتی ہیں؛ انہیں `async for` سے consume کریں، plain `await` سے نہیں۔
* **on_symbol_tick** — بہت زیادہ تعدد؛ فعال مارکیٹ میں سیکنڈ میں کئی اپڈیٹ ہو سکتے ہیں۔
* **on_trade** — ہر trade event (کھولنا، بند، ترمیم، حذف) پر fire ہوتا ہے۔
* **on_trade_transaction** — سب سے تفصیلی؛ تمام transaction قسمیں اور states شامل ہیں۔
* **on_position_profit** — مقررہ وقفوں پر اپڈیٹ (مثلاً ہر 500ms)۔
* **وسائل کا انتظام** — کام ختم ہو تو ہمیشہ سٹریم منسوخ کریں تاکہ کنکشن بند ہوں اور وسائل آزاد ہوں۔
* **خرابی سے نمٹنا** — غلطیاں exception کے طور پر اٹھتی ہیں — `try/except` میں لپیٹیں۔
* **خودکار دوبارہ کنکشن** — تمام سٹریمز میں `execute_stream_with_reconnect` کے ذریعے built‑in reconnection ہے۔

---

## 🟢 کم از کم snippets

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

## 📚 مزید دیکھیں

* **اکاؤنٹ info:** [account_summary](../1.%20Account_Information/account_summary.md) — موجودہ اکاؤنٹ state
* **پوزیشنز:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) — موجودہ پوزیشنز کا سنیپ شاٹ
* **Symbol info:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — موجودہ قیمت کا سنیپ شاٹ