# နေ့စဉ် စာရင်း ယူခြင်း (`get_daily_stats`)

> **Sugar မက်သဒ်:** သတ်မှတ် ရက် အတွက် အရောင်းအဝယ် စာရင်း အပြည့် ကို ပြန်ပေးတယ်။

**API အချက်အလက်:**

* **မက်သဒ်:** `sugar.get_daily_stats(target_date)`
* **ပြန်လာတဲ့ တန်ဖိုး:** စာရင်း အပြည့် ပါတဲ့ `DailyStats` dataclass
* **အလွှာ:** အမြင့် (MT5Sugar)

---

## မက်သဒ် လက်မှတ်

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 ထည့်သွင်း ပါရာမီတာ

| ပါရာမီတာ | အမျိုးအစား | လိုအပ် | မူလတန်ဖိုး | ဖော်ပြချက် |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | မဟုတ် | `None` | စာရင်း ယူမယ့် ရက် (`None` = ဒီနေ့) |

---

## ပြန်လာတဲ့ တန်ဖိုး

အောက်ပါ အကွက် တွေ ပါတဲ့ `DailyStats` dataclass:

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
|-------|------|-------------|
| `date` | `date` | ဒီ စာရင်း ရဲ့ ရက် |
| `deals_count` | `int` | ပိတ်ပြီးသား position အရေအတွက် |
| `profit` | `float` | စုစုပေါင်း အမြတ်/အရှုံး (ကော်မရှင်/swap မနုတ်ရသေး) |
| `commission` | `float` | ပေးထားတဲ့ ကော်မရှင် စုစုပေါင်း |
| `swap` | `float` | swap စုစုပေါင်း (တစ်ည ကျော် ကုန်ကျစရိတ်) |
| `volume` | `float` | lot နဲ့ အရောင်းအဝယ် လုပ်ထားတဲ့ ပမာဏ စုစုပေါင်း |

**တွက်ထားတဲ့ အကွက်:**

- `net_profit = profit + commission + swap` (ကိုယ်တိုင် တွက်ပါ)

---

## 🏛️ အဓိက အချက်

**ဘာလုပ်သလဲ:**

- သတ်မှတ် ရက် ရဲ့ ပိတ်ပြီးသား position အားလုံး ယူတယ်
- စာရင်း အပြည့် တွက်တယ်
- ဖွဲ့ထားတဲ့ DailyStats object ပြန်တယ်
- ကော်မရှင် နဲ့ swap ခွဲခြမ်း ပါ

**အဓိက လုပ်ပုံ:**

- ရက် မပေးရင် ဒီနေ့ ကို ယူတယ်
- position 10,000 အထိ ယူတယ်
- ကော်မရှင် က အများအားဖြင့် အနုတ်
- swap က အပေါင်း လည်း ဖြစ် အနုတ် လည်း ဖြစ်
- deal မရှိလည်း စာရင်း ပြန်တယ် (အားလုံး သုည)

---

## ⚡ အတွင်းပိုင်း

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**ခေါ်ဆို ကွင်းဆက်:**

1. Sugar က ရက် ကို datetime အပိုင်းအခြား ပြောင်းတယ် (00:00:00 ကနေ 23:59:59)
2. Sugar က အဲဒီ ရက် အတွက် Service.get_positions_history() ခေါ်တယ်
3. Sugar က history_positions ကို လှည့်တယ်
4. Sugar က profit, ကော်မရှင်, swap, volume ကို ပေါင်းတယ်
5. ရလဒ် ပါတဲ့ DailyStats dataclass ပြန်တယ်

**ဆက်စပ် ဖိုင်:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## ဘယ်အချိန် သုံးမလဲ

**`get_daily_stats()` ကို ဒီအချိန် သုံးပါ:**

- နေ့စဉ် ခွဲခြမ်း အပြည့် လို
- ကော်မရှင် ကုန်ကျစရိတ် ခြေရာခံ
- အခကြေး နုတ်ပြီး အသားတင် အမြတ် လေ့လာ
- နေ့စဉ် ရလဒ် အစီရင်ခံစာ
- အရောင်းအဝယ် ပမာဏ လေ့လာ

**မသုံးပါနဲ့:**

- စုစုပေါင်း အမြတ် ပဲ လို (`get_profit()` သုံးပါ)
- deal အသေးစိတ် လို (`get_deals()` သုံးပါ)
- ရက် အများ စာရင်း လို (အကြိမ်ကြိမ် ခေါ်ပါ)

---

## 🔗 ဥပမာ

### ဥပမာ 1: ဒီနေ့ ရဲ့ စာရင်း အပြည့်

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ဒီနေ့ စာရင်း ယူ
    stats = await sugar.get_daily_stats()

    # အသားတင် အမြတ် တွက်
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date} နေ့စဉ် အစီရင်ခံစာ:")
    print(f"  အရောင်းအဝယ်: {stats.deals_count}")
    print(f"  volume: {stats.volume} lots")
    print(f"  စု အမြတ်: ${stats.profit:.2f}")
    print(f"  commission: ${stats.commission:.2f}")
    print(f"  swap: ${stats.swap:.2f}")
    print(f"  အသားတင် အမြတ်: ${net_profit:.2f}")

