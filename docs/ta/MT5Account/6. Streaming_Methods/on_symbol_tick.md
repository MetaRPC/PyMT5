# நிகழ்நேர symbol tick-களை stream செய்தல்

> தேர்ந்தெடுத்த வர்த்தகக் குறியீடுகளின் tick தரவை உடனுக்குடன் பெறலாம்.

**API தகவல்:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.SubscriptionService`
* **Protobuf வரையறை:** `OnSymbolTick` (`mt5-term-api-subscriptions.proto`-இல் வரையறுக்கப்பட்டுள்ளது)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Method:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Low-level client (தானாக உருவாக்கப்பட்டது):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 முக்கியமானவை மட்டும்

* **இது என்ன?** தேர்ந்தெடுத்த வர்த்தகக் குறியீடுகளின் விலை tick-களை உடனுக்குடன் வழங்குகிறது.
* **எதற்கு?** நேரடி விலைகளைக் கண்காணிக்கவும், tick அடிப்படையிலான strategy-களைச் செயல்படுத்தவும், market நகர்வுகளைப் பின்தொடரவும்.
* **அதிக frequency:** வர்த்தகம் தீவிரமாக நடைபெறும் நேரத்தில் ஒவ்வொரு விநாடியும் பல update-கள் வரலாம்.

---

## 🎯 பயன்பாடு

இந்த method மூலம்:

* symbol-களின் விலை மாற்றங்களை நிகழ்நேரத்தில் கண்காணித்தல்
* tick அடிப்படையிலான வர்த்தக strategy-களைச் செயல்படுத்துதல்
* Bid/Ask spread-களை நிகழ்நேரத்தில் பின்தொடர்தல்
* நேரடி விலை dashboard-களை உருவாக்குதல்
* விலை நகர்வுகளை உடனடியாகக் கண்டறிதல்
* பகுப்பாய்வுக்காக tick data-ஐச் சேகரித்தல்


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
        குறிப்பிட்ட symbols-இன் tick data-க்கு real time-இல் subscribe செய்கிறது.

        வழங்கும் மதிப்பு:
            OnSymbolTickData: Tick data responses கொண்ட async stream.
        """
```

**Request செய்தி:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 உள்ளீடு

