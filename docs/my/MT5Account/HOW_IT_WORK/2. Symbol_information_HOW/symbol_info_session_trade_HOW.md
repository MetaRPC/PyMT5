## symbol_info_session_trade — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_session_trade()` နဲ့ **လက်ရှိ အချိန် မှာ symbol အတွက် အရောင်းအဝယ် ခွင့်ပြုသလား** သိပုံ ကို ပြတယ်။

quote session နဲ့ မတူဘူး။ အရောင်းအဝယ် session က မေးခွန်း တစ်မျိုး ဖြေတယ်။

> *ဒီ symbol အတွက် အခု **အရောင်းအဝယ် ဖွင့်ပြီး ပိတ်** လို့ ရသလား။*

ဒါ က order မတင်ခင် သုံးတဲ့ ပုံမှန် လုံခြုံရေး စစ်ချက်။

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်တယ်
* `symbol` — အရောင်းအဝယ် symbol အမည်
* `day_of_week` — အရောင်းအဝယ် session စစ်မယ့် ရက်သတ္တပတ် နေ့
* `session_index` — တစ်ရက် ထဲ က အရောင်းအဝယ် session index (`0` ကနေ နံပါတ် တပ်တယ်)
* မက်သဒ် က အရောင်းအဝယ် session စချိန် နဲ့ ဆုံးချိန် ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — အခု အရောင်းအဝယ် ခွင့်ပြုသလား စစ်ခြင်း

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # တနင်္ဂနွေ
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

ဒီ ဥပမာ မှာ မက်သဒ် ကို လက်ရှိ အချိန် ရဲ့ **အရောင်းအဝယ် session တစ်ခု** စစ်ဖို့ သုံးတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ လက်ရှိ ရက်သတ္တပတ် နေ့ သတ်မှတ်ခြင်း

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

ဒီမှာ API ခေါ်မှု အတွက် ဒေတာ ပြင်တယ်။

* `datetime.weekday()` က `0` (တနင်္လာ) ကနေ `6` (တနင်္ဂနွေ) အထိ ကိန်း ပြန်တယ်
* MT5 ရဲ့ `DayOfWeek` enum က:

  * `0` — တနင်္ဂနွေ
  * `1` — တနင်္လာ
  * …

ကုဒ် က တန်ဖိုး ကို `symbol_info_session_trade()` မက်သဒ် မျှော်တဲ့ ပုံစံ ဆီ ပြောင်းတယ်။

---

### 2️⃣ အရောင်းအဝယ် session တောင်းခြင်း

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

ဒီ အဆင့် မှာ async ခေါ်မှု တစ်ခု လုပ်တယ်။

မက်သဒ် က ဒီ မေးခွန်း ကို ဖြေတယ်။

> *ဒီ symbol၊ ဒီ နေ့ အတွက် index 0 အရောင်းအဝယ် session ရှိသလား။*

session ရှိရင်:

* အရောင်းအဝယ် စချိန် နဲ့ ဆုံးချိန် ပါတဲ့ object ပြန်လာတယ်

session မရှိရင်:

* server က အမှား ပြန်တယ်
* ထိန်းချုပ်မှု က `except` ဆီ ရောက်တယ်

---

### 3️⃣ လက်ရှိ အချိန် ကို API ပုံစံ ပြောင်းခြင်း

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

အရောင်းအဝယ် session အချိန် ကို **တစ်ရက် စချိန် ကနေ စက္ကန့် အရေအတွက်** အနေနဲ့ ပြန်တယ်။

လက်ရှိ အချိန် ကို session နယ် က မှန်မှန် နှိုင်းဖို့ အတူ ပုံစံ ဆီ ပြောင်းတယ်။

---

### 4️⃣ အချိန် ကြား ကိုက်မကိုက် စစ်ခြင်း

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

ဒါ က ဥပမာ ရဲ့ အဓိက စစ်ချက်။

* လက်ရှိ အချိန် က အရောင်းအဝယ် session ထဲ ရှိရင်
* အရောင်းအဝယ် ခွင့်ပြုတယ် လို့ မှတ်တယ်

လက်ရှိ အချိန် က ကြား အပြင် ရောက်ရင် အရောင်းအဝယ် ပိတ်တယ်။

---

### 5️⃣ အရောင်းအဝယ် session မရှိတာ ကိုင်တွယ်ခြင်း

```python
except Exception:
    return False
```

ဒီ အခြေအနေ ဆိုရင်:

* အရောင်းအဝယ် session မရှိ
* နေ့ က အရောင်းအဝယ် မရှိတဲ့ နေ့
* session index မရှိ

function က `False` ပြန်တယ်။

အရောင်းအဝယ် session မရှိတာ ကို ပုံမှန် အခြေအနေ အနေနဲ့ မှတ်တယ်။

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_info_session_trade()` ကို လက်ရှိ အချိန် မှာ symbol အတွက် အရောင်းအဝယ် ခွင့်ပြုသလား စစ်ဖို့ သုံးတယ်။

မက်သဒ် က အရောင်းအဝယ် session တစ်ခု ရဲ့ အချိန် နယ် ပြန်တယ်။ လက်ရှိ အချိန် သတ်မှတ်တာ၊ နှိုင်းတာ၊ ရလဒ် အဓိပ္ပာယ် ဖော်တာ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ လုပ်တယ်။
