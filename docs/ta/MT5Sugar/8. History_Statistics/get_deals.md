# கடந்த deals-ஐப் பெறுதல் (`get_deals`)

> கொடுத்த கால இடைவெளியில் திறக்கப்பட்ட வர்த்தக நிலைகளின் வரலாற்றுப் பதிவுகளைப் பெறுகிறது.

**API தகவல்:**

* **முறை:** `sugar.get_deals(period, from_date, to_date)`
* **திருப்பும் மதிப்பு:** மூடப்பட்ட வர்த்தக நிலைகளின் வரலாற்றுப் பட்டியல்
* **அடுக்கு:** மேல்நிலை (MT5Sugar)

---

## செயல்முறையின் கையொப்பம்

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | மூடப்பட்ட வர்த்தக நிலைகளின் வரலாற்றுப் பட்டியல். பொருந்தும் பதிவுகள் இல்லாவிட்டால் காலிப் பட்டியல். |

---

## 🏛️ அடிப்படை செயல்பாடு

**செயல்பாடு:**

- History-இலிருந்து மூடப்பட்ட positions-ஐப் பெறுகிறது
- `Period` enum மூலம் முன்வரையறுக்கப்பட்ட காலங்களை ஏற்கிறது
- Ticket எண், வர்த்தகக் குறியீடு, லாபம், தரகுக் கட்டணம், swap உள்ளிட்ட விவரங்களை வழங்குகிறது.
- ஒவ்வொரு request-க்கும் அதிகபட்சம் 10,000 positions பெறுகிறது

**முக்கிய அம்சங்கள்:**

- `positions_history` பயன்படுத்துகிறது (profit/commission/swap அடங்கும்)
- திறந்த நேரத்தின்படி ஏறுவரிசையில் இருக்கும்
- Deals இல்லையெனில் காலிப் பட்டியல் திருப்பும்
- CUSTOM காலத்திற்கு from_date, to_date இரண்டும் தேவை

---

## ⚡ செயல்படும் விதம்

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ அழைக்கிறது
MT5Service.get_positions_history()
    ↓ அழைக்கிறது
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**அழைப்பு வரிசை:**

1. Sugar, Period enum-ஐ datetime வரம்பாக மாற்றுகிறது
2. Sugar, தேதி வரம்புடன் `Service.get_positions_history()` அழைக்கிறது
3. Service, `Account.positions_history()`-க்கு அனுப்புகிறது
4. Account, terminal-க்கு gRPC request அனுப்புகிறது
5. history_positions பட்டியலைத் திருப்புகிறது (அதிகபட்சம் 10,000)

**தொடர்புடைய கோப்புகள்:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## உதவிச் செயல்முறைகள்

இந்த methods அனைத்தும் வெவ்வேறு காலங்களுடன் `get_deals()`-ஐ உள்ளே அழைக்கின்றன:

```python
# இன்றைய deals
deals = await sugar.get_deals_today()
# இதற்குச் சமம்: await sugar.get_deals(Period.TODAY)

# நேற்றைய deals
deals = await sugar.get_deals_yesterday()
# இதற்குச் சமம்: await sugar.get_deals(Period.YESTERDAY)

# இந்த வார deals (திங்கள் முதல் இன்று வரை)
deals = await sugar.get_deals_this_week()
# இதற்குச் சமம்: await sugar.get_deals(Period.THIS_WEEK)

# இந்த மாத deals
deals = await sugar.get_deals_this_month()
# இதற்குச் சமம்: await sugar.get_deals(Period.THIS_MONTH)

# தேர்ந்தெடுத்த தேதி வரம்பு
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# இதற்குச் சமம்: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## எப்போது பயன்படுத்துவது?

**`get_deals()` எப்போது பயன்படுத்துவது:**

- Trading history-ஐ ஆராயும்போது
- புள்ளிவிவரங்களைக் கணக்கிடும்போது (win rate, சராசரி profit போன்றவை)
- கடந்த trades-ஐ மதிப்பாய்வு செய்யும்போது
- Trading journal உருவாக்கும்போது

**எப்போது பயன்படுத்த வேண்டாம்?**

- மொத்த profit மட்டும் தேவைப்பட்டால் `get_profit()` பயன்படுத்தவும்
- தற்போதைய திறந்த positions-க்கு `get_open_positions()` பயன்படுத்தவும்
- நிகழ்நேரத் தரவு தேவைப்பட்டால் இது பொருந்தாது; இது history தரவு

---

## 🔗 எடுத்துக்காட்டுகள்

### எடுத்துக்காட்டு 1: இன்றைய deals

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # இன்றைய deals-ஐப் பெறவும்
    deals = await sugar.get_deals(Period.TODAY)
    # அல்லது: deals = await sugar.get_deals_today()

    print(f"இன்றைய வர்த்தகப் பதிவுகள்: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"லாபம்: ${deal.profit:.2f}")

# வெளியீடு:
# இன்றைய வர்த்தகப் பதிவுகள்: 5
# #123456: EURUSD 0.1 lot, லாபம்: $12.50
# #123457: GBPUSD 0.05 lot, லாபம்: -$3.20
```

