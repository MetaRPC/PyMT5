# סטטיסטיקה יומית (`get_daily_stats`)

> **מתודת Sugar:** מחזירה סטטיסטיקת מסחר מקיפה ליום מסוים.

**מידע על ה-API:**

* **מתודה:** `sugar.get_daily_stats(target_date)`
* **מחזירה:** מחלקת נתונים `DailyStats` עם סטטיסטיקה מלאה
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | לא | `None` | תאריך לסטטיסטיקה (`None` = היום) |

---

## ערך מוחזר

מחלקת `DailyStats` עם השדות:

| שדה | סוג | תיאור |
|-------|------|-------------|
| `date` | `date` | התאריך של הסטטיסטיקה |
| `deals_count` | `int` | מספר פוזיציות שנסגרו |
| `profit` | `float` | סה״כ רווח/הפסד ברוטו |
| `commission` | `float` | סה״כ עמלות |
| `swap` | `float` | סה״כ swap (ריבית גלגול) |
| `volume` | `float` | סה״כ נפח ב-lots |

**שדה מחושב:**

- `net_profit = profit + commission + swap` (לחשב ידנית)

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה את כל הפוזיציות הסגורות ליום שצוין
- מחשבת סטטיסטיקה מקיפה
- מחזירה אובייקט DailyStats מובנה
- כוללת פירוט עמלה ו-swap

**התנהגויות עיקריות:**

- ברירת מחדל: היום אם לא צוין תאריך
- עד 10,000 פוזיציות
- עמלה בדרך כלל שלילית
- swap יכול להיות חיובי או שלילי
- מחזירה סטטיסטיקה גם בלי עסקאות (אפסים)

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_daily_stats()
    ↓ ממירה תאריך לטווח datetime
    ↓ קוראת ל-
MT5Service.get_positions_history()
    ↓ עוברת על פוזיציות
    ↓ מסכמת profit, commission, swap, volume
    ↓ מחזירה DailyStats
```

**שרשרת הקריאות:**

1. Sugar ממירה תאריך לטווח (00:00:00–23:59:59)
2. Sugar קוראת ל-Service.get_positions_history() ליום
3. Sugar מסכמת: profit, commission, swap, volume
4. מחזירה DailyStats

---

## מתי להשתמש

**השתמשו ב-`get_daily_stats()` כש:**

- צריך פירוט יומי מלא
- מעקב עלויות עמלה
- ניתוח רווח נטו אחרי עמלות
- דוחות ביצועים יומיים
- ניתוח נפח

**אל תשתמשו כש:**

- רק רווח ברוטו (השתמשו ב-`get_profit()`)
- פרטי עסקאות (השתמשו ב-`get_deals()`)
- כמה ימים — קראו מספר פעמים

---

## 🔗 דוגמאות

### דוגמה 1: סטטיסטיקת היום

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

    stats = await sugar.get_daily_stats()

    net_profit = stats.profit + stats.commission + stats.swap

    print(f"דוח יומי ל-{stats.date}:")
    print(f"  עסקאות: {stats.deals_count}")
    print(f"  נפח: {stats.volume} lots")
    print(f"  רווח ברוטו: ${stats.profit:.2f}")
    print(f"  עמלה: ${stats.commission:.2f}")
    print(f"  Swap: ${stats.swap:.2f}")
    print(f"  רווח נטו: ${net_profit:.2f}")
```

### דוגמה 2: השוואת ימים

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

    print("ביצועים — 5 ימים אחרונים:")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}: {stats.deals_count} עסקאות, "
              f"${net:+.2f} נטו")
```

### דוגמה 3: ניתוח עלויות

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
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print("ניתוח עלויות:")
        print(f"  עמלה ממוצעת לעסקה: ${avg_commission:.2f}")
        print(f"  סה״כ עלויות מסחר: ${total_costs:.2f}")
        print(f"  עלויות כ-% מרווח ברוטו: {costs_pct:.1f}%")
```

---

## מלכודות נפוצות

**מלכודת 1: עמלה כבר שלילית**
```python
stats = await sugar.get_daily_stats()

net_profit = stats.profit - stats.commission  # שגוי!
net_profit = stats.profit + stats.commission  # נכון
```

**מלכודת 2: חלוקה ב-zero**
```python
avg_profit = stats.profit / stats.deals_count
```

**פתרון:**
```python
if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
```

**מלכודת 3: אין נתונים לתאריך ישן**
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# כל האפסים, לא שגיאה
```

---

## טיפים למקצוענים

**טיפ 1: חישוב נטו**
```python
def calculate_net(stats):
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
```

**טיפ 2: סיכום שבועי**
```python
from datetime import date, timedelta

async def weekly_summary():
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print("סיכום שבועי:")
    print(f"  עסקאות: {total_deals}")
    print(f"  נפח: {total_volume} lots")
    print(f"  רווח נטו: ${net_profit:.2f}")
```

**טיפ 3: profit factor**
```python
async def profit_factor():
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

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
```

---

## 📚 ראו גם

- [get_deals](get_deals.md) — עסקאות היסטוריות
- [get_profit](get_profit.md) — רווח ברוטו לתקופה
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — רווח צף