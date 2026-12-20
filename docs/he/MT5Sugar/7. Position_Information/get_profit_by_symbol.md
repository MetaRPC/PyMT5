# רווח לפי סמל (`get_profit_by_symbol`)

> **מתודת Sugar:** מחזירה סה״כ רווח/הפסד צף (לא ממומש) לסמל מסוים.

**מידע על ה-API:**

* **מתודה:** `sugar.get_profit_by_symbol(symbol)`
* **מחזירה:** סה״כ P&L צף לסמל כ-float
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_profit_by_symbol(self, symbol: str) -> float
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
| `float` | סה״כ P&L צף לסמל במטבע החשבון (חיובי = רווח, שלילי = הפסד) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מסכמת רווח/הפסד לכל הפוזיציות של הסמל
- מחזירה P&L צף (לא ממומש) לסמל
- מחזירה 0.0 אם אין פוזיציות לסמל
- מחושבת במטבע החשבון

**התנהגויות עיקריות:**

- התאמת סמל רגישה לאותיות
- כוללת BUY ו-SELL
- מחזירה 0.0 אם אין התאמות
- רק P&L צף

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_profit_by_symbol()
    ↓ קוראת ל-
MT5Service.get_opened_orders(sort_mode=0)
    ↓ מסננת לפי סמל
    ↓ מסכמת pos.profit כש-pos.symbol == symbol
    ↓ מחזירה סה״כ
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders()
2. Sugar מסננת position_infos לפי סמל
3. מסכמת pos.profit לפוזיציות תואמות
4. מחזירה סכום (0.0 אם אין התאמות)

---

## מתי להשתמש

**השתמשו ב-`get_profit_by_symbol()` כש:**

- מעקב ביצועים לפי סמל
- ניהול סיכונים לפי סמל
- השוואת רווחיות בין סמלים
- אסטרטגיות ממוקדות סמל

**אל תשתמשו כש:**

- צריך רווח לכל החשבון (השתמשו ב-`get_total_profit()`)
- רווח לפוזיציה בודדת (השתמשו ב-position.profit)
- רווח ממומש (מתודות היסטוריה)

---

## 🔗 דוגמאות

### דוגמה 1: P&L בסיסי לסמל

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    eurusd_profit = await sugar.get_profit_by_symbol("EURUSD")

    if eurusd_profit > 0:
        print(f"רווח EURUSD: ${eurusd_profit:.2f}")
    elif eurusd_profit < 0:
        print(f"הפסד EURUSD: ${abs(eurusd_profit):.2f}")
    else:
        print("EURUSD בנקודת כניסה או ללא פוזיציות")
```

### דוגמה 2: השוואת סמלים

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    print("ביצועים לפי סמל:")
    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit != 0.0:
            status = "רווח" if profit > 0 else "הפסד"
            print(f"  {symbol}: ${profit:+.2f} ({status})")
        else:
            print(f"  {symbol}: אין פוזיציות")
```

### דוגמה 3: stop loss ברמת סמל

```python
import asyncio

async def symbol_stop_loss():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_loss = -50.0

    await sugar.buy_market(symbol, volume=0.1)

    print(f"מעקב אחרי {symbol}, הפסד מקסימלי ${max_loss}...")

    while True:
        profit = await sugar.get_profit_by_symbol(symbol)

        print(f"P&L {symbol}: ${profit:.2f}")

        if profit <= max_loss:
            print(f"הגענו להפסד המקסימלי, סוגרים את כל {symbol}")

            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"נסגרו {closed} פוזיציות {symbol}")
            break

        await asyncio.sleep(5)
```

---

## מלכודות נפוצות

**מלכודת 1: אותיות בסמל**
```python
profit = await sugar.get_profit_by_symbol("eurusd")
```

**פתרון:**
```python
profit = await sugar.get_profit_by_symbol("EURUSD")
```

**מלכודת 2: 0.0 במקום None**
```python
if profit:
    print("יש רווח/הפסד")
```

**פתרון:**
```python
if profit != 0.0:
    print(f"P&L EURUSD: ${profit:.2f}")
```

**מלכודת 3: אי אפשר להבחין בין «אין פוזיציות» ל«breakeven»**
```python
profit = await sugar.get_profit_by_symbol("XAUUSD")
```

**פתרון:**
```python
count = await sugar.count_open_positions("XAUUSD")

if count > 0:
    profit = await sugar.get_profit_by_symbol("XAUUSD")
    print(f"XAUUSD {count} פוזיציות: ${profit:.2f}")
```

---

## טיפים למקצוענים

**טיפ 1: הסמל הטוב/גרוע ביותר**
```python
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

profits = {}
for symbol in symbols:
    profits[symbol] = await sugar.get_profit_by_symbol(symbol)

best_symbol = max(profits, key=profits.get)
worst_symbol = min(profits, key=profits.get)

print(f"הטוב ביותר: {best_symbol} (${profits[best_symbol]:.2f})")
print(f"הגרוע ביותר: {worst_symbol} (${profits[worst_symbol]:.2f})")
```

**טיפ 2: חשיפה ו-P&L**
```python
async def symbol_exposure(sugar, symbol):
    count = await sugar.count_open_positions(symbol)
    profit = await sugar.get_profit_by_symbol(symbol)
    positions = await sugar.get_positions_by_symbol(symbol)
    total_volume = sum(p.volume for p in positions)

    return {
        "symbol": symbol,
        "count": count,
        "volume": total_volume,
        "profit": profit
    }
```

**טיפ 3: סגירת סמלים מפסידים**
```python
async def close_losing_symbols(sugar, max_loss=-20.0):
    all_positions = await sugar.get_open_positions()
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        profit = await sugar.get_profit_by_symbol(symbol)

        if profit < max_loss:
            closed = await sugar.close_all_positions(symbol=symbol)
            print(f"נסגרו {closed} פוזיציות {symbol} (הפסד: ${profit:.2f})")
```

---

## 📚 ראו גם

- [get_total_profit](get_total_profit.md) — רווח כולל לכל הסמלים
- [get_positions_by_symbol](get_positions_by_symbol.md) — פוזיציות לסמל
- [count_open_positions](count_open_positions.md) — ספירה לפי סמל
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) — סגירה לפי סמל