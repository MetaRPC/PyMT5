# ספירת פוזיציות פתוחות (`count_open_positions`)

> **מתודת Sugar:** מחזירה את מספר הפוזיציות הפתוחות (אופציונלית: סינון לפי סמל).

**מידע על ה-API:**

* **מתודה:** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **מחזירה:** מספר הפוזיציות כמספר שלם
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | סינון לפי סמל (`None` = לספור הכל) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `int` | מספר הפוזיציות הפתוחות (0 אם אין) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- סופרת פוזיציות פתוחות
- אופציונלית: מסננת לפי סמל
- מחזירה מספר שלם
- מחזירה 0 אם אין פוזיציות

**התנהגויות עיקריות:**

- בלי סמל: סופרת את כל הפוזיציות
- עם סמל: סופרת רק את הסמל הזה
- התאמת סמל רגישה לאותיות (case-sensitive)
- תמיד מחזירה int (לא None)

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.count_open_positions()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ סופרת len(position_infos)
    ↓ או sum(1 for pos if pos.symbol == symbol)
    ↓ מחזירה את הספירה
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders()
2. בלי סמל: מחזירה len(position_infos)
3. עם סמל: סופרת פוזיציות תואמות
4. מחזירה מספר שלם

---

## מתי להשתמש

**השתמשו ב-`count_open_positions()` כש:**

- צריך מספר פוזיציות
- מגבילים מקסימום פוזיציות
- מעקב אחרי כמות פוזיציות
- סטטיסטיקה ודיווח

**אל תשתמשו כש:**

- רק בודקים קיום (השתמשו ב-`has_open_position()`)
- צריכים פרטי פוזיציה (השתמשו ב-`get_open_positions()`)
- צריכים פוזיציה ספציפית (השתמשו ב-`get_position_by_ticket()`)

---

## 🔗 דוגמאות

### דוגמה 1: ספירה בסיסית

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # ספירת כל הפוזיציות
    total = await sugar.count_open_positions()
    print(f"סה״כ פוזיציות פתוחות: {total}")

    # לפי סמל
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD: {eurusd_count}")
    print(f"GBPUSD: {gbpusd_count}")
```

### דוגמה 2: הגבלת מספר פוזיציות

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"נפתחה פוזיציה #{ticket} ({current_count + 1}/{max_positions})")
    else:
        print(f"הגעתם למקסימום פוזיציות ({max_positions})")
```

### דוגמה 3: מגבלות לפי סמל

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"נפתחה פוזיציה {symbol} ({eurusd_count + 1}/{max_per_symbol})")
    else:
        print(f"מקסימום פוזיציות {symbol} הושג")
```

---

## מלכודות נפוצות

**מלכודת 1: רגישות לאותיות בסמל**
```python
# שגיאה: אותיות גדולות/קטנות חשובות
count = await sugar.count_open_positions("eurusd")
# מחזיר 0 אם הפוזיציות הן "EURUSD"
```

**פתרון:** סמלים באותיות גדולות
```python
count = await sugar.count_open_positions("EURUSD")
```

**מלכודת 2: לצפות ל-None במקום 0**
```python
count = await sugar.count_open_positions()

if count:
    print("יש פוזיציות")
```

**פתרון:** השוואה מפורשת או truthiness
```python
if count > 0:
    print("יש פוזיציות")
```

**מלכודת 3: ספירה חוזרת בלולאה**
```python
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        pass
```

**פתרון:** לשמור במטמון
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        pass
```

---

## טיפים למקצוענים

**טיפ 1: בדיקת קיבולת**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """כמה פוזיציות נוספות אפשר לפתוח."""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

remaining = await get_remaining_capacity(sugar)
print(f"אפשר לפתוח עוד {remaining} פוזיציות")
```

**טיפ 2: התפלגות לפי סמל**
```python
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}: {count} פוזיציות")
```

**טיפ 3: המתנה עד למספר יעד**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """המתנה עד שמספר הפוזיציות מגיע ליעד."""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"הגענו ל-{current} פוזיציות")
            break

        print(f"ממתינים... {current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 ראו גם

- [has_open_position](has_open_position.md) — בדיקה אם יש פוזיציות
- [get_open_positions](get_open_positions.md) — כל הפוזיציות
- [get_positions_by_symbol](get_positions_by_symbol.md) — פוזיציות לפי סמל
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — סגירת הכל