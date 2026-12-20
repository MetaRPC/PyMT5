# Symbols के real-time ticks stream करें

> **Request:** चुने हुए symbols के tick data के real-time updates पाने के लिए subscribe करें।

**API जानकारी:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित है)
* **gRPC सेवा:** `mt5_term_api.SubscriptionService`
* **Proto परिभाषा:** `OnSymbolTick` (defined in `mt5-term-api-subscriptions.proto`)

### RPC

* **सेवा:** `mt5_term_api.SubscriptionService`
* **विधि:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **बनाया गया low-level client:** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 संक्षेप में

* **यह क्या है।** चुने हुए symbols के price ticks का real-time stream।
* **यह क्यों उपयोगी है।** Live prices पर नज़र रखें, tick-based strategies लागू करें और market की गतिविधि track करें।
* **तेज़ आवृत्ति।** सक्रिय trading के दौरान हर सेकंड कई updates आ सकते हैं।

---

## 🎯 उद्देश्य

इसका उपयोग करें:

* Symbols की price में real-time बदलाव देखें
* Tick-based trading strategies लागू करें
* Bid/Ask spread को real-time में track करें
* Live price dashboard बनाएँ
* Price की चाल तुरंत पहचानें
* विश्लेषण के लिए tick data इकट्ठा करें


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

**Request संदेश:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 इनपुट

| पैरामीटर            | प्रकार                           | विवरण                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Subscribe करने के लिए symbol names (जैसे ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Stream रोकने वाला event (optional)          |

---

## ⬆️ आउटपुट - Async Generator

यह एक async generator लौटाता है, जो `OnSymbolTickData` objects देता है.

**OnSymbolTickData के fields:**

| फ़ील्ड                         | प्रकार                      | विवरण                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Tick data (नीचे देखें)                |
| `terminal_instance_guid_id`   | `str`                     | Terminal instance की पहचान         |

**MrpcSubscriptionMqlTick के fields:**

| फ़ील्ड         | प्रकार                          | विवरण                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Symbol का नाम                              |
| `time`        | `google.protobuf.Timestamp`   | Price update का समय                |
| `time_msc`    | `int64`                       | Price update का समय (milliseconds) |
| `bid`         | `float64`| मौजूदा Bid price                        |
| `ask`         | `float64`| मौजूदा Ask price                        |
| `last`        | `float64`| आखिरी deal की कीमत (Last)                |
| `volume`      | `uint64` | मौजूदा Last price का volume        |
| `volume_real` | `float64`| मौजूदा Last price का वास्तविक volume |
| `flags`       | `uint32` | tick flags (BUY/SELL का संकेत)         |


---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**[OnSymbolTick - कैसे काम करता है](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 नोट्स और सुझाव

* **Automatic reconnection:** सभी `MT5Account` streaming methods में अस्थायी gRPC errors से बचाव और `execute_stream_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **Async generator:** यह method async generator लौटाता है; data पाने के लिए `async for` का उपयोग करें।
* **Multiple symbols:** एक ही stream में कई symbols के लिए subscribe कर सकते हैं।
* **Cancellation:** Stream को सही ढंग से रोकने के लिए `asyncio.Event` पास करें और `event.set()` call करें।
* **High frequency:** Tick stream में updates बहुत तेज़ी से आ सकते हैं, इसलिए processing को efficient रखें।
* **Resource management:** काम पूरा होने पर resources खाली करने के लिए stream को हमेशा cancel करें।
* **Error handling:** Errors exception के रूप में आते हैं; error-handling के लिए try/except का उपयोग करें।
* **UUID handling:** UUID न देने पर server terminal instance का UUID अपने-आप बनाता है। 
  इसे खुद नियंत्रित करने के लिए (जैसे streaming के दौरान), constructor में `id_=uuid4()` पास करें।

---

## 🔗 उपयोग के उदाहरण

### 1) EURUSD के live ticks देखें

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
        # EURUSD ticks के लिए subscribe करें
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("tick stream रोकी जा रही है...")

    finally:
        await account.channel.close()

# Run
asyncio.run(monitor_ticks())
```

### 2) कई symbols देखें और stream cancel करें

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

    # Cancellation event बनाएँ
    cancel_event = asyncio.Event()

    # 30 सेकंड बाद रोकें
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nStream रोका जा रहा है...")

    try:
        # Automatic cancellation task शुरू करें
        cancel_task = asyncio.create_task(auto_cancel())

        # कई symbols के लिए subscribe करें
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

### 3) Bid-Ask spread के statistics track करें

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

    # Statistics रखने की जगह
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 सेकंड बाद रोकें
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

        # Statistics दिखाएँ
        print("\n=== spread के आँकड़े ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  मिले ticks: {len(spread_list)}")
            print(f"  औसत spread: {avg_spread * 10000:.1f} pips")
            print(f"  न्यूनतम spread: {min_spread * 10000:.1f} pips")
            print(f"  अधिकतम spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Price alert प्रणाली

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

    # Price alerts सेट करें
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

            # ऊपरी सीमा जाँचें
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} का Bid {tick.bid:.5f} "
                          f"is ABOVE {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # निचली सीमा जाँचें
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} का Bid {tick.bid:.5f} "
                          f"is BELOW {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # सभी alerts trigger होने पर रोकें
            if len(triggered) == len(alerts) * 2:
                print("\nसभी alerts trigger हुए। रोका जा रहा है...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Ticks को real-time में CSV में log करें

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

    # 5 मिनट बाद रोकें
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV file खोलें
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV में लिखें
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
                    print(f"{tick_count} ticks log किए गए...")
                    csvfile.flush()  # Flush to disk

        await stop_task
        print(f"\nकुल log किए गए ticks: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Tasks के साथ कई tick streams एक साथ देखें

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD के ticks process करें।"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

async def process_gbpusd_ticks(account):
    """GBPUSD के ticks process करें।"""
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
        # कई streams एक साथ चलाएँ
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nStreams रोके जा रहे हैं...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 यह भी देखें

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा tick का एक बार snapshot लें
* [OnTrade](./on_trade.md) - Trade events stream करें
* [OnPositionProfit](./on_position_profit.md) - Position के profit updates stream करें
