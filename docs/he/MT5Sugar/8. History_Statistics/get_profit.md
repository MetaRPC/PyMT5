# רווח היסטורי (`get_profit`)

> **מתודת Sugar:** מחשבת סה״כ רווח/הפסד ממומש לתקופת זמן שצוינה.

**מידע על ה-API:**

* **מתודה:** `sugar.get_profit(period, from_date, to_date)`
* **מחזירה:** סה״כ רווח כ-float
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | סה״כ רווח/הפסד ממומש במטבע החשבון (חיובי = רווח, שלילי = הפסד) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה פוזיציות סגורות לתקופה
- מסכמת את שדה profit מכל העסקאות
- מחזירה P&L ממומש
- מחזירה 0.0 אם אין עסקאות

**התנהגויות עיקריות:**

- רק פוזיציות סגורות (רווח ממומש)
- כולל רווחים והפסדים
- לא מחסירה עמלה/swap בנפרד (לנטו השתמשו ב-`get_daily_stats`)
- מחזירה 0.0 (לא None) אם אין עסקאות

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_profit()
    ↓ קוראת ל-
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ מסכמת order.profit
    ↓ מחזירה סה״כ
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-get_deals() להביא עסקאות
2. Sugar מסכמת את order.profit
3. מחזירה סכום כולל

---

## מתודות נוחות

כולן קוראות ל-`get_profit()` עם תקופות שונות:

```python
# רווח היום
profit = await sugar.get_profit_today()
# כמו: await sugar.get_profit(Period.TODAY)

profit = await sugar.get_profit_this_week()
profit = await sugar.get_profit_this_month()

profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## מתי להשתמש

**השתמשו ב-`get_profit()` כש:**

- בדיקת רווח מהירה לתקופה
- מעקב יומי/שבועי/חודשי
- השוואת תקופות
- דוחות ביצועים

**אל תשתמשו כש:**

- צריכים פרטי עסקאות (השתמשו ב-`get_deals()`)
- פירוט עמלה/swap (השתמשו ב-`get_daily_stats()`)
- רווח צף (השתמשו ב-`get_total_profit()`)

---

## 🔗 דוגמאות

### דוגמה 1: ביצועי היום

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

    profit = await sugar.get_profit(Period.TODAY)

    if profit > 0:
        print(f"רווח היום: ${profit:.2f}")
    elif profit < 0:
        print(f"הפסד היום: ${abs(profit):.2f}")
    else:
        print("נקודת כניסה או אין עסקאות היום")
```

### דוגמה 2: התקדמות שבועית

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

    weekly = await sugar.get_profit_this_week()
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print("ביצועים השבוע:")
    print(f"  רווח: ${weekly:.2f}")
    print(f"  תשואה: {weekly_pct:+.2f}%")
```

### דוגמה 3: השוואת חודשים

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

    months = [
        ("ינואר", date(2024, 1, 1), date(2024, 1, 31)),
        ("פברואר", date(2024, 2, 1), date(2024, 2, 29)),
        ("מרץ", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("ביצועים חודשיים:")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}: ${profit:+.2f}")
```

---

## מלכודות נפוצות

**מלכודת 1: בלבול עם רווח צף**
```python
realized = await sugar.get_profit_today()
floating = await sugar.get_total_profit()
```

**מלכודת 2: 0.0 תקף**
```python
if profit > 0:
    print(f"רווח: ${profit:.2f}")
elif profit < 0:
    print(f"הפסד: ${abs(profit):.2f}")
```

**מלכודת 3: לא כולל עמלה/swap בנפרד**
```python
profit = await sugar.get_profit_today()
```

**פתרון:**
```python
stats = await sugar.get_daily_stats()
print(f"רווח ברוטו: ${stats.profit:.2f}")
print(f"עמלה: ${stats.commission:.2f}")
print(f"Swap: ${stats.swap:.2f}")
print(f"נטו: ${stats.profit + stats.commission + stats.swap:.2f}")
```

---

## טיפים למקצוענים

**טיפ 1: יעד רווח יומי**
```python
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"יעד הושג: ${profit:.2f}")
    await sugar.close_all_positions()
```

**טיפ 2: היום מול אתמול**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"היום: ${today:.2f}, אתמול: ${yesterday:.2f}, שינוי: ${change:+.2f}")
```

**טיפ 3: רווח ממוצע לפי יום בשבוע**
```python
from datetime import date
from collections import defaultdict

async def profit_by_weekday():
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()
        by_weekday[weekday].append(deal.profit)

    days = ['ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳', 'א׳']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}: ממוצע ${avg:.2f}")
```

---

## 📚 ראו גם

- [get_deals](get_deals.md) — עסקאות היסטוריות
- [get_daily_stats](get_daily_stats.md) — סטטיסטיקה יומית עם עמלה/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) — רווח צף