# symbol tick ကို ချက်ချင်း ရောက်လာအောင် stream လုပ်ခြင်း

> **တောင်းဆိုမှု:** သတ်မှတ် symbol တွေ ရဲ့ ချက်ချင်း ရောက်လာတဲ့ tick ဒေတာ ကို စာရင်းသွင်း။

**API အချက်အလက်:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **proto သတ်မှတ်ချက်:** `OnSymbolTick` (`mt5-term-api-subscriptions.proto` မှာ သတ်မှတ်ထားတယ်)

### RPC

* **service:** `mt5_term_api.SubscriptionService`
* **မက်သဒ်:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 အဓိက အချက်

* **ဘာလဲ.** သတ်မှတ် symbol တွေ ရဲ့ ဈေး tick ကို ချက်ချင်း ရောက်လာတဲ့ stream။
* **ဘာလို့ လိုသလဲ.** ချက်ချင်း ရောက်လာတဲ့ ဈေး စောင့်ကြည့်၊ tick အခြေပြု နည်းဗျူဟာ ရေး၊ ဈေးကွက် ရွေ့လျားမှု ခြေရာခံ။
* **ကြိမ်နှုန်း မြင့်.** အရောင်းအဝယ် သွက်နေချိန် တစ်စက္ကန့် မှာ အပ်ဒိတ် အများအပြား ထွက်နိုင်တယ်။

---

## 🎯 ရည်ရွယ်ချက်

သုံးပါ:

