# חישוב מרג'ין נדרש (`calculate_required_margin`)

> **מתודת Sugar:** מחשבת את המרג'ין הנדרש לפתיחת פוזיציה עם הפרמטרים שצוינו.

**מידע על ה-API:**

* **מתודה:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **מחזירה:** מרג'ין נדרש במטבע החשבון (float)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר |
| `volume` | `float` | כן | - | נפח ב-lots |
| `order_type` | `Optional[int]` | לא | `None` | סוג פקודה (ברירת מחדל BUY) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `float` | מרג'ין נדרש במטבע החשבון |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מחשבת מרג'ין לפתיחת פוזיציה
- משתמשת בחישוב המסוף
- לוקחת בחשבון מינוף ומפרט סמל
- מחזירה סכום במטבע החשבון

**נוסחה (בקירוב):**

`margin = (volume × contract_size × price) / leverage`

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.calculate_required_margin()
    ↓ get_symbol_tick()
    ↓ OrderCalcMarginRequest
    ↓ MT5Account.order_calc_margin()
    ↓ TradingService.OrderCalcMargin()
```

---

## מתי להשתמש

**השתמשו כש:** בודקים מרג'ין לפני מסחר, נפח מקסימלי לפי מרג'ין פנוי, אימות לפני פקודה.

---

## 🔗 דוגמאות

### דוגמה 1: בדיקה לפני מסחר

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    print(f"מרג'ין נדרש: ${margin_needed:.2f}")
    print(f"מרג'ין פנוי: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"נפתח: {ticket}")
    else:
        print(f"חסר: ${margin_needed - free_margin:.2f}")
```

### דוגמה 2: נפח מקסימלי לפי מרג'ין

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    free_margin = await sugar.get_free_margin()

    min_vol, max_vol, best_volume = 0.01, 100.0, 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2
        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step
    print(f"נפח מקסימלי: {best_volume} lots")
```

### דוגמה 3: השוואה בין סמלים

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    volume = 1.0
    for symbol in ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")
```

---

## מלכודות נפוצות

**מלכודת 1:** free_margin כבר מפחית פוזיציות פתוחות.

**מלכודת 2:** לחשב מרג'ין מחדש ממש לפני הפקודה.

**מלכודת 3:** לציין order_type ל-SELL אם נדרש (XAUUSD וכו').

---

## טיפים למקצוענים

**טיפ 1:** `check_sufficient_margin()` — חריגה אם אין מספיק.

**טיפ 2:** `simulate_trade_impact()` — רמת מרג'ין אחרי פקודה.

**טיפ 3:** `calculate_volume_for_margin_level()` — נפח לשמירה על רמת מרג'ין יעד.

---

## 📚 ראו גם

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md)
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md)
- [can_open_position](can_open_position.md)
- [calculate_position_size](calculate_position_size.md)