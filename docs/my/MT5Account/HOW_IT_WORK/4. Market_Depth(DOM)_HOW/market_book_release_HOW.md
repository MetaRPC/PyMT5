## market_book_release — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

`market_book_release()` မက်သဒ် က symbol တစ်ခု ရဲ့ **ဈေးကွက် အနက် (DOM) နဲ့ အလုပ် ကို တိတိကျကျ ရပ်** ဖို့ ရည်ရွယ်ထားတယ်။

ဒေတာ ယူဖို့ ဒါမှမဟုတ် ဈေးကွက် သုံးသပ်ဖို့ မဟုတ်ဘူး။ DOM ကို အရင်းအမြစ် အနေနဲ့ **သက်တမ်း မှန်ကန်စွာ စီမံ** ဖို့ ရှိတယ်။

order book နဲ့ အလုပ် ပြီးတဲ့အခါ ဒီ မက်သဒ် ကို **အမြဲ** ခေါ်ရမယ်။

---

## market_book_release ဘာလို့ ရှိလဲ

DOM က **တစ်ကြိမ် တောင်းဆိုမှု မဟုတ်**။ ဖွင့်ထားဆဲ အရင်းအမြစ် ဖြစ်တယ်။

* `market_book_add()` ခေါ်ပြီး ဖွင့်တယ်
* server နဲ့ terminal က ထိန်းသိမ်းတယ်
* အရင်းအမြစ် သုံးစွဲတယ်
* အချိန် တစ်လျှောက် ဆက်ရှိတယ်

`market_book_release()` က စနစ် ကို တိတိကျကျ အသိပေးဖို့ လိုတယ်။

> "ဒီ order book ကို မလိုတော့ဘူး။ အရင်းအမြစ် လွှတ်လို့ရတယ်"

ဒီ ခေါ်မှု မရှိရင် DOM ကို ဖွင့်ထားဆဲ လို့ ယူဆတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်တယ်
* တည်ထားပြီးသား ချိတ်ဆက်မှု ထဲ မှာ အလုပ်လုပ်တယ်
* ဈေးကွက် ဒေတာ မပြန်ဘူး
* server ဆီ ချိတ်ဆက်မှု မပိတ်ဘူး

---

## 🧩 ကုဒ် ဥပမာ — context manager နဲ့ သေချာ စာရင်းဖြုတ်ခြင်း

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"{symbol} ရဲ့ DOM ကို စာရင်းသွင်းလို့ မရဘူး")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

ဒီ ဥပမာ က `market_book_release()` ရဲ့ မှန်ကန်တဲ့ သုံးပုံ ကို ပြတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ DOM ဖွင့်ခြင်း

```python
await account.market_book_add(symbol)
```

DOM က ဖွင့်ထားတဲ့ အခြေအနေ ဆီ ရောက်တယ်။

* terminal က order book ကို ထိန်းသိမ်း စတယ်
* ဒေတာ က `market_book_get()` ကနေ ရလာတယ်

---

### 2️⃣ context ထဲ မှာ order book နဲ့ အလုပ်လုပ်ခြင်း

```python
yield
```

ဒီ အပိုင်း မှာ:

* DOM ဖွင့်ထားတာ သေချာတယ်
* အခြေအနေ ကို စိတ်ချလက်ချ တောင်းနိုင်တယ်
* အသုံးပြုသူ ကုဒ် က ဘယ်လို နည်း နဲ့ မဆို ထွက်နိုင်တယ်

---

### 3️⃣ အလိုအလျောက် စာရင်းဖြုတ်ခြင်း

```python
await account.market_book_release(symbol)
```

ဒီ ကုဒ် က **အမြဲ** အလုပ်လုပ်တယ်။

* ပုံမှန် ထွက်တဲ့အခါ
* `return` မှာ
* exception မှာ

ဒါ က အရင်းအမြစ် ကို မှန်ကန်စွာ လွှတ်ဖို့ အဓိက အချက် ဖြစ်တယ်။

---

## market_book_release ဘာလုပ်လဲ၊ ဘာမလုပ်ဘူးလဲ

**လုပ်တယ်:**

* symbol ရဲ့ DOM ကို ပိတ်တယ်
* terminal နဲ့ server အရင်းအမြစ် လွှတ်တယ်
* order book စာရင်းသွင်းမှု ကို ရပ်တယ်

**မလုပ်ဘူး:**

* ချိတ်ဆက်မှု မပိတ်ဘူး
* အရောင်းအဝယ် session မရပ်ဘူး
* အခြား symbol တွေ ကို မထိခိုက်ဘူး
* ဒေတာ မပြန်ဘူး

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`market_book_release()`**:

* DOM အဆင့်ဆင့် စီမံတယ်
* အရင်းအမြစ် အလုပ် ရပ်တယ်

**အသုံးပြုသူ ကုဒ်**:

* DOM ဘယ်အချိန် မလိုတော့ဘူး ဆိုတာ ဆုံးဖြတ်တယ်
* လွှတ်တဲ့ ခေါ်မှု ကို သေချာ လုပ်တယ်
* ကုဒ် ပုံစံ သတ်မှတ်တယ် (try/finally, context manager စသဖြင့်)

---

## အနှစ်ချုပ်

`market_book_release()` မက်သဒ် က ရည်ရွယ်ချက် တစ်ခု အတွက် ရှိတယ်။

> **order book နဲ့ အလုပ် ကို တိတိကျကျ နဲ့ စိတ်ချလက်ချ ရပ်**

ရွေးချယ်စရာ မဟုတ်ဘူး။ DOM နဲ့ အလုပ် တိုင်း မှာ **မဖြစ်မနေ အဆင့်** အနေနဲ့ မှတ်ရမယ်။

မှန်ကန်တဲ့ သုံးပုံ:

> **DOM ဖွင့် → အလုပ်လုပ် → အရင်းအမြစ် အမြဲ လွှတ်**
