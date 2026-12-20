## account_info_integer — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `account_info_integer()` နဲ့ **ကိန်းပြည့် အကောင့် အချက်** ယူပုံ ကို ပြတယ်။

မက်သဒ် က MetaTrader မှာ ကိန်းပြည့် အနေနဲ့ ကိုယ်စားပြုတဲ့ တန်ဖိုး တွေ ကို တောင်းဖို့ သုံးတယ်။ အရောင်းအဝယ် လုပ်လို့ရမရ၊ leverage အရွယ်အစား၊ အကောင့် login၊ အရောင်းအဝယ် ပုံစံ၊ နဲ့ တခြား အလံ သို့မဟုတ် ပါရာမီတာ။

`account_info_double()` နဲ့ မတူဘူး။ ဒီ မက်သဒ် က **ကိန်းပြည့် (`int`)** အမြဲ ပြန်တယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**အဓိက အချက်:**

* မက်သဒ် က async ဖြစ်ပြီး `await` နဲ့ ခေါ်ရမယ်။
* `property_id` က အကောင့် ရဲ့ **ဘယ် ကိန်းပြည့် အချက်** ကို တောင်းမလဲ သတ်မှတ်တယ်။
* `deadline` နဲ့ `cancellation_event` က ခေါ်မှု လုပ်ဆောင်ချိန် ကို ထိန်းတယ်။
* ရလဒ် ကို ပုံမှန် Python `int` အနေနဲ့ ပြန်တယ်။

---

## 🧩 ကုဒ် ဥပမာ — အရောင်းအဝယ် မလုပ်ခင် အကောင့် ကြိုစစ်ခြင်း

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # စစ်: အကောင့် မှာ အရောင်းအဝယ် ခွင့်ပြုလား
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] ဒီ အကောင့် မှာ အရောင်းအဝယ် ပိတ်ထားတယ်")
        return False

    # စစ်: leverage မှန်အောင် သတ်မှတ်ထားလား
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] leverage သတ်မှတ်ချက် မမှန်ဘူး")
        return False

    print(f"[OK] အကောင့် အရောင်းအဝယ် အဆင်သင့် (leverage: 1:{leverage})")
    return True
```

ဒီ ဥပမာ မှာ `account_info_integer()` ကို အကောင့် က အရောင်းအဝယ် အဆင်သင့် ဖြစ်မဖြစ် အခြေခံ စစ်ဖို့ လိုတဲ့ **အလံ နဲ့ ပါရာမီတာ** အရင်းအမြစ် အနေနဲ့ သုံးတယ်။

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ အရောင်းအဝယ် ခွင့်ပြုချက် စစ်ခြင်း

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

ဒီမှာ ကိန်းပြည့် အကောင့် အချက် တစ်ခု — အရောင်းအဝယ် လုပ်လို့ရမရ ပြတဲ့ အလံ — ကို တောင်းတယ်။

* မက်သဒ် က async ခေါ်မှု လုပ်တယ်
* ပြန်လာတဲ့ တန်ဖိုး က ကိန်းပြည့် (`int`)

လက်တွေ့ မှာ ဒီ တန်ဖိုး ကို bool အလံ အနေနဲ့ သုံးတယ်:

* `0` — အရောင်းအဝယ် ပိတ်ထားတယ်
* သုည မဟုတ်တဲ့ တန်ဖိုး — အရောင်းအဝယ် လုပ်လို့ရတယ်

မက်သဒ် ကိုယ်တိုင် ဒီ တန်ဖိုး ကို **အဓိပ္ပာယ် မဖော်**။ ကိန်း ပဲ ပြန်တယ်။

---

### 2️⃣ အသုံးပြုသူ ဆုံးဖြတ်ချက် မှာ တန်ဖိုး သုံးခြင်း

```python
if not trade_allowed:
    print("[ERROR] ဒီ အကောင့် မှာ အရောင်းအဝယ် ပိတ်ထားတယ်")
    return False
```

ဒီ အဆင့် မှာ ပုံမှန် အသုံးပြုသူ ဆုံးဖြတ်ချက် စတယ်:

* `account_info_integer()` က ရတဲ့ တန်ဖိုး ကို အခြေအနေ မှာ သုံးတယ်
* အရောင်းအဝယ် ပိတ်ထားရင် function လုပ်ဆောင်ချက် ရပ်တယ်

ဒီ ဆုံးဖြတ်ချက် က အနိမ့်အဆင့် API ရဲ့ **တာဝန် အပြင်** လုံးဝ ဖြစ်တယ်။

---

### 3️⃣ leverage စစ်ခြင်း

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

ဒီမှာ တူညီတဲ့ မက်သဒ် ကို `property_id` မတူဘဲ ဒုတိယ အကြိမ် ခေါ်တယ်။

အရေးကြီးတာ:

* ခေါ်မှု တစ်ခုစီ က **အချက် တစ်ခု တိတိ** တောင်းတယ်
* မက်သဒ် က တန်ဖိုး ကို မှတ်မထားဘူး
* တန်ဖိုး တစ်ခုစီ ကို သီးခြား ယူတယ်

---

### 4️⃣ စစ်ချက် သုံးခြင်း

```python
if leverage < 1:
    print("[ERROR] leverage သတ်မှတ်ချက် မမှန်ဘူး")
    return False
```

ရလာတဲ့ တန်ဖိုး ကို တိုက်ရိုက် သုံးတယ်:

* မျှော်မှန်း အဆင့် နဲ့ နှိုင်းတယ်
* တန်ဖိုး မမှန်ရင် လုပ်ဆောင်ချက် ရပ်တယ်

အရင် အခြေအနေ လိုပဲ:

* ဘယ် leverage က လက်ခံနိုင်သလဲ ဆိုတာ မက်သဒ် မသိဘူး
* တန်ဖိုး အဓိပ္ပာယ် ဖော်တာ က ခေါ်တဲ့ ကုဒ် ရဲ့ တာဝန်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ မှာ `account_info_integer()` ကို ကိန်းပြည့် အကောင့် ပါရာမီတာ ရဲ့ ရိုးရှင်းတဲ့ အရင်းအမြစ် အနေနဲ့ သုံးတယ်။

မက်သဒ် ကို `property_id` မတူတာ တွေ နဲ့ အကြိမ်ကြိမ် ခေါ်ပြီး၊ ဆုံးဖြတ်ချက် အားလုံး ကို ပြန်လာတဲ့ တန်ဖိုး တွေ ပေါ် မှာ ရေးတယ်။

ဒီ နည်း က အောက်ပါ အတွက် အဆင်ပြေတယ်:

* ဒေတာ ယူတာ နဲ့ အဓိပ္ပာယ် ဖော်တာ ကို ခွဲထား
* အနိမ့်အဆင့် API ကို နည်းဗျူဟာ အမျိုးမျိုး မှာ ပြန်သုံး
* အရောင်းအဝယ် ဆုံးဖြတ်ချက် အပြုအမူ ကို တိတိကျကျ ထိန်း
