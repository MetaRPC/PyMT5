## account_info_string — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `account_info_string()` နဲ့ **အရောင်းအဝယ် အကောင့် ရဲ့ စာသား အချက်** ယူပုံ ကို ပြတယ်။

မက်သဒ် က MetaTrader မှာ စာသား အနေနဲ့ ကိုယ်စားပြုတဲ့ တန်ဖိုး တွေ ကို တောင်းဖို့ သုံးတယ်။ server အမည်၊ အကောင့် အမည်၊ အပ်ငွေ ငွေကြေး၊ နဲ့ တခြား စာသား ပါရာမီတာ။

မက်သဒ် က **တောင်းဆိုမှု တစ်ခု** လုပ်ပြီး **စာသား တန်ဖိုး တစ်ခု (`str`)** ပြန်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်
* `property_id` က **ဘယ် စာသား အချက်** ကို တောင်းမလဲ သတ်မှတ်တယ်
* `deadline` နဲ့ `cancellation_event` က လုပ်ဆောင်ချိန် ကို ထိန်းတယ်
* ရလဒ် ကို ပုံမှန် Python စာသား (`str`) အနေနဲ့ ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — server ချိတ်ဆက်မှု စစ်ခြင်း

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] ချိတ်ထားတယ် {server}, မျှော်ထားတာ {expected_server}")
        return False

    print(f"[OK] အတည်ပြုပြီး: ချိတ်ထားတယ် {server}")
    return True
```

ဒီ ဥပမာ မှာ `account_info_string()` ကို server အမည် ယူပြီး၊ အဲဒီ နောက် အကောင့် က မျှော်မှန်းထားတဲ့ အရောင်းအဝယ် ပတ်ဝန်းကျင် နဲ့ ချိတ်ထားမထား စစ်ဖို့ သုံးတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ စာသား အချက် တောင်းခြင်း

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

ဒီ အဆင့် မှာ အကောင့် ရဲ့ စာသား အချက် တစ်ခု ကို တောင်းတယ်။

* `ACCOUNT_SERVER` က **ဘယ် တန်ဖိုး ယူမလဲ** သတ်မှတ်တယ်
* မက်သဒ် က အဖြေ ကို async စောင့်တယ်
* ရလဒ် က ပုံမှန် Python စာသား

ဒီမှာ မဖြစ်တာ:

* စာသား အကြောင်းအရာ ကို မစစ်
* စာလုံး အကြီးအသေး ကို မညှိ
* တန်ဖိုး အဓိပ္ပာယ် မဖော်

မက်သဒ် က terminal က ရတဲ့ စာသား တန်ဖိုး ကို ပြန်ပေးတာ ပဲ။

---

### 2️⃣ ယူထားတဲ့ စာသား နဲ့ အလုပ်လုပ်ခြင်း

```python
if server.lower() != expected_server.lower():
```

တန်ဖိုး ရပြီးနောက် အသုံးပြုသူ ဆုံးဖြတ်ချက် စတယ်။

ဒီ ဥပမာ မှာ:

* `server` — terminal က ရတဲ့ တကယ့် server အမည်
* `expected_server` — အသုံးပြုသူ သို့မဟုတ် နည်းဗျူဟာ က မျှော်မှန်းတဲ့ server အမည်

စာလုံး အကြီးအသေး မခွဲဘဲ နှိုင်းဖို့ တန်ဖိုး နှစ်ခုလုံး ကို စာလုံးသေး ပြောင်းတယ်။

---

### 3️⃣ စစ်ချက် ရလဒ် အပေါ် တုံ့ပြန်ခြင်း

```python
print(f"[WARNING] ချိတ်ထားတယ် {server}, မျှော်ထားတာ {expected_server}")
return False
```

server မတူရင်:

* သတိပေးချက် ပုံနှိပ်တယ်
* function က `False` ပြန်တယ်

ဒါ က ခေါ်တဲ့ ကုဒ် ထဲ က ရည်ရွယ်ချက် ရှိတဲ့ ဆုံးဖြတ်ချက်။ `account_info_string()` မက်သဒ် ကိုယ်တိုင်:

* ဘယ် server က မှန်တယ် လို့ မှတ်မလဲ မသိဘူး
* ချိတ်ဆက်မှု မှန်မမှန် ဆုံးဖြတ်ချက် မချဘူး

---

```python
print(f"[OK] အတည်ပြုပြီး: ချိတ်ထားတယ် {server}")
return True
```

server တူရင်:

* အတည်ပြုချက် ပုံနှိပ်တယ်
* function က `True` ပြန်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `account_info_string()` ကို စာသား အကောင့် ပါရာမီတာ ရဲ့ ရိုးရှင်းတဲ့ အရင်းအမြစ် အနေနဲ့ သုံးတယ်။

မက်သဒ် က စာသား တန်ဖိုး တစ်ခု ပြန်ပြီး၊ စစ်ဆေးတဲ့ ဆုံးဖြတ်ချက် နဲ့ ရလဒ် အပေါ် တုံ့ပြန်မှု အားလုံး က ခေါ်တဲ့ ကုဒ် ထဲ မှာ လုံးဝ ရှိတယ်။
