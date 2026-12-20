# balance property (`balance`)

> **async property:** `get_balance()` အတွက် တခြား ရေးပုံ။

**API အချက်အလက်:**

* **property:** `await sugar.balance`
* **ပြန်လာတဲ့ တန်ဖိုး:** လက်ရှိ balance `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## property လက်မှတ်

```python
@property
async def balance(self) -> float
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

* **ဘာလဲ:** balance ယူဖို့ Python property ရေးပုံ။
* **ဘာလို့ သုံးသလဲ:** `get_balance()` ထက် ပိုသန့်၊ ပို Pythonic တဲ့ ရေးပုံ။
* **ကွာခြားချက်:** `await sugar.balance` နဲ့ `await sugar.get_balance()` — နှစ်ခုလုံး အတူတူ။

---

## ⚡ အတွင်းပိုင်း

```
await sugar.balance
    ↓ internally calls
sugar.get_balance()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls
MT5Account.account_summary()
    ↓ gRPC protobuf
MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **property:** `get_balance()` မက်သဒ် ဆီ ပို့တယ်
2. **ကွင်းဆက် အတူတူ:** `get_balance()` ကို တိုက်ရိုက် ခေါ်တာ နဲ့ တူတယ်

**ဆက်စပ် ဖိုင်:**
- Sugar: `src/pymt5/mt5_sugar.py:451`

---

## ဘယ်အချိန် သုံးမလဲ

**ပိုသန့်တဲ့ ရေးပုံ** - property ပုံစံ ကြိုက်ရင်

**အမြန် ယူခြင်း** - balance စစ်ဖို့ ကုဒ် ပိုတိုချင်ရင်

**Pythonic ကုဒ်** - Python ရေးပုံ ပိုသဘာဝကျချင်ရင်

---

## 🔗 ဥပမာ

### ဥပမာ 1: property နဲ့ မက်သဒ် ရေးပုံ

```python
# property သုံး (ပိုရှင်း)
balance = await sugar.balance
print(f"balance: ${balance:.2f}")

# မက်သဒ် သုံး (ရိုးရိုး)
balance = await sugar.get_balance()
print(f"balance: ${balance:.2f}")

# နှစ်ခုလုံး အတူတူ
```

---

### ဥပမာ 2: ဖော်ပြချက် ထဲမှာ သုံးခြင်း

```python
# property ရေးပုံ က ပိုရှင်း
if await sugar.balance < 1000:
    print("balance နိမ့်နေ")

# method ရေးပုံ နဲ့ ယှဉ်
if await sugar.get_balance() < 1000:
    print("balance နိမ့်နေ")
```

---

### ဥပမာ 3: property အများအပြား အတူ

```python
# property နဲ့ ပိုရှင်း
balance = await sugar.balance
equity = await sugar.equity
profit = await sugar.profit

print(f"balance: ${balance:.2f}")
print(f"equity:  ${equity:.2f}")
print(f"အမြတ်:  ${profit:+.2f}")
```

---

## ဆက်စပ် property

**တခြား async property:**

* `equity` - လက်ရှိ equity
* `margin` - သုံးနေတဲ့ margin
* `free_margin` - free margin
* `margin_level` - margin level %
* `profit` - floating အမြတ်/အရှုံး

**ညီမျှတဲ့ မက်သဒ်:**

* `get_balance()` - ရလဒ် အတူတူ၊ ရေးပုံ ကွဲတယ်
* `get_account_info()` - အကောင့် ဒေတာ အားလုံး တစ်ခါတည်း

---

## အဖြစ်များတဲ့ အမှား

### 1) await မေ့ခြင်း

```python
# အမှား - await ပျောက်နေ
balance = sugar.balance  # coroutine ပြန်တယ်!

# မှန် - property ကို အမြဲ await လုပ်
balance = await sugar.balance
```

### 2) property ကို တန်ဖိုး သတ်မှတ်ဖို့ ကြိုးစားခြင်း

```python
# အမှား - property က ဖတ်ဖို့ ပဲ
sugar.balance = 10000  # မရ

# property က ဖတ်ဖို့ ပဲ
balance = await sugar.balance  # မှန်
```

---

## အကြံပြုချက်

1. **ကိုယ့်ပုံစံ ရွေးပါ** - property နဲ့ မက်သဒ် နှစ်မျိုးလုံး အတူတူ အလုပ်လုပ်တယ်

2. **async အတိုင်းပဲ** - မက်သဒ် လို property ကို await လုပ်ရတယ်

3. **ဖတ်ရန်သာ** - property ကနေ တန်ဖိုး မသတ်မှတ်နိုင်ဘူး

4. **IDE** - property တွေ အလိုအလျောက် ဖြည့်တဲ့ စာရင်း မှာ ပေါ်တယ်

5. **`get_account_info()` သုံးပါ** - တန်ဖိုး အများအပြား အတွက် ပိုထိရောက်တယ်

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_balance](get_balance.md) - balance ကို မက်သဒ် ပုံစံ နဲ့ ယူခြင်း
- [get_equity](get_equity.md) - equity ယူခြင်း (balance + floating အမြတ်/အရှုံး)
