# အကောင့် အချက်အလက် ယူခြင်း (`get_account_info`)

> **Sugar မက်သဒ်:** အကောင့် အချက်အလက် အပြည့် ကို စီထားတဲ့ dataclass အဖြစ် ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_account_info()`
* **ပြန်လာတဲ့ တန်ဖိုး:** အကွက် 10 ခု ပါတဲ့ `AccountInfo` dataclass
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | အကောင့် အချက်အလက် အပြည့် |

**AccountInfo အကွက်:**

- `login` (int) - အကောင့် နံပါတ်
- `balance` (float) - အကောင့် balance
- `equity` (float) - လက်ရှိ equity
- `profit` (float) - floating အမြတ်/အရှုံး
- `margin` (float) - သုံးနေတဲ့ margin
- `free_margin` (float) - free margin
- `margin_level` (float) - margin level %
- `leverage` (int) - အကောင့် leverage
- `currency` (str) - အကောင့် ငွေကြေး
- `company` (str) - broker အမည်

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** အကောင့် ဒေတာ အားလုံး ကို တစ်ခါတည်း ယူတဲ့ မက်သဒ် တစ်ခု။
* **ဘာလို့ လိုသလဲ:** မက်သဒ် 10+ ခွဲခေါ်တာထက် ပိုထိရောက်တယ်။
* **အားသာချက်:** တောင်းဆိုမှု အများကြီး အစား API ခေါ်ဆိုမှု တစ်ခု။

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_account_info()
    ↓ calls
MT5Service.get_account_summary()
    ↓ calls multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ gRPC protobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** service ကို ခေါ်ပြီး ရလဒ် ကို AccountInfo dataclass နဲ့ အုပ်တယ်
2. **Service အလွှာ:** အတွင်းပိုင်း gRPC ခေါ်ဆိုမှု 5 ခု လုပ်ပြီး AccountSummary ပြန်တယ်
3. **Account အလွှာ:** account_summary() နဲ့ account_info_double() 4 ခု ကို ပေါင်းတယ်
4. **ရလဒ်:** dataclass တစ်ခုထဲမှာ အကောင့် အခြေအနေ အပြည့်အစုံ

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## ဘယ်အချိန် သုံးမလဲ

**အကောင့် ဒက်ရှ်ဘုတ်** - အကောင့် တိုင်းတာချက် အားလုံး ပြပါ

**အန္တရာယ် စစ်ခြင်း** - ပါရာမီတာ အများအပြား ကို တစ်ခါတည်း စစ်ပါ

**မှတ်တမ်း** - အကောင့် အခြေအနေ အပြည့် ကို မှတ်ပါ

**ဆုံးဖြတ်ချက်** - အရောင်းအဝယ် ဆုံးဖြတ်ချက် အတွက် ဒေတာ အားလုံး ယူပါ

**ထိရောက်မှု** - တစ်ခုချင်း ခေါ်ဆိုမှု အများအပြား ကို အစားထိုးပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: အကောင့် ဒေတာ အားလုံး တစ်ခါတည်း ယူခြင်း

```python
info = await sugar.get_account_info()

print(f"အကောင့်:      {info.login}")
print(f"balance:      ${info.balance:.2f}")
print(f"equity:       ${info.equity:.2f}")
print(f"အမြတ်:       ${info.profit:+.2f}")
print(f"free margin:  ${info.free_margin:.2f}")
print(f"margin level: {info.margin_level:.2f}%")
print(f"leverage:     1:{info.leverage}")
print(f"ငွေကြေး:     {info.currency}")
```

---

### ဥပမာ 2: ထိရောက်တဲ့ နည်း နဲ့ မထိရောက်တဲ့ နည်း

```python
# မထိရောက် - ခေါ်တာ ၆ ကြိမ် ခွဲ
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# ထိရောက် - တစ်ခါ ခေါ်ရင် အကုန် ရ
info = await sugar.get_account_info()
# သုံးပုံ: info.balance, info.equity, info.margin စသဖြင့်
```

---

### ဥပမာ 3: အကောင့် အခြေအနေ စစ်ချက် အပြည့်

```python
info = await sugar.get_account_info()

