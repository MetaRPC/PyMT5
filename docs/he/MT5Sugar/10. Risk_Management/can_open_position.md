# האם אפשר לפתוח פוזיציה (`can_open_position`)

> **מתודת Sugar:** מאמתת אם ניתן לפתוח פוזיציה עם הפרמטרים שצוינו.

**מידע על ה-API:**

* **מתודה:** `sugar.can_open_position(symbol, volume)`
* **מחזירה:** tuple `(can_open: bool, reason: str)`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר |
| `volume` | `float` | כן | - | נפח ב-lots |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `Tuple[bool, str]` | האם ניתן לפתוח + סיבה (`"OK"` או תיאור שגיאה) |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- בודקת פקודה לפני ביצוע
- בודקת מרג'ין, זמינות סמל, מגבלות נפח
- לא פותחת פקודה בפועל
- משתמשת ב-order_check של MT5

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.can_open_position()
    ↓ get_symbol_tick()
    ↓ MrpcMqlTradeRequest (BUY ב-ASK)
    ↓ MT5Service.check_order() → order_check
```

---

## מתי להשתמש

**השתמשו כש:** אימות לפני פתיחה, בדיקת מרג'ין, מערכות בטוחות.

**אל תשתמשו כש:** ביצועים קריטיים ואימות מיותר.

---

## 🔗 דוגמאות

### דוגמה 1: פתיחה בטוחה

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

    symbol = "EURUSD"
    volume = 1.0

    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"אימות עבר: {reason}")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"נפתח: {ticket}")
    else:
        print(f"לא ניתן לפתוח: {reason}")
```

### דוגמה 2: נפח קטן יותר בכשל

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 10.0

    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)
            if can_open:
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"נפתח {volume} lots: {ticket}")
                break
```

### דוגמה 3: רשימת סמלים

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

    for symbol in ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]:
        can_open, reason = await sugar.can_open_position(symbol, 0.1)
        status = "OK" if can_open else reason
        print(f"  {symbol}: {status}")
```

---

## מלכודות נפוצות

**מלכודת 1:** הודעת שגיאה עלולה להיות כללית (`Check failed: code=1`).

**מלכודת 2:** אימות לא מבטיח הצלחה בביצוע — תנאי שוק משתנים.

**מלכודת 3:** בודקת BUY; לרוב מרג'ין דומה ל-SELL באותו נפח.

---

## טיפים למקצוענים

**טיפ 1:** `safe_buy_market()` — אימות ואז פתיחה.

**טיפ 2:** `find_max_volume()` — חיפוש נפח מקסימלי ב-binary search.

**טיפ 3:** `validate_trade()` — סמל + can_open + מרג'ין.

---

## 📚 ראו גם

- [calculate_required_margin](calculate_required_margin.md)
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md)
- [buy_market](../4.%20Simple_Trading/buy_market.md)
- [calculate_position_size](calculate_position_size.md)