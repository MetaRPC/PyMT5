# נפח מקסימלי (`get_max_lot_size`)

> **מתודת Sugar:** מחזירה את נפח הפוזיציה המקסימלי המותר לסמל.

**מידע על ה-API:**

* **מתודה:** `sugar.get_max_lot_size(symbol)`
* **מחזירה:** נפח מקסימלי ב-lots (float)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `float` | נפח מקסימלי ב-lots (למשל 100.0 במט״ח) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה את המקסימום שהברוקר מאפשר
- מגבלה לפי סמל
- חיוני לאימות נפח
- זהה ל-SymbolInfo.volume_max

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.get_max_lot_size()
    ↓ get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ symbol_info_double()
```

---

## מתי להשתמש

**השתמשו כש:** אימות נפחים גדולים, חיתוך נפח מחושב, מערכות ניהול סיכונים.

---

## 🔗 דוגמאות

### דוגמה 1: מקסימום לפי סמלים

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    for symbol in ["EURUSD", "XAUUSD", "BTCUSD"]:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")
```

### דוגמה 2: חיתוך לפני מסחר

```python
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
    desired_volume = 150.0
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"מקסימום {max_volume}, מקטינים מ-{desired_volume}")
        desired_volume = max_volume

    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### דוגמה 3: חיתוך אחרי calculate_position_size

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    calculated = await sugar.calculate_position_size(symbol, 10.0, 10)
    info = await sugar.get_symbol_info(symbol)
    final_volume = max(info.volume_min, min(calculated, info.volume_max))

    ticket = await sugar.buy_market(symbol, volume=final_volume)
```

---

## מלכודות נפוצות

**מלכודת 1:** מקסימום שונה בין סמלים — תמיד לשלוף דינמית.

**מלכודת 2:** לבדוק גם volume_min.

**מלכודת 3:** לעגל ל-volume_step לפני השוואה למקסימום.

---

## טיפים למקצוענים

**טיפ 1:** `validate_volume()` — עיגול וחיתוך.

**טיפ 2:** `get_volume_constraints()` — min, max, step.

**טיפ 3:** `calculate_safe_volume()` — עם הודעות התאמה.

---

## 📚 ראו גם

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md)
- [calculate_position_size](calculate_position_size.md)
- [can_open_position](can_open_position.md)