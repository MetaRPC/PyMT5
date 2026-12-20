# သမိုင်း အမြတ် ယူခြင်း (`get_profit`)

> **Sugar မက်သဒ်:** သတ်မှတ် ကာလ အတွက် ပိတ်ပြီးသား အမြတ်/အရှုံး စုစုပေါင်း ကို တွက်တယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_profit(period, from_date, to_date)`
* **ပြန်လာတဲ့ တန်ဖိုး:** အမြတ် စုစုပေါင်း `float`
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | မဟုတ် | `Period.TODAY` | အချိန် ကာလ enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | မဟုတ် | `None` | စတင် ရက် (period=CUSTOM ဆိုရင် လိုတယ်) |
| `to_date` | `Optional[date]` | မဟုတ် | `None` | ဆုံး ရက် (period=CUSTOM ဆိုရင် လိုတယ်) |

---

## ပြန်လာတဲ့ တန်ဖိုး

| အမျိုးအစား | ဖော်ပြချက် |
|------|-------------|
| `float` | အကောင့် ငွေကြေး နဲ့ ပိတ်ပြီးသား အမြတ်/အရှုံး စုစုပေါင်း (အပေါင်း = အမြတ်၊ အနုတ် = အရှုံး) |

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- ကာလ အတွက် ပိတ်ပြီးသား position တွေ ယူတယ်
- deal အားလုံး ရဲ့ profit အကွက် ကို ပေါင်းတယ်
- ပိတ်ပြီးသား အမြတ်/အရှုံး စုစုပေါင်း ပြန်တယ်
- deal မရှိရင် 0.0 ပြန်တယ်

**အဓိက လုပ်ပုံ:**

- ပိတ်ပြီးသား position ပဲ (ရပြီးသား အမြတ်)
- အမြတ် ရော အရှုံး ရော ပါ
- ကော်မရှင်/swap မနုတ်ဘူး (အသားတင် အတွက် `get_daily_stats` သုံးပါ)
- deal မရှိရင် 0.0 ပြန်တယ် (`None` မဟုတ်)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က position တွေ ယူဖို့ get_deals() ခေါ်တယ်
2. Sugar က position အားလုံး ရဲ့ order.profit အကွက် ကို ပေါင်းတယ်
3. စုစုပေါင်း ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- get_deals ကို ခေါ်: `src/pymt5/mt5_sugar.py:1437`

---

## အဆင်ပြေ မက်သဒ်

ဒီ မက်သဒ် အားလုံး က အတွင်းမှာ `get_profit()` ကို ကာလ မတူအောင် ခေါ်တယ်:

```python
# ဒီနေ့ အမြတ်
profit = await sugar.get_profit_today()
# အတူတူ: await sugar.get_profit(Period.TODAY)

# ဒီအပတ် အမြတ် (တနင်္လာ ကနေ ဒီနေ့)
profit = await sugar.get_profit_this_week()
# အတူတူ: await sugar.get_profit(Period.THIS_WEEK)

# ဒီလ အမြတ်
profit = await sugar.get_profit_this_month()
# အတူတူ: await sugar.get_profit(Period.THIS_MONTH)

# ကိုယ်တိုင် ရက်ပိုင်း
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## ဘယ်အချိန် သုံးမလဲ

**`get_profit()` ကို ဒီအချိန် သုံးပါ:**

- ကာလ အတွက် အမြတ် မြန်မြန် စစ်
- နေ့စဉ်/အပတ်စဉ်/လစဉ် ရလဒ် ခြေရာခံ
- ကာလ အချင်းချင်း အမြတ် နှိုင်း
- ရလဒ် အစီရင်ခံစာ

**မသုံးပါနဲ့:**

