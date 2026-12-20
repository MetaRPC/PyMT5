## on_symbol_tick — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

`on_symbol_tick()` က symbol တစ်ခု သို့မဟုတ် အများ အတွက် **ချက်ချင်း ရောက်လာတဲ့ အကြမ်း tick ဒေတာ** လက်ခံဖို့ ရည်ရွယ်ထားတဲ့ အနိမ့်အဆင့် stream မက်သဒ်။

မက်သဒ် က ဈေးကွက် tick တစ်ခုစီ (bid / ask) ကို ရယူခွင့် ပေးတယ်။ **တွက်ချက်မှု မလုပ်ဘူး၊ အခြေအနေ လည်း မသိမ်းဘူး**။ ဆင့်ပွား တိုင်းတာချက်၊ သုံးသပ်မှု၊ အရောင်းအဝယ် စည်းမျဉ်း အားလုံး ကို အသုံးပြုသူ ဘက် မှာ ပဲ ရေးတယ်။

ဒီ ဥပမာ မှာ tick stream ကို သတ်မှတ် အချိန် အပိုင်းအခြား အတွင်း **bid-ask spread စာရင်းဇယား စု** ဖို့ သုံးတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

အဓိက အချက်:

* async stream မက်သဒ် (`async for`)
* tick အပ်ဒိတ် stream ပြန်တယ်
* အတွင်းက ရပ်တဲ့ နည်း မပါ
* ဘယ်လောက်ကြာ ဆက်လုပ်မလဲ အသုံးပြုသူ က အပြည့် ထိန်းတယ်

---

