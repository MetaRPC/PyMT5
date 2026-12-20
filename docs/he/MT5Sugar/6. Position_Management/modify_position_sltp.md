# שינוי SL/TP של פוזיציה (`modify_position_sltp`)

> **מתודת Sugar:** משנה Stop Loss ו/או Take Profit של פוזיציה פתוחה.

**מידע על ה-API:**

* **מתודה:** `sugar.modify_position_sltp(ticket, sl, tp)`
* **מחזירה:** `True` אם השינוי הצליח, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | כן | - | מספר טיקט של הפוזיציה |
| `sl` | `Optional[float]` | לא | `None` | מחיר Stop Loss חדש (`None` = לשמור על הנוכחי) |
| `tp` | `Optional[float]` | לא | `None` | מחיר Take Profit חדש (`None` = לשמור על הנוכחי) |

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

- מביאה פוזיציה לפי טיקט
- משנה Stop Loss ו/או Take Profit
- שומרת ערכים שלא שונו
- מאמתת את השינוי מול המסוף

**התנהגויות עיקריות:**

- העברת `None` משאירה את SL או TP הנוכחי ללא שינוי
- חייב לעמוד ברמת עצירה מינימלית של הברוקר
- SL/TP חייבים להיות תקפים לכיוון הפוזיציה
- מחזירה False אם השינוי נכשל

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.modify_position_sltp()
    ↓ מביאה פוזיציה
MT5Service.get_opened_orders()
    ↓ מוצאת פוזיציה, שומרת SL/TP נוכחיים
    ↓ בונה OrderModifyRequest
MT5Service.modify_order()
    ↓ קוראת ל-
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar מביאה פוזיציות דרך Service.get_opened_orders()
2. Sugar מחפשת פוזיציה עם טיקט תואם
3. אם לא נמצאה — זורקת ValueError
4. Sugar שומרת SL/TP נוכחיים אם הערכים החדשים הם None
5. Sugar יוצרת OrderModifyRequest עם טיקט ו-SL/TP חדשים
6. Sugar קוראת ל-Service.modify_order()
7. Service מעבירה ל-Account.order_modify()
8. מחזירה True אם returned_code == 10009, אחרת False

---

## מתי להשתמש

**השתמשו ב-`modify_position_sltp()` כש:**

- מתאימים Stop Loss אחרי שהפוזיציה ברווח
- מגדירים Take Profit אחרי פתיחת פוזיציה
- מיישמים אסטרטגיות trailing stop
- התאמות ניהול סיכונים

**אל תשתמשו כש:**

- רוצים לשנות רק SL (השתמשו ב-`modify_position_sl()` לבהירות)
- רוצים לשנות רק TP (השתמשו ב-`modify_position_tp()` לבהירות)
- הפוזיציה כבר סגורה

---

## 🔗 דוגמאות

### דוגמה 1: הוספת SL/TP לפוזיציה קיימת

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחה בלי SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"פוזיציה נפתחה: #{ticket}")

    # הוספת SL/TP אחרי הפתיחה
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,
        tp=1.0950
    )

    if success:
        print("SL/TP נוספו בהצלחה")
    else:
        print("הוספת SL/TP נכשלה")

```

### דוגמה 2: העברת Stop Loss לנקודת כניסה

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פוזיציית BUY ב-1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()

    while True:
        current_price = await sugar.get_bid()

        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,
                tp=None
            )

            if success:
                print("Stop Loss הועבר לנקודת כניסה")
                break

        await asyncio.sleep(5)

```

### דוגמה 3: Trailing stop

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030

    best_price = entry_price
    current_sl = entry_price - 0.0050

    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    while True:
        current_price = await sugar.get_bid()

        if current_price > best_price:
            best_price = current_price
            new_sl = best_price - trailing_distance

            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL נגרר ל-{new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## מלכודות נפוצות

**מלכודת 1: כיוון SL/TP שגוי**
```python
# פוזיציית BUY ב-1.0850
ticket = await sugar.buy_market()

# שגיאה: SL מעל הכניסה, TP מתחת — הפוך!
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,
    tp=1.0800
)
```

**פתרון:** BUY: SL מתחת, TP מעל
```python
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,
    tp=1.0950
)
```

**מלכודת 2: לא לטפל בפוזיציה שלא נמצאה**
```python
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**פתרון:** לבדוק קיום פוזיציה קודם
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"פוזיציה {ticket} לא נמצאה")
```

**מלכודת 3: SL/TP קרובים מדי למחיר**
```python
bid = await sugar.get_bid()

await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002
)
# מחזיר False
```

**פתרון:** מרחק מינימלי של הברוקר
```python
bid = await sugar.get_bid()

await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010
)
```

---

## טיפים למקצוענים

**טיפ 1: לשנות רק מה שצריך**
```python
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**טיפ 2: הסרת SL/TP עם 0**
```python
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**טיפ 3: שינוי SL למספר פוזיציות**
```python
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,
            tp=None
        )
        print(f"פוזיציה #{pos.ticket} הועברה לנקודת כניסה")
```

---

## 📚 ראו גם

- [modify_position_sl](modify_position_sl.md) — שינוי Stop Loss בלבד
- [modify_position_tp](modify_position_tp.md) — שינוי Take Profit בלבד
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — פתיחה עם SL/TP
- [close_position](close_position.md) — סגירת פוזיציה במלואה