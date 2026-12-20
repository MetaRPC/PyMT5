# தினசரி புள்ளிவிவரங்களைப் பெறுதல் (`get_daily_stats`)

> கொடுத்த நாளில் திறக்கப்பட்ட நிலைகளின் வரலாற்றுப் பதிவுகளைத் தொகுத்து வர்த்தகப் புள்ளிவிவரங்களை வழங்குகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_daily_stats(target_date)`
* **திருப்பும் மதிப்பு:** தேதிக்கான புள்ளிவிவரங்களைக் கொண்ட `DailyStats` பொருள்
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 உள்ளீட்டு அளவுருக்கள்

| அளவுரு | வகை | கட்டாயமா | இயல்புநிலை | விளக்கம் |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | இல்லை | `None` | புள்ளிவிவரங்கள் தேவைப்படும் தேதி. `None` கொடுத்தால் நிரல் இயங்கும் கணினியின் இன்றைய தேதி பயன்படுத்தப்படும். |

---

## திருப்பப்படும் மதிப்பு

பின்வரும் fields கொண்ட `DailyStats` dataclass:

| புலம் | வகை | விளக்கம் |
|-------|------|-------------|
| `date` | `date` | இந்தப் புள்ளிவிவரங்களுக்கான தேதி |
| `deals_count` | `int` | வரலாற்றில் கிடைத்த மூடப்பட்ட நிலைகளின் எண்ணிக்கை |
| `profit` | `float` | தரகுக் கட்டணம், swap சேர்ப்பதற்கு முந்தைய நிகர லாபம் அல்லது இழப்பு |
| `commission` | `float` | பதிவான மொத்தத் தரகுக் கட்டணம் |
| `swap` | `float` | பதிவான மொத்த swap |
| `volume` | `float` | மொத்த வர்த்தக அளவு (lot அலகில்) |

**கணக்கிடப்படும் field:**

- `net_profit = profit + commission + swap` (நேரடியாகக் கணக்கிடவும்)

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- குறிப்பிட்ட நாளில் மூடப்பட்ட positions அனைத்தையும் பெறுகிறது
- முழுமையான புள்ளிவிவரங்களைக் கணக்கிடுகிறது
- கட்டமைக்கப்பட்ட DailyStats object-ஐத் திருப்புகிறது
- Commission, swap விவரங்களையும் சேர்க்கிறது

**முக்கிய அம்சங்கள்:**

- தேதி குறிப்பிடாவிட்டால் இன்றைய தேதியைப் பயன்படுத்தும்
- அதிகபட்சம் 10,000 positions-ஐப் பெறுகிறது
- Commission பொதுவாக எதிர்மறை
- Swap நேர்மறையாகவோ எதிர்மறையாகவோ இருக்கலாம்
- Deals இல்லாவிட்டாலும் புள்ளிவிவரங்களைத் திருப்பும் (அனைத்தும் பூஜ்ஜியம்)

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ அழைக்கிறது
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**அழைப்பு வரிசை:**

1. Sugar, தேதியை datetime வரம்பாக மாற்றுகிறது (00:00:00 முதல் 23:59:59 வரை)
2. Sugar, அந்த நாளுக்காக `Service.get_positions_history()` அழைக்கிறது
3. Sugar, history_positions-ஐ ஒவ்வொன்றாகப் பார்க்கிறது
4. Sugar, லாபம், தரகுக் கட்டணம், swap, வர்த்தக அளவு ஆகியவற்றைத் தனித்தனியாகக் கூட்டுகிறது.
5. முடிவுகளுடன் DailyStats dataclass-ஐத் திருப்புகிறது

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## எப்போது பயன்படுத்துவது?

**`get_daily_stats()` எப்போது பயன்படுத்துவது:**

- தினசரி முழு விவரங்கள் தேவைப்படும்போது
- Commission செலவுகளைக் கண்காணிக்கும்போது
- கட்டணங்களுக்குப் பிந்தைய நிகர முடிவைக் கணக்கிடும்போது
- தினசரி செயல்திறன் அறிக்கைகளுக்கு
- Volume பகுப்பாய்வுக்கு

**எப்போது பயன்படுத்த வேண்டாம்?**

- Gross profit மட்டும் தேவைப்பட்டால் `get_profit()` பயன்படுத்தவும்
- Deal விவரங்களுக்கு `get_deals()` பயன்படுத்தவும்
- பல நாட்களின் புள்ளிவிவரங்களுக்கு பலமுறை அழைக்கவும்

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: இன்றைய முழுப் புள்ளிவிவரங்கள்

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

    # இன்றைய புள்ளிவிவரங்களைப் பெறவும்
    stats = await sugar.get_daily_stats()

    # தரகுக் கட்டணத்தையும் swap-ஐயும் சேர்த்து நிகர முடிவைக் கணக்கிடுங்கள்.
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"தினசரி அறிக்கை: {stats.date}:")
    print(f"  வர்த்தக நிலைகள்: {stats.deals_count}")
    print(f"  வர்த்தக அளவு: {stats.volume} lots")
    print(f"  கட்டணங்களுக்கு முந்தைய லாபம்: ${stats.profit:.2f}")
    print(f"  தரகுக் கட்டணம்: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  நிகர முடிவு: ${net_profit:.2f}")

# வெளியீடு:
# 2026-02-03 தினசரி அறிக்கை:
#   வர்த்தக நிலைகள்: 12
#   வர்த்தக அளவு: 1.5 lot
#   கட்டணங்களுக்கு முந்தைய லாபம்: $180.50
#   தரகுக் கட்டணம்: $-15.30
#   Swap: $-2.10
#   நிகர முடிவு: $163.10
```

