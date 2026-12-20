## on_trade — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

`on_trade()` က အကောင့် ရဲ့ **အရောင်းအဝယ် ဖြစ်ရပ် အားလုံး** ကို ချက်ချင်း ရောက်လာအောင် စာရင်းသွင်းတဲ့ အနိမ့်အဆင့် stream မက်သဒ်။

position၊ order၊ deal နဲ့ ဆိုင်တဲ့ ပြောင်းလဲမှု ကို ပေါင်းစု stream တစ်ခု ပေးတယ်။

* position
* order
* deal

မက်သဒ် က ဖြစ်ရပ် တွေ ကို stream အမျိုးမျိုး မခွဲဘူး၊ လုပ်ငန်း ဆုံးဖြတ်ချက် လည်း မလုပ်ဘူး။ အရောင်းအဝယ် အခြေအနေ ပြောင်းလဲမှု ဖြစ်ခဲ့တဲ့ အချက် ကို ပဲ **မှတ်တယ်**။ အဓိပ္ပာယ် ကောက်တာ နဲ့ တုံ့ပြန်တာ အားလုံး ကို အသုံးပြုသူ ဘက် မှာ ထားတယ်။

ဒီ ဥပမာ မှာ `on_trade()` ကို **အရောင်းအဝယ် ဖြစ်ရပ် အားလုံး မှတ်တဲ့ စနစ်** အနေနဲ့ သုံးပြီး ဖြစ်ရပ် အမျိုးအစား အားလုံး ကို ခြေရာခံ၊ ပြတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

အဓိက အချက်:

* async stream မက်သဒ် (`async for`)
* အကောင့် အရောင်းအဝယ် ဖြစ်ရပ် stream ပြန်တယ်
* position၊ order၊ deal ကို ပေါင်းတယ်
* အတွင်းက timeout မပါ
* `cancellation_event` ဒါမှမဟုတ် ပြင်ပ ဖြတ်တောက်မှု နဲ့ ရပ်လို့ရတယ်

---

## 🧩 ကုဒ် ဥပမာ — အရောင်းအဝယ် ဖြစ်ရပ် မှတ်တမ်း

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- မှတ်ထားတဲ့ event စုစုပေါင်း: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nlogger ရပ်နေတယ်. event စုစုပေါင်း: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ အရောင်းအဝယ် ဖြစ်ရပ် စာရင်းသွင်းခြင်း

```python
async for trade_data in account.on_trade():
```

အရောင်းအဝယ် ပြောင်းလဲမှု stream ကို စာရင်းသွင်းတယ်။

* အရောင်းအဝယ် ဖြစ်ရပ် တိုင်း မှာ server ဆီက အပ်ဒိတ် ရောက်လာတယ်
* stream က ဆက်တိုက် အလုပ်လုပ်တယ်
* loop တစ်ခါ က ဖြစ်ရပ် တစ်ခု မဟုတ်ဘဲ **ပြောင်းလဲမှု အစု**

---

### 2️⃣ ဖြစ်ရပ် ထည့်စရာ `event_data`

```python
event = trade_data.event_data
```

`event_data` ထဲ မှာ ပြောင်းလဲမှု စာရင်း တွေ ကို အမျိုးအစား အလိုက် စုထားတယ်။

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

စာရင်း တစ်ခုစီ က ဗလာ ဖြစ်နိုင်သလို အရာ အများ ပါနိုင်တယ်။

---

### 3️⃣ ဖြစ်ရပ် တွေ ကို စာရင်း အနေနဲ့ ကိုင်ခြင်း

```python
for pos in event.new_positions:
```

အရောင်းအဝယ် အပ်ဒိတ် တစ်ခု ထဲ **အမျိုးအစား တူ ဖြစ်ရပ် အများ** ပါနိုင်တယ်။

ဒါကြောင့်:

* ကိုင်တွယ်မှု ကို အမြဲ loop နဲ့ လုပ်တယ်
* အပ်ဒိတ် တစ်ခု မှာ object တစ်ခု ပဲ လို့ မယူဆရ
* အရောင်းအဝယ် သွက်နေချိန် မှာ လည်း ကုဒ် က ခံနိုင်တယ်

---

### 4️⃣ ဖြစ်ရပ် အချက် မှတ်ခြင်း

