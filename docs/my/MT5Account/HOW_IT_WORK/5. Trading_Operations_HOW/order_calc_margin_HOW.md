## order_calc_margin — ဘယ်လို အလုပ်လုပ်လဲ

---

## 📌 အကျဉ်းချုပ်

ဒီ ဥပမာ က အနိမ့်အဆင့် async မက်သဒ် `order_calc_margin()` နဲ့ **သတ်မှတ်ထားတဲ့ အန္တရာယ် အပေါ် မူတည်ပြီး လက်ခံနိုင်တဲ့ position အရွယ် ခန့်မှန်းပုံ** ကို ပြတယ်။

အရေးကြီးတယ်။ ဒီ ဥပမာ မှာ **အရောင်းအဝယ် လုပ်ဆောင်ချက် မလုပ်ဘူး**။ မက်သဒ် ကို တွက်ချက်မှု အတွက် ပဲ သုံးတယ် — လုပ်ဆောင်ချက် အဖြစ် မဟုတ်၊ တွက်ချက် ကိရိယာ အဖြစ်။

ဥပမာ ရဲ့ အဓိက အလုပ်:

> သတ်မှတ်ထားတဲ့ အကောင့် အန္တရာယ် မကျော်ဘဲ ဘယ် position ပမာဏ ဖွင့်လို့ရလဲ နားလည်ဖို့။

---

## မက်သဒ် လက်မှတ်

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

အဓိက အချက်:

* မက်သဒ် က async ဖြစ်တယ်
* အရောင်းအဝယ် မဖွင့်ဘူး
* ငွေ မချန်ထားဘူး
* အကောင့် အခြေအနေ မပြောင်းဘူး
* တွက်ထားတဲ့ margin တန်ဖိုး ပဲ ပြန်တယ်

---

## 🧩 ကုဒ် ဥပမာ — အန္တရာယ် အပေါ် မူတည်တဲ့ position အရွယ်

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """risk ရာခိုင်နှုန်း အလိုက် position အရွယ် တွက်တယ်။"""

    # အကောင့် အကျဉ်း ဒေတာ ယူ
    summary = await account.account_summary()

    # ငွေ နဲ့ လက်ခံနိုင်တဲ့ အန္တရာယ် အများဆုံး
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"risk အလိုက် position အရွယ် {symbol}:")
    print(f"  အကောင့် balance: ${summary.account_balance:,.2f}")
    print(f"  risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # ဖြစ်နိုင်တဲ့ ပမာဏ အချို့ စစ်
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'balance ရဲ့ %':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # တွက်ထားတဲ့ ဈေး
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 အသေးစိတ် ရှင်းချက်

---

### 1️⃣ အကောင့် balance ယူခြင်း

```python
summary = await account.account_summary()
```

ဒီ အဆင့် မှာ:

* လက်ရှိ အကောင့် balance ယူတယ်
* အန္တရာယ် တွက်ချက်မှု ရဲ့ အခြေ အဖြစ် သုံးတယ်

ဒါ က အရင်းအမြစ် ဒေတာ။ အရောင်းအဝယ် နဲ့ မဆိုင်ဘူး။

---

### 2️⃣ အန္တရာယ် ကို ရာခိုင်နှုန်း ကနေ ငွေ အဖြစ် ပြောင်းခြင်း

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

ဥပမာ:

* balance = $10,000
* အန္တရာယ် = 2%
* လက်ခံနိုင်တဲ့ အန္တရာယ် = $200

ဒါ က **အသုံးပြုသူ ရဲ့ လုပ်ငန်း ဆုံးဖြတ်ချက် သက်သက်**။ API ရဲ့ အစိတ်အပိုင်း မဟုတ်။

---

### 3️⃣ စီစဉ်ထားတဲ့ အရောင်းအဝယ် ဖွဲ့ခြင်း

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

နားလည်ထားရမယ်:

* အရောင်းအဝယ် **မဖွင့်ဘူး**
* ပါရာမီတာ ကို တွက်ချက်မှု အတွက် ပဲ သုံးတယ်
* `open_price` က ယူဆ တန်ဖိုး ဖြစ်နိုင်တယ်

တောင်းဆိုမှု က *စီစဉ်ထားတဲ့* လုပ်ဆောင်ချက် ကို ဖော်ပြတယ်။ တကယ် လုပ်တဲ့ လုပ်ဆောင်ချက် မဟုတ်။

---

### 4️⃣ လိုတဲ့ margin တွက်ခြင်း

```python
result = await account.order_calc_margin(request)
```

ဒီ အဆင့် မှာ:

* server က margin တွက်တယ်
* အကောင့် သတ်မှတ်ချက်၊ symbol၊ order အမျိုးအစား ကို ထည့်တွက်တယ်
* ဂဏန်း တစ်ခု ပြန်တယ် — `result.margin`

လုပ်ငန်းစဉ် ထဲ အကောင့် အခြေအနေ မပြောင်းဘူး။

---

### 5️⃣ လက်ခံနိုင်တဲ့ အန္တရာယ် နဲ့ နှိုင်းခြင်း

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

ဒီမှာ အသုံးပြုသူ ကုဒ်:

* တွက်ထားတဲ့ margin ကို လက်ခံနိုင်တဲ့ အန္တရာယ် နဲ့ နှိုင်းတယ်
* ဒီ ပမာဏ လက်ခံနိုင်မလား ဆုံးဖြတ်တယ်

ဒီ အဆင့် မှာ API မပါဝင်ဘူး။

---

## အနိမ့်အဆင့် မက်သဒ် ရဲ့ တာဝန်

တာဝန် နယ်ခြား က ရှင်းတယ်။

**`order_calc_margin()`**:

* server ဘက် margin တွက်ချက်မှု လုပ်တယ်
* ဘာမှ မဖွင့်ဘူး
* အကောင့် ကို မထိခိုက်ဘူး

**အသုံးပြုသူ ကုဒ်**:

* အန္တရာယ် သတ်မှတ်တယ်
* ပမာဏ ရွေးတယ်
* ရလဒ် ကို အဓိပ္ပာယ် ဖော်တယ်
* အရောင်းအဝယ် ဆုံးဖြတ်ချက် ချတယ်

---

## အနှစ်ချုပ်

ဒီ ဥပမာ က လုံခြုံပြီး မှန်တဲ့ ပုံစံ ကို ပြတယ်။

> **အရောင်းအဝယ် စီစဉ် → margin တွက် → အန္တရာယ် သုံးသပ် → ဆုံးဖြတ်ချက် ချ**

`order_calc_margin()` မက်သဒ် က စီစဉ် အဆင့် အတွက် အတိအကျ ရည်ရွယ်ထားတယ်။ **အရောင်းအဝယ် မဖွင့်ခင်** သုံးရမယ်။ ဖွင့်ပြီးမှ မဟုတ်။

အကောင့် အခြေအနေ ကို အန္တရာယ် မပေးဘဲ သိရှိ ဆုံးဖြတ်ချက် ချခွင့် ပေးတယ်။
