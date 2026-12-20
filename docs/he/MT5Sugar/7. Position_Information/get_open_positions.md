# כל הפוזיציות הפתוחות (`get_open_positions`)

> **מתודת Sugar:** מחזירה רשימה של כל הפוזיציות הפתוחות כרגע.

**מידע על ה-API:**

* **מתודה:** `sugar.get_open_positions()`
* **מחזירה:** רשימת אובייקטי פוזיציה
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_open_positions(self)
```

---

## 🔽 פרמטרי קלט

אין

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `list[PositionInfo]` | רשימת כל הפוזיציות הפתוחות (רשימה ריקה אם אין) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה את כל הפוזיציות הפתוחות מהמסוף
- מחזירה רשימת Python
- לכל פוזיציה מידע מלא (ticket, symbol, volume, profit וכו')
- מחזירה רשימה ריקה אם אין פוזיציות

**התנהגויות עיקריות:**

- מחזירה אובייקטי פוזיציה אמיתיים (לא סיכום)
- הרשימה עלולה להיות ריקה
- לכל פוזיציה: ticket, symbol, type, volume, price_open, profit, sl, tp וכו'
- ממוינת לפי מצב מיון ברירת מחדל (0)

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_open_positions()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ קוראת ל-
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ מסוף MT5
    ↓ מחזירה רשימת position_infos
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders() עם sort_mode=0
2. Service מעבירה ל-Account.opened_orders()
3. Account שולחת בקשת gRPC למסוף
4. המסוף מחזיר את כל הפוזיציות הפתוחות
5. Sugar ממירה לרשימת Python מ-position_infos
6. מחזירה רשימה (עלולה להיות ריקה)

---

## מתי להשתמש

**השתמשו ב-`get_open_positions()` כש:**

- צריך לעבור על כל הפוזיציות
- בודקים פרטי פוזיציה
- בונים מסנני פוזיציות מותאמים
- עוקבים אחרי כל העסקאות הפעילות

**אל תשתמשו כש:**

- צריך רק מספר (השתמשו ב-`count_open_positions()`)
- רק בודקים קיום (השתמשו ב-`has_open_position()`)
- צריכים פוזיציה ספציפית (השתמשו ב-`get_position_by_ticket()`)

---

## 🔗 דוגמאות

### דוגמה 1: רשימת כל הפוזיציות

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # כל הפוזיציות
    positions = await sugar.get_open_positions()

    if not positions:
        print("אין פוזיציות פתוחות")
    else:
        print(f"פוזיציות פתוחות: {len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"רווח: ${pos.profit:.2f}")

# פלט:
# פוזיציות פתוחות: 3
# #123456: EURUSD 0.1 lots, רווח: $12.50
# #123457: GBPUSD 0.05 lots, רווח: -$5.30
# #123458: USDJPY 0.2 lots, רווח: $25.80
```

### דוגמה 2: חישוב סטטיסטיקה

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"סה״כ פוזיציות: {len(positions)}")
        print(f"סה״כ נפח: {total_volume} lots")
        print(f"סה״כ רווח: ${total_profit:.2f}")
        print(f"ברווח: {profitable}, בהפסד: {losing}")
```

### דוגמה 3: סגירת כל הפוזיציות ברווח

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"נסגר #{pos.ticket} עם רווח ${pos.profit:.2f}")

    print(f"נסגרו {closed_count} פוזיציות ברווח")
```

---

## מלכודות נפוצות

**מלכודת 1: להניח שהרשימה לעולם לא ריקה**
```python
positions = await sugar.get_open_positions()
first_position = positions[0]  # IndexError אם ריק
```

**פתרון:** תמיד לבדוק אם הרשימה ריקה
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("אין פוזיציות פתוחות")
```

**מלכודת 2: שינוי תוך כדי איטרציה**
```python
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
```

**פתרון:** לאסוף טיקטים קודם
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**מלכודת 3: לא לטפל בסוג הפוזיציה**
```python
for pos in positions:
    pass  # pos.type עלול להיות SELL
```

**פתרון:**
```python
for pos in positions:
    if pos.type == 0:
        print(f"פוזיציית BUY: {pos.symbol}")
    else:
        print(f"פוזיציית SELL: {pos.symbol}")
```

---

## טיפים למקצוענים

**טיפ 1: סינון לפי קריטריונים מרובים**
```python
positions = await sugar.get_open_positions()

eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"נמצאו {len(eur_profitable)} פוזיציות EUR גדולות ברווח")
```

**טיפ 2: קיבוץ לפי סמל**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} פוזיציות, "
          f"{total_volume} lots, ${total_profit:.2f}")
```

**טיפ 3: מיון לפי רווח**

```python
positions = await sugar.get_open_positions()

sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("הביצועים הטובים ביותר:")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 ראו גם

- [get_position_by_ticket](get_position_by_ticket.md) — פוזיציה ספציפית
- [get_positions_by_symbol](get_positions_by_symbol.md) — סינון לפי סמל
- [count_open_positions](count_open_positions.md) — מספר פוזיציות
- [has_open_position](has_open_position.md) — בדיקת קיום