* symbol တွေ ရဲ့ ချက်ချင်း ရောက်လာတဲ့ ဈေး ပြောင်းလဲမှု စောင့်ကြည့်
* tick အခြေပြု အရောင်းအဝယ် နည်းဗျူဟာ ရေး
* bid/ask spread ကို ချက်ချင်း ရောက်လာအောင် ခြေရာခံ
* ချက်ချင်း ရောက်လာတဲ့ ဈေး dashboard ရေး
* ဈေး ရွေ့တာ ကို ချက်ချင်း သိ
* သုံးသပ်ဖို့ tick ဒေတာ စု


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
        ပေးထားတဲ့ symbol တွေ ရဲ့ tick ကို အချိန်နဲ့တပြေးညီ subscribe လုပ်တယ်။

        Yields:
            OnSymbolTickData: tick အချက်အလက် response တွေ ရဲ့ async stream။
        """
```

**တောင်းဆိုမှု စာ:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | စာရင်းသွင်းမယ့် symbol အမည် (ဥပမာ ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | stream ပယ်ဖျက်ဖို့ event (ထည့်စရာ မလို) |

---

## ⬆️ ရလဒ် - async generator

`OnSymbolTickData` object တွေ ထုတ်ပေးတဲ့ async generator ပြန်တယ်။

**OnSymbolTickData အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | tick ဒေတာ (အောက် မှာ ကြည့်) |
| `terminal_instance_guid_id`   | `str`                     | terminal instance မှတ်ပုံ |

**MrpcSubscriptionMqlTick အကွက်:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | symbol အမည် |
| `time`        | `google.protobuf.Timestamp`   | နောက်ဆုံး ဈေး အပ်ဒိတ် အချိန် |
| `time_msc`    | `int64`                       | နောက်ဆုံး ဈေး အပ်ဒိတ် အချိန် (မီလီစက္ကန့်) |
| `bid`         | `float64`| လက်ရှိ bid ဈေး |
| `ask`         | `float64`| လက်ရှိ ask ဈေး |
| `last`        | `float64`| နောက်ဆုံး deal ဈေး (Last) |
| `volume`      | `uint64` | လက်ရှိ Last ဈေး ရဲ့ volume |
| `volume_real` | `float64`| လက်ရှိ Last ဈေး ရဲ့ volume (တကယ့် တန်ဖိုး) |
| `flags`       | `uint32` | tick အလံ (ဝယ်/ရောင်း ညွှန်ပြ) |


---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**[OnSymbolTick - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **အလိုအလျောက် ပြန်ချိတ်:** `MT5Account` stream မက်သဒ် အားလုံး မှာ ခဏတာ gRPC အမှား ကို `execute_stream_with_reconnect` နဲ့ အလိုအလျောက် ပြန်ချိတ် ကာကွယ်မှု ပါတယ်။
* **async generator:** မက်သဒ် က async generator ပြန်တယ် — ဒေတာ ဖတ်ဖို့ `async for` သုံးပါ။
* **symbol အများ:** stream တစ်ခု တည်း မှာ symbol အများ စာရင်းသွင်းလို့ ရတယ်။
* **ပယ်ဖျက်:** `asyncio.Event` ပို့ပြီး `event.set()` ခေါ်ရင် stream ကို သေသေချာချာ ရပ်နိုင်တယ်။
* **ကြိမ်နှုန်း မြင့်:** tick stream က ကြိမ်နှုန်း အလွန် မြင့်နိုင်တယ် — လုပ်ဆောင်ချက် ထိရောက်အောင် ထားပါ။
* **အရင်းအမြစ်:** လုပ်ပြီးရင် အရင်းအမြစ် လွှတ်ဖို့ stream ကို အမြဲ ပယ်ဖျက်ပါ။
* **အမှား ကိုင်တွယ်:** အမှား က exception အနေနဲ့ တက်တယ် — try/except နဲ့ ကိုင်ပါ။
* **UUID ကိုင်တွယ်:** မပေးရင် terminal instance UUID ကို server က အလိုအလျောက် ထုတ်တယ်။
  ကိုယ်တိုင် ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခါ) constructor ကို `id_=uuid4()` ပို့ပါ။

---

## 🔗 ဥပမာ

### 1) EURUSD အတွက် ချက်ချင်း ရောက်လာတဲ့ tick စောင့်ကြည့်ခြင်း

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
        # EURUSD tick စာရင်းသွင်း
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("tick stream ရပ်နေတယ်...")

    finally:
        await account.channel.close()

# ခေါ်
asyncio.run(monitor_ticks())
```

### 2) symbol အများ ကို ပယ်ဖျက်ခွင့် နဲ့ စောင့်ကြည့်ခြင်း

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

    # ပယ်ဖျက် event ဆောက်
    cancel_event = asyncio.Event()

    # စက္ကန့် 30 ကြာရင် ရပ်
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nstream ရပ်နေတယ်...")

    try:
        # အလိုအလျောက် ပယ်ဖျက် task စ
        cancel_task = asyncio.create_task(auto_cancel())

        # symbol အများ စာရင်းသွင်း
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # ဂဏန်း 4 လုံး စုံ အတွက်

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) bid-ask spread စာရင်းအင်း ခြေရာခံခြင်း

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

    # စာရင်းအင်း သိမ်းရန်
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # စက္ကန့် 60 ကြာရင် ရပ်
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

        # စာရင်းအင်း ထုတ်
        print("\n=== spread စာရင်း ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  ရထားတဲ့ tick: {len(spread_list)}")
            print(f"  ပျမ်းမျှ spread: {avg_spread * 10000:.1f} pips")
            print(f"  spread အနည်းဆုံး: {min_spread * 10000:.1f} pips")
            print(f"  spread အများဆုံး: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) ဈေး သတိပေး စနစ်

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

    # ဈေး သတိပေး သတ်မှတ်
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

            # အပေါ် အဆင့် ကျော်လား စစ်
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"အပေါ် ရောက်နေတယ် {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # အောက် အဆင့် ရောက်လား စစ်
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"အောက် ရောက်နေတယ် {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # သတိပေး အားလုံး ပေါ်ရင် ရပ်
            if len(triggered) == len(alerts) * 2:
                print("\nသတိပေးချက် အားလုံး ပေါ်ပြီး။ ရပ်နေတယ်...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) ချက်ချင်း ရောက်လာတဲ့ tick ကို CSV ထဲ မှတ်ခြင်း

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

    # ၅ မိနစ် ကြာရင် ရပ်
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # CSV ဖိုင် ဖွင့်
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # CSV ထဲ ရေး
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
                    print(f"မှတ်ပြီး {tick_count} tick...")
                    csvfile.flush()  # ဖိုင် ထဲ ချက်ချင်း ရေး

        await stop_task
        print(f"\nမှတ်ထားတဲ့ tick စုစုပေါင်း: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) task နဲ့ tick တပြိုင်နက် စောင့်ကြည့်ခြင်း

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """EURUSD tick တွေ ကို ကိုင်တွယ်တယ်။"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # ထုတ်နှုန်း လျှော့

async def process_gbpusd_ticks(account):
    """GBPUSD tick တွေ ကို ကိုင်တွယ်တယ်။"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # ထုတ်နှုန်း လျှော့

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
        # stream အများ ကို တစ်ပြိုင်တည်း ခေါ်
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nstream ရပ်နေတယ်...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - လက်ရှိ tick အခြေအနေ ယူ (တစ်ကြိမ်)
* [OnTrade](./on_trade.md) - အရောင်းအဝယ် ဖြစ်ရပ် stream
* [OnPositionProfit](./on_position_profit.md) - position အမြတ် အပ်ဒိတ် stream
