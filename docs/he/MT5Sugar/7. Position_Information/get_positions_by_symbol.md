# פוזיציות לפי סמל (`get_positions_by_symbol`)

> **מתודת Sugar:** מחזירה את כל הפוזיציות הפתוחות לסמל מסחר מסוים.

**מידע על ה-API:**

* **מתודה:** `sugar.get_positions_by_symbol(symbol)`
* **מחזירה:** רשימת פוזיציות לסמל (עלולה להיות ריקה)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר (למשל `"EURUSD"`) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `list[PositionInfo]` | רשימת פוזיציות לסמל (רשימה ריקה אם אין) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מסננת את כל הפוזיציות הפתוחות לפי סמל
- מחזירה רשימת התאמות
- מחזירה רשימה ריקה אם אין התאמות
- התאמת סמל רגישה לאותיות

**התנהגויות עיקריות:**

- מחזירה רשימה (עלולה להיות ריקה)
- נדרשת התאמה מדויקת לסמל
- כוללת פוזיציות BUY ו-SELL
- תומכת במספר פוזיציות לאותו סמל

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_positions_by_symbol()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ מסננת position_infos
    ↓ pos.symbol == symbol
    ↓ מחזירה רשימה מסוננת
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders()
2. Sugar מסננת position_infos לפי סמל
3. מחזירה רשימת התאמות
4. מחזירה רשימה ריקה אם אין התאמות

---

## מתי להשתמש

**השתמשו ב-`get_positions_by_symbol()` כש:**

- מנהלים פוזיציות לסמל מסוים
- מחשבים חשיפה לפי סמל
- סוגרים את כל הפוזיציות של סמל
- אסטרטגיות ממוקדות סמל

**אל תשתמשו כש:**

- צריכים את כל הפוזיציות (השתמשו ב-`get_open_positions()`)
- צריך רק מספר (השתמשו ב-`count_open_positions(symbol)`)
- רק בודקים קיום (השתמשו ב-`has_open_position(symbol)`)

---

## 🔗 דוגמאות

### דוגמה 1: פוזיציות EURUSD

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("אין פוזיציות EURUSD")
    else:
        print(f"פוזיציות EURUSD: {len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots, "
                  f"${pos.profit:.2f}")
```

### דוגמה 2: סגירת כל הפוזיציות של סמל

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"סוגרים {len(positions)} פוזיציות {symbol}...")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"נסגר #{pos.ticket}")

    print(f"נסגרו {closed}/{len(positions)} פוזיציות")
```

### דוגמה 3: ניתוח חשיפה לסמל

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume
        total_profit = sum(p.profit for p in positions)

        print(f"חשיפה {symbol}:")
        print(f"  BUY: {buy_volume} lots")
        print(f"  SELL: {sell_volume} lots")
        print(f"  נטו: {net_volume:+.2f} lots")
        print(f"  P&L: ${total_profit:.2f}")
```

---

## מלכודות נפוצות

**מלכודת 1: רגישות לאותיות**
```python
positions = await sugar.get_positions_by_symbol("eurusd")
```

**פתרון:**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
```

**מלכודת 2: רשימה ריקה**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]
```

**פתרון:**
```python
if positions:
    first = positions[0]
```

**מלכודת 3: סגירה תוך כדי איטרציה**
```python
for pos in positions:
    await sugar.close_position(pos.ticket)
```

**פתרון:**
```python
tickets = [p.ticket for p in positions]
for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## טיפים למקצוענים

**טיפ 1: פוזיציה נטו**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"נטו LONG: {net} lots")
elif net < 0:
    print(f"נטו SHORT: {abs(net)} lots")
else:
    print("שטוח (מגודר)")
```

**טיפ 2: הפוזיציה הגדולה ביותר**
```python
if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"הגדולה ביותר: #{largest.ticket} ({largest.volume} lots)")
```

**טיפ 3: ניתוח כל הסמלים**
```python
async def analyze_all_symbols(sugar):
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)
        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} פוזיציות, "
              f"{total_volume} lots, ${total_profit:.2f}")
```

---

## 📚 ראו גם

- [get_open_positions](get_open_positions.md) — כל הפוזיציות
- [get_position_by_ticket](get_position_by_ticket.md) — לפי טיקט
- [count_open_positions](count_open_positions.md) — ספירה לפי סמל
- [get_profit_by_symbol](get_profit_by_symbol.md) — רווח לסמל
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — סגירת כל הפוזיציות של סמל