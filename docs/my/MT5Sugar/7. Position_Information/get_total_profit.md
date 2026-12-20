# floating အမြတ်/အရှုံး စုစုပေါင်း (`get_total_profit`)

> **Sugar မက်သဒ်:** ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး စုစုပေါင်း ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_total_profit()`
* **ပြန်လာတဲ့ တန်ဖိုး:** floating အမြတ်/အရှုံး စုစုပေါင်း `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_total_profit(self) -> float
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

မရှိ

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `float` | အကောင့် ငွေကြေး နဲ့ floating အမြတ်/အရှုံး စုစုပေါင်း (အပေါင်း = အမြတ်၊ အနုတ် = အရှုံး) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ဖွင့်ထားတဲ့ position အားလုံး ရဲ့ အမြတ်/အရှုံး ကို ပေါင်းတယ်
- မပိတ်ရသေးတဲ့ အမြတ်/အရှုံး စုစုပေါင်း ပြန်တယ်
- position မရှိရင် 0.0 ပြန်တယ်
- အကောင့် ငွေကြေး နဲ့ တွက်တယ် (USD, EUR စသည်)

**အဓိက လုပ်ပုံ:**

- ဖွင့်ထားတဲ့ position အားလုံး ပါ
- အပေါင်း = အမြတ် စုစုပေါင်း
- အနုတ် = အရှုံး စုစုပေါင်း
- position မရှိရင် 0.0 ပြန်တယ် (`None` မဟုတ်)
- floating (မပိတ်ရသေးတဲ့) အမြတ်/အရှုံး ပဲ

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_total_profit()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ sums all pos.profit values
    ↓ returns total
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က Service.get_opened_orders() ခေါ်တယ်
2. Sugar က position_infos ကို လှည့်တယ်
3. position တစ်ခုချင်း ရဲ့ pos.profit ကို ပေါင်းတယ်
4. စုစုပေါင်း ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1377`
- Service: `src/pymt5/mt5_service.py:742`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_total_profit()` ကို ဒီအချိန် သုံးပါ:**

- အကောင့် တစ်ခုလုံး ရဲ့ ရလဒ် စောင့်ကြည့်
- အန္တရာယ် စီမံမှု (အရှုံး များရင် အားလုံး ပိတ်)
- နေ့စဉ် အမြတ်/အရှုံး ခြေရာခံ
- အကောင့် တစ်ခုလုံး ရဲ့ အမြတ်/အရှုံး ကန့်သတ်

**မသုံးပါနဲ့:**

- symbol တစ်ခု ရဲ့ အမြတ် လို (`get_profit_by_symbol()` သုံးပါ)
- ပိတ်ပြီးသား အမြတ် လို (သမိုင်း မက်သဒ် သုံးပါ)
- floating အမြတ် property လို (`get_floating_profit()` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: အခြေခံ အမြတ်/အရှုံး စစ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # စုစုပေါင်း အမြတ် ယူ
    total = await sugar.get_total_profit()

    if total > 0:
        print(f"အမြတ် စုစုပေါင်း: ${total:.2f}")
    elif total < 0:
        print(f"အရှုံး စုစုပေါင်း: ${abs(total):.2f}")
    else:
        print("အရင်းရောက် ဒါမှမဟုတ် position မရှိ")
```

### ဥပမာ 2: position အားလုံး အရှုံး ကန့်သတ်

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0  # အရှုံး $100 ကျော်ရင် အားလုံး ပိတ်

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"လက်ရှိ အမြတ်/အရှုံး: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"အရှုံး အများဆုံး ရောက်ပြီ (${total_profit:.2f})၊ position အားလုံး ပိတ်မယ်")
            closed = await sugar.close_all_positions()
            print(f"position {closed} ပိတ်ပြီး")
            break

        await asyncio.sleep(5)
```

### ဥပမာ 3: အမြတ် ပစ်မှတ်

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # position အများ ဖွင့်
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"အမြတ် စုစုပေါင်း ${target_profit} အထိ စောင့်ကြည့်နေ...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"ပစ်မှတ် ရောက်ပြီ: ${total:.2f}")

            # အားလုံး ပိတ်ပြီး အမြတ် ချုပ်
            await sugar.close_all_positions()
            break

        print(f"လက်ရှိ: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: floating_profit property နဲ့ ရောခြင်း**
```python
# နှစ်ခုလုံး ရလဒ် အတူတူ၊ ရေးပုံ ပဲ မတူ
total1 = await sugar.get_total_profit()      # မက်သဒ်
total2 = await sugar.get_floating_profit()   # Account_Properties ထဲ က မက်သဒ် လည်း ဖြစ်တယ်

# Account_Properties ထဲ က get_floating_profit() သုံး
```

**အမှား 2: 0 အစား `None` မျှော်ခြင်း**
```python
# position မရှိရင် 0.0 ပြန်၊ None မဟုတ်
profit = await sugar.get_total_profit()

if profit:  # 0.0 is falsy, but valid
    print("အမြတ်/အရှုံး ရှိတယ်")
```

**ဖြေရှင်းနည်း:** တိတိကျကျ နှိုင်းပါ
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"အမြတ်/အရှုံး: ${profit:.2f}")
else:
    print("အမြတ်/အရှုံး မရှိ ဒါမှမဟုတ် position မရှိ")
```

**အမှား 3: ပိတ်ပြီးသား အမြတ် အတွက် သုံးခြင်း**
```python
# အမှား: get_total_profit() က ဖွင့်ထားတဲ့ position ပဲ ပြ
# ပိတ်ပြီးသား position အမြတ် မပါ
profit = await sugar.get_total_profit()
# ဒါ က ဖွင့်ထားတဲ့ (မပိတ်ရသေးတဲ့) အမြတ် ပဲ
```

**ဖြေရှင်းနည်း:** ပိတ်ပြီးသား အမြတ် အတွက် သမိုင်း မက်သဒ် သုံးပါ
```python
# ဖွင့်ထားတဲ့ position အမြတ်
floating = await sugar.get_total_profit()

# ဒီနေ့ ပိတ်ပြီးသား အမြတ်
# realized = await sugar.get_profit_today()

print(f"floating: ${floating:.2f}")
# print(f"ပိတ်ပြီး: ${realized:.2f}")
```

---

## အကြံပြုချက်

**အကြံ 1: အမြတ် ရာခိုင်နှုန်း တွက်**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"floating အမြတ်/အရှုံး: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**အကြံ 2: သုံးထားတဲ့ margin နဲ့ နှိုင်း**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"margin ပေါ် အမြတ်နှုန်း: {return_on_margin:+.2f}%")
```

**အကြံ 3: အမြတ် ပြောင်းလဲမှု မှတ်**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:  # ပြောင်းလဲမှု $1 ကျော်မှ မှတ်
            print(f"အမြတ်/အရှုံး ပြောင်း: ${previous:.2f} → ${current:.2f} "
                  f"({change:+.2f})")
            previous = current
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_profit_by_symbol](get_profit_by_symbol.md) - symbol တစ်ခု ရဲ့ အမြတ်
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - get_total_profit နဲ့ အတူတူ
- [get_open_positions](get_open_positions.md) - position အားလုံး ယူ
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - အားလုံး ပိတ်