- deal အသေးစိတ် လို (`get_deals()` သုံးပါ)
- ကော်မရှင်/swap ခွဲခြမ်း လို (`get_daily_stats()` သုံးပါ)
- floating အမြတ် လို (`get_total_profit()` သုံးပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: ဒီနေ့ ရဲ့ ရလဒ်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ဒီနေ့ အမြတ် ယူ
    profit = await sugar.get_profit(Period.TODAY)
    # ဒါမှမဟုတ်: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"ဒီနေ့ အမြတ်: ${profit:.2f}")
    elif profit < 0:
        print(f"ဒီနေ့ အရှုံး: ${abs(profit):.2f}")
    else:
        print("အရင်းရောက် ဒါမှမဟုတ် ဒီနေ့ အရောင်းအဝယ် မရှိ")

# Output:
# ဒီနေ့ အမြတ်: $125.50
```

### ဥပမာ 2: အပတ်စဉ် တိုးတက်မှု ခြေရာခံ

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ဒီအပတ် အမြတ် ယူ
    weekly = await sugar.get_profit_this_week()

    # ရာခိုင်နှုန်း တွက်ဖို့ balance ယူ
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"ဒီအပတ် စွမ်းဆောင်ရည်:")
    print(f"  အမြတ်: ${weekly:.2f}")
    print(f"  အမြတ်နှုန်း: {weekly_pct:+.2f}%")
```

### ဥပမာ 3: လစဉ် နှိုင်း

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # လွန်ခဲ့တဲ့ 3 လ နှိုင်း
    months = [
        ("ဇန်နဝါရီ", date(2024, 1, 1), date(2024, 1, 31)),
        ("ဖေဖော်ဝါရီ", date(2024, 2, 1), date(2024, 2, 29)),
        ("မတ်", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("လစဉ် စွမ်းဆောင်ရည်:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# လစဉ် စွမ်းဆောင်ရည်:
#   ဇန်နဝါရီ: $+250.30
#   ဖေဖော်ဝါရီ: $-45.20
#   မတ်: $+180.50
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: floating အမြတ် နဲ့ ရောခြင်း**
```python
# get_profit() = ပိတ်ပြီး အမြတ် (ပိတ်ပြီးသား position)
realized = await sugar.get_profit_today()

# get_total_profit() = floating အမြတ် (ဖွင့်ထားတဲ့ position)
floating = await sugar.get_total_profit()

# နှစ်ခု မတူ
print(f"ပိတ်ပြီး: ${realized:.2f}")
print(f"floating: ${floating:.2f}")
```

**အမှား 2: 0 အစား `None` မျှော်ခြင်း**
```python
# အရောင်းအဝယ် မရှိရင် None မဟုတ်၊ 0.0 ပြန်
profit = await sugar.get_profit_today()

if profit:  # 0.0 က မမှန်လို ဖြစ်ပေမဲ့ တန်ဖိုး ရှိတယ်
    print("အမြတ်/အရှုံး ရှိတယ်")
```

**ဖြေရှင်းနည်း:** တိတိကျကျ နှိုင်းပါ
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"အမြတ်: ${profit:.2f}")
elif profit < 0:
    print(f"အရှုံး: ${abs(profit):.2f}")
else:
    print("အရောင်းအဝယ် မရှိ ဒါမှမဟုတ် အရင်းရောက်")
```

**အမှား 3: ကော်မရှင်/swap မထည့်တွက်ခြင်း**
```python
# get_profit() က order.profit field ပဲ ပေါင်း
# commission နဲ့ swap ကို သီးသန့် မနုတ်
profit = await sugar.get_profit_today()
# ဒါ က အသားတင် မဟုတ်၊ စုစုပေါင်း အမြတ်
```

**ဖြေရှင်းနည်း:** ခွဲခြမ်း အတွက် get_daily_stats သုံးပါ
```python
stats = await sugar.get_daily_stats()
print(f"စု အမြတ်: ${stats.total_profit:.2f}")
print(f"commission: ${stats.total_commission:.2f}")
print(f"swap: ${stats.total_swap:.2f}")
print(f"အသားတင် အမြတ်: ${stats.net_profit:.2f}")
```

---

## အကြံပြုချက်

**အကြံ 1: နေ့စဉ် အမြတ် ပစ်မှတ်**
```python
# နေ့စဉ် အမြတ် ပစ်မှတ် သတ်မှတ်
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"ပစ်မှတ် ရောက်ပြီ: ${profit:.2f}")

    # ဒီနေ့ အရောင်းအဝယ် ရပ်
    await sugar.close_all_positions()
```

**အကြံ 2: ဒီနေ့ နဲ့ မနေ့က နှိုင်း**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"ဒီနေ့: ${today:.2f}")
print(f"မနေ့: ${yesterday:.2f}")
print(f"ပြောင်းလဲ: ${change:+.2f}")
```

**အကြံ 3: အပတ်ရက် အလိုက် အမြတ်**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """အပတ်ရက် အလိုက် ပျမ်းမျှ အမြတ် တွက်။"""
    from collections import defaultdict

    # လွန်ခဲ့တဲ့ လ ဒေတာ ယူ
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=တနင်္လာ, 6=တနင်္ဂနွေ
        by_weekday[weekday].append(deal.profit)

    days = ['တနင်္လာ', 'အင်္ဂါ', 'ဗုဒ္ဓဟူး', 'ကြာသပတေး', 'သောကြာ', 'စနေ', 'တနင်္ဂနွေ']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} ပျမ်းမျှ")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_deals](get_deals.md) - သမိုင်း deal (position) ယူ
- [get_daily_stats](get_daily_stats.md) - ကော်မရှင်/swap ပါတဲ့ နေ့စဉ် စာရင်း အပြည့်
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - floating အမြတ် (ဖွင့်ထားတဲ့ position)
