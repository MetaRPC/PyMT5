# கடந்த profit-ஐப் பெறுதல் (`get_profit`)

> கொடுத்த கால இடைவெளிக்கான வரலாற்றுப் பதிவுகளின் `profit` மதிப்புகளைக் கூட்டுகிறது. தரகுக் கட்டணத்தையும் swap-ஐயும் தனியாகச் சேர்ப்பதில்லை.

**API தகவல்:**

* **முறை:** `sugar.get_profit(period, from_date, to_date)`
* **திருப்பும் மதிப்பு:** வரலாற்றுப் பதிவுகளின் மொத்த லாபம் அல்லது இழப்பு (`float`)
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | இல்லை | `Period.TODAY` | காலத்தைக் குறிக்கும் enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | இல்லை | `None` | தொடக்கத் தேதி. `Period.CUSTOM` தேர்ந்தெடுத்தால் கட்டாயம். |
| `to_date` | `Optional[date]` | இல்லை | `None` | முடிவுத் தேதி. `Period.CUSTOM` தேர்ந்தெடுத்தால் கட்டாயம். |

---

## திருப்பப்படும் மதிப்பு

| வகை | விளக்கம் |
|------|-------------|
| `float` | கணக்கின் நாணயத்தில் `profit` புலங்களின் கூட்டுத்தொகை. தரகுக் கட்டணமும் swap மதிப்பும் தனியாக உள்ளன. |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- குறிப்பிட்ட காலத்தில் மூடப்பட்ட positions-ஐப் பெறுகிறது
- எல்லா deals-இன் profit field-ஐயும் கூட்டுகிறது
- உறுதியான மொத்த P&L-ஐத் திருப்புகிறது
- Deals இல்லையெனில் 0.0 திருப்புகிறது

**முக்கிய அம்சங்கள்:**

- மூடப்பட்ட positions மட்டும் (realized profit)
- Profits, losses இரண்டும் இதில் அடங்கும்
- Commission/swap-ஐக் கழிக்காது; net மதிப்புக்கு `get_daily_stats` பயன்படுத்தவும்
- Deals இல்லையெனில் 0.0 திருப்பும்; None அல்ல

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_profit()
    ↓ அழைக்கிறது
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**அழைப்பு வரிசை:**

1. Sugar, positions-ஐப் பெற `get_deals()` அழைக்கிறது
2. Sugar, அனைத்து வர்த்தக நிலைகளின் `order.profit` மதிப்புகளையும் கூட்டுகிறது.
3. மொத்தத்தைத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- Calls get_deals: `src/pymt5/mt5_sugar.py:1437`

---

## உதவிச் செயல்முறைகள்

இந்த methods அனைத்தும் வெவ்வேறு காலங்களுடன் `get_profit()`-ஐ உள்ளே அழைக்கின்றன:

```python
# இன்றைய profit
profit = await sugar.get_profit_today()
# இதற்குச் சமம்: await sugar.get_profit(Period.TODAY)

# இந்த வார profit (திங்கள் முதல் இன்று வரை)
profit = await sugar.get_profit_this_week()
# இதற்குச் சமம்: await sugar.get_profit(Period.THIS_WEEK)

# இந்த மாத profit
profit = await sugar.get_profit_this_month()
# இதற்குச் சமம்: await sugar.get_profit(Period.THIS_MONTH)

# தேர்ந்தெடுத்த தேதி வரம்பு
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## எப்போது பயன்படுத்துவது?

**`get_profit()` எப்போது பயன்படுத்துவது:**

- ஒரு காலத்தின் profit-ஐ விரைவாகப் பார்க்கும்போது
- தினசரி, வாராந்திர, மாதாந்திர செயல்திறனைக் கண்காணிக்கும்போது
- காலங்களுக்கு இடையே profitability-ஐ ஒப்பிடும்போது
- செயல்திறன் அறிக்கைகளுக்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- Deal விவரங்களுக்கு `get_deals()` பயன்படுத்தவும்
- Commission/swap விவரங்களுக்கு `get_daily_stats()` பயன்படுத்தவும்
- திறந்த நிலைகளின் நிகர லாபம் அல்லது இழப்பைப் பெற `get_total_profit()` பயன்படுத்துங்கள்.

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: இன்றைய செயல்திறன்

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

    # இன்றைய profit-ஐப் பெறவும்
    profit = await sugar.get_profit(Period.TODAY)
    # அல்லது: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"இன்றைய லாபம்: ${profit:.2f}")
    elif profit < 0:
        print(f"இன்றைய இழப்பு: ${abs(profit):.2f}")
    else:
        print("இன்றைய முடிவு பூஜ்யம் அல்லது வர்த்தகப் பதிவுகள் இல்லை")

# வெளியீடு:
# இன்றைய லாபம்: $125.50
```

