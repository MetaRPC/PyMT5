## order_check — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `order_check()` နဲ့ **အရောင်းအဝယ် တောင်းဆိုမှု လုပ်ဆောင်လို့ ရမရ** ကို server ဆီ တကယ် မတင်ခင် စစ်ပုံ ကို ပြတယ်။

မက်သဒ် ကို *အရောင်းအဝယ် မလုပ်ခင် စစ်ဆေး* အဆင့် မှာ သုံးပြီး အဓိက မေးခွန်း ကို ဖြေတယ်။

> "လက်ရှိ အခြေအနေ အောက် မှာ ဒီလို အရောင်းအဝယ် ကို server က အခု လက်ခံမလား?"

အရေးကြီးတယ်။ `order_check()` က **အရောင်းအဝယ် မဖွင့်ဘူး**၊ **အကောင့် အခြေအနေ မပြောင်းဘူး**။ စစ်ဆေးမှု အတွက် ပဲ သုံးတယ်။

---

## မက်သဒ် လက်မှတ်

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်တယ်
* အရောင်းအဝယ် တောင်းဆိုမှု အပြည့်နီးပါး လက်ခံတယ်
* server ဘက် စစ်ဆေးမှု လုပ်တယ်
* order မဖန်တီးဘူး၊ ငွေ မချန်ထားဘူး

---

## 🧩 ကုဒ် ဥပမာ — ပမာဏ အများ စစ်ခြင်း

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("EURUSD BUY အတွက် volume စစ်နေတယ်:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"လွတ်: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ ဖြစ်နိုင်တဲ့ ပမာဏ တွေ လှည့်ခြင်း

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

ဒီမှာ အသုံးပြုသူ ကုဒ်:

* ဖြစ်နိုင်တဲ့ position အရွယ် သတ်မှတ်တယ်
* ဘယ်ဟာ လက်ခံနိုင်လဲ ကြိုမသိဘူး
* `order_check()` ကို စစ်ဆေး ကိရိယာ အဖြစ် သုံးတယ်

---

### 2️⃣ အရောင်းအဝယ် တောင်းဆိုမှု ဖွဲ့ခြင်း

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

အရေးကြီးတယ်:

* တောင်းဆိုမှု ပုံစံ က တကယ့် order နဲ့ တူတယ်
* အရေးကြီးတဲ့ ပါရာမီတာ အားလုံး သတ်မှတ်ထားတယ်
* ဒါ က *စီစဉ်ထားတဲ့* အရောင်းအဝယ်။ တကယ် လုပ်တာ မဟုတ်

---

### 3️⃣ server ဘက် order စစ်ဆေးခြင်း

```python
result = await account.order_check(request)
```

ဒီ အဆင့် မှာ server က စစ်တယ်:

* ပါရာမီတာ မှန်မမှန်
* ငွေ လုံမလုံ
* broker အရောင်းအဝယ် ကန့်သတ်ချက်
* လက်ရှိ ဈေးကွက် အခြေအနေ
* လုပ်ဆောင်နိုင်မှု (filling ပုံစံ၊ deviation)

အကောင့် အခြေအနေ မပြောင်းဘူး။

---

### 4️⃣ စစ်ဆေး ရလဒ် သုံးသပ်ခြင်း

```python
result.mql_trade_check_result.returned_code
```

အဓိပ္ပာယ်:

* `0` — order လုပ်ဆောင်လို့ရတယ်
* သုည မဟုတ်တဲ့ တန်ဖိုး — order ပယ်ခံရမယ်

ထပ်ပြီး ပြန်တာ:

* တွက်ထားတဲ့ margin
* အရောင်းအဝယ် ပြီးရင် free margin
* ပယ်ရတဲ့ အကြောင်း စာသား မှတ်ချက်

---

### 5️⃣ လက်ခံနိုင်တဲ့ ပမာဏ အပိုင်းအခြား ရှာခြင်း

ပမာဏ တွေ လှည့်ရင်း အသုံးပြုသူ ကုဒ်:

* လက်ခံနိုင်တဲ့ အများဆုံး ပမာဏ ရှာတယ်
* ပယ်တာ ဘယ်က စလဲ မြင်တယ်
* ကန့်သတ်ရတဲ့ အကြောင်း အတိအကျ ရတယ်

ဒါ က တကယ့် အရောင်းအဝယ် မလုပ်ခင် နောက်ဆုံး အဆင့်။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`order_check()`**:

* အရောင်းအဝယ် တောင်းဆိုမှု ကို server ပေါ် စစ်တယ်
* နည်းပညာ စစ်ဆေး ရလဒ် ပြန်တယ်
* အရောင်းအဝယ် ဆုံးဖြတ်ချက် မချဘူး

**အသုံးပြုသူ ကုဒ်**:

* အရောင်းအဝယ် ပါရာမီတာ ဖွဲ့တယ်
* ပမာဏ တွေ လှည့်တယ်
* ရလဒ် ကို အဓိပ္ပာယ် ဖော်တယ်
* order တင်မတင် ဆုံးဖြတ်တယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က အရောင်းအဝယ် မလုပ်ခင် နောက်ဆုံး လုံခြုံတဲ့ အဆင့် ကို ပြတယ်။

> **လုပ်ဆောင်လို့ ရမရ စစ် → ရလဒ် သုံးသပ် → ဆုံးဖြတ်ချက် ချ**

`order_check()` မက်သဒ် က အရောင်းအဝယ် မလုပ်ခင် တင်းကျပ်တဲ့ စစ်ဆေးမှု အတွက် ရည်ရွယ်ထားတယ်။ **`order_send()` မတိုင်ခင်** သုံးရမယ်။ အထူးသဖြင့် ပမာဏ ကို အခြေအနေ အလိုက် ရွေးတဲ့အခါ နဲ့ အလိုအလျောက် အရောင်းအဝယ် မှာ။
