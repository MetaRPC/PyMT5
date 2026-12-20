# पुराने deals प्राप्त करें (`get_deals`)

> **Sugar method:** दी गई समयावधि के closed positions (deals) की जानकारी देता है।

**API जानकारी:**

* **विधि:** `sugar.get_deals(period, from_date, to_date)`
* **रिटर्न:** closed position objects की सूची
* **परत:** HIGH (MT5Sugar)

---

## मेथड सिग्नेचर

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | नहीं | `Period.TODAY` | समयावधि enum (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | नहीं | `None` | शुरू होने की तारीख (`period=CUSTOM` हो तो ज़रूरी) |
| `to_date` | `Optional[date]` | नहीं | `None` | समाप्ति की तारीख (`period=CUSTOM` हो तो ज़रूरी) |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `List` | closed position objects की सूची (कोई deal न हो तो खाली सूची) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- history से closed positions लाता है
- Period enum के ज़रिए तय समयावधियों को support करता है
- position का पूरा विवरण लौटाता है (ticket, symbol, profit, commission, swap आदि)
- अधिकतम 10,000 positions लाता है per request

**मुख्य व्यवहार:**

- positions_history इस्तेमाल करता है (इसमें profit/commission/swap शामिल हैं)
- open time के बढ़ते क्रम में sort करता है
- कोई deal न होने पर खाली सूची लौटाता है
- CUSTOM अवधि के लिए from_date और to_date देना ज़रूरी है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_deals()
    ↓ period को datetime range में बदलता है
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**कॉल का क्रम:**

1. Sugar, Period enum को datetime range में बदलता है
2. Sugar दी गई date range के साथ Service.get_positions_history() को call करता है
3. Service request को Account.positions_history() तक भेजता है
4. Account, terminal को gRPC request भेजता है
5. अधिकतम 10,000 history_positions की सूची लौटती है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1437`
- Service: `src/pymt5/mt5_service.py:810`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## सहायक methods

ये सभी methods अलग-अलग periods के लिए अंदर से `get_deals()` को call करते हैं:

```python
# आज के deals
deals = await sugar.get_deals_today()
# इसके बराबर: await sugar.get_deals(Period.TODAY)

# कल के deals
deals = await sugar.get_deals_yesterday()
# इसके बराबर: await sugar.get_deals(Period.YESTERDAY)

# इस हफ़्ते के deals (सोमवार से आज तक)
deals = await sugar.get_deals_this_week()
# इसके बराबर: await sugar.get_deals(Period.THIS_WEEK)

# इस महीने के deals
deals = await sugar.get_deals_this_month()
# इसके बराबर: await sugar.get_deals(Period.THIS_MONTH)

# अपनी date range
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# इसके बराबर: await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## कब उपयोग करें

**`get_deals()` का उपयोग करें, जब:**

- trading history का विश्लेषण करना हो
- statistics calculate करने हों (win rate, औसत profit आदि)
- पुराने trades की समीक्षा करनी हो
- trading journal बनाना हो

**इन स्थितियों में उपयोग न करें:**

- केवल कुल profit चाहिए (`get_profit()` इस्तेमाल करें)
- मौजूदा open positions चाहिए (`get_open_positions()` इस्तेमाल करें)
- real-time डेटा चाहिए (यह historical डेटा है)

---

## 🔗 उदाहरण

### उदाहरण 1: आज के deals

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

    # आज के deals लें
    deals = await sugar.get_deals(Period.TODAY)
    # या: deals = await sugar.get_deals_today()

    print(f"आज के deals: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"profit: ${deal.profit:.2f}")

# Output:
# आज के deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### उदाहरण 2: इस हफ़्ते की performance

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

    # इस हफ़्ते के deals लें
    deals = await sugar.get_deals_this_week()

    if deals:
        # आँकड़ों की गणना करें
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"इस हफ़्ते की performance:")
        print(f"  कुल trades: {total_trades}")
        print(f"  जीत का प्रतिशत: {win_rate:.1f}%")
        print(f"  कुल P&L: ${total_profit:.2f}")
```

### उदाहरण 3: चुनी हुई तारीखों की अवधि का विश्लेषण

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

    # जनवरी 2024 के deals लें
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # या: deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # symbol के अनुसार विश्लेषण करें
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("जनवरी 2024 में symbol के अनुसार:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} trades, ${profit:.2f}")
```

---

## आम गलतियाँ

**गलती 1: CUSTOM अवधि में from_date/to_date न देना**
```python
# त्रुटि: CUSTOM के लिए तारीखें देना ज़रूरी है
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**समाधान:** CUSTOM अवधि के लिए तारीखें ज़रूर दें
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**गलती 2: यह मान लेना कि सूची हमेशा भरी होगी**
```python
# त्रुटि: कोई deal न हो तो code crash हो जाता है
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError if empty
```

**समाधान:** सूची खाली है या नहीं, यह जाँचें
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("आज कोई deal नहीं हुई")
```

**गलती 3: 10,000 positions की सीमा पार करना**
```python
# पूरे साल के deals लें
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# अधिकतम 10,000 positions लौटाता है
```

**समाधान:** बड़ी date range को छोटे हिस्सों में बाँटें
```python
# बड़ी date range के लिए हर महीने के deals अलग-अलग लें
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

## उपयोगी सुझाव

**सुझाव 1: जीत का प्रतिशत निकालें**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"win rate: {win_rate:.1f}%")
```

**सुझाव 2: सबसे अच्छा और सबसे खराब trade ढूँढ़ें**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"सबसे अच्छा trade: #{best.ticket} ${best.profit:.2f}")
    print(f"सबसे खराब trade: #{worst.ticket} ${worst.profit:.2f}")
```

**सुझाव 3: हर trade का औसत profit निकालें**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"हर trade का औसत: ${avg_profit:.2f}")
```

---

## 📚 यह भी देखें

- [get_profit](get_profit.md) - समयावधि का कुल profit प्राप्त करें
- [get_daily_stats](get_daily_stats.md) - दिन के विस्तृत statistics
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - मौजूदा positions
