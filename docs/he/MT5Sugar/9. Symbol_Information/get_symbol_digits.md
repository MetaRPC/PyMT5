# ספרות עשרוניות של סמל (`get_symbol_digits`)

> **מתודת Sugar:** מחזירה כמה ספרות אחרי הנקודה יש במחיר הסמל.

**מידע על ה-API:**

* **מתודה:** `sugar.get_symbol_digits(symbol)`
* **מחזירה:** מספר ספרות עשרוניות (int)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | מספר ספרות (5 ל-EURUSD, 3 ל-USDJPY, 2 ל-XAUUSD) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה את דיוק העשרוניות של מחירי הסמל
- חיוני לעיצוב תצוגת מחירים
- בשימוש בחישובי מחיר
- ערך ספציפי לברוקר

**התנהגויות עיקריות:**

- מט״ח ראשי: בדרך כלל 5 ספרות
- זוגות JPY: בדרך כלל 3
- מתכות: בדרך כלל 2
- נדרש לעיגול ותצוגה נכונה

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_symbol_digits()
    ↓ קוראת ל-
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
```

---

## מתי להשתמש

**השתמשו ב-`get_symbol_digits()` כש:**

- מעצבים מחירים לתצוגה
- מעגלים מחירים לדיוק תקף
- מחשבים הפרשי מחיר
- רושמים מחירים בלוג
- בודקים קלט מחיר

**אל תשתמשו כש:**

- כבר יש SymbolInfo (השתמשו ב-info.digits)
- סמל עם דיוק ידוע
- עובדים עם נפחים ולא מחירים

---

## 🔗 דוגמאות

### דוגמה 1: עיצוב מחירים

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} ספרות)")
```

### דוגמה 2: עיגול לדיוק תקף

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    calculated_price = 1.084567890123

    digits = await sugar.get_symbol_digits(symbol)
    valid_price = round(calculated_price, digits)

    print(f"מחושב: {calculated_price}")
    print(f"מעוגל ({digits} ספרות): {valid_price:.{digits}f}")

    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )
```

### דוגמה 3: חישוב pips

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    price1 = 1.08432
    price2 = 1.08567
    digits = await sugar.get_symbol_digits(symbol)
    diff = abs(price2 - price1)

    if digits == 5 or digits == 3:
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} ספרות):")
    print(f"הפרש: {pips:.1f} pips")
```

---

## מלכודות נפוצות

**מלכודת 1: קידוד קשיח של digits**
```python
formatted = f"{price:.5f}"
```

**פתרון:**
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**מלכודת 2: בלבול digits ו-point**
```python
digits = await sugar.get_symbol_digits("EURUSD")
point = 10 ** -digits
```

**פתרון:**
```python
info = await sugar.get_symbol_info("EURUSD")
point = info.point
```

---

## טיפים למקצוענים

**טיפ 1: מעצב מחיר**
```python
async def format_price(sugar, symbol, price):
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"
```

**טיפ 2: מאמת דיוק**
```python
async def validate_price_precision(sugar, symbol, price):
    digits = await sugar.get_symbol_digits(symbol)
    rounded = round(price, digits)
    if rounded != price:
        print(f"אזהרה: {price} עוגל ל-{rounded:.{digits}f}")
        return rounded
    return price
```

**טיפ 3: טבלת מחירים**
```python
async def price_table(sugar, symbols):
    print(f"{'סמל':<10} {'BID':<12} {'ASK':<12} {'ספרד'}")
    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid
        print(f"{symbol:<10} {bid:<12.{digits}f} {ask:<12.{digits}f} {spread:.{digits}f}")
```

---

## 📚 ראו גם

- [get_symbol_info](get_symbol_info.md) — מידע מלא (כולל digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) — מחיר BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) — מחיר ASK