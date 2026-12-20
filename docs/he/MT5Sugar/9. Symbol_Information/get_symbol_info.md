# מידע על סמל (`get_symbol_info`)

> **מתודת Sugar:** מחזירה את כל פרמטרי המסחר של סמל.

**מידע על ה-API:**

* **מתודה:** `sugar.get_symbol_info(symbol)`
* **מחזירה:** מחלקת נתונים `SymbolInfo`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר (למשל `"EURUSD"`) |

---

## ערך מוחזר

מחלקת `SymbolInfo` עם השדות:

| שדה | סוג | תיאור |
|-------|------|-------------|
| `name` | `str` | שם הסמל |
| `bid` | `float` | מחיר BID נוכחי |
| `ask` | `float` | מחיר ASK נוכחי |
| `spread` | `int` | ספרד בנקודות |
| `digits` | `int` | ספרות עשרוניות במחיר |
| `point` | `float` | שינוי מחיר מינימלי (0.00001 ל-EURUSD) |
| `volume_min` | `float` | נפח מינימלי ב-lots |
| `volume_max` | `float` | נפח מקסימלי ב-lots |
| `volume_step` | `float` | צעד נפח (למשל 0.01) |
| `contract_size` | `float` | גודל חוזה (100,000 למט״ח סטנדרטי) |

**זורק:**

- `ValueError` אם הסמל לא נמצא

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה פרמטרי סמל מלאים בקריאה אחת
- מחזירה אובייקט SymbolInfo מובנה
- יעילה יותר ממספר קריאות נפרדות
- כוללת מחירים נוכחיים ומגבלות מסחר

**התנהגויות עיקריות:**

- ValueError אם הסמל לא קיים
- מחירי bid/ask בזמן השליפה
- מגבלות נפח לאימות לפני מסחר
- contract_size לחישובי מרג'ין/pip

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_symbol_info()
    ↓ קוראת ל-
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-get_symbol_params_many עם מסנן סמל
2. מחלצת 10 שדות מרכזיים ל-SymbolInfo
3. מחזירה SymbolInfo

---

## מתי להשתמש

**השתמשו ב-`get_symbol_info()` כש:**

- צריכים מספר פרמטרים לסמל
- מאמתים נפח לפני מסחר
- מחשבים ערך pip
- עיצוב מחיר לפי digits
- בודקים מגבלות מסחר

**אל תשתמשו כש:**

- רק מחיר נוכחי (השתמשו ב-`get_bid()`/`get_ask()`)
- פרמטר בודד (מתודות ייעודיות)
- כל הסמלים (השתמשו ב-`get_all_symbols()`)

---

## 🔗 דוגמאות

### דוגמה 1: פרטי סמל

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    info = await sugar.get_symbol_info("EURUSD")

    print(f"סמל: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"ספרד: {info.spread} נקודות")
    print(f"נפח: {info.volume_min} – {info.volume_max}")
    print(f"גודל חוזה: {info.contract_size}")
```

### דוגמה 2: אימות נפח

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    info = await sugar.get_symbol_info(symbol)

    if desired_volume < info.volume_min:
        print(f"נפח קטן מדי (מינימום: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"נפח גדול מדי (מקסימום: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"נפח עודכן: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### דוגמה 3: ערך pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    pip_value = info.point * 10 * info.contract_size

    print(f"ערך pip (1 lot): ${pip_value:.2f}")
    print(f"0.1 lot: ${pip_value * 0.1:.2f} לכל pip")
```

---

## מלכודות נפוצות

**מלכודת 1: ValueError**
```python
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)
```

**מלכודת 2: מחירים ישנים**
```python
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)
# info.bid/ask מיושנים
```

**פתרון:** `get_bid()`/`get_ask()` או שליפה מחדש

**מלכודת 3: point מול pip**
```python
spread_pips = info.spread / 10
```

---

## טיפים למקצוענים

**טיפ 1: עיצוב מחיר**
```python
formatted = f"{info.bid:.{info.digits}f}"
```

**טיפ 2: התאמת נפח**
```python
def adjust_volume(desired, info):
    volume = max(info.volume_min, min(desired, info.volume_max))
    volume = round(volume / info.volume_step) * info.volume_step
    return volume
```

**טיפ 3: מטמון SymbolInfo**
```python
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)
    return symbol_cache[symbol]
```

---

## 📚 ראו גם

- [get_all_symbols](get_all_symbols.md) — רשימת סמלים
- [is_symbol_available](is_symbol_available.md) — בדיקת קיום
- [get_symbol_digits](get_symbol_digits.md) — ספרות בלבד
- [get_min_stop_level](get_min_stop_level.md) — מרחק SL/TP מינימלי