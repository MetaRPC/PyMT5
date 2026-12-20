# रोज़ाना के आँकड़े प्राप्त करें (`get_daily_stats`)

> **Sugar method:** किसी खास दिन के trading statistics का पूरा ब्यौरा देता है।

**API जानकारी:**

* **विधि:** `sugar.get_daily_stats(target_date)`
* **रिटर्न:** पूरा statistics रखने वाला `DailyStats` dataclass
* **परत:** HIGH (MT5Sugar)

---

## मेथड सिग्नेचर

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | नहीं | `None` | जिस तारीख के stats चाहिए (`None` = आज) |

---

## रिटर्न वैल्यू

`DailyStats` dataclass में ये fields हैं:

| Field | Type | विवरण |
|-------|------|-------------|
| `date` | `date` | इन statistics की तारीख |
| `deals_count` | `int` | बंद positions की संख्या |
| `profit` | `float` | कुल gross profit/loss |
| `commission` | `float` | कुल commission |
| `swap` | `float` | कुल swap (rollover) |
| `volume` | `float` | lots में कुल trading volume |

**गणना की जाने वाली field:**

- `net_profit = profit + commission + swap` (इसे खुद calculate करें)

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- दिए गए दिन के सभी closed positions लाता है
- विस्तृत statistics की गणना करता है
- साफ़-सुथरा `DailyStats` object लौटाता है
- commission और swap का अलग-अलग हिसाब देता है

**मुख्य व्यवहार:**

- तारीख न देने पर आज की तारीख लेता है
- अधिकतम 10,000 positions लाता है
- commission आमतौर पर negative होता है
- swap positive या negative हो सकता है
- कोई deal न होने पर भी statistics लौटाता है (सभी मान शून्य)

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_daily_stats()
    ↓ तारीख को datetime range में बदलता है
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ `DailyStats` dataclass लौटाता है
```

**कॉल का क्रम:**

1. Sugar तारीख को datetime range (00:00:00 से 23:59:59 तक) में बदलता है
2. Sugar उस दिन के लिए Service.get_positions_history() को call करता है
3. Sugar, history_positions के सभी items पर क्रम से काम करता है
4. Sugar profit, commission, swap और volume का कुल जोड़ निकालता है
5. नतीजों वाला `DailyStats` dataclass लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:2061`
- DailyStats: `src/pymt5/mt5_sugar.py:209`
- Service: `src/pymt5/mt5_service.py:810`

---

## कब उपयोग करें

**`get_daily_stats()` का उपयोग करें, जब:**

- दिन का पूरा ब्यौरा चाहिए
- commission लागत track करनी हो
- शुल्क घटाने के बाद net profit का विश्लेषण करना हो
- रोज़ाना की performance report बनानी हो
- volume का विश्लेषण करना हो

**इन स्थितियों में उपयोग न करें:**

- सिर्फ gross profit चाहिए (`get_profit()` इस्तेमाल करें)
- deal का विवरण चाहिए (`get_deals()` इस्तेमाल करें)
- कई दिनों के statistics चाहिए (कई बार call करें)

---

## 🔗 उदाहरण

### उदाहरण 1: आज के पूरे stats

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

    # आज के आँकड़े लें
    stats = await sugar.get_daily_stats()

    # net profit की गणना करें
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"आज की report: {stats.date}:")
    print(f"  trades की संख्या: {stats.deals_count}")
    print(f"  कुल volume: {stats.volume} lots")
    print(f"  gross profit: ${stats.profit:.2f}")
    print(f"  commission: ${stats.commission:.2f}")
    print(f"  swap: ${stats.swap:.2f}")
    print(f"  net profit: ${net_profit:.2f}")

# Output:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### उदाहरण 2: कई दिनों की तुलना करें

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

    # पिछले 5 दिनों का डेटा लें
    print("पिछले 5 दिनों की performance:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} trades, "
              f"${net:+.2f} net P&L")

# Output:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### उदाहरण 3: लागत का विश्लेषण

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
        # हर trade की लागत निकालें
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"लागत का विश्लेषण:")
        print(f"  हर trade का औसत commission: ${avg_commission:.2f}")
        print(f"  trading की कुल लागत: ${total_costs:.2f}")
        print(f"  gross profit के मुकाबले लागत का प्रतिशत: {costs_pct:.1f}%")
```

---

## आम गलतियाँ

**गलती 1: यह भूलना कि commission negative होता है**
```python
stats = await sugar.get_daily_stats()

# त्रुटि: commission पहले से negative है, इसे दोबारा घटाएँ नहीं
net_profit = stats.profit - stats.commission  # WRONG!

# सही: commission negative होती है, इसलिए इसे profit में जोड़ें
net_profit = stats.profit + stats.commission  # RIGHT
```

**गलती 2: deals_count जाँचे बिना आगे बढ़ना**
```python
stats = await sugar.get_daily_stats()

# शून्य की जाँच किए बिना average निकालना
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError if no deals
```

**समाधान:** पहले deals_count ज़रूर जाँचें
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**गलती 3: यह मान लेना कि पुराना डेटा मौजूद होगा**
```python
# account बनने से पहले की तारीख माँगना
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# error के बजाय सभी मान शून्य लौटाता है
```

**समाधान:** जाँचें कि डेटा मौजूद है या नहीं
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("इस तारीख को कोई trade नहीं हुआ")
```

---

## उपयोगी सुझाव

**सुझाव 1: net profit निकालने वाला helper function**
```python
def calculate_net(stats):
    """DailyStats से net profit की गणना करें।"""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Net profit: ${net:.2f}")
```

**सुझाव 2: साप्ताहिक सारांश**
```python
from datetime import date, timedelta

async def weekly_summary():
    """हफ़्ते के आँकड़ों को जोड़ें।"""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # पिछले 7 दिनों का डेटा लें
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Weekly Summary:")
    print(f"  कुल trades: {total_deals}")
    print(f"  कुल volume: {total_volume} lots")
    print(f"  Net profit: ${net_profit:.2f}")
```

**सुझाव 3: profit factor निकालें**
```python
async def profit_factor():
    """Profit factor (gross profit / gross loss) की गणना करें।"""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # इस महीने का डेटा लें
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
        print(f"Profit Factor: {pf:.2f}")
    else:
        print("No losing trades")
```

---

## 📚 यह भी देखें

- [get_deals](get_deals.md) - ऐतिहासिक deals देखें
- [get_profit](get_profit.md) - समयावधि का gross profit प्राप्त करें
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - floating profit
