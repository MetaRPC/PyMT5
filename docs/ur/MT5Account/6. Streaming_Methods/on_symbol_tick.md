# رئیل ٹائم symbol ticks کا سٹریم

> **درخواست:** مخصوص symbols کے لیے رئیل ٹائم tick ڈیٹا کی سبسکرپشن۔

**API معلومات:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.SubscriptionService`
* **پروٹو تعریف:** `OnSymbolTick` (`mt5-term-api-subscriptions.proto` میں بیان کیا گیا ہے)

### RPC

* **سروس:** `mt5_term_api.SubscriptionService`
* **طریقہ:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **نچلی سطح کا کلائنٹ (جنریٹڈ):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 صرف ضروری چیزیں

* **یہ کیا ہے۔** مخصوص symbols کے لیے قیمت کے ticks کا رئیل ٹائم سٹریم۔
* **آپ کو اس کی ضرورت کیوں ہے۔** لائیو قیمتیں دیکھیں، tick پر مبنی strategies چلائیں، مارکیٹ کی حرکت ٹریک کریں۔
* **زیادہ تعدد۔** فعال ٹریڈنگ کے دوران سیکنڈ میں کئی اپڈیٹ ہو سکتے ہیں۔

---

## 🎯 مقصد

یہاں استعمال کریں:

* symbols کی رئیل ٹائم قیمتوں میں تبدیلی مانیٹر کریں
* tick پر مبنی ٹریڈنگ strategies نافذ کریں
* bid/ask spread رئیل ٹائم میں ٹریک کریں
* لائیو قیمت dashboards بنائیں
* قیمت کی حرکت فوراً پکڑیں
* تجزیے کے لیے tick ڈیٹا جمع کریں


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time tick data for specified symbols.

        Yields:
            OnSymbolTickData: Async stream of tick data responses.
        """
```

**درخواست کا پیغام:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 ان پٹ

| پیرامیٹر | قسم | تفصیل |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols` | `list[str]` | سبسکرائب کرنے والے symbol نام (مثلاً `["EURUSD", "GBPUSD"]`) |
| `cancellation_event` | `Optional[asyncio.Event]` | سٹریم منسوخ کرنے کا event (اختیاری) |

---

## ⬆️ آؤٹ پٹ — async generator

async generator لوٹاتا ہے جو `OnSymbolTickData` آبجیکٹس yield کرتا ہے۔

**OnSymbolTickData فیلڈز:**

| فیلڈ | قسم | تفصیل |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick` | `MrpcSubscriptionMqlTick` | Tick ڈیٹا (نیچے دیکھیں) |
| `terminal_instance_guid_id` | `str` | Terminal instance شناخت کنندہ |

**MrpcSubscriptionMqlTick فیلڈز:**

| فیلڈ | قسم | تفصیل |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol` | `str` | Symbol نام |
| `time` | `google.protobuf.Timestamp` | آخری قیمت اپڈیٹ کا وقت |
| `time_msc` | `int64` | آخری قیمت اپڈیٹ (milliseconds) |
| `bid` | `float64` | موجودہ Bid قیمت |
| `ask` | `float64` | موجودہ Ask قیمت |
| `last` | `float64` | آخری deal کی قیمت (Last) |
| `volume` | `uint64` | موجودہ Last قیمت کا volume |
| `volume_real` | `float64` | موجودہ Last قیمت کا volume (حقیقی) |
| `flags` | `uint32` | Tick flags (خرید/فروخت اشارہ) |


---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**[OnSymbolTick - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 نوٹس و تجاویز

* **خودکار دوبارہ کنکشن:** تمام `MT5Account` streaming methods میں عارضی gRPC خرابیوں کے خلاف built‑in حفاظت ہے؛ `execute_stream_with_reconnect` سے خودکار reconnection ہوتی ہے۔
* **Async generator:** method async generator لوٹاتا ہے — ڈیٹا کھانے کے لیے `async for` استعمال کریں۔
* **متعدد symbols:** ایک ہی سٹریم میں کئی symbols سبسکرائب کر سکتے ہیں۔
* **منسوخی:** `asyncio.Event` پاس کریں اور سٹریم بند کرنے کے لیے `event.set()` کال کریں۔
* **زیادہ تعدد:** tick سٹریمز بہت تیز ہو سکتی ہیں — پروسیسنگ efficient رکھیں۔
* **وسائل کا انتظام:** کام ختم ہو تو سٹریم منسوخ کریں تاکہ وسائل آزاد ہوں۔
* **خرابی سے نمٹنا:** غلطیاں exception کے طور پر اٹھتی ہیں — `try/except` میں لپیٹیں۔
* **UUID handling:** terminal instance UUID اگر نہ دیں تو سرور خود بنا دیتا ہے۔ streaming scenarios میں explicit کنٹرول کے لیے constructor میں `id_=uuid4()` پاس کریں۔

---

## 🔗 استعمال کی مثالیں

### 1) EURUSD کے لائیو ticks مانیٹر کریں

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Subscribe to EURUSD ticks
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Stopping tick stream...")

    finally:
        await account.channel.close()

# Run
asyncio.run(monitor_ticks())
```

### 2) منسوخی کے ساتھ متعدد symbols مانیٹر کریں

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Create cancellation event
    cancel_event = asyncio.Event()

    # Stop after 30 seconds
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStopping stream...")

    try:
        # Start auto-cancel task
        cancel_task = asyncio.create_task(auto_cancel())

        # Subscribe to multiple symbols
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-digit pairs

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) bid-ask spread کے اعداد و شمار

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Statistics storage
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Stop after 60 seconds
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Print statistics
        print("\n=== Spread Statistics ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks received: {len(spread_list)}")
            print(f"  Average spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min_spread * 10000:.1f} pips")
            print(f"  Max spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) قیمت الرٹ سسٹم

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Set price alerts
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Check above threshold
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"is ABOVE {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Check below threshold
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"is BELOW {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stop if all alerts triggered
            if len(triggered) == len(alerts) * 2:
                print("\nAll alerts triggered. Stopping...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) رئیل ٹائم tick logger (CSV)

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Stop after 5 minutes
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Open CSV file
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Write to CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Logged {tick_count} ticks...")
                    csvfile.flush()  # Flush to disk

        await stop_task
        print(f"\nTotal ticks logged: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) tasks کے ساتھ بیک وقت tick مانیٹرنگ

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Process EURUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

async def process_gbpusd_ticks(account):
    """Process GBPUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

async def main():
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
        # Run multiple streams concurrently
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStopping streams...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 مزید دیکھیں

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) — موجودہ tick سنیپ شاٹ (ایک بار)
* [OnTrade](./on_trade.md) — trade ایونٹس کا سٹریم
* [OnPositionProfit](./on_position_profit.md) — پوزیشن profit اپڈیٹ کا سٹریم
