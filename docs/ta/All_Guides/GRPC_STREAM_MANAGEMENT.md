# gRPC ஸ்ட்ரீமிங்கும் சந்தாக்களை நிர்வகிப்பதும்

> PyMT5-இல் நேரடித் தரவுக்குச் சந்தா அமைப்பதற்கான வழிகாட்டி

இந்த ஆவணத்தில்:

- ✅ சந்தைத் தரவைத் தொடர்ந்து பெற **சந்தா அமைப்பது**
- ✅ பயன்படுத்திய வளங்களை விடுவித்து **சந்தாக்களை நிறுத்துவது**
- ✅ எளிமையானது முதல் மேம்பட்டது வரை **பொதுவான முறைகள்**
- ✅ **கட்டமைப்பும்** உள்ளமைக்கப்பட்ட பாதுகாப்பு வழிமுறைகளும்
- ✅ **சிக்கல்களைக் கண்டறிந்து சரிசெய்தல்** மற்றும் சிறந்த நடைமுறைகள்

---

## உள்ளடக்கம்

1. [விரைவுத் தொடக்கம் — எளிய subscription](#quick-start-simple-subscription)
2. [கிடைக்கும் streaming method-கள்](#available-streaming-methods)
3. [முழுமையான முறைகள் (எளிமை → மேம்பட்டது)](#complete-patterns-simple-advanced)
4. [தரவோடைகளை ஏன் நிர்வகிக்க வேண்டும்?](#problem-why-streams-need-management)
5. [தீர்வுகளும் சிறந்த நடைமுறைகளும்](#solutions-and-best-practices)
6. [enum-களுடன் மேம்பட்ட எடுத்துக்காட்டுகள்](#advanced-examples-with-enums)
7. [ஒரே நேரத்தில் பல stream-கள்](#multiple-concurrent-streams)
8. [கட்டமைப்பும் பாதுகாப்பும்](#architecture-notes)
9. [சிக்கல்களைக் கண்டறிதல்](#troubleshooting-and-async-task-leaks)

---

<a id="quick-start-simple-subscription"></a>
## விரைவுத் தொடக்கம் — எளிய subscription

### 1️⃣ மிக எளிய முறை (தானியங்கி timeout)

**asyncio.wait_for-ஐப் பயன்படுத்துங்கள்** — குறிப்பிட்ட நேரம் முடிந்ததும் தானாக நிற்கும்:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # இணைப்பை அமைக்கவும்
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ 10 விநாடிகள் stream செய்யவும் — தானாகவே நிற்கும்!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream முடிந்தது")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(main())
```

**எப்போது பயன்படுத்தலாம்:** விரைவான எடுத்துக்காட்டுகள், சோதனை, குறுகிய நேரக் கண்காணிப்பு

---

### 2️⃣ கைமுறைக் கட்டுப்பாட்டு முறை

**முழுக் கட்டுப்பாட்டிற்கு** — எப்போது நிறுத்த வேண்டும் என்பதை நீங்களே தீர்மானிக்கலாம்:

```python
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

    # ✅ cancellation event-ஐ உருவாக்கவும்
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"விலை: {tick.bid:.5f}")

    # பின்னணியில் கண்காணிப்பைத் தொடங்கவும்
    monitor_task = asyncio.create_task(monitor_prices())

    # ... பிற வேலைகளைச் செய்யவும் ...

    # தேவைப்படும்போது நிறுத்தவும்
    await asyncio.sleep(5)
    cancel_event.set()  # stream-ஐ நிறுத்தச் சொல்லும் signal
    await asyncio.sleep(0.5)  # cleanup செய்ய stream-க்கு நேரமளிக்கவும்

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(main())
```

**எப்போது பயன்படுத்தலாம்:** நீண்ட நேரக் கண்காணிப்பு, background service-கள், production பயன்பாடுகள்

---

<a id="available-streaming-methods"></a>
## கிடைக்கும் streaming method-கள்

### MT5Account (low-level stream-கள்)

ஒவ்வொரு ஸ்ட்ரீமிங் செயல்முறையும் தரவுப் பதிவுகளை ஒவ்வொன்றாக வழங்கும் **async generator** ஒன்றைத் தருகிறது.

| செயல்முறை | விளக்கம் | திருப்புவது (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | symbol-களின் real-time விலை tick-கள் | `OnSymbolTickData` |
| `on_trade()` | trade நிகழ்வுகள் (order நிறைவேற்றம், மாற்றம் போன்றவை) | `OnTradeData` |
| `on_position_profit()` | position P&L புதுப்பிப்புகள் | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | order/position ticket-கள் | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | low-level trade transaction நிகழ்வுகள் | `OnTradeTransactionData` |

**தரவோடையை முறையாக நிறுத்த, ஸ்ட்ரீமிங் செயல்முறைகளில் `cancellation_event` அளவுருவைப் பயன்படுத்தலாம்.**

**ஆவணங்கள்:**

- [Streaming method-களின் மேலோட்டம்](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**எடுத்துக்காட்டுகள்:**

- `examples/1_lowlevel/03_streaming_methods.py` - low-level streaming எடுத்துக்காட்டுகள்

- `examples/2_service/05_service_streaming.py` - mid-level streaming எடுத்துக்காட்டுகள்

---

<a id="complete-patterns-simple-advanced"></a>
## முழுமையான முறைகள் (எளிமை → மேம்பட்டது)

### முறை 1: விரைவான எடுத்துக்காட்டு (5-10 விநாடிகள்)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ தானியங்கி timeout — சோதனைக்கு ஏற்றது
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(quick_stream_example())
# 5 tick-கள் வந்ததும் அல்லது 10 விநாடிகள் ஆனதும் தானாக நிற்கும் ✅
```

---

### முறை 2: நிகழ்வு எண்ணிக்கையை வரையறுத்த streaming

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"அதிகபட்ச நிகழ்வுகள் ({max_events}) வந்துவிட்டன — நிறுத்தப்படுகிறது")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # முறையான cleanup முடியும் வரை காத்திருக்கவும்
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(event_limited_streaming())
```

---

### முறை 3: நிபந்தனை அடிப்படையில் நிறுத்துதல்

```python
async def condition_based_stop():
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

    try:
        # ✅ குறிப்பிட்ட நிபந்தனை நிறைவேறும்போது நிறுத்தவும்
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"விலை: {tick.bid:.5f}")

            # விலை வரம்பைக் கடந்தால் நிறுத்தவும்
            if tick.bid > 1.10000:
                print("இலக்கு விலையை அடைந்துவிட்டது!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(condition_based_stop())
```

---

### முறை 4: கைமுறைக் கட்டுப்பாட்டுடன் background service

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """பின்னணியில் கண்காணிப்பைத் தொடங்கவும்"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """உள் கண்காணிப்புச் சுழற்சி"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """ஒவ்வொரு tick-ஐயும் செயலாக்கவும்"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # உங்கள் logic-ஐ இங்கே எழுதவும்...

    async def stop(self):
        """கண்காணிப்பை முறையாக நிறுத்தவும்"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # cleanup-க்கு நேரமளிக்கவும்
            await self.task

# பயன்பாடு:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("கண்காணிக்கிறது... நிறுத்த Ctrl+C அழுத்தவும்")
    await asyncio.sleep(30)  # 30 விநாடிகள் கண்காணிக்கவும்

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(main())
```

---

<a id="problem-why-streams-need-management"></a>
## தரவோடைகளை ஏன் நிர்வகிக்க வேண்டும்?

PyMT5-இல் gRPC streaming பயன்படுத்தும்போது, stream-இன் lifecycle-ஐப் புரிந்துகொள்வது மிகவும் முக்கியம்:

`on_symbol_tick`, `on_trade` போன்ற **stream subscription-கள்** பிணைய இணைப்பைப் பயன்படுத்தும் async பணிகள். தரவோடையை நிறுத்துமாறு நிரல் அறிவிக்கும் வரை அவை தொடர்ந்து இயங்கலாம்.

---

## சிக்கலின் விளக்கம்

### சரியான cleanup இல்லாவிட்டால் என்ன நடக்கும்?

```python
# ❌ தவறு: stream முடிவில்லாமல் தொடர்ந்து இயங்குகிறது
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ சிக்கல்: stream பின்னணியில் தொடர்ந்து இயங்குகிறது!
                   # ❌ சிக்கல்: gRPC connection மூடப்படவில்லை!

    # ❌ stream தொடர்ந்து resource-களைப் பயன்படுத்தும்
    # ❌ network connection திறந்தே இருக்கும்
    # ❌ memory படிப்படியாக அதிகரிக்கும்
```

**விளைவு:**

- பின்னணி async task தொடர்ந்து resource-களைப் பயன்படுத்தும்
- MT5 terminal தொடர்ந்து update-களை அனுப்பும்
- **முடிக்கப்படாத async பணிகள்** — event loop-இல் பணிகள் தொடர்ந்து குவியும்
- network connection திறந்தே இருக்கும்
- கைவிடப்பட்ட பல stream-கள் = **கடுமையான resource leak**

---

<a id="solutions-and-best-practices"></a>
## தீர்வுகளும் சிறந்த நடைமுறைகளும்

## தீர்வு 1: எப்போதும் cancellation_event-ஐப் பயன்படுத்துங்கள் ✅

### முறை 1: cancellation_event-ஐ முன்கூட்டியே உருவாக்குங்கள்

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ முக்கியம்: cancellation event-ஐ உருவாக்கவும்
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ stream-க்கு அனுப்பவும்
        ):
            tick = tick_data.symbol_tick
            print(f"விலை: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ சரி: நிறுத்துவதற்கான signal
                break

    finally:
        # ✅ முக்கியம்: cleanup செய்ய stream-க்கு நேரமளிக்கவும்
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(proper_cancellation())
```

### முறை 2: asyncio.wait_for மூலம் timeout அமைத்தல்

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"விலை: {tick_data.symbol_tick.bid:.5f}")

        # ✅ 30 விநாடிகளுக்குப் பிறகு தானாக நிற்கும்
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Stream timeout-ஐ எட்டியது")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(timeout_pattern())
```

---

## தீர்வு 2: finally block-இல் எப்போதும் cleanup செய்யுங்கள் ✅

**முக்கியம்:** disconnect செய்த பிறகு stream cleanup முடியும் வரை காத்திருக்கவும்.

### ✅ சரியான முறை — முறையான cleanup

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # data-ஐச் செயலாக்கவும்...
            pass

    finally:
        # ✅ முக்கியம்: சரியான cleanup வரிசை
        # படி 1: எல்லா stream-களையும் நிறுத்த signal அனுப்பவும்
        cancel_event.set()

        # படி 2: முறையான cleanup-க்காகக் காத்திருக்கவும் (0.5–1.0 விநாடிகள்)
        await asyncio.sleep(0.5)

        # படி 3: gRPC channel-ஐ மூடவும்
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(proper_cleanup())
```

---

## streaming-இல் பொதுவாக ஏற்படும் தவறுகள்

### ❌ தவறு 1: cancellation event இல்லாமை

```python
# ❌ தவறு: stream-ஐ முறையாக நிறுத்த வழியில்லை
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # நிறுத்த நினைத்தால் — முறையாக நிறுத்த முடியாது!
```

**Fix:**
```python
# ✅ சரி: எப்போது வேண்டுமானாலும் முறையாக நிறுத்தலாம்
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # இப்போது நிறுத்த cancel_event.set() அழைக்கலாம்
```

---

### ❌ தவறு 2: cleanup செய்யாமல் break செய்தல்

```python
# ❌ தவறு: break செய்தால் resource-கள் cleanup ஆகாது
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ stream இன்னும் இயங்கிக்கொண்டிருக்கும்!

    # ❌ cleanup செய்யப்படவில்லை — resource leak!
```

**Fix:**
```python
# ✅ சரி: finally-இல் முறையான cleanup
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ cleanup-க்கான நேரம்
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")
```

---

### ❌ தவறு 3: disconnect செய்யாமை

```python
# ❌ தவறு: channel மூடப்படாமல் இருக்கும்
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # செயலாக்கவும்...
        pass

    # ❌ disconnect செய்ய மறந்துவிட்டோம் — connection leak!
```

**Fix:**
```python
# ✅ சரி: finally-இல் எப்போதும் disconnect செய்யுங்கள்
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # செயலாக்கவும்...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ முக்கியம்: gRPC channel-ஐ மூடும்
```

---

<a id="advanced-examples-with-enums"></a>
## enum-களுடன் மேம்பட்ட எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: வகை அடிப்படையில் trade நிகழ்வுகளை வடிகட்டுதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitor trade events and filter by type using protobuf enums.
    Shows how to work with SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ வடிகட்ட protobuf enum-களைப் பயன்படுத்துகிறது
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("வகை அடிப்படையில் வடிகட்டிய trade transaction-களைக் கண்காணிக்கிறது...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ enum-களைப் பயன்படுத்தி transaction வகையால் வடிகட்டுகிறது
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(filter_trade_events())
```

---

### எடுத்துக்காட்டு 2: லாபத்தின் அடிப்படையில் position-களை வரிசைப்படுத்தி வடிகட்டுதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitor position profits and sort by P&L.
    Shows advanced data processing with streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("லாபத்தின் அடிப்படையில் வரிசைப்படுத்திய position-களைக் கண்காணிக்கிறது...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ புதுப்பிக்கப்பட்ட எல்லா position-களையும் சேகரிக்கவும்
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ profit அடிப்படையில் இறங்குவரிசையில் வரிசைப்படுத்தவும் — லாபமுள்ளவை முதலில்
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] மொத்த position-கள்: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ அதிக லாபமுள்ள 5, அதிக இழப்புள்ள 5 position-களைக் காட்டவும்
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... நடுவிலுள்ள position-கள் விடப்பட்டுள்ளன ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ புள்ளிவிவரங்களைக் கணக்கிடவும்
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"மொத்த P&L: {total_profit:+.2f} | லாபத்தில்: {winners} | இழப்பில்: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### எடுத்துக்காட்டு 3: state மற்றும் வகை அடிப்படையில் order-களை வடிகட்டுதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitor trade events and filter orders by state and type.
    Shows complex filtering using multiple enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ வடிகட்டுவதற்கான enum மதிப்புகளை வரையறுக்கவும்
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("state அடிப்படையில் வடிகட்டிய pending order-களைக் கண்காணிக்கிறது...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ புதிய order-களைச் செயலாக்கவும் — pending limit order-களை மட்டும் வடிகட்டவும்
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ state மாறிய order-களைச் செயலாக்கவும் — நிறைவேற்றப்பட்ட அல்லது ரத்து செய்யப்பட்டவற்றை மட்டும் காட்டவும்
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] Order #{current.ticket} was filled: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] Order #{current.ticket} was cancelled: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(filter_orders_by_state())
```

---

### எடுத்துக்காட்டு 4: பல symbol-களின் tick-களைத் தொகுத்து வரிசைப்படுத்துதல்

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregate ticks from multiple symbols and sort by spread.
    Shows advanced data processing with multiple symbols.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ஒவ்வொரு symbol-க்குமான சமீபத்திய tick-ஐக் கண்காணிக்கவும்
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"{len(symbols)} symbol-களைக் கண்காணித்து, spread அடிப்படையில் வரிசைப்படுத்துகிறது...")
        print("-" * 80)

        update_interval = 5  # Print sorted results every 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ symbol-இன் சமீபத்திய tick-ஐப் புதுப்பிக்கவும்
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ ஒவ்வொரு N tick-களுக்குப் பிறகும் வரிசைப்படுத்திய சுருக்கத்தைக் காட்டவும்
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] spread அடிப்படையில் வரிசைப்படுத்திய tick சுருக்கம்:")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ spread-களைக் கணக்கிட்டு வரிசைப்படுத்தவும்
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # spread அடிப்படையில் ஏறுவரிசையில் வரிசைப்படுத்தவும் — குறைந்த spread முதலில்
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ வரிசைப்படுத்திய முடிவுகளைக் காட்டவும்
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For 4-digit pairs
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"பெறப்பட்ட மொத்த tick-கள்: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

<a id="multiple-concurrent-streams"></a>
## ஒரே நேரத்தில் பல stream-கள்

### எடுத்துக்காட்டு: பல stream-களை ஒரே நேரத்தில் இயக்குதல்

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Run multiple streaming methods concurrently.
    Shows proper management of multiple streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ எல்லா stream-களுக்கும் ஒரே cancellation event
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitor tick data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[விலை மாற்றம்] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[விலை மாற்றம் ERROR] {e}")

    async def stream_trades():
        """Monitor trade events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] நிகழ்வு கிடைத்தது: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Monitor position profits"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} position-கள் புதுப்பிக்கப்பட்டன")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Auto-stop after duration"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] {duration} விநாடிகளுக்குப் பிறகு தானாக நிறுத்துகிறது...")
        cancel_event.set()

    try:
        print("பல stream-களை ஒரே நேரத்தில் தொடங்குகிறது...")
        print("-" * 60)

        # ✅ எல்லா stream-களையும் ஒரே நேரத்தில் இயக்கவும்
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stop all after 30 seconds
        )

    finally:
        # ✅ cancellation event அமைக்கப்பட்டுள்ளதை உறுதிப்படுத்தவும்
        cancel_event.set()

        # ✅ எல்லா stream-களும் cleanup ஆகும் வரை காத்திருக்கவும்
        await asyncio.sleep(0.5)

        # ✅ disconnect செய்யவும் (channel மூடப்படும்)
        try:
            await account.disconnect()
            print("[DONE] அனைத்து stream-களும் முறையாக நிறுத்தப்பட்டன")
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

<a id="architecture-notes"></a>
## கட்டமைப்புக் குறிப்புகள்

### MT5Account-இல் Python streaming எவ்வாறு செயல்படுகிறது

**🔑 முக்கியமாகப் புரிந்துகொள்ள வேண்டியது:**

**அனைத்து streaming method-களும்** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) உள்ளே **ஒரே மறைக்கப்பட்ட mechanism-ஐப்** பயன்படுத்துகின்றன: `execute_stream_with_reconnect`.

இதனால்:
- while loop-இன் நடத்தை **அனைத்து** streaming செயல்பாடுகளுக்கும் பொருந்தும்
- `cancellation_event` mechanism **அனைத்து** streaming method-களுக்கும் தேவை
- எல்லா streaming செயல்பாடுகளிலும் resource cleanup விதிகள் **ஒரே மாதிரியானவை**

`account.on_symbol_tick()`-ஐ அழைக்கும்போது, உள்ளே `execute_stream_with_reconnect` அழைக்கப்படுகிறது. அதில் reconnect loop தொடர்ந்து இயங்குகிறது.

**தரவு ஓட்டம்:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**ரத்து செய்யும் தகவல் பரவுதல்:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**cancellation_event-ஐ அமைக்கும்போது:**

1. உங்கள் code-இல் `cancel_event.set()`-ஐ அழைக்கிறீர்கள்
2. அடுத்த iteration-இல் while loop நிபந்தனையைச் சரிபார்க்கிறது:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
    # .set() செய்த பின் → இரண்டு நிபந்தனைகளும் False → loop நிற்கும்
   ```
3. நடப்பு iteration முடிகிறது (async for கடைசி data-ஐ வழங்குகிறது)
4. `finally` block இயங்கி → `stream.cancel()` gRPC stream-ஐ மூடுகிறது ✅
5. loop முடிகிறது (புதிய stream உருவாக்கப்படாது)
6. network connection மூடப்படுகிறது
7. resource-கள் விடுவிக்கப்படுகின்றன ✅

**முக்கியக் கருத்து:** while loop ஒவ்வொரு iteration-இலும் `cancellation_event.is_set()`-ஐச் சரிபார்க்கிறது. `.set()` அழைத்தால் நடப்பு stream முடிந்தவுடன் loop வெளியேறும்.

### MT5Account cleanup வழிமுறை

⚠️ **முக்கியம்:** இந்த mechanism **அனைத்து streaming method-களின் உள்ளேயும்** செயல்படுகிறது. எந்த streaming method-ஐ அழைத்தாலும் (`on_symbol_tick`, `on_trade` போன்றவை), பின்னணியில் `execute_stream_with_reconnect` பயன்படுத்தப்படுகிறது.

`execute_stream_with_reconnect` method-இல் தானியங்கி stream cleanup உடன் reconnect logic உள்ளமைக்கப்பட்டுள்ளது:

```python
# MT5Account-இல் உள்ள உண்மையான கட்டமைப்பு
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ முக்கியம்: முடிவில்லா reconnect loop
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # பயனருக்கு data-ஐ வழங்கவும்
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → try reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ALWAYS closes current gRPC stream

        # மீண்டும் இணைப்பதற்கான நிரல் விதிகள்
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ loop தொடர்ந்து இயங்கி → புதிய stream-ஐ உருவாக்கும்
        else:
            break  # Exit only here
```

**இதன் பொருள்:**

✅ **இது செய்வது:**
- `finally` block-இல் நடப்பு gRPC stream-ஐத் தானாக மூடும்
- network பிழைகளைத் தானியங்கி reconnect மூலம் கையாளும்
- ஒவ்வொரு stream-க்குமான resource-களை cleanup செய்யும்

⚠️ **இது செய்யாதது:**
- `cancellation_event` இல்லாமல் **reconnect loop-ஐ நிறுத்தாது**
- **புதிய stream உருவாவதைத் தடுக்காது**

**முக்கியமாகப் புரிந்துகொள்ள வேண்டியது:**

```python
# ❌ cancellation_event இல்லாமல்:
async for tick in account.on_symbol_tick(["EURUSD"]):  # cancellation_event இல்லை!
    if count >= 10:
        break  # நீங்கள் break செய்தாலும் நடப்பு stream மட்டுமே மூடப்படும் ✅
               # ஆனால் while loop தொடர்ந்து இயங்கி புதிய stream-ஐ உருவாக்கும் ❌
               # → LEAK: கைவிடப்பட்ட stream தொடர்ந்து இயங்கும்

# ✅ cancellation_event உடன்:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stops while loop ✅
        break               # Current stream closes ✅
                            # → CLEAN: புதிய stream உருவாக்கப்படாது
```

**சுருக்கமாக:**

- ✅ `stream.cancel()` **நடப்பு** stream-ஐ cleanup செய்யும்
- ❌ **`cancellation_event.set()` மட்டுமே** reconnect while loop-ஐ நிறுத்தும்
- 🔑 **செயல்பாடு**: `while cancellation_event is None or not cancellation_event.is_set()` ஒவ்வொரு iteration-இலும் சரிபார்க்கப்படும்
- 🔴 **cancellation_event இல்லையெனில்** → `while` நிபந்தனை எப்போதும் `True` → சுழற்சி முடிவடையாமல் வளங்கள் தொடர்ந்து பயன்பாட்டில் இருக்கும்
- 🔴 **`cancellation_event` கொடுத்தும் `.set()` அழைக்காவிட்டால்** → நிபந்தனை True-ஆகவே இருக்கும் → சுழற்சி முடிவடையாமல் வளங்கள் தொடர்ந்து பயன்பாட்டில் இருக்கும்
- ✅ **`cancellation_event.set()` அழைத்தால்** `while` நிபந்தனை `False` ஆகி, சுழற்சி முடியும்.
- ✅ gRPC connection-ஐ விடுவிக்க **கட்டாயம் `disconnect()` அழைக்க வேண்டும்** (அது channel-ஐ மூடும்)

---

## பரிந்துரைகள்

### ✅ செய்ய வேண்டியவை:

1. streaming method-களுடன் எப்போதும் **`cancellation_event`-ஐப் பயன்படுத்துங்கள்**
2. வெளியேறும் முன் எப்போதும் **`cancel_event.set()` அழைக்கவும்**
3. cleanup-க்கு எப்போதும் **`try/finally` block-களைப் பயன்படுத்துங்கள்**
4. cancellation_event அமைத்த பின் எப்போதும் **0.5–1.0 விநாடிகள் காத்திருக்கவும்**
5. finally block-இல் எப்போதும் disconnect செய்யவும்: `await account.disconnect()`
6. தானியங்கி timeout-க்கு **`asyncio.wait_for()`-ஐப் பயன்படுத்துங்கள்**
7. பல stream-களை ஒரே நேரத்தில் இயக்க **`asyncio.gather()`-ஐப் பயன்படுத்துங்கள்**

### ❌ செய்யக்கூடாதவை:

1. **cancellation_event இல்லாமல் streaming-ஐத் தொடங்காதீர்கள்**
2. **cancellation_event அமைக்காமல் loop-இலிருந்து break செய்யாதீர்கள்**
3. cleanup code கொண்ட finally block-ஐ **மறக்காதீர்கள்**
4. cancellation செய்த பின் காத்திருக்கும் நேரத்தை **தவிர்க்காதீர்கள்**
5. streaming முடிந்த பின் channel-ஐ **திறந்தே விடாதீர்கள்**
6. stream-களிலிருந்து வரும் exception-களை **புறக்கணிக்காதீர்கள்**

---

<a id="troubleshooting-and-async-task-leaks"></a>
## சிக்கல்களைக் கண்டறிதல் மற்றும் async task leak-கள்

### task leak-களைச் சரிபார்த்தல்

```python
import asyncio

async def check_task_leaks():
    # streaming தொடங்குவதற்கு முன்
    before = len(asyncio.all_tasks())
    print(f"முன்பிருந்த task-கள்: {before}")

    # உங்கள் streaming code இங்கே...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  இணைப்பைத் துண்டிக்கும்போது எச்சரிக்கை: {e}")

    # streaming முடிந்த பின் (cleanup-க்கு சிறிது நேரம் காத்திருக்கவும்)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"பிறகுள்ள task-கள்: {after}")
    print(f"leak ஆன task-கள்: {after - before}")
    # முறையாக cleanup செய்திருந்தால் 0–1 ஆக இருக்க வேண்டும்

asyncio.run(check_task_leaks())
```

### நிலுவையில் உள்ள task-களைப் பிழைத்திருத்துதல்

```python
import asyncio

async def debug_pending_tasks():
    # எல்லா task-களையும் பெறவும்
    tasks = asyncio.all_tasks()

    print(f"நிலுவையில் உள்ள மொத்த task-கள்: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Task {i}: {task.get_name()}")
        print(f"  Coroutine: {task.get_coro()}")
        print(f"  முடிந்தது: {task.done()}")
        if not task.done():
            print(f"  ⚠️  இன்னும் இயங்குகிறது!")
        print()
```

### பொதுவான leak முறைகள்

1. **cancellation_event பயன்படுத்தாமை:**
   ```python
   # ❌ Leak: stream ஒருபோதும் நிற்காது
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event parameter-ஐ மறந்துவிட்டோம்
       pass
   ```

2. **cancellation_event அமைக்காமை:**
   ```python
   # ❌ Leak: break செய்த பிறகும் stream தொடர்ந்து இயங்கும்
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() செய்ய மறந்துவிட்டோம்
   ```

3. **channel-ஐ மூடாமை:**
   ```python
   # ❌ Leak: connection திறந்தே இருக்கும்
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() செய்ய மறந்துவிட்டோம்
   ```

---

## தொடர்புடையவை

* **[Streaming method-களின் மேலோட்டம்](../MT5Account/MT5Account.Master.Overview.md)** - streaming method-களுக்கான முழு ஆவணம்
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - tick streaming குறிப்பு
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - trade நிகழ்வுகள் குறிப்பு
* **[Python asyncio ஆவணம்](https://docs.python.org/3/library/asyncio.html)** - அதிகாரப்பூர்வ asyncio வழிகாட்டி
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - அதிகாரப்பூர்வ gRPC Python வழிகாட்டி

---

**நினைவில் கொள்ளுங்கள்:** real-time market data-ஐப் பெற stream-கள் உதவும். அவற்றைத் தொடங்குவதிலிருந்து நிறுத்துவது வரை முறையாக நிர்வகிக்க வேண்டும். cancellation_event-ஐச் சரியாகப் பயன்படுத்தி, finally block-களில் cleanup செய்தால் உங்கள் streaming code நம்பகமாகவும் leak இல்லாமலும் இருக்கும். இனிய streaming! 🚀
