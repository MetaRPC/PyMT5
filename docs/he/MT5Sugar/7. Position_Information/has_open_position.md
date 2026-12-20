# בדיקה אם יש פוזיציות פתוחות (`has_open_position`)

> **מתודת Sugar:** בדיקה מהירה אם יש פוזיציות פתוחות (אופציונלית: סינון לפי סמל).

**מידע על ה-API:**

* **מתודה:** `sugar.has_open_position(symbol: Optional[str] = None)`
* **מחזירה:** `True` אם יש פוזיציות, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | סינון לפי סמל (`None` = כל סמל) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם יש פוזיציות (לפי המסנן), אחרת `False` |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- בודקת אם יש פוזיציות פתוחות
- אופציונלית: מסננת לפי סמל
- מחזירה בוליאני
- בדיקה יעילה בלי להביא פרטים מלאים

**התנהגויות עיקריות:**

- בלי סמל: כל פוזיציה פתוחה
- עם סמל: רק פוזיציות של אותו סמל
- התאמת סמל רגישה לאותיות
- מחזירה False אם אין פוזיציות

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.has_open_position()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ בודקת len(position_infos) > 0
    ↓ או any(pos.symbol == symbol)
    ↓ מחזירה בוליאני
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders()
2. בלי סמל: בודקת אם אורך position_infos > 0
3. עם סמל: בודקת אם יש פוזיציה תואמת
4. מחזירה True אם נמצא, אחרת False

---

## מתי להשתמש

**השתמשו ב-`has_open_position()` כש:**

- בדיקת קיום מהירה לפני פעולה
- וידוא שאין פוזיציות לפני צעד מסוים
- לוגיקה מותנית לפי פוזיציות
- בדיקות מקדימות (pre-flight)

**אל תשתמשו כש:**

- צריך מספר פוזיציות (השתמשו ב-`count_open_positions()`)
- צריכים פרטים (השתמשו ב-`get_open_positions()`)
- צריכים פוזיציה ספציפית (השתמשו ב-`get_position_by_ticket()`)

---

## 🔗 דוגמאות

### דוגמה 1: בדיקה לפני פתיחה

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"נפתחה פוזיציה #{ticket}")
    else:
        print("כבר יש פוזיציות פתוחות, מדלגים")
```

### דוגמה 2: בדיקה לפי סמל

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"פוזיציות EURUSD: {'כן' if has_eurusd else 'לא'}")
    print(f"פוזיציות GBPUSD: {'כן' if has_gbpusd else 'לא'}")

    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### דוגמה 3: המתנה עד שכל הפוזיציות נסגרו

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    await sugar.close_all_positions()

    print("ממתינים שכל הפוזיציות ייסגרו...")

    while await sugar.has_open_position():
        print("עדיין יש פוזיציות פתוחות...")
        await asyncio.sleep(2)

    print("כל הפוזיציות נסגרו")
```

---

## מלכודות נפוצות

**מלכודת 1: רגישות לאותיות בסמל**
```python
has_pos = await sugar.has_open_position("eurusd")
```

**פתרון:**
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**מלכודת 2: בלבול עם ספירה**
```python
if await sugar.has_open_position():
    pass  # לא יודעים כמה פוזיציות
```

**פתרון:**
```python
count = await sugar.count_open_positions()
print(f"יש {count} פוזיציות")
```

**מלכודת 3: שכחת await**
```python
if sugar.has_open_position():
    pass
```

**פתרון:**
```python
if await sugar.has_open_position():
    pass
```

---

## טיפים למקצוענים

**טיפ 1: תבנית בדיקה לפני פעולה**
```python
if await sugar.has_open_position("EURUSD"):
    print("כבר סוחרים ב-EURUSD")
else:
    await sugar.buy_market("EURUSD", volume=0.1)
```

**טיפ 2: בדיקת מספר סמלים**
```python
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}: בפוזיציה")
    else:
        print(f"{symbol}: שטוח (flat)")
```

**טיפ 3: שימוש כ-assertion**
```python
assert not await sugar.has_open_position(), "חייבים להתחיל בלי פוזיציות"

ticket = await sugar.buy_market(volume=0.01)

assert await sugar.has_open_position(), "פוזיציה אמורה להיות פתוחה"
```

---

## 📚 ראו גם

- [count_open_positions](count_open_positions.md) — מספר פוזיציות
- [get_open_positions](get_open_positions.md) — כל הפוזיציות
- [get_positions_by_symbol](get_positions_by_symbol.md) — לפי סמל
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — סגירת הכל