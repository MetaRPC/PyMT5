# gRPC stream နဲ့ subscribe စီမံခြင်း လမ်းညွှန်

> PyMT5 မှာ ချက်ချင်း ရောက်လာတဲ့ subscribe နဲ့ အလုပ်လုပ်ဖို့ **လမ်းညွှန် အစုံ**

ဒီ စာရွက်စာတမ်း မှာ:

- ✅ ဈေးကွက် ဒေတာ stream ကို **subscribe မှန်ကန်စွာ လုပ်နည်း**
- ✅ အရင်းအမြစ် မယိုဘဲ **subscribe ရပ်နည်း**
- ✅ ရိုးရှင်း ကနေ အဆင့်မြင့် **အဖြစ်များတဲ့ ပုံစံ**
- ✅ **ဖွဲ့စည်းပုံ** နဲ့ ပါပြီးသား လုံခြုံရေး ယန္တရား
- ✅ **ပြဿနာ ရှာဖွေခြင်း** နဲ့ ကောင်းမွန်တဲ့ အလေ့အကျင့်

---

## မာတိကာ

1. [အမြန် စတင်ခြင်း - ရိုးရှင်းတဲ့ subscribe](#quick-start-simple-subscription)
2. [ရနိုင်တဲ့ stream မက်သဒ်](#available-streaming-methods)
3. [ပုံစံ အစုံ (ရိုးရှင်း → အဆင့်မြင့်)](#complete-patterns-simple-advanced)
4. [ပြဿနာ: stream ကို ဘာလို့ စီမံရသလဲ](#problem-why-streams-need-management)
5. [ဖြေရှင်းနည်း နဲ့ ကောင်းမွန်တဲ့ အလေ့အကျင့်](#solutions-and-best-practices)
6. [enum နဲ့ အဆင့်မြင့် ဥပမာ](#advanced-examples-with-enums)
7. [တစ်ပြိုင်နက် stream အများကြီး](#multiple-concurrent-streams)
8. [ဖွဲ့စည်းပုံ နဲ့ လုံခြုံရေး](#architecture-notes)
9. [ပြဿနာ ရှာဖွေခြင်း](#troubleshooting-and-async-task-leaks)

---

<a id="quick-start-simple-subscription"></a>

## အမြန် စတင်ခြင်း - ရိုးရှင်းတဲ့ subscribe

### 1️⃣ အရိုးရှင်းဆုံး ပုံစံ (အလိုအလျောက် timeout)

**asyncio.wait_for သုံးပါ** - အချိန် ကုန်ရင် အလိုအလျောက် ရပ်ပါတယ်။

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # ချိတ်ဆက်မှု ပြင်
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ စက္ကန့် 10 stream - အလိုအလျောက် ရပ်!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: bid={tick.bid:.5f}, ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("stream ပြီးပြီ")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(main())
```

**ဘယ်အချိန် သုံးမလဲ:** အမြန် ဥပမာ၊ စမ်းသပ်၊ တိုတောင်းတဲ့ စောင့်ကြည့်

---

### 2️⃣ လက်နဲ့ ထိန်း ပုံစံ

**ထိန်းချုပ်မှု အပြည့်** - ဘယ်အချိန် ရပ်မလဲ သင် ဆုံးဖြတ်ပါတယ်။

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

    # ✅ ပယ်ဖျက် event ဆောက်
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"ဈေး: {tick.bid:.5f}")

    # နောက်ခံ မှာ စောင့်ကြည့် စ
    monitor_task = asyncio.create_task(monitor_prices())

    # ... တခြား အလုပ် လုပ် ...

    # လိုရင် ရပ်
    await asyncio.sleep(5)
    cancel_event.set()  # stream ရပ်ဖို့ အချက်ပေး
    await asyncio.sleep(0.5)  # stream ရှင်းဖို့ အချိန် ပေး

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(main())
```

**ဘယ်အချိန် သုံးမလဲ:** ရေရှည် စောင့်ကြည့်၊ နောက်ခံ service၊ ထုတ်လုပ်မှု အက်ပ်

---

<a id="available-streaming-methods"></a>

## ရနိုင်တဲ့ stream မက်သဒ်

### MT5Account (အနိမ့်အဆင့် stream)

stream မက်သဒ် အားလုံး ဒေတာ object ထုတ်ပေးတဲ့ **async generator** ပြန်ပေးပါတယ်။

| မက်သဒ် | ဖော်ပြချက် | ပြန်လာတဲ့ တန်ဖိုး (async generator) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | symbol အတွက် ချက်ချင်း ရောက်လာတဲ့ ဈေး tick | `OnSymbolTickData` |
| `on_trade()` | အရောင်းအဝယ် ဖြစ်ရပ် (order အကောင်အထည်၊ ပြင်ဆင် စသည်) | `OnTradeData` |
| `on_position_profit()` | position အမြတ်/အရှုံး အပ်ဒိတ် | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | order/position ticket | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | အနိမ့်အဆင့် အရောင်းအဝယ် လုပ်ငန်း ဖြစ်ရပ် | `OnTradeTransactionData` |

**ချောမွေ့စွာ ရပ်ဖို့ `cancellation_event` ပါရာမီတာ အားလုံး မှာ ရှိပါတယ်။**

**စာရွက်စာတမ်း:**

- [stream မက်သဒ် အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**ဥပမာ:**

- `examples/1_lowlevel/03_streaming_methods.py` - အနိမ့်အဆင့် stream ဥပမာ

- `examples/2_service/05_service_streaming.py` - အလယ်အဆင့် stream ဥပမာ

---

<a id="complete-patterns-simple-advanced"></a>

## ပုံစံ အစုံ (ရိုးရှင်း → အဆင့်မြင့်)

### ပုံစံ ၁: အမြန် ဥပမာ (စက္ကန့် 5-10)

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
        # ✅ timeout အလိုအလျောက် - စမ်းဖို့ အဆင်ပြေ
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(quick_stream_example())
# tick 5 ခု သို့မဟုတ် စက္ကန့် 10 ပြည့်ရင် အလိုအလျောက် ရပ် ✅
```

---

### ပုံစံ ၂: ဖြစ်ရပ် ကန့်သတ် stream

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
                print(f"ဖြစ်ရပ် အများဆုံး ({max_events}) ရောက်ပြီ၊ ရပ်နေတယ်")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ဖြည်းဖြည်း ရှင်းတာ စောင့်
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(event_limited_streaming())
```

---

### ပုံစံ ၃: အခြေအနေ အလိုက် ရပ်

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
        # ✅ သတ်မှတ် အခြေအနေ ပြည့်ရင် ရပ်
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"ဈေး: {tick.bid:.5f}")

            # ဈေး က အဆင့် ကျော်ရင် ရပ်
            if tick.bid > 1.10000:
                print("ပစ်မှတ် ဈေး ရောက်ပြီ!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(condition_based_stop())
```

---

### ပုံစံ ၄: လက်နဲ့ ထိန်းတဲ့ နောက်ခံ service

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """နောက်ခံ မှာ စောင့်ကြည့်မှု စတယ်။"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """အတွင်း စောင့်ကြည့် loop။"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """tick တစ်ခုချင်း လုပ်တယ်။"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # ဒီမှာ ကုဒ် ရေး...

    async def stop(self):
        """စောင့်ကြည့်မှု ကို ချောမွေ့စွာ ရပ်တယ်။"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # ရှင်းဖို့ အချိန် ပေး
            await self.task

# သုံးပုံ:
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

    print("စောင့်ကြည့်နေတယ်... ရပ်ဖို့ Ctrl+C နှိပ်")
    await asyncio.sleep(30)  # စက္ကန့် 30 စောင့်ကြည့်

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(main())
```

---

<a id="problem-why-streams-need-management"></a>

## ပြဿနာ: stream ကို ဘာလို့ စီမံရသလဲ

PyMT5 မှာ gRPC stream နဲ့ အလုပ်လုပ်ရင် stream သက်တမ်း ကို နားလည်ဖို့ အရေးကြီးပါတယ်။

**stream subscribe** (`on_symbol_tick`၊ `on_trade` စသည်) က **ကွန်ရက် ချိတ်ဆက်မှု ပါတဲ့ အသက်ဝင် async task** ပါ။ တိတိကျကျ မရပ်မချင်း ဆက်ပြေးပါတယ်။

---

## ပြဿနာ ရှင်းလင်းချက်

### မှန်ကန်စွာ မရှင်းရင် ဘာဖြစ်သလဲ

```python
# ❌ မကောင်း: stream က အမြဲ ဆက်မောင်း
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ ပြဿနာ: stream က နောက်ခံ မှာ ဆက်မောင်း!
                   # ❌ ပြဿနာ: gRPC ချိတ်ဆက်မှု မပိတ်!

    # ❌ stream က အရင်းအမြစ် ဆက်စား
    # ❌ ကွန်ရက် ချိတ်ဆက်မှု ပွင့်နေ
    # ❌ memory တဖြည်းဖြည်း တက်
```

**ရလဒ်:**

- နောက်ခံ async task က အရင်းအမြစ် ဆက်စား
- MT5 terminal က အပ်ဒိတ် ဆက်ပို့
- **async task ယိုစိမ့်** - task တွေ event loop ထဲ စုပုံ
- ကွန်ရက် ချိတ်ဆက်မှု ဖွင့်နေ
- စွန့်ထားတဲ့ stream အများကြီး = **အရင်းအမြစ် ယိုစိမ့် ပြင်း**

---

<a id="solutions-and-best-practices"></a>

## ဖြေရှင်းနည်း နဲ့ ကောင်းမွန်တဲ့ အလေ့အကျင့်

## ဖြေရှင်းနည်း ၁: cancellation_event ကို အမြဲ သုံးပါ ✅

### ပုံစံ ၁: cancellation_event ကို စောစော လုပ်ပါ

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ အရေးကြီး: ပယ်ဖျက် event ဆောက်
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ stream ဆီ ပို့
        ):
            tick = tick_data.symbol_tick
            print(f"ဈေး: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ မှန်: ရပ်ဖို့ အချက်ပေး
                break

    finally:
        # ✅ အရေးကြီး: stream ရှင်းဖို့ အချိန် ပေး
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(proper_cancellation())
```

### ပုံစံ ၂: asyncio.wait_for နဲ့ timeout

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
                print(f"ဈေး: {tick_data.symbol_tick.bid:.5f}")

        # ✅ စက္ကန့် 30 ပြည့်ရင် အလိုအလျောက် ရပ်
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("stream အချိန် ကုန်ပြီ")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(timeout_pattern())
```

---

## ဖြေရှင်းနည်း ၂: finally ဘလောက် ထဲ အမြဲ ရှင်းပါ ✅

**အရေးကြီး:** အမြဲ ဖြုတ်ပြီး stream ရှင်းတာ စောင့်ပါ

### ✅ မှန် - ရှင်းတာ မှန်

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
            # ဒေတာ လုပ်...
            pass

    finally:
        # ✅ အရေးကြီး: ရှင်းတဲ့ အစဉ် မှန်
        # အဆင့် ၁: stream အားလုံး ရပ်ဖို့ အချက်ပေး
        cancel_event.set()

        # အဆင့် ၂: ဖြည်းဖြည်း ရှင်းတာ စောင့် (စက္ကန့် 0.5-1.0)
        await asyncio.sleep(0.5)

        # အဆင့် ၃: gRPC channel ပိတ်
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(proper_cleanup())
```

---

## အဖြစ်များတဲ့ stream အမှား

### ❌ အမှား ၁: cancellation event မရှိ

```python
# ❌ မှား: stream ကို ဖြည်းဖြည်း ရပ်လို့ မရ
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # ရပ်ချင်ရင် - ဖြည်းဖြည်း မရပ်နိုင်!
```

**ပြင်နည်း:**
```python
# ✅ မှန်: ဘယ်အချိန် မဆို ဖြည်းဖြည်း ရပ်လို့ ရ
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # အခု ရပ်ဖို့ cancel_event.set() ခေါ်လို့ ရ
```

---

### ❌ အမှား ၂: မရှင်းဘဲ break

```python
# ❌ မှား: break က အရင်းအမြစ် မရှင်း
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ stream ဆက်မောင်းနေ!

    # ❌ မရှင်း - အရင်းအမြစ် ယို!
```

**ပြင်နည်း:**
```python
# ✅ မှန်: finally ထဲ မှန်အောင် ရှင်း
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
        await asyncio.sleep(0.5)  # ✅ ရှင်းဖို့ အချိန်
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")
```

---

### ❌ အမှား ၃: disconnect မလုပ်

```python
# ❌ မှား: channel ဘယ်တော့မှ မပိတ်
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # လုပ်...
        pass

    # ❌ disconnect မေ့ - ချိတ်ဆက်မှု ယို!
```

**ပြင်နည်း:**
```python
# ✅ မှန်: finally ထဲ အမြဲ disconnect
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # လုပ်...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ အရေးကြီး: gRPC channel ပိတ်
```

---

<a id="advanced-examples-with-enums"></a>

## enum နဲ့ အဆင့်မြင့် ဥပမာ

### ဥပမာ ၁: အမျိုးအစား အလိုက် အရောင်းအဝယ် ဖြစ်ရပ် စစ်

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    အရောင်းအဝယ် ဖြစ်ရပ် ကို စောင့်ကြည့်ပြီး protobuf enum နဲ့ အမျိုးအစား စစ်တယ်။
    SUB_ENUM_TRADE_TRANSACTION_TYPE နဲ့ ဘယ်လို လုပ်လဲ ပြတယ်။
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ စစ်ဖို့ protobuf enum သုံး
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("အရောင်းအဝယ် transaction ကို စောင့်ကြည့်နေတယ် (အမျိုးအစား နဲ့ စစ်)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ enum နဲ့ transaction အမျိုးအစား စစ်
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] ticket={tx.order_ticket}, symbol={tx.symbol}, "
                          f"ဈေး={tx.price:.5f}, volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] deal={tx.deal_ticket}, order={tx.order_ticket}, "
                          f"symbol={tx.symbol}, ဈေး={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(filter_trade_events())
```

---

### ဥပမာ ၂: အမြတ် အလိုက် position စီပြီး စစ်

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    position အမြတ် ကို စောင့်ကြည့်ပြီး အမြတ်/အရှုံး နဲ့ စီတယ်။
    stream နဲ့ ဒေတာ အဆင့်မြင့် ကိုင်တွယ်ပုံ ပြတယ်။
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("position တွေ ကို စောင့်ကြည့်နေတယ် (အမြတ် နဲ့ စီ)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ အပ်ဒိတ် ဖြစ်တဲ့ position အားလုံး စု
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ အမြတ် နဲ့ စီ (ကြီးစဉ် - အနိုင်ရတာ အရင်)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] position စုစုပေါင်း: {len(positions_sorted)}")
            print(f"{'symbol':<10} {'ticket':<10} {'အမြတ်':<12} {'အခြေအနေ':<10}")
            print("-" * 60)

            # ✅ အနိုင်ရ အများဆုံး 5 ခု နဲ့ အရှုံး အများဆုံး 5 ခု ပြ
            for pos in positions_sorted[:5]:  # အနိုင်ရ အများဆုံး 5 ခု
                status = "✅ အမြတ်" if pos.profit > 0 else "❌ အရှုံး"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... အလယ် position တွေ ချန်ထားတယ် ...")

            for pos in positions_sorted[-5:]:  # အရှုံး အများဆုံး 5 ခု
                status = "✅ အမြတ်" if pos.profit > 0 else "❌ အရှုံး"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ စာရင်းအင်း တွက်
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"စုစုပေါင်း အမြတ်/အရှုံး: {total_profit:+.2f} | အနိုင်: {winners} | အရှုံး: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### ဥပမာ ၃: အခြေအနေ နဲ့ အမျိုးအစား အလိုက် order စစ်

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    အရောင်းအဝယ် ဖြစ်ရပ် ကို စောင့်ကြည့်ပြီး order ကို အခြေအနေ နဲ့ အမျိုးအစား စစ်တယ်။
    enum အများ နဲ့ ရှုပ်တဲ့ စစ်ထုတ်ပုံ ပြတယ်။
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ စစ်ဖို့ enum တန်ဖိုး သတ်
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("စောင့်နေတဲ့ order ကို စောင့်ကြည့်နေတယ် (အခြေအနေ နဲ့ စစ်)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ order အသစ် လုပ် - စောင့်နေတဲ့ limit order ပဲ စစ်
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"volume={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ အခြေအနေ ပြောင်းတဲ့ order လုပ် - ပြည့်တာ ဒါမှမဟုတ် ပယ်တာ ပဲ ပြ
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] order #{current.ticket} ပြည့်ပြီး: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] order #{current.ticket} ပယ်ပြီး: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(filter_orders_by_state())
```

---

### ဥပမာ ၄: symbol အများအပြား tick စုပြီး စီ

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    symbol အများ က tick တွေ စုပြီး spread နဲ့ စီတယ်။
    symbol အများ နဲ့ ဒေတာ အဆင့်မြင့် ကိုင်တွယ်ပုံ ပြတယ်။
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ symbol တစ်ခုချင်း ရဲ့ နောက်ဆုံး tick မှတ်
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"symbol {len(symbols)} ခု စောင့်ကြည့်နေတယ်၊ spread နဲ့ စီ...")
        print("-" * 80)

        update_interval = 5  # tick 5 ခု ပြည့်တိုင်း စီထားတဲ့ ရလဒ် ထုတ်
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ symbol ရဲ့ နောက်ဆုံး tick ပြင်
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ tick N ခု ပြည့်တိုင်း စီထားတဲ့ အကျဉ်း ပြ
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] tick အကျဉ်း (spread နဲ့ စီ):")
                print("-" * 80)
                print(f"{'အဆင့်':<6} {'symbol':<10} {'bid':<12} {'ask':<12} {'spread':<10} {'tick':<8}")
                print("-" * 80)

                # ✅ spread တွက်ပြီး စီ
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # spread နဲ့ စီ (ငယ်စဉ် - အကျဉ်းဆုံး အရင်)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ စီထားတဲ့ ရလဒ် ပြ
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # ဂဏန်း 4 လုံး စုံ အတွက်
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"ရောက်လာတဲ့ tick စုစုပေါင်း: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

<a id="multiple-concurrent-streams"></a>

## တစ်ပြိုင်နက် stream အများကြီး

### ဥပမာ: stream အများကြီး တစ်ပြိုင်နက် မောင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    stream မက်သဒ် အများ ကို တစ်ပြိုင်နက် မောင်းတယ်။
    stream အများ ကို ဘယ်လို စီမံလဲ ပြတယ်။
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ stream အားလုံး အတွက် ပယ်ဖျက် event တစ်ခု
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """tick ဒေတာ စောင့်ကြည့်တယ်။"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """အရောင်းအဝယ် ဖြစ်ရပ် စောင့်ကြည့်တယ်။"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] ဖြစ်ရပ် ရောက်တယ်: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """position အမြတ် စောင့်ကြည့်တယ်။"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] position {total_positions} ခု အပ်ဒိတ်")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """ကြာချိန် ပြည့်ရင် အလိုအလျောက် ရပ်တယ်။"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] {duration} စက္ကန့် ပြည့်လို့ အလိုအလျောက် ရပ်နေတယ်...")
        cancel_event.set()

    try:
        print("stream အများ တစ်ပြိုင်နက် စနေပြီ...")
        print("-" * 60)

        # ✅ stream အားလုံး တစ်ပြိုင်နက် မောင်း
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # စက္ကန့် 30 ပြည့်ရင် အားလုံး ရပ်
        )

    finally:
        # ✅ ပယ်ဖျက် event တက်ပြီးကြောင်း သေချာ
        cancel_event.set()

        # ✅ stream အားလုံး ရှင်းတာ စောင့်
        await asyncio.sleep(0.5)

        # ✅ disconnect (channel ပိတ်)
        try:
            await account.disconnect()
            print("[DONE] stream အားလုံး ချောမွေ့စွာ ရပ်ပြီး")
        except Exception as e:
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

<a id="architecture-notes"></a>

## ဖွဲ့စည်းပုံ မှတ်ချက်

### MT5Account မှာ Python stream ဘယ်လို အလုပ်လုပ်သလဲ

**🔑 နားလည်ရမယ့် အချက်:**

**stream မက်သဒ် အားလုံး** (`on_symbol_tick`၊ `on_trade`၊ `on_position_profit`၊ `on_trade_transaction`၊ `on_positions_and_pending_orders_tickets`) က အတွင်းမှာ **ယန္တရား တစ်ခုတည်း** သုံးပါတယ်: `execute_stream_with_reconnect`။

ဒါကြောင့်:
- while loop အပြုအမူ က stream လုပ်ဆောင်ချက် **အားလုံး** မှာ သက်ရောက်
- `cancellation_event` ယန္တရား က stream မက်သဒ် **အားလုံး** အတွက် လို
- အရင်းအမြစ် ရှင်း စည်းမျဉ်း က stream လုပ်ဆောင်ချက် အားလုံး အတွက် **တူ**

**သုံးသူ က ဒါကို တိုက်ရိုက် မမြင်ပါ** - `account.on_symbol_tick()` ခေါ်ရင် အတွင်းမှာ အဆုံးမဲ့ ပြန်ချိတ် loop ပါတဲ့ `execute_stream_with_reconnect` ကို ခေါ်ပါတယ်။

**ဒေတာ စီးဆင်းမှု:**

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

**ပယ်ဖျက်မှု ပျံ့နှံ့ပုံ:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**cancellation_event ထားရင်:**

1. သုံးသူ က ကိုယ့်ကုဒ် ထဲ `cancel_event.set()` ခေါ်
2. while loop က နောက်တစ်ပတ် မှာ အခြေအနေ စစ်:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # .set() ပြီးရင် → အခြေအနေ နှစ်ခု လုံး False → loop ရပ်
   ```
3. လက်ရှိ ပတ် ပြီး (async for က နောက်ဆုံး ဒေတာ ထုတ်)
4. `finally` ဘလောက် အလုပ်လုပ် → `stream.cancel()` က gRPC stream ပိတ် ✅
5. loop ပြတ် (stream အသစ် မဖြစ်)
6. ကွန်ရက် ချိတ်ဆက်မှု ပိတ်
7. အရင်းအမြစ် လွတ် ✅

**အဓိက အချက်:** while loop က `cancellation_event.is_set()` ကို **ပတ်တိုင်း** စစ်ပါတယ်။ `.set()` ခေါ်ရင် လက်ရှိ stream ပြီးမှ loop ထွက်ပါတယ်။

### MT5Account ရှင်း ယန္တရား

⚠️ **အရေးကြီး:** ဒီ ယန္တရား က **stream မက်သဒ် အားလုံး ရဲ့ အတွင်း** ပါ။ stream မက်သဒ် ဘယ်ဟာမဆို (`on_symbol_tick`၊ `on_trade` စသည်) ခေါ်ရင် နောက်ကွယ်မှာ `execute_stream_with_reconnect` သုံးနေတာပါ။

`execute_stream_with_reconnect` မက်သဒ် မှာ ပါပြီးသား ပြန်ချိတ် နည်း နဲ့ stream အလိုအလျောက် ရှင်း ရှိပါတယ်။

```python
# MT5Account ထဲ (ဖွဲ့စည်းပုံ အစစ်)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ အရေးကြီး: ပြန်ချိတ် loop အဆုံးမရှိ
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # သုံးသူ ဆီ ဒေတာ ပို့
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # ကွန်ရက် အမှား → ပြန်ချိတ် စမ်း
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ လက်ရှိ gRPC stream ကို အမြဲ ပိတ်

        # ပြန်ချိတ် ကုဒ်
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ loop ဆက် → stream အသစ် ဆောက်
        else:
            break  # ဒီမှာ ပဲ ထွက်
```

**ဒါ ဘာကို ဆိုလိုသလဲ:**

✅ **လုပ်တာ:**
- လက်ရှိ gRPC stream ကို အလိုအလျောက် ပိတ် (`finally` ဘလောက် ထဲ)
- ကွန်ရက် အမှား ကို အလိုအလျောက် ပြန်ချိတ် နဲ့ ကိုင်
- stream တစ်ခုချင်း အတွက် အရင်းအမြစ် ရှင်း

⚠️ **မလုပ်တာ:**
- `cancellation_event` မရှိဘဲ **ပြန်ချိတ် loop ရပ်**
- **stream အသစ်** မဖြစ်အောင် တား

**နားလည်ရမယ့် အချက်:**

```python
# ❌ cancellation_event မရှိရင်:
async for tick in account.on_symbol_tick(["EURUSD"]):  # cancellation_event မရှိ!
    if count >= 10:
        break  # သုံးသူ break → လက်ရှိ stream ပိတ် ✅
                # ဒါပေမဲ့ while loop ဆက် → stream အသစ် ဆောက် ❌
                # → ယို: ပိုင်ရှင်မဲ့ stream ဆက်မောင်း

# ✅ cancellation_event ရှိရင်:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # while loop ရပ် ✅
        break               # လက်ရှိ stream ပိတ် ✅
                            # → ရှင်း: stream အသစ် မဆောက်
```

**အနှစ်ချုပ် အချက်:**

- ✅ `stream.cancel()` က **လက်ရှိ** stream ရှင်း
- ❌ **ပြန်ချိတ် while loop** ကို `cancellation_event.set()` **ပဲ** ရပ်
- 🔑 **ဘယ်လို အလုပ်လုပ်သလဲ**: `while cancellation_event is None or not cancellation_event.is_set()` က ပတ်တိုင်း စစ်
- 🔴 **cancellation_event မရှိ** → while အခြေအနေ အမြဲ True → loop အမြဲ ပြေး → **ယိုစိမ့်**
- 🔴 **cancellation_event ရှိပေမယ့် .set() မခေါ်** → while အခြေအနေ True နေ → loop အမြဲ ပြေး → **ယိုစိမ့်**
- ✅ **cancellation_event.set() ခေါ်** → while အခြေအနေ False ဖြစ် → loop ရပ် → **သန့်**
- ✅ gRPC ချိတ်ဆက်မှု လွှတ်ဖို့ **`disconnect()` ခေါ်ရပါမယ်** (channel ပိတ်ပါတယ်)

---

## အကြံပြုချက်

### ✅ လုပ်ပါ:

1. stream မက်သဒ် နဲ့ **`cancellation_event` အမြဲ သုံးပါ**
2. မထွက်ခင် **`cancel_event.set()` အမြဲ ခေါ်ပါ**
3. ရှင်းဖို့ **`try/finally` ဘလောက် အမြဲ သုံးပါ**
4. cancellation_event ထားပြီး **စက္ကန့် 0.5-1.0 အမြဲ စောင့်ပါ**
5. finally ဘလောက် ထဲ **အမြဲ disconnect**: `await account.disconnect()`
6. အလိုအလျောက် timeout အတွက် **`asyncio.wait_for()` သုံးပါ**
7. stream အများကြီး တစ်ပြိုင်နက် မောင်းဖို့ **`asyncio.gather()` သုံးပါ**

### ❌ မလုပ်ပါနဲ့:

1. **cancellation_event မပါဘဲ stream မစပါနဲ့**
2. **cancellation_event မထားဘဲ loop ကနေ break မလုပ်ပါနဲ့**
3. ရှင်းကုဒ် ပါတဲ့ **finally ဘလောက် မမေ့ပါနဲ့**
4. ပယ်ဖျက်ပြီး **စောင့်ချိန် မကျော်ပါနဲ့**
5. stream ပြီးရင် **channel ဖွင့်မထားပါနဲ့**
6. stream က **ခြွင်းချက် ကို လျစ်လျူမရှုပါနဲ့**

---

<a id="troubleshooting-and-async-task-leaks"></a>

## ပြဿနာ ရှာဖွေခြင်း နဲ့ async task ယိုစိမ့်

### task ယိုစိမ့် စစ်ခြင်း

```python
import asyncio

async def check_task_leaks():
    # stream မတိုင်ခင်
    before = len(asyncio.all_tasks())
    print(f"အရင် task: {before}")

    # ဒီမှာ stream ကုဒ် ရေး...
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
            print(f"⚠️  ဖြုတ်တဲ့ သတိ: {e}")

    # stream ပြီးရင် (ရှင်းဖို့ နည်းနည်း စောင့်)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"ပြီးရင် task: {after}")
    print(f"ယိုစိမ့် task: {after - before}")
    # မှန်အောင် ရှင်းရင် 0-1 ဖြစ်ရမယ်

asyncio.run(check_task_leaks())
```

### ဆိုင်းငံ့ task ရှာခြင်း

```python
import asyncio

async def debug_pending_tasks():
    # task အားလုံး ယူ
    tasks = asyncio.all_tasks()

    print(f"ဆိုင်းငံ့ task စုစုပေါင်း: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"task {i}: {task.get_name()}")
        print(f"  coroutine: {task.get_coro()}")
        print(f"  ပြီးပြီ: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ဆက်မောင်းနေသေး!")
        print()
```

### အဖြစ်များတဲ့ ယိုစိမ့် ပုံစံ

1. **cancellation_event မသုံး:**
   ```python
   # ❌ ယို: stream ဘယ်တော့မှ မရပ်
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # cancellation_event ပါရာမီတာ မေ့
       pass
   ```

2. **cancellation_event မထား:**
   ```python
   # ❌ ယို: break ပြီးရင် stream ဆက်မောင်း
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() မေ့
   ```

3. **channel မပိတ်:**
   ```python
   # ❌ ယို: ချိတ်ဆက်မှု ပွင့်နေ
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() မေ့
   ```

---

## နောက်ထပ် ကြည့်ရန်

* **[stream မက်သဒ် အကျဉ်းချုပ်](../MT5Account/MT5Account.Master.Overview.md)** - stream မက်သဒ် စာရွက်စာတမ်း အစုံ
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - tick stream ကိုးကားချက်
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - အရောင်းအဝယ် ဖြစ်ရပ် ကိုးကားချက်
* **[Python asyncio စာရွက်စာတမ်း](https://docs.python.org/3/library/asyncio.html)** - တရားဝင် asyncio လမ်းညွှန်
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - တရားဝင် gRPC Python လမ်းညွှန်

---

**မှတ်ပါ:** stream က ချက်ချင်း ရောက်လာတဲ့ ဈေးကွက် ဒေတာ အတွက် အားကောင်းတဲ့ ကိရိယာ ပါ။ သက်တမ်း ကို မှန်ကန်စွာ စီမံရပါမယ်။ cancellation_event ကျွမ်းကျင်ပါ၊ finally ဘလောက် ထဲ အမြဲ ရှင်းပါ။ ဒါဆို stream ကုဒ် က ခိုင်ပြီး ယိုစိမ့်မှု ကင်းပါမယ်။ stream အောင်မြင်ပါစေ။ 🚀