### எடுத்துக்காட்டு 2: பல நாட்களை ஒப்பிடுதல்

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

    # கடந்த 5 நாட்களின் தரவைப் பெறவும்
    print("கடந்த 5 நாட்களின் செயல்திறன்:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} வர்த்தக நிலைகள், "
              f"${net:+.2f} நிகர முடிவு")

# வெளியீடு:
# கடந்த 5 நாட்களின் செயல்திறன்:
# 2026-02-03: 12 வர்த்தக நிலைகள், நிகர முடிவு $+163.10
# 2026-02-02: 8 வர்த்தக நிலைகள், நிகர முடிவு $-45.20
# 2026-02-01: 15 வர்த்தக நிலைகள், நிகர முடிவு $+220.50
```

### எடுத்துக்காட்டு 3: செலவு பகுப்பாய்வு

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
        # ஒரு நிலைக்கான செலவுகளைக் கணக்கிடுங்கள்.
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"செலவு பகுப்பாய்வு:")
        print(f"  ஒரு நிலைக்கான சராசரித் தரகுக் கட்டணம்: ${avg_commission:.2f}")
        print(f"  மொத்த வர்த்தகச் செலவுகள்: ${total_costs:.2f}")
        print(f"  கட்டணங்களுக்கு முந்தைய லாபத்தில் செலவுகளின் சதவீதம்: {costs_pct:.1f}%")
```

---

## பொதுவான தவறுகள்

**தவறு 1: Commission எதிர்மறை என்பதை மறத்தல்**
```python
stats = await sugar.get_daily_stats()

# தவறு: எதிர்மறையாக உள்ள தரகுக் கட்டணத்தை மீண்டும் கழித்தால் லாபம் அதிகரித்துவிடும்.
net_profit = stats.profit - stats.commission  # தவறு!

# சரி: எதிர்மறையான தரகுக் கட்டணத்தைக் கூட்டுங்கள்.
net_profit = stats.profit + stats.commission  # சரி
```

**தவறு 2: deals_count-ஐச் சரிபார்க்காமல் விடுதல்**
```python
stats = await sugar.get_daily_stats()

# பூஜ்ஜியமா எனச் சரிபார்க்காமல் சராசரியைக் கணக்கிடுதல்
avg_profit = stats.profit / stats.deals_count  # பதிவுகள் இல்லாவிட்டால் ZeroDivisionError எழும்.
```

**தீர்வு:** முதலில் deals_count-ஐச் சரிபார்க்கவும்
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**தவறு 3: History தரவு இருக்கும் எனக் கருதுதல்**
```python
# கணக்கு உருவாக்கப்படுவதற்கு முந்தைய தேதிக்குத் தரவு கேட்பது.
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# பதிவுகள் இல்லாததால் எல்லா எண்ணிக்கைகளும் தொகைகளும் பூஜ்யமாக இருக்கும்.
```

**தீர்வு:** தரவு உள்ளதா எனச் சரிபார்க்கவும்
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("இந்தத் தேதிக்கான வர்த்தகப் பதிவுகள் இல்லை")
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Net profit கணக்கிட உதவும் முறை**
```python
def calculate_net(stats):
    """DailyStats-இலிருந்து net profit-ஐக் கணக்கிடுகிறது."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"நிகர முடிவு: ${net:.2f}")
```

**குறிப்பு 2: வாராந்திரச் சுருக்கம்**
```python
from datetime import date, timedelta

async def weekly_summary():
    """வாராந்திரப் புள்ளிவிவரங்களைத் தொகுக்கிறது."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # கடந்த 7 நாட்களின் தரவைப் பெறவும்
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"வாராந்திரச் சுருக்கம்:")
    print(f"  வர்த்தக நிலைகள் மொத்தம்: {total_deals}")
    print(f"  மொத்த வர்த்தக அளவு: {total_volume} lots")
    print(f"  நிகர முடிவு: ${net_profit:.2f}")
```

**குறிப்பு 3: Profit factor கணக்கீடு**
```python
async def profit_factor():
    """Profit factor-ஐக் கணக்கிடுகிறது (gross profit / gross loss)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # இந்த மாதத் தரவைப் பெறவும்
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
        print(f"லாபம்–இழப்பு விகிதம்: {pf:.2f}")
    else:
        print("இழப்பில் முடிந்த வர்த்தக நிலைகள் இல்லை")
```

---

## 📚 மேலும் படிக்க

- [get_deals](get_deals.md) - கடந்த deals-ஐப் பெறவும்
- [get_profit](get_profit.md) - குறிப்பிட்ட காலத்தின் gross profit-ஐப் பெறவும்
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — திறந்த வர்த்தக நிலைகளின் நிகர லாபம் அல்லது இழப்பு