## 🧩 ကုဒ် ဥပမာ — bid-ask spread စာရင်းဇယား ခြေရာခံ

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== spread စာရင်း ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  ရထားတဲ့ tick: {len(values)}")
            print(f"  ပျမ်းမျှ spread: {avg_spread * 10000:.1f} pips")
            print(f"  spread အနည်းဆုံး: {min(values) * 10000:.1f} pips")
            print(f"  spread အများဆုံး: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ဒေတာ သိမ်းဆည်းမှု ပြင်ဆင်ခြင်း

```python
spreads = defaultdict(list)
```

အသုံးပြုသူ ဒေတာ စုဖို့ ဖွဲ့စည်းပုံ တစ်ခု ဖန်တီးတယ်။

* သော့ — အရောင်းအဝယ် symbol အမည်
* တန်ဖိုး — မှတ်ထားတဲ့ spread တန်ဖိုး စာရင်း

`on_symbol_tick()` မက်သဒ် က **မစုဘူး၊ မှတ်တမ်း မသိမ်းဘူး**။ ဒါကြောင့် စာရင်းဇယား အားလုံး ကို လက်နဲ့ စုတယ်။

---

### 2️⃣ stream ဆက်လုပ်မယ့် အချိန် စီမံခြင်း

```python
cancel_event = asyncio.Event()
```

stream မှာ အတွင်းက ရပ်တဲ့ နည်း မပါ။

`cancellation_event` နဲ့ stream ဘယ်လောက်ကြာ ဆက်လုပ်မလဲ အသုံးပြုသူ က အပြည့် ထိန်းတယ်။

---

### 3️⃣ အချိန်မှတ် နဲ့ async ရပ်ခြင်း

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

အကူ async function:

* tick ကိုင်တွယ်မှု နဲ့ အပြိုင် လည်ပတ်တယ်
* သတ်မှတ် အချိန် ကြား ကို စောင့်တယ်
* exception မပေါ်ဘဲ stream ကို မှန်ကန်စွာ ရပ်တယ်

---

### 4️⃣ tick stream စာရင်းသွင်းခြင်း

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

ဒီ အဆင့် မှာ:

* သတ်မှတ် symbol တွေ အတွက် စာရင်းသွင်းမှု ဖွင့်တယ်
* server ဆီက tick အပ်ဒိတ် ရောက်လာတယ်
* loop တစ်ခါ က ဈေးကွက် tick တစ်ခု နဲ့ ကိုက်တယ်

မက်သဒ် က **ဖြစ်ရပ် stream** ပြန်တယ်၊ ဈေးကွက် အခြေအနေ မဟုတ်။

---

### 5️⃣ အသုံးပြုသူ ဘက် tick ကိုင်တွယ်ခြင်း

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

လုပ်ငန်း ဆုံးဖြတ်ချက် အားလုံး ကို ဒီမှာ လုပ်တယ်။

* ဆင့်ပွား တန်ဖိုး တွက်ချက်မှု
* ဒေတာ စုစည်းမှု
* သုံးသပ်မှု ပြင်ဆင်မှု

ဒီ လုပ်ငန်းစဉ် မှာ API က ဒေတာ အရင်းအမြစ် အနေနဲ့ ပဲ အလုပ်လုပ်တယ်။

---

### 6️⃣ stream ရပ်ပြီး နောက်ဆက် ကိုင်တွယ်ခြင်း

`cancel_event` ကို သတ်ပြီးရင်:

* ဒေတာ stream က မှန်ကန်စွာ ရပ်တယ်
* အသုံးပြုသူ ကုဒ် က သုံးသပ်မှု ဆီ ဆက်တယ်
* လိုတဲ့ တွက်ချက်မှု ကို လုပ်တယ်

---

### 7️⃣ နောက်ဆက် ကိုင်တွယ်မှု နဲ့ စာရင်းဇယား ထုတ်ပြခြင်း

```python
print("\n=== spread စာရင်း ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  ရထားတဲ့ tick: {len(values)}")
    print(f"  ပျမ်းမျှ spread: {avg_spread * 10000:.1f} pips")
    print(f"  spread အနည်းဆုံး: {min(values) * 10000:.1f} pips")
    print(f"  spread အများဆုံး: {max(values) * 10000:.1f} pips")
```

ဒီ အဆင့် မှာ stream က ပြီးပြီးသား။ ကုဒ် က **စုထားတဲ့ ဒေတာ နဲ့ ပဲ** အလုပ်လုပ်တယ်။

ဒီမှာ လုပ်တာ:

* tick ရထားတဲ့ symbol အားလုံး ကို လှည့်
* စုထားတဲ့ spread တန်ဖိုး ကို သုံးသပ်
* စုစည်း တိုင်းတာချက် တွက်

---

#### ရထားတဲ့ tick အရေအတွက်

```python
len(values)
```

ပြတယ်:

* ဈေးကွက် ဖြစ်ရပ် ဘယ်နှစ်ခု ရလဲ
* stream သိပ်သည်းမှု အမှန်
* ရွေးထားတဲ့ ကာလ အတွက် symbol အရောင်းအဝယ် သွက်မှု ကို သွယ်ဝိုက် ခန့်မှန်း

---

#### ပျမ်းမျှ spread

```python
avg_spread = sum(values) / len(values)
```

ပျမ်းမျှ တန်ဖိုး ကို **stream ပြီးမှ** တွက်တယ်။

* API က အသင့် စုစည်း တန်ဖိုး မပေးဘူး
* တွက်ချက်မှု ကို အသုံးပြုသူ ဘက် မှာ လုပ်တယ်
* ပုံသေနည်း ကို လိုသလို ပြင်လို့ရတယ်

pip အဖြစ် ပြောင်းခြင်း:

```python
avg_spread * 10000
```

— ဒါ က အသုံးပြုသူ သတ်မှတ်ချက်၊ API ရဲ့ အစိတ်အပိုင်း မဟုတ်။

---

#### အနည်းဆုံး နဲ့ အများဆုံး spread

```python
min(values)
max(values)
```

လုပ်လို့ရတယ်:

* spread အတက်အကျ အပိုင်းအခြား ကို ခန့်မှန်း
* အစွန်း တန်ဖိုး တွေ ရှာ
* symbol မတူတာ တွေ ရဲ့ အပြုအမူ နှိုင်း

---

## နောက်ဆုံး တာဝန် ခွဲဝေမှု

**`on_symbol_tick()`**:

* အကြမ်း ဈေးကွက် ဖြစ်ရပ် ပေးတယ်
* ဒေတာ ကို အဓိပ္ပာယ် မကောက်ဘူး
* ဘယ်လောက်ကြာ ဆက်လုပ်မလဲ မစီမံဘူး
* မှတ်တမ်း မသိမ်းဘူး

**အသုံးပြုသူ ကုဒ်**:

* စာရင်းသွင်းမှု စီမံတယ်
* ကိုင်တွယ်မယ့် ကြာချိန် သတ်မှတ်တယ်
* တိုင်းတာချက် တွက်တယ်
* သုံးသပ်မှု ဒါမှမဟုတ် နည်းဗျူဟာ ရေးတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အကြမ်း ဒေတာ stream ပုံစံ ကို ပြတယ်။

**စာရင်းသွင်း → အကြမ်း tick လက်ခံ → ဒေတာ စု → စာရင်းဇယား တွက်**

အဓိက အချက်:

* `on_symbol_tick()` က အကြမ်း ဈေးကွက် tick (bid/ask) ပေးတယ်၊ ဆင့်ပွား တိုင်းတာချက် မဟုတ်
* tick တစ်ခု က တစ်ခုချင်း ဈေးကွက် ဖြစ်ရပ်
* အသုံးပြုသူ ကုဒ် ရဲ့ တာဝန်:
  * tick မှတ်တမ်း သိမ်း
  * ဆင့်ပွား တန်ဖိုး တွက် (spread၊ ပျမ်းမျှ၊ အနည်းဆုံး/အများဆုံး)
  * stream ဘယ်လောက်ကြာ ဆက်လုပ်မလဲ သတ်မှတ်
  * စုထားတဲ့ ဒေတာ ကို နောက်ဆက် ကိုင်တွယ်

API က ဒေတာ အရင်းအမြစ် အနေနဲ့ ပဲ အလုပ်လုပ်တယ်။ သုံးသပ်မှု၊ စုစည်းမှု၊ အဓိပ္ပာယ် ကောက်မှု အားလုံး က အသုံးပြုသူ ဘက် မှာ ကျန်တယ်။
