# חישוב גודל פוזיציה (`calculate_position_size`)

> **מתודת Sugar:** מחשבת גודל פוזיציה אופטימלי לפי אחוז סיכון בחשבון ומרחק Stop Loss.

**מידע על ה-API:**

* **מתודה:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **מחזירה:** גודל פוזיציה ב-lots (float)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | כן | - | סמל מסחר (למשל `"EURUSD"`) |
| `risk_percent` | `float` | כן | - | סיכון באחוזים מהיתרה (2.0 = 2%) |
| `sl_pips` | `float` | כן | - | מרחק Stop Loss ב-pips |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `float` | נפח אופטימלי ב-lots, מותאם למגבלות הסמל |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מחשבת נפח לפי אחוז סיכון קבוע בחשבון
- נוסחת ניהול סיכונים סטנדרטית למט״ח
- מתאימה אוטומטית ל-volume_min, volume_max ו-volume_step
- מחזירה נפח מוכן לפקודות

**התנהגויות עיקריות:**

- נוסחה: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- `pip_value = point × 10 × contract_size`
- עיגול ל-volume_step וחיתוך ל-min/max
- מבוסס על יתרת החשבון הנוכחית

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.calculate_position_size()
    ↓ get_balance()
    ↓ get_symbol_info(symbol)
    ↓ risk_amount, pip_value, volume
    ↓ עיגול וחיתוך
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-get_balance()
2. Sugar קוראת ל-get_symbol_info()
3. מחשבת risk_amount, pip_value ונפח גולמי
4. מעגלת ל-volume_step וחותכת ל-min/max
5. מחזירה נפח סופי

---

## מתי להשתמש

**השתמשו ב-`calculate_position_size()` כש:**

- ניהול סיכונים באחוז קבוע
- מערכות מסחר אוטומטיות
- חישוב נפח בטוח
- כללי ניהול הון

**אל תשתמשו כש:**

- נפח lots קבוע
- מסחר ידני בנפח שנקבע מראש
- אין Stop Loss

---

## 🔗 דוגמאות

### דוגמה 1: 2% סיכון לעסקה

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0
    sl_pips = 50

    volume = await sugar.calculate_position_size(symbol, risk_percent, sl_pips)
    balance = await sugar.get_balance()

    print(f"יתרה: ${balance:.2f}")
    print(f"סיכון: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"SL: {sl_pips} pips")
    print(f"נפח: {volume} lots")

    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(symbol, volume=volume, sl=sl_price)
    print(f"פקודה: {ticket}")
```

### דוגמה 2: רמות סיכון שונות

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    sl_pips = 30
    print(f"נפחים ל-EURUSD עם SL {sl_pips} pips:")

    for risk_pct in [0.5, 1.0, 2.0, 5.0]:
        volume = await sugar.calculate_position_size("EURUSD", risk_pct, sl_pips)
        print(f"  {risk_pct}%: {volume} lots")
```

### דוגמה 3: SL צמוד מול רחב

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    risk_percent = 2.0

    for sl_pips in [20, 50, 100, 200]:
        volume = await sugar.calculate_position_size("EURUSD", risk_percent, sl_pips)
        print(f"  SL {sl_pips} pips: {volume} lots")
```

---

## מלכודות נפוצות

**מלכודת 1: נקודות במקום pips**
```python
sl_points = 200
volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
```

**פתרון:** `sl_pips = sl_points / 10`

**מלכודת 2: נפח מינימום**
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print("אזהרה: נפח מינימום — סיכון בפועל גבוה מהמתוכנן")
```

**מלכודת 3: יתרה ישנה**
```python
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)
# לאחר עסקאות — לחשב מחדש לפני כל פתיחה
```

---

## טיפים למקצוענים

**טיפ 1: נפח עם אימות**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)
    info = await sugar.get_symbol_info(symbol)

    if volume == info.volume_min:
        print(f"אזהרה: נפח מינימום {volume}")
    if volume == info.volume_max:
        print(f"אזהרה: נפח מקסימום {volume}")

    return volume
```

**טיפ 2: סיכון בדולרים**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)
    info = await sugar.get_symbol_info(symbol)
    pip_value = info.point * 10 * info.contract_size
    dollar_risk = sl_pips * pip_value * volume

    print(f"סיכון מתוכנן: ${balance * (risk_pct/100):.2f}")
    print(f"סיכון בפועל: ${dollar_risk:.2f}")
```

**טיפ 3: חלוקת סיכון**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    risk_per = total_risk_pct / len(positions)
    sizes = {}
    for pos in positions:
        sizes[pos["symbol"]] = await sugar.calculate_position_size(
            pos["symbol"], risk_per, pos["sl_pips"]
        )
    return sizes
```

---

## 📚 ראו גם

- [calculate_required_margin](calculate_required_margin.md)
- [can_open_position](can_open_position.md)
- [get_balance](../2.%20Account_Properties/get_balance.md)
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md)