## symbol_info_session_quote — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `symbol_info_session_quote()` နဲ့ အရောင်းအဝယ် symbol ရဲ့ **quote session** ယူပုံ ကို ပြတယ်။

မက်သဒ် ကို ရက်သတ္တပတ် တစ်ရက် သတ်မှတ် ထားတဲ့ symbol အတွက် **terminal က ဘယ် နာရီ မှာ quote ထုတ်သလဲ** သိဖို့ သုံးတယ်။

အရေးကြီးတာ:

* ဒါ က *quote* အကြောင်း။ အရောင်းအဝယ် လုပ်လို့ရမရ မဟုတ်
* session က ရက်သတ္တပတ် နေ့ အလိုက် ကွဲနိုင်တယ်
* တစ်ရက် ထဲ မှာ session အများ ရှိနိုင်တယ်

---

## မက်သဒ် လက်မှတ်

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်
* `symbol` — အရောင်းအဝယ် symbol အမည် (ဥပမာ `"EURUSD"`)
* `day_of_week` — ရက်သတ္တပတ် ရဲ့ သတ်မှတ် နေ့
* `session_index` — တစ်ရက် ထဲ က session index (နံပါတ် က `0` ကနေ စတယ်)
* မက်သဒ် က session စချိန် နဲ့ ဆုံးချိန် ပါတဲ့ object ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — တစ်ပတ်လုံး quote session အားလုံး ယူခြင်း

```python
days = {
    market_info_pb2.SUNDAY: "Sunday",
    market_info_pb2.MONDAY: "Monday",
    market_info_pb2.TUESDAY: "Tuesday",
    market_info_pb2.WEDNESDAY: "Wednesday",
    market_info_pb2.THURSDAY: "Thursday",
    market_info_pb2.FRIDAY: "Friday",
    market_info_pb2.SATURDAY: "Saturday"
}

print("EURUSD quote session:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} session မရှိဘူး")
```

ဒီ ဥပမာ မှာ ရက်သတ္တပတ် နေ့ တစ်နေ့ချင်း အတွက် **ပထမ quote session (`session_index = 0`)** ကို တောင်းတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ရက်သတ္တပတ် နေ့ လှည့်ခြင်း

```python
for day_enum, day_name in days.items():
```

ကုဒ် က ရက်သတ္တပတ် နေ့ အားလုံး ကို အစဉ်လိုက် လှည့်တယ်။

* `day_enum` ကို API ခေါ်တဲ့အခါ သုံးတယ်
* `day_name` ကို ပုံစံချထားတဲ့ ထုတ်ပြချက် အတွက် ပဲ သုံးတယ်

နေ့ တစ်နေ့ချင်း ကို သီးခြား ကိုင်တယ်။

---

### 2️⃣ quote session တောင်းခြင်း

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

ဒီ အဆင့် မှာ async ခေါ်မှု တစ်ခု လုပ်တယ်။

မက်သဒ် က ဒီ မေးခွန်း ကို ဖြေတယ်။

> *ဒီ symbol၊ ဒီ နေ့ အတွက် index 0 quote session ရှိသလား။*

session ရှိရင်:

* စချိန် နဲ့ ဆုံးချိန် ပါတဲ့ object ပြန်လာတယ်

session မရှိရင်:

* server က အမှား ပြန်တယ်
* ထိန်းချုပ်မှု က `except` ဆီ ရောက်တယ်

---

### 3️⃣ session အချိန် ပုံစံ

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

session စချိန် နဲ့ ဆုံးချိန် ကို **တစ်ရက် စချိန် ကနေ စက္ကန့် အရေအတွက်** အနေနဲ့ ပြန်တယ်။

`HH:MM` ပုံစံ ပြောင်းတာ ကို အသုံးပြုသူ ကုဒ် ဘက် မှာ လုံးဝ လုပ်တယ်။

API က အကြမ်း အချိန် တန်ဖိုး ပဲ ပြန်တယ်။

---

### 4️⃣ session အချက် ပြခြင်း

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

session ရှိရင်:

* ရက်သတ္တပတ် နေ့ ကို ပြတယ်
* quote ကြားအချိန် ကို ပြတယ်

ဒါ က ဒေတာ ကို မြင်သာအောင် ပြတာ ပဲ။

---

### 5️⃣ session မရှိတာ ကိုင်တွယ်ခြင်း

```python
except Exception:
    print(f"  {day_name:10s} session မရှိဘူး")
```

ပေးထားတဲ့ နေ့ အတွက် index `0` quote session မရှိရင်:

* exception ကို ဖမ်းတယ်
* `No session` စာသား ပြတယ်

session မရှိတာ ကို ပုံမှန် အခြေအနေ အနေနဲ့ မှတ်တယ်။

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `symbol_info_session_quote()` ကို အရောင်းအဝယ် symbol ရဲ့ quote session အချက် ယူဖို့ သုံးတယ်။

မက်သဒ် က သတ်မှတ် ရက်သတ္တပတ် နေ့ နဲ့ index အတွက် session တစ်ခု ရဲ့ စချိန် နဲ့ ဆုံးချိန် ပြန်တယ်။ နေ့ လှည့်တာ၊ အချိန် ပုံစံချတာ၊ session မရှိတာ ကိုင်တာ ဆုံးဖြတ်ချက် အားလုံး က အသုံးပြုသူ ကုဒ် ဘက် မှာ ကျန်တယ်။