### எடுத்துக்காட்டு 2: இந்த வார செயல்திறன்

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # இந்த வார deals-ஐப் பெறவும்
    deals = await sugar.get_deals_this_week()

    if deals:
        # புள்ளிவிவரங்களைக் கணக்கிடவும்
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"இந்த வார செயல்திறன்:")
        print(f"  வர்த்தக நிலைகள் மொத்தம்: {total_trades}")
        print(f"  வெற்றி விகிதம்: {win_rate:.1f}%")
        print(f"  மொத்த லாபம் அல்லது இழப்பு: ${total_profit:.2f}")
```

### எடுத்துக்காட்டு 3: தேர்ந்தெடுத்த தேதி வரம்பின் பகுப்பாய்வு

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ஜனவரி 2024 deals-ஐப் பெறவும்
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # அல்லது: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Symbol வாரியாக ஆராயவும்
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("ஜனவரி 2024, வர்த்தகக் குறியீடு வாரியாக:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} வர்த்தக நிலைகள், ${profit:.2f}")
```

---

## பொதுவான தவறுகள்

**தவறு 1: CUSTOM காலத்திற்கு from_date/to_date வழங்காமல் விடுதல்**
```python
# தவறு: Period.CUSTOM தேர்ந்தெடுத்தால் இரு தேதிகளும் தேவை.
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # தனிப்பயன் காலத்துக்கு from_date, to_date இரண்டும் தேவை.
```

**தீர்வு:** CUSTOM-க்கு எப்போதும் தேதிகளை வழங்கவும்
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**தவறு 2: பட்டியல் காலியாகாது எனக் கருதுதல்**
```python
# தவறு: பதிவுகள் இல்லாவிட்டால் பட்டியலின் முதல் உருப்படியைப் படிக்க முடியாது.
deals = await sugar.get_deals_today()
first_deal = deals[0]  # பட்டியல் காலியாக இருந்தால் IndexError எழும்.
```

**தீர்வு:** பட்டியல் காலியாக உள்ளதா எனச் சரிபார்க்கவும்
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("இன்றைக்கான வர்த்தகப் பதிவுகள் இல்லை")
```

**தவறு 3: 10,000 positions வரம்பை மீறுதல்**
```python
# முழு ஆண்டுக்கான வர்த்தகப் பதிவுகளைப் பெறுங்கள்.
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# இந்தச் செயல்முறை முதல் பக்கத்தில் அதிகபட்சம் 10,000 பதிவுகளைக் கோருகிறது.
```

**தீர்வு:** பெரிய தேதி வரம்புகளைப் பகுதிகளாகப் பிரிக்கவும்
```python
# நீண்ட கால இடைவெளிக்குத் தரவை மாதம் மாதமாகப் பெறுங்கள்.
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## பயனுள்ள குறிப்புகள்

**குறிப்பு 1: Win rate-ஐக் கணக்கிடவும்**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"வெற்றி விகிதம்: {win_rate:.1f}%")
```

**குறிப்பு 2: சிறந்த, மோசமான trade-ஐக் கண்டறியவும்**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"அதிக லாபம் ஈட்டிய நிலை: #{best.ticket} ${best.profit:.2f}")
    print(f"குறைந்த நிகர முடிவு கொண்ட நிலை: #{worst.ticket} ${worst.profit:.2f}")
```

**குறிப்பு 3: ஒரு trade-க்கான சராசரி profit**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"ஒரு நிலைக்கான சராசரி முடிவு: ${avg_profit:.2f}")
```

---

## 📚 மேலும் படிக்க

- [get_profit](get_profit.md) - குறிப்பிட்ட காலத்தின் மொத்த profit-ஐப் பெறவும்
- [get_daily_stats](get_daily_stats.md) - முழுமையான தினசரி புள்ளிவிவரங்கள்
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - தற்போதைய positions
