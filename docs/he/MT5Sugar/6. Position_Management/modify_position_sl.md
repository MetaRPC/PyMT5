# שינוי Stop Loss בלבד (`modify_position_sl`)

> **מתודת Sugar:** מתודת נוחות לשינוי Stop Loss של פוזיציה בלבד.

**מידע על ה-API:**

* **מתודה:** `sugar.modify_position_sl(ticket, sl)`
* **מחזירה:** `True` אם השינוי הצליח, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | כן | - | מספר טיקט של הפוזיציה |
| `sl` | `float` | כן | - | מחיר Stop Loss חדש |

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

- משנה רק את מחיר ה-Stop Loss
- משאירה את Take Profit ללא שינוי
- עטיפת נוחות סביב `modify_position_sltp()`
- תחביר נקי לשינויי SL בלבד

**התנהגויות עיקריות:**

- Take Profit נשאר ללא שינוי
- חייב לעמוד ברמת עצירה מינימלית של הברוקר
- SL חייב להיות תקף לכיוון הפוזיציה
- קוראת פנימית ל-`modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.modify_position_sl()
    ↓ קוראת ל-
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ מביאה פוזיציה
MT5Service.get_opened_orders()
    ↓ בונה OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-modify_position_sltp() עם פרמטר sl ו-tp=None
2. לשרשרת המלאה ראו [modify_position_sltp](modify_position_sltp.md)
3. ערך Take Profit נשמר מהפוזיציה הנוכחית

---

## מתי להשתמש

**השתמשו ב-`modify_position_sl()` כש:**

- צריך לשנות רק Stop Loss
- מיישמים trailing stop
- מעבירים SL לנקודת כניסה (breakeven)
- Take Profit צריך להישאר ללא שינוי

**אל תשתמשו כש:**

- צריך לשנות גם SL וגם TP (השתמשו ב-`modify_position_sltp()`)
- רוצים לשנות רק TP (השתמשו ב-`modify_position_tp()`)

---

## 🔗 דוגמאות

### דוגמה 1: העברת SL לנקודת כניסה

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציה ב-1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # המתנה ל-30 pips רווח
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # העברת SL לנקודת כניסה (TP נשאר ביעד המקורי)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL הועבר לנקודת כניסה: {entry_price}")
                break

        await asyncio.sleep(5)

```

### דוגמה 2: הידוק Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחה עם SL של 50 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"SL התחלתי: {initial_sl}")

    # לאחר זמן — הידוק ל-30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL הודק ל: {new_sl}")

```

### דוגמה 3: Trailing stop פשוט

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציה
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # SL התחלתי
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # מעקב אחרי הסטופ
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # מזיזים SL רק כלפי מעלה
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL נגרר ל: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## מלכודות נפוצות

**מלכודת 1: לשכוח ש-TP לא משתנה**
```python
# אם ל-TP היה 1.0950, הוא נשאר 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP עדיין 1.0950, לא מוסר
```

**פתרון:** לשינוי גם TP השתמשו ב-modify_position_sltp()
```python
# שינוי שניהם
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**מלכודת 2: כיוון SL שגוי**
```python
# פוזיציית BUY ב-1.0850
ticket = await sugar.buy_market()

# שגיאה: SL מעל מחיר הכניסה
await sugar.modify_position_sl(ticket, sl=1.0900)  # כיוון שגוי
```

**פתרון:** BUY: SL מתחת לכניסה
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # נכון
```

**מלכודת 3: לא לבדוק ערך החזרה**
```python
# השינוי עלול להיכשל (מגבלות ברוקר וכו')
await sugar.modify_position_sl(ticket, sl=1.0800)
# אם נכשל, SL אולי לא השתנה
```

**פתרון:** לבדוק ערך החזרה
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("שינוי SL נכשל")
```

---

## טיפים למקצוענים

**טיפ 1: הסרת SL עם 0**
```python
# הסרת Stop Loss (שמירה על TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**טיפ 2: שינוי SL לכל הפוזיציות**
```python
# העברת כל הפוזיציות לנקודת כניסה
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"פוזיציה #{pos.ticket} הועברה לנקודת כניסה")
```

**טיפ 3: הידוק SL הדרגתי**
```python
# הידוק הדרגתי ככל שהמחיר זז
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # הולך וצמוד יותר

for new_sl in stops:
    # המתנה עד שהמחיר מצדיק SL צמוד יותר
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL הודק ל-{new_sl}")
```

---

## 📚 ראו גם

- [modify_position_tp](modify_position_tp.md) — שינוי Take Profit בלבד
- [modify_position_sltp](modify_position_sltp.md) — שינוי SL ו-TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — פתיחה עם SL/TP
- [close_position](close_position.md) — סגירת פוזיציה