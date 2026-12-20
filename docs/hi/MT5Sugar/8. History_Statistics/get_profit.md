# पुराने profit का ब्यौरा प्राप्त करें (`get_profit`)

> **Sugar method:** दी गई अवधि का कुल realized profit/loss की गणना करता है।

**API जानकारी:**

* **विधि:** `sugar.get_profit(period, from_date, to_date)`
* **रिटर्न:** float के रूप में कुल profit
* **परत:** HIGH (MT5Sugar)

---

## मेथड सिग्नेचर

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | account currency में कुल realized profit/loss (positive = profit, negative = loss) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- दी गई अवधि के closed positions लाता है
- सभी deals के profit field का योग करता है
- कुल realized P&L लौटाता है
- कोई deal न होने पर 0.0 लौटाता है

**मुख्य व्यवहार:**

- केवल closed positions (realized profit) शामिल करता है
- profit और loss दोनों शामिल करता है
- commission/swap नहीं घटाता (net के लिए `get_daily_stats` इस्तेमाल करें)
- कोई deal न होने पर None के बजाय 0.0 लौटाता है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_profit()
    ↓ call करता है
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ सभी deals के order.profit का जोड़ निकालता है
    ↓ कुल जोड़ लौटाता है
```

**कॉल का क्रम:**

1. Sugar positions पाने के लिए get_deals() को call करता है
2. Sugar सभी positions के order.profit fields का जोड़ निकालता है
3. कुल जोड़ लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1473`
- `get_deals` को call करता है: `src/pymt5/mt5_sugar.py:1437`

---

## सहायक methods

ये सभी methods अलग-अलग periods के लिए अंदर से `get_profit()` को call करते हैं:

```python
# आज का profit
profit = await sugar.get_profit_today()
# इसके बराबर: await sugar.get_profit(Period.TODAY)

# इस हफ़्ते का profit (सोमवार से आज तक)
profit = await sugar.get_profit_this_week()
# इसके बराबर: await sugar.get_profit(Period.THIS_WEEK)

# इस महीने का profit
profit = await sugar.get_profit_this_month()
# इसके बराबर: await sugar.get_profit(Period.THIS_MONTH)

# अपनी date range
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## कब उपयोग करें

**`get_profit()` का उपयोग करें, जब:**

- किसी अवधि का profit जल्दी जाँचना हो
- रोज़ाना/साप्ताहिक/मासिक performance track करनी हो
- अलग-अलग अवधियों के profit की तुलना करनी हो
- performance report बनानी हो

**इन स्थितियों में उपयोग न करें:**

- deal का विवरण चाहिए (`get_deals()` इस्तेमाल करें)
- commission/swap का अलग-अलग ब्यौरा चाहिए (`get_daily_stats()` इस्तेमाल करें)
- floating profit चाहिए (`get_total_profit()` इस्तेमाल करें)

---

## 🔗 उदाहरण

### उदाहरण 1: आज की performance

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

    # आज का profit लें
    profit = await sugar.get_profit(Period.TODAY)
    # या: profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"आज का profit: ${profit:.2f}")
    elif profit < 0:
        print(f"आज का loss: ${abs(profit):.2f}")
    else:
        print("न लाभ, न हानि; या आज कोई trade नहीं हुआ")

# Output:
# आज का profit: $125.50
```

### उदाहरण 2: साप्ताहिक प्रगति track करें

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

    # इस हफ़्ते का profit लें
    weekly = await sugar.get_profit_this_week()

    # प्रतिशत calculate करने के लिए balance लें
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"इस हफ़्ते की performance:")
    print(f"  profit: ${weekly:.2f}")
    print(f"  रिटर्न: {weekly_pct:+.2f}%")
```

### उदाहरण 3: महीनों की तुलना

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

    # पिछले 3 महीनों की तुलना करें
    months = [
        ("जनवरी", date(2024, 1, 1), date(2024, 1, 31)),
        ("फ़रवरी", date(2024, 2, 1), date(2024, 2, 29)),
        ("मार्च", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("मासिक performance:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")

# Output:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## आम गलतियाँ

**गलती 1: floating profit को realized profit समझ लेना**
```python
# get_profit() = realized profit (बंद positions से)
realized = await sugar.get_profit_today()

# get_total_profit() = floating profit (खुली positions से)
floating = await sugar.get_total_profit()

# दोनों अलग-अलग हैं!
print(f"realized profit: ${realized:.2f}")
print(f"floating profit: ${floating:.2f}")
```

**गलती 2: 0 के बजाय None मिलने की उम्मीद करना**
```python
# कोई trade न होने पर None नहीं, 0.0 लौटाता है
profit = await sugar.get_profit_today()

if profit:  # 0.0 is falsy, but valid
    print("profit/loss हुआ")
```

**समाधान:** मान की स्पष्ट तुलना करें
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"profit: ${profit:.2f}")
elif profit < 0:
    print(f"हानि: ${abs(profit):.2f}")
else:
    print("कोई trade नहीं या breakeven")
```

**गलती 3: commission/swap को ध्यान में न रखना**
```python
# get_profit() केवल order.profit field का योग करता है
# commission और swap को अलग-अलग नहीं घटाता
profit = await sugar.get_profit_today()
# यह gross profit है, net profit नहीं
```

**समाधान:** अलग-अलग ब्यौरे के लिए get_daily_stats इस्तेमाल करें
```python
stats = await sugar.get_daily_stats()
print(f"gross profit: ${stats.total_profit:.2f}")
print(f"commission: ${stats.total_commission:.2f}")
print(f"swap: ${stats.total_swap:.2f}")
print(f"Net profit: ${stats.net_profit:.2f}")
```

---

## उपयोगी सुझाव

**सुझाव 1: रोज़ाना profit का लक्ष्य**
```python
# रोज़ाना profit का लक्ष्य तय करें
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"लक्ष्य पूरा हुआ: ${profit:.2f}")

    # आज के लिए trading रोक दें
    await sugar.close_all_positions()
```

**सुझाव 2: आज और कल की तुलना करें**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"आज: ${today:.2f}")
print(f"कल का profit: ${yesterday:.2f}")
print(f"Change: ${change:+.2f}")
```

**सुझाव 3: सप्ताह के दिन के अनुसार profit**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """हफ़्ते के हर दिन का औसत profit निकालें।"""
    from collections import defaultdict

    # पिछले महीने का डेटा लें
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=सोमवार, 6=रविवार
        by_weekday[weekday].append(deal.profit)

    days = ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ${avg:.2f} औसत")
```

---

## 📚 यह भी देखें

- [get_deals](get_deals.md) - ऐतिहासिक deals देखें (positions)
- [get_daily_stats](get_daily_stats.md) - दिन के विस्तृत statistics with commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - खुली positions का floating profit