# Output:
# 2026-02-03 နေ့စဉ် အစီရင်ခံစာ:
#   အရောင်းအဝယ်: 12
#   volume: 1.5 lots
#   စု အမြတ်: $180.50
#   commission: $-15.30
#   swap: $-2.10
#   အသားတင် အမြတ်: $163.10
```

### ဥပမာ 2: ရက် အများ နှိုင်း

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # လွန်ခဲ့တဲ့ 5 ရက် ယူ
    print("လွန်ခဲ့တဲ့ ၅ ရက် စွမ်းဆောင်ရည်:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: အရောင်းအဝယ် {stats.deals_count}, "
              f"အသားတင် အမြတ်/အရှုံး ${net:+.2f}")

# Output:
# လွန်ခဲ့တဲ့ ၅ ရက် စွမ်းဆောင်ရည်:
# 2026-02-03: အရောင်းအဝယ် 12, အသားတင် အမြတ်/အရှုံး $+163.10
# 2026-02-02: အရောင်းအဝယ် 8, အသားတင် အမြတ်/အရှုံး $-45.20
# 2026-02-01: အရောင်းအဝယ် 15, အသားတင် အမြတ်/အရှုံး $+220.50
```

### ဥပမာ 3: ကုန်ကျစရိတ် လေ့လာ

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # အရောင်းအဝယ် တစ်ခုချင်း ကုန်ကျစရိတ် တွက်
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"ကုန်ကျစရိတ် လေ့လာ:")
        print(f"  အရောင်းအဝယ် တစ်ခု commission ပျမ်းမျှ: ${avg_commission:.2f}")
        print(f"  အရောင်းအဝယ် ကုန်ကျစရိတ် စုစုပေါင်း: ${total_costs:.2f}")
        print(f"  စု အမြတ် ရဲ့ ရာခိုင်နှုန်း အနေနဲ့ ကုန်ကျစရိတ်: {costs_pct:.1f}%")
```

---

## အဖြစ်များတဲ့ အမှား

**အမှား 1: ကော်မရှင် က အနုတ် ဖြစ်တာ မေ့ခြင်း**
```python
stats = await sugar.get_daily_stats()

# အမှား: commission က အနုတ် ဖြစ်ပြီးသား၊ ထပ်မနုတ်နဲ့
net_profit = stats.profit - stats.commission  # မှား!

# မှန်: commission က အနုတ် ဖြစ်လို့ ပေါင်း
net_profit = stats.profit + stats.commission  # မှန်
```

**အမှား 2: deals_count မစစ်ခြင်း**
```python
stats = await sugar.get_daily_stats()

# သုည ရှိမရှိ မစစ်ဘဲ ပျမ်းမျှ တွက်
avg_profit = stats.profit / stats.deals_count  # deal မရှိရင် ZeroDivisionError
```

**ဖြေရှင်းနည်း:** deals_count ကို အရင် အမြဲ စစ်ပါ
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**အမှား 3: သမိုင်း ဒေတာ ရှိမယ် လို့ မျှော်**
```python
# အကောင့် မရှိသေးတဲ့ ရက် ကို တောင်း
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# အမှား မဟုတ်၊ သုည ချည်း ပြန်
```

**ဖြေရှင်းနည်း:** ဒေတာ ရှိမရှိ စစ်ပါ
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("ဒီရက် အရောင်းအဝယ် မရှိ")
```

---

## အကြံပြုချက်

**အကြံ 1: အသားတင် အမြတ် ကူညီ တွက်ချက်**
```python
def calculate_net(stats):
    """DailyStats ကနေ အသားတင် အမြတ် တွက်။"""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"အသားတင် အမြတ်: ${net:.2f}")
```

**အကြံ 2: အပတ်စဉ် အကျဉ်း**
```python
from datetime import date, timedelta

async def weekly_summary():
    """အပတ်စဉ် စာရင်း ပေါင်း။"""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # လွန်ခဲ့တဲ့ 7 ရက် ယူ
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"အပတ်စဉ် အကျဉ်း:")
    print(f"  အရောင်းအဝယ် စုစုပေါင်း: {total_deals}")
    print(f"  volume စုစုပေါင်း: {total_volume} lots")
    print(f"  အသားတင် အမြတ်: ${net_profit:.2f}")
```

**အကြံ 3: အမြတ် အချိုး တွက်ခြင်း**
```python
async def profit_factor():
    """အမြတ် အချိုး တွက် (စု အမြတ် / စု အရှုံး)။"""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # ဒီလ ယူ
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"အမြတ် အချိုး: {pf:.2f}")
    else:
        print("ရှုံးတဲ့ အရောင်းအဝယ် မရှိ")
```

---

## 📚 နောက်ထပ် ကြည့်ရန်

- [get_deals](get_deals.md) - သမိုင်း deal ယူ
- [get_profit](get_profit.md) - ကာလ အတွက် စုစုပေါင်း အမြတ် ယူ
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - floating အမြတ်