| அளவுரு            | வகை                           | விளக்கம்                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | subscribe செய்ய வேண்டிய symbol பெயர்கள் (எ.கா., ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | தரவோடையை நிறுத்தும் நிகழ்வு (விருப்பம்)          |

---

## ⬆️ வெளியீடு - Async Generator

`OnSymbolTickData` object-களை வழங்கும் async generator-ஐத் திருப்புகிறது.

**OnSymbolTickData புலங்கள்:**

| புலம்                         | வகை                      | விளக்கம்                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | tick data (கீழே காண்க)                |
| `terminal_instance_guid_id`   | `str`                     | terminal instance அடையாளம்         |

**MrpcSubscriptionMqlTick புலங்கள்:**

| புலம்         | வகை                          | விளக்கம்                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | symbol பெயர்                              |
| `time`        | `google.protobuf.Timestamp`   | கடைசி விலைப் புதுப்பிப்பு நேரம்                |
| `time_msc`    | `int64`                       | கடைசி விலைப் புதுப்பிப்பு நேரம் (milliseconds) |
| `bid`         | `float64`| தற்போதைய Bid விலை                        |
| `ask`         | `float64`| தற்போதைய Ask விலை                        |
| `last`        | `float64`| கடைசி deal-இன் விலை (Last)                |
| `volume`      | `uint64` | தற்போதைய Last விலைக்கான volume        |
| `volume_real` | `float64`| தற்போதைய Last விலைக்கான volume (real) |
| `flags`       | `uint32` | tick flag-கள் (BUY/SELL குறிப்பு)         |


---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியையும் விளக்கும் எடுத்துக்காட்டுகளுக்கு இந்த வழிகாட்டியைப் பார்க்கவும்:
**[OnSymbolTick - செயல்படும் விதம்](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழையால் தரவோடை துண்டிக்கப்பட்டால், `MT5Account` ஸ்ட்ரீமிங் செயல்முறைகள் `execute_stream_with_reconnect` மூலம் மீண்டும் இணைக்க முயலும்.
* **Async generator:** இந்த method async generator-ஐ வழங்கும்; data-ஐப் பெற `async for` பயன்படுத்தவும்.
* **பல symbol-கள்:** ஒரே stream-இல் பல symbol-களுக்கு subscribe செய்யலாம்.
* **நிறுத்துதல்:** stream-ஐ முறையாக நிறுத்த `asyncio.Event` வழங்கி `event.set()` அழைக்கவும்.
* **அதிக frequency:** tick stream-கள் மிக அதிக frequency-இல் வரலாம்; அவற்றைச் செயலாக்கும் code திறமையாக இருப்பதை உறுதிசெய்யவும்.
* **Resource management:** resource-களை விடுவிக்க முடித்ததும் stream-களை cancel செய்யவும்.
* **பிழைகளைக் கையாளுதல்:** பிழை ஏற்பட்டால் exception எழும். அதை `try/except` மூலம் கையாளுங்கள்.
* **UUID கையாளுதல்:** terminal instance UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும். 
  வெளிப்படையாகக் கட்டுப்படுத்த (எ.கா., streaming சூழலில்), constructor-க்கு `id_=uuid4()` வழங்கவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) EURUSD நேரடி tick-களைக் கண்காணித்தல்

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
        # EURUSD tick-களுக்கு subscribe செய்தல்
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("tick stream நிறுத்தப்படுகிறது...")

    finally:
        await account.channel.close()

# Run
asyncio.run(monitor_ticks())
```

### 2) பல symbol-களைக் கண்காணித்து நிறுத்துதல்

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

    # cancellation event-ஐ உருவாக்குதல்
    cancel_event = asyncio.Event()

    # 30 விநாடிகளுக்குப் பிறகு நிறுத்துதல்
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nstream நிறுத்தப்படுகிறது...")

    try:
        # தானியங்கி நிறுத்த task-ஐத் தொடங்குதல்
        cancel_task = asyncio.create_task(auto_cancel())

        # பல symbol-களுக்கு subscribe செய்தல்
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # 4 இலக்க ஜோடிகளுக்கு

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Bid/Ask spread புள்ளிவிவரங்களைக் கண்காணித்தல்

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

    # புள்ளிவிவரச் சேமிப்பு
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 விநாடிகளுக்குப் பிறகு நிறுத்துதல்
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

        # புள்ளிவிவரங்களை அச்சிடுதல்
        print("\n=== Spread புள்ளிவிவரங்கள் ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  பெறப்பட்ட tick-கள்: {len(spread_list)}")
            print(f"  சராசரி spread: {avg_spread * 10000:.1f} pips")
            print(f"  குறைந்தபட்ச spread: {min_spread * 10000:.1f} pips")
            print(f"  அதிகபட்ச spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) விலை எச்சரிக்கை அமைப்பு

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

    # விலை எச்சரிக்கைகளை அமைத்தல்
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

            # நிர்ணயிக்கப்பட்ட அளவைவிட அதிகமா எனச் சரிபார்த்தல்
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[எச்சரிக்கை] {symbol} bid {tick.bid:.5f} "
                          f"is ABOVE {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # நிர்ணயிக்கப்பட்ட அளவைவிடக் குறைவா எனச் சரிபார்த்தல்
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[எச்சரிக்கை] {symbol} bid {tick.bid:.5f} "
                          f"is BELOW {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # எல்லா எச்சரிக்கைகளும் trigger ஆனதும் நிறுத்துதல்
            if len(triggered) == len(alerts) * 2:
                print("\nஎல்லா எச்சரிக்கைகளும் trigger ஆனது. நிறுத்தப்படுகிறது...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) நிகழ்நேர tick-களை CSV-இல் பதிவு செய்தல்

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

    # 5 நிமிடங்களுக்குப் பிறகு நிறுத்துதல்
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV file-ஐத் திறத்தல்
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV-இல் எழுதுதல்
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
                    print(f"{tick_count} tick-கள் பதிவு செய்யப்பட்டன...")
                    csvfile.flush()  # Flush to disk

        await stop_task
        print(f"\nமொத்தம் பதிவு செய்யப்பட்ட tick-கள்: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) task-களைப் பயன்படுத்தி ஒரே நேரத்தில் tick-களைக் கண்காணித்தல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD ticks-ஐச் செயலாக்கவும்"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # வெளியீட்டின் வேகத்தைக் கட்டுப்படுத்தவும்

async def process_gbpusd_ticks(account):
    """GBPUSD ticks-ஐச் செயலாக்கவும்"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # வெளியீட்டின் வேகத்தைக் கட்டுப்படுத்தவும்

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
        # பல stream-களை ஒரே நேரத்தில் இயக்குதல்
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nstream-கள் நிறுத்தப்படுகின்றன...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 தொடர்புடைய பக்கங்கள்

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - தற்போதைய tick snapshot-ஐப் பெறுதல் (ஒருமுறை)
* [OnTrade](./on_trade.md) - trade event-களை stream செய்தல்
* [OnPositionProfit](./on_position_profit.md) - position profit புதுப்பிப்புகளை stream செய்தல்
