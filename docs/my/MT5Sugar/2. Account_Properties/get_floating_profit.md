# floating အမြတ်/အရှုံး ယူခြင်း (`get_floating_profit`)

> **Sugar မက်သဒ်:** ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး စုစုပေါင်း ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_floating_profit()`
* **ပြန်လာတဲ့ တန်ဖိုး:** floating အမြတ်/အရှုံး `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `profit` | `float` | floating အမြတ် စုစုပေါင်း (အပေါင်း) ဒါမှမဟုတ် အရှုံး (အနုတ်) |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး စုစုပေါင်း။
* **ဘာလို့ လိုသလဲ:** position မပိတ်ဘဲ ချက်ချင်း ရောက်လာတဲ့ ရလဒ် ကို ကြည့်ဖို့။
* **ပုံသေနည်း:** floating အမြတ်/အရှုံး = equity - balance

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_floating_profit()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** ACCOUNT_PROFIT ကိန်းသေ နဲ့ service ကို ခေါ်တယ်
2. **Service အလွှာ:** account ကနေ profit property ကို တောင်းတယ်
3. **Account အလွှာ:** terminal ဆီ gRPC ခေါ်တယ်
4. **ရလဒ်:** ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ အမြတ်/အရှုံး စုစုပေါင်း၊ tick တိုင်း ပြောင်းတယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ဘယ်အချိန် သုံးမလဲ

**ရလဒ် ကြည့်ခြင်း** - မပိတ်ဘဲ အမြတ် ကို စောင့်ကြည့်ပါ

**အန္တရာယ် စီမံမှု** - အရှုံး က ကန့်သတ် ကျော်သလား စစ်ပါ

**အမြတ် ယူမယ့် ဆုံးဖြတ်ချက်** - အမြတ် ရနေတဲ့ position ဘယ်အချိန် ပိတ်မလဲ ဆုံးဖြတ်ပါ

**SL စောင့်ကြည့်ခြင်း** - အရှုံး လက်ခံနိုင်သေးသလား ကြည့်ပါ

**ဒက်ရှ်ဘုတ် ပြခြင်း** - ချက်ချင်း ရောက်လာတဲ့ အကောင့် အမြတ်/အရှုံး ကို ပြပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: floating အမြတ်/အရှုံး အခြေခံ စစ်ခြင်း

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"အမြတ်: +${profit:.2f}")
else:
    print(f"အရှုံး: ${profit:.2f}")

# Output: အမြတ်: +$125.50
```

---

### ဥပမာ 2: balance နဲ့ ရလဒ် ယှဉ်ခြင်း

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# စစ်: equity က balance + floating_pl နဲ့ တူရမယ်
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"အစ balance: ${balance:.2f}")
print(f"floating P/L:     ${floating_pl:+.2f}")
print(f"လက်ရှိ equity:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"အမြတ်နှုန်း:           {profit_percent:+.2f}%")
```

---

### ဥပမာ 3: အန္တရာယ် စီမံမှု — အရှုံး ကန့်သတ် ကျော်ရင် ပိတ်ခြင်း

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"balance:      ${balance:.2f}")
print(f"floating P/L: ${floating_pl:+.2f}")
print(f"အရှုံး အများဆုံး:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("အရှုံး ကန့်သတ် ကျော်ပြီ - position အားလုံး ပိတ်မယ်")
    await sugar.close_all_positions()
```

---

## ဆက်စပ် မက်သဒ်

**အမြတ်/အရှုံး ကြည့်တဲ့ မက်သဒ်:**

* `get_balance()` - မူလ ငွေ + ပိတ်ပြီးသား အရောင်းအဝယ်
* `get_equity()` - balance + floating အမြတ်/အရှုံး
* `get_total_profit()` - `get_floating_profit()` ရဲ့ အမည်တူ
* `get_profit_by_symbol()` - symbol တစ်ခု အတွက် အမြတ်/အရှုံး
* `get_profit()` - ကာလ တစ်ခု အတွက် အရင် အမြတ်

**အမြတ်/အရှုံး ဆက်စပ်ပုံ:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# ဒါတွေ အတူတူ
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## အဖြစ်များတဲ့ အမှား

### 1) floating အမြတ် နဲ့ ပိတ်ပြီးရတဲ့ အမြတ် ကို ရောခြင်း

```python
# အမှား - floating အမြတ် က ပိတ်ပြီး မဟုတ်သေး
floating_pl = await sugar.get_floating_profit()
print(f"ကျွန်တော် ${floating_pl:.2f} ရထားတယ်")  # မပိတ်ရသေး

# မှန် - position ပိတ်မှ ပဲ
balance_before = await sugar.get_balance()
# ... position ပိတ် ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"ပိတ်ပြီး အမြတ်: ${realized_profit:.2f}")
```

### 2) အနုတ် တန်ဖိုး ကို မကိုင်တွယ်ခြင်း

```python
# အမှား - အမြတ် က အမြဲ အပေါင်း လို့ ယူထား
profit = await sugar.get_floating_profit()
print(f"အမြတ်: ${profit:.2f}")  # အနှုတ် ဆိုရင် ရှုပ်နိုင်

# မှန် - အပေါင်းအနုတ် ကို ရှင်းရှင်း ပြ
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"အမြတ်: +${profit:.2f}")
else:
    print(f"အရှုံး: ${profit:.2f}")
```

---

## အကြံပြုချက်

1. **ချက်ချင်း ရောက်လာတဲ့ အတိုင်း ပြောင်းတယ်** - floating အမြတ်/အရှုံး က ဈေး tick တိုင်း ပြောင်းတယ်

2. **မပိတ်ရသေးရင် အမြတ် တကယ် မရသေးဘူး** - မပိတ်ခင် floating အမြတ် ပျောက်နိုင်တယ်

3. **စောင့်ကြည့်ဖို့ သုံးပါ** - ကြည့်လို့ရပေမယ့် ဆုံးဖြတ်ချက် အတွက် အပြည့် မမှီပါနဲ့

4. **equity ပုံသေနည်း** - equity = balance + floating အမြတ်/အရှုံး (အမြဲ)

5. **symbol တစ်ခုချင်း ကြည့်ပါ** - symbol တစ်ခုစီ အတွက် `get_profit_by_symbol()` သုံးပါ

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_equity](get_equity.md) - equity ယူခြင်း (balance + floating အမြတ်/အရှုံး)
- [get_balance](get_balance.md) - လက်ရှိ အကောင့် balance ယူခြင်း
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - symbol တစ်ခု အတွက် အမြတ် ယူခြင်း
