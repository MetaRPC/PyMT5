# အကောင့် balance ယူခြင်း (`get_balance`)

> **Sugar မက်သဒ်:** လက်ရှိ အကောင့် balance ကို တစ်ကြောင်းတည်း ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_balance()`
* **ပြန်လာတဲ့ တန်ဖိုး:** လက်ရှိ balance `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_balance(self) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `balance` | `float` | လက်ရှိ အကောင့် balance |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** အကောင့် balance ကို ယူတယ် — ဖွင့်ထားတဲ့ position ကို မထည့်သေးတဲ့ ငွေ။
* **ဘာလို့ လိုသလဲ:** ရတဲ့ ငွေ စစ်ဖို့၊ အန္တရာယ် ပမာဏ တွက်ဖို့၊ အရောင်းအဝယ် မလုပ်ခင် စစ်ဖို့။
* **အမြန် စစ်ချက်:** balance <= equity (equity ထဲမှာ floating အမြတ်/အရှုံး ပါတယ်)။

---

## ⚡ အတွင်းပိုင်း

ဒီ မက်သဒ် က အလွှာ သုံးခု ဖွဲ့စည်းပုံ ကို လက်တွေ့ ပြတယ်:

```
MT5Sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
AccountHelperService.AccountSummary()
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** ပါရာမီတာ မပါတဲ့ ရိုးရှင်း async မက်သဒ်
2. **Service အလွှာ:** `account_summary()` ကို ခေါ်ပြီး AccountSummary dataclass ထဲက `balance` အကွက် ကို ထုတ်တယ်
3. **Account အလွှာ:** MT5 terminal ဆီ gRPC ခေါ်ပြီး protobuf Data object ပြန်တယ်
4. **ရလဒ်:** သုံးလို့ရတဲ့ float တန်ဖိုး

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:386`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ဘယ်အချိန် သုံးမလဲ

**အရောင်းအဝယ် မလုပ်ခင်** - ငွေ လုံလောက်သလား စစ်ပါ

**အန္တရာယ် တွက်ချက်** - balance အပေါ် မူတည်ပြီး position အရွယ်အစား တွက်ပါ

**စောင့်ကြည့်ခြင်း** - အကောင့် တန်ဖိုး ကို ကြည့်ပါ

**အစီရင်ခံချက်** - အကောင့် အစီရင်ခံစာ ထုတ်ပါ

**စစ်ဆေးခြင်း** - အရောင်းအဝယ် အတွက် ငွေ လုံလောက်သလား စစ်ပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ သုံးပုံ

```python
balance = await sugar.get_balance()
print(f"balance: ${balance:.2f}")
# Output: balance: $10000.00
```

---

### ဥပမာ 2: အရောင်းအဝယ် မလုပ်ခင် စစ်ခြင်း

```python
balance = await sugar.get_balance()

if balance < 1000:
    print("အရောင်းအဝယ် လုပ်ဖို့ balance မလုံလောက်")
    return

print("balance လုံလောက်တယ် - အရောင်းအဝယ် ဆက်လုပ်မယ်")
```

---

### ဥပမာ 3: အန္တရာယ် ပမာဏ တွက်ခြင်း

```python
balance = await sugar.get_balance()
risk_percent = 2.0

risk_amount = balance * risk_percent / 100.0

print(f"balance:     ${balance:.2f}")
print(f"အန္တရာယ် (2%):   ${risk_amount:.2f}")

# ပိုကောင်း: calculate_position_size() သုံး
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent, 50)
print(f"lot အရွယ်:    {lot_size:.2f}")
```

---

## ဆက်စပ် မက်သဒ်

**balance နဲ့ ဆိုင်တဲ့ တခြား မက်သဒ်:**

* `get_equity()` - balance + floating အမြတ်/အရှုံး
* `get_margin()` - သုံးနေတဲ့ margin
* `get_free_margin()` - အရောင်းအဝယ် အတွက် သုံးလို့ရတဲ့ margin
* `get_floating_profit()` - လက်ရှိ floating အမြတ်/အရှုံး
* `get_account_info()` - အကောင့် ဒေတာ အားလုံး တစ်ခါတည်း

**အကြံပြု ပုံစံ:**

```python
# get_balance, get_equity စသဖြင့် သီးသန့် မခေါ်ဘဲ:
account_info = await sugar.get_account_info()
# အခု balance, equity, margin, free_margin, profit စသဖြင့် ရပြီ
```

---

## အဖြစ်များတဲ့ အမှား

### 1) balance နဲ့ equity ကို ရောခြင်း

```python
# အမှား - equity လိုတာ ကို balance သုံးနေ
balance = await sugar.get_balance()  # ဖွင့်ထားတဲ့ position မပါ!

# မှန် - အကောင့် တန်ဖိုး စုစုပေါင်း အတွက် equity သုံး
equity = await sugar.get_equity()  # ဖွင့်ထားတဲ့ အမြတ်/အရှုံး ပါ
```

### 2) await မသုံးခြင်း

```python
# အမှား - await မေ့
balance = sugar.get_balance()  # float မဟုတ်၊ coroutine ပြန်တယ်

# မှန် - async မက်သဒ် ကို အမြဲ await လုပ်
balance = await sugar.get_balance()
```

---

## အကြံပြုချက်

1. **`get_account_info()` သုံးပါ** - မက်သဒ် အများအပြား ခေါ်တာထက် ပိုထိရောက်တယ်

2. **အန္တရာယ် တွက်ဖို့ balance** - position အရွယ်အစား အတွက် balance သုံးပါ (equity မဟုတ်)

3. **အရောင်းအဝယ် မလုပ်ခင် စစ်ပါ** - balance လုံလောက်သလား အမြဲ ကြည့်ပါ

4. **ပြောင်းလဲမှု ကို ကြည့်ပါ** - ရလဒ် တိုင်းဖို့ balance ကို စောင့်ကြည့်ပါ

5. **equity က တကယ့် တန်ဖိုး** - balance က အတိတ်၊ equity က လက်ရှိ

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_equity](get_equity.md) - equity ယူခြင်း (balance + floating အမြတ်/အရှုံး)
- [get_account_info](get_account_info.md) - အကောင့် ဒေတာ အားလုံး တစ်ခါတည်း ယူခြင်း