တွေ့တဲ့ ဖြစ်ရပ် တစ်ခုစီ အတွက်:

* ကိုယ့်စက် အချိန် ကို မှတ်တယ်
* ဖြစ်ရပ် ရေတွက်ကိန်း ကို တိုးတယ်
* ဖြစ်ရပ် အမျိုးအစား နဲ့ index ကို ပြတယ်

မှတ်တမ်း ဥပမာ:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ ဖြစ်ရပ် ရေတွက်ကိန်း

```python
event_count += 1
```

ရေတွက်ကိန်း ကို ဒီ အတွက် သုံးတယ်။

* stream လှုပ်ရှားမှု စောင့်ကြည့်
* စစ်ဆေး စာရင်းဇယား
* မှတ်တမ်း စနစ် အခြေအနေ ကို အချိန်ပိုင်း ထုတ်ပြ

```python
if event_count % 10 == 0:
```

ဖြစ်ရပ် 10 ခု တိုင်း ကြား အကျဉ်း တစ်ခု ပြတယ်။

---

### 6️⃣ stream ရပ်ခြင်း

ဒီ ဥပမာ မှာ stream ကို အဆုံးမရှိ လို့ ယူတယ်။

* ရပ်တာ ကို လက်နဲ့ လုပ်တယ် (`Ctrl+C`)
* `KeyboardInterrupt` ကို တိတိကျကျ ဖမ်းတယ်
* ချိတ်ဆက်မှု ကို မှန်ကန်စွာ ပိတ်တယ်

---

## နောက်ဆုံး တာဝန် ခွဲဝေမှု

**`on_trade()`**:

* အရောင်းအဝယ် ဖြစ်ရပ် ပေးတယ်
* position၊ order၊ deal ကို ပေါင်းတယ်
* ပြောင်းလဲမှု ကို အဓိပ္ပာယ် မကောက်ဘူး
* အရောင်းအဝယ် ဆုံးဖြတ်ချက် မချဘူး

**အသုံးပြုသူ ကုဒ်**:

* ဘယ် ဖြစ်ရပ် ကိုင်မလဲ ရွေးတယ်
* တုံ့ပြန်မှု ဒါမှမဟုတ် မှတ်တမ်း စည်းမျဉ်း ကို ရေးတယ်
* stream ဘယ်လောက်ကြာ ဆက်လုပ်မလဲ စီမံတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က ပေါင်းစု အရောင်းအဝယ် ဖြစ်ရပ် stream ပုံစံ ကို ပြတယ်။

**စာရင်းသွင်း → အရောင်းအဝယ် ဖြစ်ရပ် လက်ခံ → အမျိုးအစား ခွဲ → အမျိုးအစား တစ်ခုစီ ကိုင်တွယ်**

အဓိက အချက်:

* `on_trade()` က အရောင်းအဝယ် လုပ်ဆောင်ချက် အားလုံး (position၊ order၊ deal) ရဲ့ ပေါင်းစု stream ကို ပေးတယ်
* အပ်ဒိတ် တစ်ခု မှာ ဖြစ်ရပ် အမျိုးအစား အများ တစ်ပြိုင်တည်း ပါနိုင်တယ်
* အသုံးပြုသူ ကုဒ် ရဲ့ တာဝန်:
  * ဖြစ်ရပ် စာရင်း တွေ ကို လှည့် (`new_positions`၊ `disappeared_positions` စသဖြင့်)
  * ဖြစ်ရပ် အမျိုးအစား ခွဲ
  * ဖြစ်ရပ် အမျိုးအစား အလိုက် လုပ်ငန်း ဆုံးဖြတ်ချက် ရေး
  * ပြောင်းလဲမှု ကို မှတ် ဒါမှမဟုတ် တုံ့ပြန်

API က position၊ order၊ deal ကို တစ်ခုတည်း stream ထဲ ပေါင်းတဲ့ အရောင်းအဝယ် ဖြစ်ရပ် အရင်းအမြစ် အပြည့် အနေနဲ့ အလုပ်လုပ်တယ်။ ဖြစ်ရပ် ကိုင်တွယ်မှု နဲ့ လုပ်ငန်း ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ဘက် မှာ ကျန်တယ်။