print("=" * 50)
print("အကောင့် ကျန်းမာရေး အစီရင်ခံစာ")
print("=" * 50)
print(f"broker:        {info.company}")
print(f"အကောင့်:       {info.login}")
print(f"ငွေကြေး:      {info.currency}")
print(f"leverage:      1:{info.leverage}")
print("-" * 50)
print(f"balance:       ${info.balance:>12,.2f}")
print(f"equity:        ${info.equity:>12,.2f}")
print(f"အမြတ်/အရှုံး:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"သုံးထားတဲ့ margin:   ${info.margin:>12,.2f}")
print(f"free margin:   ${info.free_margin:>12,.2f}")
print(f"margin level:  {info.margin_level:>11.2f}%")
print("=" * 50)

# ကျန်းမာရေး အကဲဖြတ်
if info.margin_level < 100:
    status = "အရေးကြီး"
elif info.margin_level < 200:
    status = "သတိ"
elif info.free_margin < 100:
    status = "margin နည်း"
else:
    status = "ကျန်းမာ"

print(f"အခြေအနေ: {status}")
```

---

## ဆက်စပ် မက်သဒ်

**တစ်ခုချင်း ယူတဲ့ မက်သဒ် (ပိုနှေး):**

* `get_balance()` - balance ပဲ
* `get_equity()` - equity ပဲ
* `get_margin()` - margin ပဲ
* `get_free_margin()` - free margin ပဲ
* `get_margin_level()` - margin level ပဲ
* `get_floating_profit()` - floating အမြတ်/အရှုံး ပဲ

**ကောင်းတဲ့ အလေ့အကျင့်:**

```python
# တန်ဖိုး 1-2 ခု ပဲ လိုရင်:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# တန်ဖိုး 3 ခု နဲ့ အထက် လိုရင်:
info = await sugar.get_account_info()
# info.balance, info.equity, info.margin စသဖြင့် သုံး
```

---

## အဖြစ်များတဲ့ အမှား

### 1) တစ်ခါ နဲ့ လုံရင် အကြိမ်ကြိမ် ခေါ်ခြင်း

```python
# အမှား - ဖြုန်းတယ်
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# gRPC အသွားအပြန် ၄ ကြိမ် ခွဲ!

# မှန် - ထိရောက်
info = await sugar.get_account_info()
# တစ်ခါ ခေါ်၊ field အားလုံး သုံး
```

### 2) dataclass ကို မှန်အောင် မသုံးခြင်း

```python
# အမှား - ရှိပြီးသား ကို ပြန်ဆောက်
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# info ကို တိုက်ရိုက် သုံး

# မှန် - dataclass ကို ရှိတဲ့အတိုင်း သုံး
info = await sugar.get_account_info()
print(f"balance: ${info.balance:.2f}")
print(f"equity: ${info.equity:.2f}")
```

---

## အကြံပြုချက်

1. **ဒက်ရှ်ဘုတ် အတွက် သုံးပါ** - အကောင့် အခြေအနေ အပြည့် ပြဖို့ ကိုက်တယ်

2. **ထိရောက်ဖို့ သိမ်းထားပါ** - အကွက် အများအပြား လိုရင် တစ်ခါ ခေါ်ပြီး ပြန်သုံးပါ

3. **dataclass အားသာချက်** - type hint၊ IDE မှာ အလိုအလျောက် ဖြည့်ပေးခြင်း

4. **margin အခြေအနေ စစ်ပါ** - အန္တရာယ် စောင့်ကြည့်ဖို့ `margin_level` နဲ့ `free_margin` သုံးပါ

5. **တစ်ခါတည်း ခေါ်တဲ့ အားသာချက်** - တစ်ခုချင်း မက်သဒ် အကြိမ်ကြိမ် ခေါ်တာထက် ပိုထိရောက်တယ်

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_balance](get_balance.md) - လက်ရှိ အကောင့် balance ယူခြင်း
- [get_equity](get_equity.md) - equity ယူခြင်း (balance + floating အမြတ်/အရှုံး)
- [get_margin](get_margin.md) - သုံးနေတဲ့ margin ယူခြင်း
