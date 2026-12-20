# עסקאות היסטוריות (`get_deals`)

> **מתודת Sugar:** מביאה פוזיציות סגורות (עסקאות) לתקופת זמן שצוינה.

**מידע על ה-API:**

* **מתודה:** `sugar.get_deals(period, from_date, to_date)`
* **מחזירה:** רשימת אובייקטי פוזיציות סגורות
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | לא | `Period.TODAY` | תקופה (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | לא | `None` | תאריך התחלה (חובה אם period=CUSTOM) |
| `to_date` | `Optional[date]` | לא | `None` | תאריך סיום (חובה אם period=CUSTOM) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `List` | רשימת פוזיציות סגורות (רשימה ריקה אם אין) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה פוזיציות סגורות מההיסטוריה
- תומכת בתקופות מוגדרות מראש דרך Period
- מחזירה פרטים מלאים (ticket, symbol, profit, commission, swap וכו')
- עד 10,000 פוזיציות לבקשה

**התנהגויות עיקריות:**

- משתמשת ב-positions_history (כולל profit/commission/swap)
- ממוינת לפי זמן פתיחה עולה
- רשימה ריקה אם אין עסקאות
- CUSTOM דורש from_date ו-to_date

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_deals()
    ↓ ממירה period לטווח תאריכים
MT5Sugar._get_period_range()
    ↓ קוראת ל-
MT5Service.get_positions_history()
    ↓ קוראת ל-
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar ממירה את Period לטווח datetime
2. Sugar קוראת ל-Service.get_positions_history()
3. Service מעבירה ל-Account.positions_history()
4. Account שולחת gRPC למסוף
5. מחזירה עד 10,000 רשומות היסטוריה

---

## מתודות נוחות

```python
deals = await sugar.get_deals_today()
deals = await sugar.get_deals_yesterday()
deals = await sugar.get_deals_this_week()
deals = await sugar.get_deals_this_month()
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
```

---

## מתי להשתמש

**השתמשו ב-`get_deals()` כש:**

- מנתחים היסטוריית מסחר
- מחשבים סטטיסטיקה (אחוז הצלחה, רווח ממוצע)
- סוקרים עסקאות עבר
- בונים יומן מסחר

**אל תשתמשו כש:**

- צריך רק סכום רווח (השתמשו ב-`get_profit()`)
- פוזיציות פתוחות (השתמשו ב-`get_open_positions()`)
- נתונים בזמן אמת (זה היסטוריה)

---

## 🔗 דוגמאות

### דוגמה 1: עסקאות היום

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

    deals = await sugar.get_deals(Period.TODAY)

    print(f"עסקאות היום: {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots, "
              f"רווח: ${deal.profit:.2f}")
```

### דוגמה 2: ביצועים השבוע

```python
async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    deals = await sugar.get_deals_this_week()

    if deals:
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        win_rate = (winning / total_trades) * 100
        total_profit = sum(d.profit for d in deals)

        print("ביצועים השבוע:")
        print(f"  עסקאות: {total_trades}")
        print(f"  אחוז הצלחה: {win_rate:.1f}%")
        print(f"  סה״כ P&L: ${total_profit:.2f}")
```

### דוגמה 3: טווח תאריכים מותאם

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

    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )

    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("ינואר 2024 לפי סמל:")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}: {len(symbol_deals)} עסקאות, ${profit:.2f}")
```

---

## מלכודות נפוצות

**מלכודת 1: CUSTOM בלי תאריכים**
```python
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)
```

**פתרון:**
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**מלכודת 2: רשימה ריקה**
```python
deals = await sugar.get_deals_today()
first_deal = deals[0]
```

**פתרון:**
```python
if deals:
    first_deal = deals[0]
```

**מלכודת 3: מגבלת 10,000 רשומות**
```python
# טווח גדול — פצלו לחודשים
```

---

## טיפים למקצוענים

**טיפ 1: אחוז הצלחה**

```python
deals = await sugar.get_deals_today()

if deals:
    win_rate = (len([d for d in deals if d.profit > 0]) / len(deals)) * 100
    print(f"אחוז הצלחה: {win_rate:.1f}%")
```

**טיפ 2: העסקה הטובה/גרועה ביותר**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"הטובה ביותר: #{best.ticket} ${best.profit:.2f}")
    print(f"הגרועה ביותר: #{worst.ticket} ${worst.profit:.2f}")
```

**טיפ 3: רווח ממוצע לעסקה**
```python
deals = await sugar.get_deals_this_month()

if deals:
    avg_profit = sum(d.profit for d in deals) / len(deals)
    print(f"ממוצע לעסקה: ${avg_profit:.2f}")
```

---

## 📚 ראו גם

- [get_profit](get_profit.md) — סה״כ רווח לתקופה
- [get_daily_stats](get_daily_stats.md) — סטטיסטיקה יומית מלאה
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) — פוזיציות נוכחיות