# သုံးနေတဲ့ margin ယူခြင်း (`get_margin`)

> **Sugar မက်သဒ်:** လက်ရှိ သုံးနေတဲ့ margin (ပိတ်ထားတဲ့ ငွေ) ကို တစ်ကြောင်းတည်း ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_margin()`
* **ပြန်လာတဲ့ တန်ဖိုး:** သုံးနေတဲ့ margin `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_margin(self) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `margin` | `float` | လက်ရှိ သုံးနေတဲ့ margin |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** ဖွင့်ထားတဲ့ position အားလုံး က ပိတ်ထားတဲ့ margin စုစုပေါင်း။
* **ဘာလို့ လိုသလဲ:** အရောင်းအဝယ် အသစ် မဖွင့်ခင် သုံးလို့ရတဲ့ margin စစ်ဖို့၊ margin level တွက်ဖို့။
* **ပုံသေနည်း:** လက်ရှိ ဖွင့်ထားတဲ့ position တွေ ထိန်းဖို့ လိုတဲ့ margin စုစုပေါင်း။

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** ACCOUNT_MARGIN ကိန်းသေ နဲ့ service ကို ခေါ်တယ်
2. **Service အလွှာ:** margin အတွက် property_id နဲ့ account ကို ခေါ်တယ်
3. **Account အလွှာ:** property enum သတ်မှတ်ပြီး gRPC ခေါ်တယ်
4. **ရလဒ်:** သုံးနေတဲ့ margin ကို float အဖြစ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ဘယ်အချိန် သုံးမလဲ

**အရောင်းအဝယ် မလုပ်ခင်** - position အသစ် အတွက် free margin ရှိသလား စစ်ပါ

**အန္တရာယ် စီမံမှု** - margin သုံးနှုန်း နဲ့ အကောင့် အရွယ် ကို ကြည့်ပါ

**margin level တွက်ချက်** - (equity / margin) * 100 တွက်ပါ

**position အရွယ်အစား** - margin ကန့်သတ် ကို မကျော်အောင် စစ်ပါ

**position အများအပြား** - margin စုစုပေါင်း ဘယ်လောက် ပိတ်ထားလဲ ကြည့်ပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ သုံးပုံ

```python
margin = await sugar.get_margin()
print(f"သုံးထားတဲ့ margin: ${margin:.2f}")
# Output: သုံးထားတဲ့ margin: $500.00
```

---

### ဥပမာ 2: အရောင်းအဝယ် မလုပ်ခင် သုံးလို့ရတဲ့ margin စစ်ခြင်း

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"equity:        ${equity:.2f}")
print(f"သုံးထားတဲ့ margin:   ${margin:.2f}")
print(f"free margin:   ${free_margin:.2f}")

if free_margin < 100:
    print("အရောင်းအဝယ် လုပ်ဖို့ free margin မလုံလောက်")
```

---

### ဥပမာ 3: margin level တွက်ခြင်း

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"margin level: {margin_level:.2f}%")

    if margin_level < 200:
        print("သတိ: margin level နိမ့်နေ")
    elif margin_level < 100:
        print("အန္တရာယ်: stop-out ဖြစ်နိုင်!")
else:
    print("ဖွင့်ထားတဲ့ position မရှိ")
```

---

## ဆက်စပ် မက်သဒ်

**margin နဲ့ ဆိုင်တဲ့ မက်သဒ်:**

* `get_free_margin()` - အရောင်းအဝယ် အတွက် သုံးလို့ရတဲ့ margin
* `get_margin_level()` - margin level ရာခိုင်နှုန်း
* `get_equity()` - လက်ရှိ အကောင့် တန်ဖိုး
* `calculate_required_margin()` - စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် margin တွက်ခြင်း
* `get_account_info()` - margin အပါအဝင် အကောင့် ဒေတာ အားလုံး

**margin တွက်ချက်:**

```python
# ကိုယ်တိုင် တွက်
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# ဒါမှမဟုတ် သီးသန့် မက်သဒ် သုံး
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## အဖြစ်များတဲ့ အမှား

### 1) margin နဲ့ balance ကို ရောခြင်း

```python
# အမှား - margin က balance မဟုတ်
margin = await sugar.get_margin()
print(f"ကျွန်တော့် မှာ ${margin:.2f} ရှိ")  # ဒါ က ချုပ်ထားတာ၊ သုံးလို့ မရ

# မှန် - balance ဒါမှမဟုတ် equity သုံး
balance = await sugar.get_balance()
print(f"balance: ${balance:.2f}")
```

### 2) အရောင်းအဝယ် မလုပ်ခင် margin မစစ်ခြင်း

```python
# အမှား - margin မစစ်ဘဲ အရောင်းအဝယ် ဖွင့်
ticket = await sugar.buy_market("EURUSD", 1.0)  # မအောင်မြင်နိုင်

# မှန် - free margin ကို အရင် စစ်
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("margin မလုံလောက်")
```

---

## အကြံပြုချက်

1. **margin သုည = position မရှိ** - ဖွင့်ထားတဲ့ position မရှိရင် margin က 0

2. **leverage နိမ့်ရင် margin ပိုလိုတယ်** - leverage နိမ့်ရင် margin ပိုကုန်တယ်

3. **margin level ကို ကြည့်ပါ** - လုံခြုံဖို့ margin level ကို 200% အထက် ထားပါ

4. **`get_free_margin()` သုံးပါ** - equity - margin တွက်တာထက် ပိုရိုးရှင်းတယ်

5. **အရောင်းအဝယ် မစခင် တွက်ပါ** - စီစဉ်ဖို့ `calculate_required_margin()` သုံးပါ

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_free_margin](get_free_margin.md) - အရောင်းအဝယ် အတွက် သုံးလို့ရတဲ့ margin ယူခြင်း
- [get_margin_level](get_margin_level.md) - margin level ရာခိုင်နှုန်း ယူခြင်း
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - အရောင်းအဝယ် တစ်ခု အတွက် လိုတဲ့ margin တွက်ခြင်း
