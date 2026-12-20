# שינוי Take Profit בלבד (`modify_position_tp`)

> **מתודת Sugar:** מתודת נוחות לשינוי Take Profit של פוזיציה בלבד.

**מידע על ה-API:**

* **מתודה:** `sugar.modify_position_tp(ticket, tp)`
* **מחזירה:** `True` אם השינוי הצליח, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | כן | - | מספר טיקט של הפוזיציה |
| `tp` | `float` | כן | - | מחיר Take Profit חדש |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם השינוי הצליח (`return_code == 10009`), אחרת `False` |

**זורק:**
- `ValueError` אם לא נמצאה פוזיציה עם הטיקט הנתון

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- משנה רק את מחיר ה-Take Profit
- משאירה את Stop Loss ללא שינוי
- עטיפת נוחות סביב `modify_position_sltp()`
- תחביר נקי לשינויי TP בלבד

**התנהגויות עיקריות:**

- Stop Loss נשאר ללא שינוי
- חייב לעמוד ברמת עצירה מינימלית של הברוקר
- TP חייב להיות תקף לכיוון הפוזיציה
- קוראת פנימית ל-`modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.modify_position_tp()
    ↓ קוראת ל-
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ מביאה פוזיציה
MT5Service.get_opened_orders()
    ↓ בונה OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-modify_position_sltp() עם פרמטר tp ו-sl=None
2. לשרשרת המלאה ראו [modify_position_sltp](modify_position_sltp.md)
3. ערך Stop Loss נשמר מהפוזיציה הנוכחית

---

## מתי להשתמש

**השתמשו ב-`modify_position_tp()` כש:**

- צריך לשנות רק Take Profit
- מרחיבים יעד רווח
- מוסיפים TP לפוזיציה בלי TP
- Stop Loss צריך להישאר ללא שינוי

**אל תשתמשו כש:**

- צריך לשנות גם SL וגם TP (השתמשו ב-`modify_position_sltp()`)
- רוצים לשנות רק SL (השתמשו ב-`modify_position_sl()`)

---

## 🔗 דוגמאות

### דוגמה 1: הוספת TP לפוזיציה

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחה בלי TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # בלי TP בהתחלה
    )

    print(f"פוזיציה נפתחה: #{ticket} עם SL בלבד")

    # הוספת Take Profit מאוחר יותר
    entry = 1.0850
    tp_price = entry + 0.0100  # TP של 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP נוסף ב-{tp_price}")

```

### דוגמה 2: הרחבת יעד רווח

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחה עם TP שמרני
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # יחס סיכון/רווח 1:1 שמרני
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"TP התחלתי: {initial_tp} (50 pips)")

    # אם המגמה נמשכת — הרחבת TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP הורחב ל-{new_tp} (100 pips)")

```

### דוגמה 3: TP דינמי לפי תנודתיות

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציה
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # חישוב TP לפי תנועת מחיר אחרונה (מפושט)
    # בתרחיש אמיתי — ATR או מדד תנודתיות אחר
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # TP במרחק של פי 3 מהספרד הנוכחי
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP דינמי הוגדר ב-{tp_price}")
        print(f"מרחק TP: {tp_distance:.5f}")

```

---

## מלכודות נפוצות

**מלכודת 1: לשכוח ש-SL לא משתנה**
```python
# אם ל-SL היה 1.0800, הוא נשאר 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL עדיין 1.0800, לא מוסר
```

**פתרון:** לשינוי גם SL השתמשו ב-modify_position_sltp()
```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**מלכודת 2: כיוון TP שגוי**
```python
# פוזיציית BUY ב-1.0850
ticket = await sugar.buy_market()

# שגיאה: TP מתחת למחיר הכניסה
await sugar.modify_position_tp(ticket, tp=1.0800)  # כיוון שגוי
```

**פתרון:** BUY: TP מעל הכניסה
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # נכון
```

**מלכודת 3: TP קרוב מדי**
```python
# הברוקר דורש מרחק מינימלי
bid = await sugar.get_bid()  # 1.0850

# שגיאה: TP במרחק 2 pips בלבד (מינימום 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# מחזיר False
```

**פתרון:** לכבד את המרחק המינימלי של הברוקר
```python
bid = await sugar.get_bid()

# לפחות המינימום של הברוקר (למשל 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## טיפים למקצוענים

**טיפ 1: הסרת TP עם 0**
```python
# הסרת Take Profit (שמירה על SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**טיפ 2: TP לפי גודל הפוזיציה**
```python
# פוזיציות גדולות — TP קרוב יותר (פחות סיכון)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        tp = pos.price_open + 0.0050  # 50 pips שמרני
    else:
        tp = pos.price_open + 0.0100  # 100 pips אגרסיבי

    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**טיפ 3: התאמת TP הדרגתית**
```python
# הרחבת TP ככל שהפוזיציה ברווח
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # יעדים מתקדמים

for new_tp in tps:
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP הורחב ל-{new_tp}")
```

---

## 📚 ראו גם

- [modify_position_sl](modify_position_sl.md) — שינוי Stop Loss בלבד
- [modify_position_sltp](modify_position_sltp.md) — שינוי SL ו-TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — פתיחה עם SL/TP
- [close_position](close_position.md) — סגירת פוזיציה