# margin level ယူခြင်း (`get_margin_level`)

> **Sugar မက်သဒ်:** margin level ရာခိုင်နှုန်း (equity / margin × 100) ကို တစ်ကြောင်းတည်း ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_margin_level()`
* **ပြန်လာတဲ့ တန်ဖိုး:** margin level `float` (ရာခိုင်နှုန်း)
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ ထည့်သွင်းချက် / ပြန်လာတဲ့ တန်ဖိုး

| ထည့်သွင်းချက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| *မရှိ* | - | ပါရာမီတာ မလိုပါ |

| ပြန်လာတဲ့ တန်ဖိုး | အမျိုးအစား | ဖော်ပြချက် |
|--------|------|-------------|
| `margin_level` | `float` | margin level ရာခိုင်နှုန်း |

---

## 🏛️ အဓိက အချက်

* **ဘာလဲ:** သုံးနေတဲ့ margin နဲ့ equity အချိုး ကို ရာခိုင်နှုန်း နဲ့ ပြတာ။
* **ဘာလို့ လိုသလဲ:** အကောင့် အခြေအနေ စောင့်ကြည့်ပြီး margin call ကို ရှောင်ဖို့။
* **ပုံသေနည်း:** margin level = (equity / သုံးနေတဲ့ margin) × 100

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_margin_level()
    ↓ calls
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ calls
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ gRPC protobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ MT5 Terminal
```

**ဘာဖြစ်သလဲ:**

1. **Sugar အလွှာ:** ACCOUNT_MARGIN_LEVEL ကိန်းသေ နဲ့ service ကို ခေါ်တယ်
2. **Service အလွှာ:** margin level property ကို တောင်းတယ်
3. **Account အလွှာ:** terminal ဆီ gRPC ခေါ်တယ်
4. **ရလဒ်:** MT5 က ကြိုတွက်ထားတဲ့ margin level

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## ဘယ်အချိန် သုံးမလဲ

**အန္တရာယ် စောင့်ကြည့်ခြင်း** - အကောင့် လုံခြုံမှု ကို ဆက်တိုက် စစ်ပါ

**stop-out မဖြစ်အောင်** - position ကို အလိုအလျောက် ပိတ်ခံရတာ ရှောင်ပါ

**position စီမံခြင်း** - ဘယ်အချိန် ပိတ်မလဲ၊ လျှော့မလဲ ဆုံးဖြတ်ပါ

**အရောင်းအဝယ် ကန့်သတ်ချက်** - margin level အနည်းဆုံး မျဉ်း ချမှတ်ပါ

**အလိုအလျောက် စနစ်** - အဆင့် အလိုက် သတိပေးချက် ဒါမှမဟုတ် လုပ်ဆောင်ချက် ခေါ်ပါ

---

## 🔗 ဥပမာ

### ဥပမာ 1: margin level အခြေခံ စစ်ခြင်း

```python
margin_level = await sugar.get_margin_level()
print(f"margin level: {margin_level:.2f}%")

if margin_level < 200:
    print("သတိ: margin level နိမ့်နေ")
# Output: margin level: 450.00%
```

---

### ဥပမာ 2: အန္တရာယ် ကြည့်ပြီး position စီမံခြင်း

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("အရေးကြီး: stop-out နီးပြီ!")
    # ရှုံးနေတဲ့ position ပိတ်
    await sugar.close_all_positions()
elif margin_level < 200:
    print("သတိ: အန္တရာယ် လျှော့ပါ")
    # position 50% ပိတ်
elif margin_level > 500:
    print("အရောင်းအဝယ် လုပ်လို့ လုံခြုံတယ်")
```

---

### ဥပမာ 3: margin ဒက်ရှ်ဘုတ် အပြည့်

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("margin ကျန်းမာရေး ဒက်ရှ်ဘုတ်")
print("=" * 40)
print(f"equity:        ${equity:>10,.2f}")
print(f"သုံးထားတဲ့ margin:   ${margin:>10,.2f}")
print(f"free margin:   ${free_margin:>10,.2f}")
print(f"margin level:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "အန္တရာယ်"
elif margin_level < 200:
    status = "သတိ"
else:
    status = "ကျန်းမာ"

print(f"အခြေအနေ: {status}")
```

---

## ဆက်စပ် မက်သဒ်

**margin စစ်တဲ့ မက်သဒ်:**

* `get_equity()` - အကောင့် တန်ဖိုး စုစုပေါင်း
* `get_margin()` - သုံးနေတဲ့ margin
* `get_free_margin()` - သုံးလို့ရတဲ့ margin
* `get_balance()` - အကောင့် balance
* `get_account_info()` - အကောင့် ဒေတာ အားလုံး တစ်ခါတည်း

**margin level ကို နားလည်ခြင်း:**
```python
# ကိုယ်တိုင် တွက်
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# ဒါမှမဟုတ် MT5 က တိုက်ရိုက် ယူ
margin_level = await sugar.get_margin_level()

# နှစ်ခုလုံး တူရမယ်
```

---

## အဖြစ်များတဲ့ အမှား

### 1) margin level မျဉ်း ကို နားမလည်ခြင်း

```python
# အမှား - broker ကန့်သတ် ကို မသိ
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("position ပိတ်ဖို့ လိုတယ်")  # နောက်ကျပြီ

# မှန် - စောစော လုပ်
if margin_level < 200:
    print("အန္တရာယ် ကို အခု လျှော့")
elif margin_level < 100:
    print("အရေးကြီး: position ကို ချက်ချင်း ပိတ်")
```

### 2) margin သုည ဖြစ်တာ ကို လျစ်လျူရှုခြင်း

```python
# အမှား - position မရှိရင် သုည နဲ့ စား
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # margin = 0 ဆို အမှား

# မှန် - get_margin_level() သုံး၊ ဒါမှမဟုတ် အရင် စစ်
margin_level = await sugar.get_margin_level()
# ဒါမှမဟုတ် စစ်ပြီး ကိုယ်တိုင် တွက်:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## အကြံပြုချက်

1. **broker မျဉ်း** - ပုံမှန် stop-out အဆင့်: 20-50%၊ margin call: 80-100%

2. **ဆက်တိုက် စောင့်ကြည့်ပါ** - live အရောင်းအဝယ် မှာ မိနစ် အနည်းငယ် တစ်ခါ စစ်ပါ

3. **သတိပေးချက် ထားပါ** - 200%၊ 150%၊ 100% မှာ သတိပေးပါ

4. **စောစော လုပ်ပါ** - margin call ကို မစောင့်ပါနဲ့။ 200% မှာ position လျှော့ပါ

5. **သုည = position မရှိ** - ဖွင့်ထားတဲ့ position မရှိရင် margin level က 0

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_margin](get_margin.md) - သုံးနေတဲ့ margin ယူခြင်း
- [get_free_margin](get_free_margin.md) - အရောင်းအဝယ် အတွက် သုံးလို့ရတဲ့ margin ယူခြင်း
- [get_equity](get_equity.md) - equity ယူခြင်း (balance + floating အမြတ်/အရှုံး)
