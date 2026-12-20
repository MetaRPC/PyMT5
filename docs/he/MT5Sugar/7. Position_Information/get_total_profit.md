# סה״כ רווח צף (`get_total_profit`)

> **מתודת Sugar:** מחזירה סה״כ רווח/הפסד צף (לא ממומש) מכל הפוזיציות הפתוחות.

**מידע על ה-API:**

* **מתודה:** `sugar.get_total_profit()`
* **מחזירה:** סה״כ P&L צף כ-float
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_total_profit(self) -> float
```

---

## 🔽 פרמטרי קלט

אין

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `float` | סה״כ רווח/הפסד צף במטבע החשבון (חיובי = רווח, שלילי = הפסד) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מסכמת רווח/הפסד מכל הפוזיציות הפתוחות
- מחזירה P&L צף כולל
- מחזירה 0.0 אם אין פוזיציות
- מחושבת במטבע החשבון (USD, EUR וכו')

**התנהגויות עיקריות:**

- כוללת את כל הפוזיציות הפתוחות
- חיובי = רווח כולל, שלילי = הפסד כולל
- מחזירה 0.0 (לא None) אם אין פוזיציות
- רק P&L צף (לא ממומש)

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_total_profit()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ מסכמת את כל ערכי pos.profit
    ↓ מחזירה סה״כ
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders()
2. Sugar עוברת על position_infos
3. מסכמת pos.profit לכל פוזיציה
4. מחזירה סכום כולל

---

## מתי להשתמש

**השתמשו ב-`get_total_profit()` כש:**

- מעקב ביצועים ברמת החשבון
- ניהול סיכונים (לסגור הכל אם ההפסד גדול מדי)
- מעקב רווח/הפסד יומי
- מגבלות P&L לכל החשבון

**אל תשתמשו כש:**

- רווח לסמל ספציפי (השתמשו ב-`get_profit_by_symbol()`)
- רווח ממומש (מתודות היסטוריה)
- רוצים את אותה פונקציה בשם אחר (ראו `get_floating_profit()`)

---

## 🔗 דוגמאות

### דוגמה 1: בדיקת P&L בסיסית

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    total = await sugar.get_total_profit()

    if total > 0:
        print(f"סה״כ רווח: ${total:.2f}")
    elif total < 0:
        print(f"סה״כ הפסד: ${abs(total):.2f}")
    else:
        print("נקודת כניסה או אין פוזיציות")
```

### דוגמה 2: stop loss לכל הפוזיציות

```python
import asyncio

async def stop_loss_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_loss = -100.0

    while True:
        total_profit = await sugar.get_total_profit()

        print(f"P&L נוכחי: ${total_profit:.2f}")

        if total_profit <= max_loss:
            print(f"הפסד מקסימלי (${total_profit:.2f}), סוגרים הכל")
            closed = await sugar.close_all_positions()
            print(f"נסגרו {closed} פוזיציות")
            break

        await asyncio.sleep(5)
```

### דוגמה 3: יעד רווח

```python
async def profit_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("GBPUSD", volume=0.1)

    target_profit = 50.0

    print(f"מעקב עד רווח כולל ${target_profit}...")

    while True:
        total = await sugar.get_total_profit()

        if total >= target_profit:
            print(f"יעד הושג: ${total:.2f}")
            await sugar.close_all_positions()
            break

        print(f"נוכחי: ${total:.2f} / ${target_profit:.2f}")
        await asyncio.sleep(5)
```

---

## מלכודות נפוצות

**מלכודת 1: בלבול עם get_floating_profit**
```python
total1 = await sugar.get_total_profit()
total2 = await sugar.get_floating_profit()
# שתיהן מסכמות רווח צף מפוזיציות פתוחות
```

**מלכודת 2: 0.0 תקף**
```python
profit = await sugar.get_total_profit()

if profit != 0.0:
    print(f"P&L: ${profit:.2f}")
```

**מלכודת 3: לא רווח ממומש**
```python
profit = await sugar.get_total_profit()
# רק פוזיציות פתוחות — לא עסקאות שנסגרו
```

**פתרון:** היסטוריה לרווח ממומש
```python
floating = await sugar.get_total_profit()
print(f"צף: ${floating:.2f}")
```

---

## טיפים למקצוענים

**טיפ 1: אחוז רווח**

```python
balance = await sugar.get_balance()
profit = await sugar.get_total_profit()

profit_pct = (profit / balance) * 100

print(f"P&L צף: ${profit:.2f} ({profit_pct:+.2f}%)")
```

**טיפ 2: בהשוואה למרג'ין**
```python
margin = await sugar.get_margin()
profit = await sugar.get_total_profit()

if margin > 0:
    return_on_margin = (profit / margin) * 100
    print(f"תשואה על מרג'ין: {return_on_margin:+.2f}%")
```

**טיפ 3: רישום שינויי רווח**
```python
import asyncio

async def log_profit_changes():
    previous = await sugar.get_total_profit()

    while True:
        await asyncio.sleep(10)

        current = await sugar.get_total_profit()
        change = current - previous

        if abs(change) >= 1.0:
            print(f"P&L: ${previous:.2f} → ${current:.2f} ({change:+.2f})")
            previous = current
```

---

## 📚 ראו גם

- [get_profit_by_symbol](get_profit_by_symbol.md) — רווח לסמל
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — זהה ל-get_total_profit
- [get_open_positions](get_open_positions.md) — כל הפוזיציות
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — סגירת הכל