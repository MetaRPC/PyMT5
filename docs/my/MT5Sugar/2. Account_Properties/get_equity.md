# အကောင့် equity ယူခြင်း (`get_equity`)

> **Sugar မက်သဒ်:** လက်ရှိ equity (balance + floating အမြတ်/အရှုံး) ကို တစ်ကြောင်းတည်း ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_equity()`
* **ပြန်လာတဲ့ တန်ဖိုး:** လက်ရှိ equity `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_equity(self) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `equity` | `float` | လက်ရှိ equity (balance + floating အမြတ်) |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** ဖွင့်ထားတဲ့ position ရဲ့ floating အမြတ်/အရှုံး အပါအဝင် လက်ရှိ အကောင့် တန်ဖိုး။
* **ဘာလို့ လိုသလဲ:** ချက်ချင်း ရောက်လာတဲ့ အကောင့် တန်ဖိုး၊ margin level တွက်ချက်၊ အန္တရာယ် စီမံမှု။
* **ပုံသေနည်း:** equity = balance + floating အမြတ် - floating အရှုံး

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_equity()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** equity အကွက် ကို ထုတ်တဲ့ ရိုးရှင်း async မက်သဒ်
2. **Service အလွှာ:** AccountSummary dataclass ပြန်တယ်
3. **Account အလွှာ:** terminal ဆီ gRPC ခေါ်တယ်
4. **ရလဒ်:** balance + ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ အမြတ်/အရှုံး

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:396`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ဘယ်အချိန် သုံးမလဲ

**အန္တရာယ် စီမံမှု** - margin level နဲ့ သုံးလို့ရတဲ့ ငွေ တွက်ပါ

**position စောင့်ကြည့်ခြင်း** - ချက်ချင်း ရောက်လာတဲ့ အကောင့် တန်ဖိုး ကို ကြည့်ပါ

**stop-out မဖြစ်အောင်** - margin call မဖြစ်အောင် equity ကို စောင့်ကြည့်ပါ

**ရလဒ် ကြည့်ခြင်း** - ဖွင့်ထားတဲ့ အရောင်းအဝယ် အပါအဝင် အကောင့် တန်ဖိုး စုစုပေါင်း ကြည့်ပါ

**အရောင်းအဝယ် မလုပ်ခင်** - position အသစ် အတွက် equity လုံလောက်သလား စစ်ပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ သုံးပုံ

```python
equity = await sugar.get_equity()
print(f"equity: ${equity:.2f}")
# Output: equity: $10250.50
```

---

### ဥပမာ 2: balance နဲ့ equity ယှဉ်ခြင်း

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = equity - balance

print(f"balance:      ${balance:.2f}")
print(f"equity:       ${equity:.2f}")
print(f"floating P/L: ${floating_pl:+.2f}")

# Output:
# balance:      $10000.00
# equity:       $10250.50
# floating P/L: +$250.50
```

---

### ဥပမာ 3: margin level စောင့်ကြည့်ခြင်း

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"equity:        ${equity:.2f}")
    print(f"margin:        ${margin:.2f}")
    print(f"margin level:  {margin_level:.2f}%")

    if margin_level < 100:
        print("သတိ: margin level နိမ့်နေ!")
```

---

## ဆက်စပ် မက်သဒ်

**အကောင့် တန်ဖိုး မက်သဒ်:**

* `get_balance()` - ဖွင့်ထားတဲ့ position မပါတဲ့ balance
* `get_floating_profit()` - ဖွင့်ထားတဲ့ position ရဲ့ အမြတ်/အရှုံး ပဲ
* `get_margin()` - သုံးနေတဲ့ margin
* `get_margin_level()` - margin level ရာခိုင်နှုန်း
* `get_account_info()` - အကောင့် ဒေတာ အားလုံး တစ်ခါတည်း

**အဓိက ကွာခြားချက်:**
```python
# balance: အစ ငွေ + ပိတ်ပြီးသား အရောင်းအဝယ်
balance = await sugar.get_balance()

# equity: balance + floating P/L (တကယ့် အခြေအနေ)
equity = await sugar.get_equity()

# ကွာခြားချက် က ဖွင့်ထားတဲ့ position အမြတ်/အရှုံး
floating = equity - balance
```

---

## အဖြစ်များတဲ့ အမှား

### 1) margin စစ်ဖို့ equity အစား balance သုံးခြင်း

```python
# အမှား - balance က ဖွင့်ထားတဲ့ position ကို မပြ
balance = await sugar.get_balance()
if balance < 1000:
    print("ငွေ နည်းနေ")  # မှားနိုင်

# မှန် - equity က အကောင့် တန်ဖိုး အမှန် ပြ
equity = await sugar.get_equity()
if equity < 1000:
    print("ငွေ နည်းနေ")  # မှန်တဲ့ စစ်ချက်
```

### 2) floating အရှုံး ကို မထည့်တွက်ခြင်း

```python
# အမှား - balance ပဲ စစ်
balance = await sugar.get_balance()
print(f"ကျွန်တော့် မှာ ${balance:.2f} ရှိ")  # position ရှုံးနေရင် လွဲနိုင်

# မှန် - တကယ့် အခြေအနေ အတွက် equity စစ်
equity = await sugar.get_equity()
print(f"တကယ့် တန်ဖိုး: ${equity:.2f}")  # တကယ့် အခြေအနေ ပြ
```

---

## အကြံပြုချက်

1. **equity က တကယ့် တန်ဖိုး** - လက်ရှိ အကောင့် တန်ဖိုး အတွက် equity ကို အမြဲ သုံးပါ

2. **margin level ပုံသေနည်း** - (equity / margin) * 100

3. **stop-out စောင့်ကြည့်ပါ** - margin level က မျဉ်းအောက် ရောက်ရင် broker က position ပိတ်တယ် (ပုံမှန် 20-50%)

4. **`get_account_info()` သုံးပါ** - equity၊ balance၊ margin ကို တစ်ခါတည်း ယူပါ

5. **equity ပြောင်းလဲမှု ကို ကြည့်ပါ** - ရလဒ် တိုင်းဖို့ equity ကို အချိန်အလိုက် စောင့်ကြည့်ပါ

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_balance](get_balance.md) - လက်ရှိ အကောင့် balance ယူခြင်း
- [get_floating_profit](get_floating_profit.md) - လက်ရှိ floating အမြတ်/အရှုံး ယူခြင်း
- [get_margin_level](get_margin_level.md) - margin level ရာခိုင်နှုန်း ယူခြင်း
