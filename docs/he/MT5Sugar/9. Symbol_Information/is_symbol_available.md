# האם הסמל זמין (`is_symbol_available`)

> **מתודת Sugar:** בודקת אם סמל מסחר קיים וזמין.

**מידע על ה-API:**

* **מתודה:** `sugar.is_symbol_available(symbol)`
* **מחזירה:** בוליאני — האם הסמל קיים
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל לבדיקה (למשל `"EURUSD"`) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם הסמל קיים וזמין, אחרת `False` |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- בודקת אם הסמל קיים אצל הברוקר
- מאמתת שהסמל זמין כרגע
- אימות מהיר לפני מסחר
- מחזירה True/False

**התנהגויות עיקריות:**

- False אם הסמל לא קיים או מושבת
- שם סמל רגיש לאותיות
- שאילתה בודדת מהירה
- לא בודקת אם ניתן לסחור עכשיו — רק קיום הסמל

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.is_symbol_available()
    ↓ קוראת ל-
MT5Service.symbol_exist(symbol)
    ↓ קוראת ל-
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.symbol_exist()
2. Service מעבירה ל-Account.symbol_exist()
3. Account שולחת gRPC למסוף
4. מחזירה exists כ-bool

---

## מתי להשתמש

**השתמשו ב-`is_symbol_available()` כש:**

- מאמתים קלט משתמש לפני מסחר
- בודקים קיום לפני get_symbol_info
- מניעת שגיאות בלולאות מסחר
- אימות רשימות סמלים

**אל תשתמשו כש:**

- כבר יודעים שהסמל קיים
- צריכים מידע מלא (השתמשו ב-`get_symbol_info()`)
- רשימת כל הסמלים (השתמשו ב-`get_all_symbols()`)

---

## 🔗 דוגמאות

### דוגמה 1: מסחר בטוח

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} זמין")
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"פקודה: {ticket}")
    else:
        print(f"{symbol} לא זמין אצל הברוקר הזה")
```

### דוגמה 2: אימות קלט משתמש

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    user_symbol = input("הזינו סמל: ").upper()

    if not await sugar.is_symbol_available(user_symbol):
        print(f"שגיאה: '{user_symbol}' לא זמין")
        return

    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")
```

### דוגמה 3: אימות רשימת מעקב

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"תקינים ({len(valid_symbols)}): {valid_symbols}")
    print(f"לא תקינים ({len(invalid_symbols)}): {invalid_symbols}")
```

---

## מלכודות נפוצות

**מלכודת 1: אותיות בסמל**
```python
exists = await sugar.is_symbol_available("eurusd")
```

**פתרון:**
```python
exists = await sugar.is_symbol_available(symbol.upper())
```

**מלכודת 2: זמין ≠ ניתן לסחור עכשיו**
```python
if await sugar.is_symbol_available("EURUSD"):
    await sugar.buy_market("EURUSD", volume=0.1)  # עדיין עלול להיכשל
```

**פתרון:** לטפל בשגיאות מסחר בנפרד

**מלכודת 3: בדיקות מיותרות חוזרות**
```python
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")
```

**פתרון:** בדיקה אחת ואז המשך

---

## טיפים למקצוענים

**טיפ 1: סמל חלופי**
```python
async def get_symbol_with_fallback(primary, fallback):
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} לא זמין, משתמשים ב-{fallback}")
        return fallback
    raise ValueError(f"לא {primary} ולא {fallback} זמינים")
```

**טיפ 2: אימות אצווה**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    results = {}
    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)
    return results
```

**טיפ 3: get_symbol_info בטוח**
```python
async def get_symbol_info_safe(symbol: str):
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"סמל '{symbol}' לא זמין")
    return await sugar.get_symbol_info(symbol)
```

---

## 📚 ראו גם

- [get_symbol_info](get_symbol_info.md) — מידע מלא על הסמל
- [get_all_symbols](get_all_symbols.md) — כל הסמלים הזמינים
- [get_symbol_digits](get_symbol_digits.md) — ספרות עשרוניות