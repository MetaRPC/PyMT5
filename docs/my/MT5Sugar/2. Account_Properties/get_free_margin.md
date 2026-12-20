# လွတ်နေတဲ့ margin ယူခြင်း (`get_free_margin`)

> **Sugar မက်သဒ်:** position အသစ် အတွက် သုံးလို့ရတဲ့ margin ကို တစ်ကြောင်းတည်း ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_free_margin()`
* **ပြန်လာတဲ့ တန်ဖိုး:** free margin `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `free_margin` | `float` | အရောင်းအဝယ် အတွက် သုံးလို့ရတဲ့ margin |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** equity ကနေ သုံးနေတဲ့ margin နှုတ်ထားတာ — position အသစ် ဖွင့်ဖို့ ရတဲ့ ငွေ။
* **ဘာလို့ လိုသလဲ:** အရောင်းအဝယ် မဖွင့်ခင် margin လုံလောက်သလား စစ်ဖို့။
* **ပုံသေနည်း:** free margin = equity - သုံးနေတဲ့ margin

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_free_margin()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** ACCOUNT_MARGIN_FREE ကိန်းသေ နဲ့ service ကို ခေါ်တယ်
2. **Service အလွှာ:** account ကနေ property သတ်မှတ်ပြီး တောင်းတယ်
3. **Account အလွှာ:** property enum နဲ့ gRPC ခေါ်တယ်
4. **ရလဒ်:** MT5 က တွက်ထားတဲ့ သုံးလို့ရတဲ့ margin

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ဘယ်အချိန် သုံးမလဲ

**အရောင်းအဝယ် မလုပ်ခင်** - position အသစ် မဖွင့်ခင် အမြဲ စစ်ပါ

**position အရွယ်အစား** - လုံခြုံတဲ့ volume အများဆုံး တွက်ပါ

**အန္တရာယ် စီမံမှု** - margin အရန် လုံလောက်သလား စစ်ပါ

**order အများအပြား** - စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် margin စစ်ပါ

**မအောင်မြင်မှု ကို တားခြင်း** - "ငွေ မလုံလောက်" အမှား ကို ရှောင်ပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: position မဖွင့်ခင် စစ်ခြင်း

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("အရောင်းအဝယ် လုပ်ဖို့ margin မလုံလောက်")
    return

# ဆက်လုပ်လို့ ရ
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### ဥပမာ 2: position အရွယ်အစား အများဆုံး တွက်ခြင်း

```python
free_margin = await sugar.get_free_margin()
# ယူဆ: lot 1 ကို margin 1000 လောက် လို
max_lots = free_margin / 1000

print(f"free margin:  ${free_margin:.2f}")
print(f"lot အများဆုံး:     {max_lots:.2f}")

# ပိုကောင်း: calculate_position_size() သုံး
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### ဥပမာ 3: margin အခြေအနေ စောင့်ကြည့်ခြင်း

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"equity:       ${equity:.2f}")
print(f"သုံးထားတဲ့ margin:  ${margin:.2f}")
print(f"free margin:  ${free_margin:.2f}")
print(f"margin level: {margin_level:.0f}%")

if free_margin < 500:
    print("သတိ: free margin နည်းနေ!")
```

---

## ဆက်စပ် မက်သဒ်

**margin နဲ့ ဆိုင်တဲ့ မက်သဒ်:**

* `get_margin()` - လက်ရှိ သုံးနေတဲ့ margin
* `get_equity()` - အကောင့် တန်ဖိုး စုစုပေါင်း
* `get_margin_level()` - margin level ရာခိုင်နှုန်း
* `calculate_required_margin()` - စီစဉ်ထားတဲ့ အရောင်းအဝယ် အတွက် margin တွက်ခြင်း
* `can_open_position()` - အရောင်းအဝယ် လုပ်လို့ ရသလား စစ်ခြင်း

**margin စစ်တဲ့ ပုံစံ:**
```python
# ကိုယ်တိုင် စစ်
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # အရောင်းအဝယ် လုပ်လို့ ရ
    pass

# ဒါမှမဟုတ် helper သုံး
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## အဖြစ်များတဲ့ အမှား

### 1) အရောင်းအဝယ် မလုပ်ခင် margin မစစ်ခြင်း

```python
# အမှား - margin မစစ်ဘဲ အရောင်းအဝယ်
ticket = await sugar.buy_market("EURUSD", 1.0)  # မအောင်မြင်နိုင်

# မှန် - free margin ကို အရင် စစ်
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # ခန့်မှန်း
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) ဟောင်းနေတဲ့ margin တန်ဖိုး ကို သုံးခြင်း

```python
# အမှား - တစ်ခါ စစ်ပြီး ပြန်သုံး
free_margin = await sugar.get_free_margin()
# ... နောက်မှ ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # margin ပြောင်းသွားနိုင်

# မှန် - အရောင်းအဝယ် တိုင်း မတိုင်ခင် စစ်
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## အကြံပြုချက်

1. **အမြဲ စစ်ပါ** - free margin မစစ်ဘဲ အရောင်းအဝယ် မလုပ်ပါနဲ့

2. **`calculate_required_margin()` သုံးပါ** - ခန့်မှန်း အကြမ်း ထက် ပိုတိကျတယ်

3. **အရန် ထားပါ** - free margin 100% မသုံးပါနဲ့ (20-30% လုံခြုံရေး ထားပါ)

4. **margin ပြောင်းတယ်** - free margin က ဈေး tick တိုင်း ပြောင်းတယ်

5. **`can_open_position()` သုံးပါ** - margin စစ်တာ နဲ့ တခြား စစ်ဆေးမှု တွေ ကို ပေါင်းထားတယ်

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_margin](get_margin.md) - သုံးနေတဲ့ margin ယူခြင်း
- [get_margin_level](get_margin_level.md) - margin level ရာခိုင်နှုန်း ယူခြင်း
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - အရောင်းအဝယ် တစ်ခု အတွက် လိုတဲ့ margin တွက်ခြင်း