### எடுத்துக்காட்டு 2: வாராந்திர முன்னேற்றக் கண்காணிப்பு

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

    # இந்த வார profit-ஐப் பெறவும்
    weekly = await sugar.get_profit_this_week()

    # சதவீதம் கணக்கிட balance-ஐப் பெறவும்
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"இந்த வார செயல்திறன்:")
    print(f"  லாபம்: ${weekly:.2f}")
    print(f"  வருமான விகிதம்: {weekly_pct:+.2f}%")
```

### எடுத்துக்காட்டு 3: மாதாந்திர ஒப்பீடு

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

    # கடந்த 3 மாதங்களை ஒப்பிடவும்
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("மாதாந்திர செயல்திறன்:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# வெளியீடு:
# மாதாந்திர செயல்திறன்:
#   ஜனவரி: $+250.30
#   பிப்ரவரி: $-45.20
#   மார்ச்: $+180.50
```

---

## பொதுவான தவறுகள்

**தவறு 1: Floating profit உடன் குழப்புதல்**
```python
# get_profit(): மூடப்பட்ட நிலைகளின் லாபம் அல்லது இழப்பு.
realized = await sugar.get_profit_today()

# get_total_profit(): திறந்த நிலைகளின் தற்போதைய லாபம் அல்லது இழப்பு.
floating = await sugar.get_total_profit()

# இரண்டும் வேறுபட்டவை!
print(f"மூடப்பட்ட நிலைகளின் முடிவு: ${realized:.2f}")
print(f"திறந்த நிலைகளின் முடிவு: ${floating:.2f}")
```

**தவறு 2: 0-க்குப் பதிலாக None எதிர்பார்த்தல்**
```python
# Trades இல்லையெனில் None அல்ல, 0.0 திருப்பும்
profit = await sugar.get_profit_today()

if profit:  # 0.0 என்பது falsy மதிப்பு என்றாலும் செல்லுபடியாகும்
    print("லாபம் அல்லது இழப்பு பதிவாகியுள்ளது")
```

**தீர்வு:** நேரடியாக ஒப்பிடவும்
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"லாபம்: ${profit:.2f}")
elif profit < 0:
    print(f"இழப்பு: ${abs(profit):.2f}")
else:
    print("வர்த்தகப் பதிவுகள் இல்லை அல்லது முடிவு பூஜ்யம்")
```

**தவறு 3: Commission/swap-ஐக் கணக்கில் கொள்ளாமல் விடுதல்**
```python
# get_profit() வரலாற்றுப் பதிவுகளின் order.profit புலங்களை மட்டும் கூட்டுகிறது.
# தரகுக் கட்டணமும் swap-உம் இதில் தனியாகச் சேர்க்கப்படுவதில்லை.
profit = await sugar.get_profit_today()
# இது கட்டணங்களுக்கு முந்தைய முடிவு.
```

**தீர்வு:** விவரங்களுக்கு get_daily_stats பயன்படுத்தவும்
```python
stats = await sugar.get_daily_stats()
print(f"மொத்த லாபம்: ${stats.profit:.2f}")
print(f"தரகுக் கட்டணம்: ${stats.commission:.2f}")
print(f"Swap: ${stats.swap:.2f}")
print(f"நிகர முடிவு: ${stats.profit + stats.commission + stats.swap:.2f}")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: தினசரி profit இலக்கு**
```python
# தினசரி profit இலக்கை அமைக்கவும்
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"இலக்கு எட்டப்பட்டது: ${profit:.2f}")

    # அன்றைய trading-ஐ நிறுத்தவும்
    await sugar.close_all_positions()
```

**குறிப்பு 2: இன்றையும் நேற்றையும் ஒப்பிடவும்**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"இன்று: ${today:.2f}")
print(f"நேற்று: ${yesterday:.2f}")
print(f"மாற்றம்: ${change:+.2f}")
```

**குறிப்பு 3: வாரத்தின் ஒவ்வொரு நாளுக்குமான profit**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """வாரத்தின் ஒவ்வொரு நாளுக்குமான சராசரி profit-ஐக் கணக்கிடுகிறது."""
    from collections import defaultdict

    # கடந்த மாதத் தரவைப் பெறவும்
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.open_time.ToDatetime().weekday()  # 0 = திங்கள், 6 = ஞாயிறு.
        by_weekday[weekday].append(deal.profit)

    days = ['திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி', 'ஞாயிறு']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: சராசரி ${avg:.2f}")
```

---

## 📚 மேலும் படிக்க

- [get_deals](get_deals.md) - கடந்த deals (positions) தரவைப் பெறவும்
- [get_daily_stats](get_daily_stats.md) - Commission, swap உடன் முழுமையான தினசரி புள்ளிவிவரங்கள்
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — திறந்த வர்த்தக நிலைகளின் நிகர லாபம் அல்லது இழப்பு
