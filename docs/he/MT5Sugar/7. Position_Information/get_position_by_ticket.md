# פוזיציה לפי טיקט (`get_position_by_ticket`)

> **מתודת Sugar:** מחזירה פוזיציה ספציפית לפי מספר טיקט.

**מידע על ה-API:**

* **מתודה:** `sugar.get_position_by_ticket(ticket)`
* **מחזירה:** אובייקט פוזיציה או `None` אם לא נמצא
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | כן | - | מספר טיקט של הפוזיציה לחיפוש |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `PositionInfo \| None` | אובייקט פוזיציה אם נמצא, `None` אם לא |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מחפשת פוזיציה לפי מספר טיקט
- מחזירה מידע מלא אם נמצאה
- מחזירה `None` אם לא נמצאה
- סורקת את כל הפוזיציות הפתוחות

**התנהגויות עיקריות:**

- מחזירה None (לא חריגה) אם לא נמצאה
- מחפשת רק בפוזיציות פתוחות (לא בסגורות)
- מחזירה התאמה ראשונה (טיקטים ייחודיים)
- אובייקט מלא עם כל השדות

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_position_by_ticket()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ עוברת על position_infos
    ↓ מתאימה ticket
    ↓ מחזירה פוזיציה או None
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders()
2. Sugar עוברת על position_infos
3. משווה כל pos.ticket לטיקט המבוקש
4. מחזירה אובייקט פוזיציה בהתאמה
5. מחזירה None אם אין התאמה

---

## מתי להשתמש

**השתמשו ב-`get_position_by_ticket()` כש:**

- צריכים פרטים על פוזיציה מסוימת
- יש טיקט מפעולה קודמת
- בודקים אם פוזיציה ספציפית עדיין פתוחה
- עוקבים אחרי עסקה מסוימת

**אל תשתמשו כש:**

- צריכים את כל הפוזיציות (השתמשו ב-`get_open_positions()`)
- רק בודקים קיום (השתמשו ב-`has_open_position()`)
- צריכים לפי סמל (השתמשו ב-`get_positions_by_symbol()`)

---

## 🔗 דוגמאות

### דוגמה 1: בדיקת סטטוס פוזיציה

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    ticket = await sugar.buy_market(volume=0.1)
    print(f"נפתחה פוזיציה #{ticket}")

    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print("פוזיציה נמצאה:")
        print(f"  סמל: {position.symbol}")
        print(f"  נפח: {position.volume}")
        print(f"  רווח: ${position.profit:.2f}")
    else:
        print(f"פוזיציה #{ticket} לא נמצאה (כבר נסגרה?)")
```

### דוגמה 2: מעקב עד ליעד

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"מעקב אחרי #{ticket} עד רווח ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("הפוזיציה נסגרה (SL/TP או סגירה ידנית)")
            break

        print(f"רווח נוכחי: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("יעד הושג, סוגרים")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### דוגמה 3: אימות מספר פוזיציות

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"עדיין פתוחות: {len(still_open)}")
    print(f"נסגרו: {len(closed)}")
```

---

## מלכודות נפוצות

**מלכודת 1: לא לבדוק None**
```python
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError אם None
```

**פתרון:**
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("פוזיציה לא נמצאה")
```

**מלכודת 2: טיקט שגוי**
```python
order_ticket = await sugar.buy_limit(price=1.0840)

position = await sugar.get_position_by_ticket(order_ticket)
# None עד שהפקודה מתמלאת
```

**פתרון:** לאחר מילוי, אותו טיקט הופך לפוזיציה
```python
order_ticket = await sugar.buy_limit(price=1.0840)
# המתנה למילוי...
position = await sugar.get_position_by_ticket(order_ticket)
```

**מלכודת 3: קריאות חוזרות בלולאה צפופה**
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(0.1)
```

**פתרון:** מרווח סביר
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)
```

---

## טיפים למקצוענים

**טיפ 1: שמירת נתוני פוזיציה במטמון**

```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**טיפ 2: מעקב אחרי פוזיציה לאורך זמן**
```python
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"זז {pips_moved:.1f} pips מהכניסה")
```

**טיפ 3: בדיקת מספר טיקטים בבת אחת**

```python
async def check_tickets(sugar, tickets):
    """בדיקת מספר טיקטים ביעילות."""
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"נמצאו {len(positions)} מתוך {len(tickets)}")
```

---

## 📚 ראו גם

- [get_open_positions](get_open_positions.md) — כל הפוזיציות
- [get_positions_by_symbol](get_positions_by_symbol.md) — לפי סמל
- [has_open_position](has_open_position.md) — בדיקת קיום
- [close_position](../6.%20Position_Management/close_position.md) — סגירה