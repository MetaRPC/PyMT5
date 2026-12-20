## on_positions_and_pending_orders_tickets — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က stream လုပ်တဲ့ အနိမ့်အဆင့် မက်သဒ် `on_positions_and_pending_orders_tickets()` ရဲ့ **သုံးပုံ အပြည့်** ကို ပြတယ်။ အကောင့် အရောင်းအဝယ် အခြေအနေ ပြောင်းလဲမှု ကို ခြေရာခံပြီး ဒီ ပြောင်းလဲမှု တွေ ကို အသုံးပြုသူ သတ်မှတ် ဖြစ်ရပ် အဖြစ် ပြောင်းတယ်။

ဥပမာ ရဲ့ အဓိက အချက်:

> server က **ဘာ ဖြစ်သွားလဲ အတိအကျ မပြောဘူး** — လက်ရှိ အခြေအနေ ပဲ ပြန်တယ်။
> အဓိပ္ပာယ် ကောက်မှု အားလုံး ကို အသုံးပြုသူ ဘက် မှာ လုပ်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 ကုဒ် ဥပမာ — ticket ပြောင်းလဲမှု ကို ဖိုင် ထဲ မှတ်တမ်း

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 အဆင့်လိုက် အသေးစိတ် ရှင်းချက်

---

### 1️⃣ အသုံးပြုသူ အခြေအနေ စတင်ခြင်း

```python
prev_positions = set()
prev_orders = set()
```

အသုံးပြုသူ ကုဒ် က နှိုင်းဖို့ **ကိုယ့်ဘက် အခြေအနေ** ကို ကြိုတင် ဖန်တီးတယ်။

API မက်သဒ် က **မှတ်တမ်း မသိမ်းဘူး**၊ အရင် ခေါ်မှု တွေ ကို လည်း မသိဘူး။

---

### 2️⃣ မှတ်တမ်း ဖိုင် ဖွင့်ခြင်း

```python
with open('ticket_changes.log', 'w') as logfile:
```

ဒါ က အသုံးပြုသူ တာဝန် သက်သက်။

* ဖိုင် ပုံစံ
* သိမ်းပုံ
* ရေးပုံ စည်းမျဉ်း

API က ဒီထဲ မပါဘူး။

---

### 3️⃣ stream အပ်ဒိတ် စာရင်းသွင်းခြင်း

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

ဒီ အဆင့် မှာ:

* ကြာရှည် stream တစ်ခု ဖွင့်တယ်
* server ဆီက အချိန်ပိုင်း **လက်ရှိ အခြေအနေ အပြည့်** ရောက်လာတယ်
* ပယ်ဖျက်တဲ့အထိ loop ဆက်တယ်

---

### 4️⃣ လက်ရှိ အခြေအနေ အပြည့် လက်ခံခြင်း

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

အပ်ဒိတ် တစ်ခု မှာ ပါတယ်။

* position ticket ID စာရင်း အပြည့်
* စောင့်နေတဲ့ order ticket ID စာရင်း အပြည့်

ဒါ က **အခြေအနေ**၊ ဖြစ်ရပ် မဟုတ်။

---

### 5️⃣ အသုံးပြုသူ ကွာခြားချက် စည်းမျဉ်း

```python
current_positions - prev_positions
prev_positions - current_positions
```

အသုံးပြုသူ အလုပ် အဓိက ကို ဒီမှာ လုပ်တယ်။

* ဘာ ပေါ်လာလဲ သတ်မှတ်
* ဘာ ပျောက်သွားလဲ သတ်မှတ်

API က ဒါ ကို အသုံးပြုသူ အတွက် တမင် မလုပ်ဘူး။

---

### 6️⃣ ကွာခြားချက် ကို ဖြစ်ရပ် အဖြစ် အဓိပ္ပာယ် ကောက်ခြင်း

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

ဒီ အဆင့် မှာ အသုံးပြုသူ က:

* ပြောင်းလဲမှု ကို အဓိပ္ပာယ် ပေးတယ်
* ကိုယ်ပိုင် ဖြစ်ရပ် အမျိုးအစား ထည့်တယ်
* ဘာ က အရေးကြီးလဲ ဆုံးဖြတ်တယ်

---

### 7️⃣ ရလဒ် မှတ်ခြင်း

```python
logfile.write(...)
logfile.flush()
```

ကိုင်တွယ် ရလဒ်:

* သိမ်းတယ်
* ရှေ့ ဆက် ပေးလို့ရတယ်
* စစ်ဆေး မှတ်တမ်း အတွက် သုံးလို့ရတယ်

---

### 8️⃣ အခြေခံ အခြေအနေ အပ်ဒိတ်လုပ်ခြင်း

```python
prev_positions = current_positions
prev_orders = current_orders
```

ဒါ က ကိုင်တွယ် loop ကို ပိတ်ပြီး နောက် လက်ရှိ အခြေအနေ အပြည့် အတွက် ကုဒ် ကို ပြင်တယ်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

**`on_positions_and_pending_orders_tickets()`**:

* ticket ID ရဲ့ လက်ရှိ အခြေအနေ ပြန်တယ်
* ပြောင်းလဲမှု မသုံးသပ်ဘူး
* ဖြစ်ရပ် အမျိုးအစား မခွဲဘူး

**အသုံးပြုသူ စည်းမျဉ်း**:

* အခြေအနေ သိမ်းတယ်
* ကွာခြားချက် တွက်တယ်
* ဖြစ်ရပ် ကို အဓိပ္ပာယ် ကောက်တယ်
* အဲဒါ တွေ နဲ့ ဘာလုပ်မလဲ ဆုံးဖြတ်တယ်

---

## အနှစ်ချုပ်

ဒီ မက်သဒ် က အခြေအနေ အခြေပြု စည်းမျဉ်း ရေးဖို့ အခြေခံ။

* မှတ်တမ်း စနစ်
* စစ်ဆေး မှတ်တမ်း
* သတိပေး
* ပြင်ပ စနစ် တွေ နဲ့ ကိုက်ညီမှု

အနိမ့်အဆင့် အဖြစ် တမင် ကျန်ပြီး အဓိပ္ပာယ် အားလုံး ကို အသုံးပြုသူ ဆီ အပ်တယ်။
