# סגירת פוזיציה במלואה (`close_position`)

> **מתודת Sugar:** סגירת פוזיציה פתוחה לפי מספר טיקט בקריאה אחת.

**מידע על ה-API:**

* **מתודה:** `sugar.close_position(ticket: int)`
* **מחזירה:** `True` אם הסגירה הצליחה, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def close_position(self, ticket: int) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | כן | - | מספר הטיקט של הפוזיציה לסגירה |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם הפוזיציה נסגרה (`return_code == 10009`), אחרת `False` |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- סוגרת את כל הפוזיציה לפי מספר טיקט
- יוצרת אוטומטית פקודת שוק בכיוון ההפוך (BUY→SELL, SELL→BUY)
- מחזירה סטטוס הצלחה בוליאני
- מאמתת את קוד ההחזרה מהמסוף

**התנהגויות עיקריות:**

- פוזיציית BUY נסגרת ב-SELL במחיר BID
- פוזיציית SELL נסגרת ב-BUY במחיר ASK
- במקרה כשל מחזירה `False` (ללא חריגה)
- בהצלחה הפוזיציה מוסרת מהמסוף

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.close_position()
    ↓ בונה OrderCloseRequest
MT5Service.close_order()
    ↓ קורא ל-
MT5Account.order_close()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar יוצרת `OrderCloseRequest` עם הטיקט
2. Sugar קוראת ל-`Service.close_order()`
3. Service מעבירה ל-`Account.order_close()`
4. Account שולחת בקשת gRPC למסוף
5. המסוף יוצר פקודת שוק הפוכה לסגירת הפוזיציה
6. Sugar בודקת `return_code == 10009` (TRADE_RETCODE_DONE)
7. מחזירה `True` בהצלחה, `False` בכשל

---

## מתי להשתמש

**השתמשו ב-`close_position()` כש:**

- צריך לצאת מהפוזיציה לגמרי
- לקיחת רווח או חיתוך הפסד ידנית
- סגירת חירום של פוזיציה
- ניקוי בסוף סשן מסחר

**אל תשתמשו כש:**

- רוצים סגירה חלקית (השתמשו ב-`close_position_partial()`)
- רוצים לסגור את כל הפוזיציות (השתמשו ב-`close_all_positions()`)
- הפוזיציה כבר סגורה

---

## 🔗 דוגמאות

### דוגמה 1: סגירת פוזיציה בסיסית

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_close():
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
    print(f"פוזיציה נפתחה: #{ticket}")

    # סגירת הפוזיציה
    success = await sugar.close_position(ticket)

    if success:
        print(f"פוזיציה #{ticket} נסגרה בהצלחה")
    else:
        print(f"סגירת פוזיציה #{ticket} נכשלה")
```

### דוגמה 2: סגירה עם בדיקת רווח

```python
async def close_with_profit_check():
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

    # מעקב אחר רווח צף
    while True:
        profit = await sugar.get_floating_profit()
        print(f"רווח נוכחי: ${profit:.2f}")

        # סגירה אם רווח >= $50 או הפסד >= $20
        if profit >= 50 or profit <= -20:
            success = await sugar.close_position(ticket)

            if success:
                print(f"הפוזיציה נסגרה ב-${profit:.2f}")
                break
            else:
                print("הסגירה נכשלה, מנסים שוב...")

        await asyncio.sleep(5)
```

### דוגמה 3: סגירת מספר פוזיציות

```python
async def close_multiple():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת מספר פוזיציות
    tickets = []
    for i in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)
        print(f"פוזיציה {i+1}: #{ticket}")

    # סגירת כל פוזיציה
    for ticket in tickets:
        success = await sugar.close_position(ticket)

        if success:
            print(f"נסגר #{ticket}")
        else:
            print(f"נכשל #{ticket}")
```

---

## מלכודות נפוצות

**מלכודת 1: לא לבדוק את ערך ההחזרה**
```python
# לא טוב: להניח שהסגירה תמיד מצליחה
await sugar.close_position(ticket)
# הפוזיציה עדיין עלולה להיות פתוחה אם הסגירה נכשלה!
```

**פתרון:** תמיד לבדוק את ערך ההחזרה
```python
success = await sugar.close_position(ticket)

if not success:
    print(f"סגירת פוזיציה {ticket} נכשלה")
    # טיפול בכשל (ניסיון חוזר, התראה וכו')
```

**מלכודת 2: ניסיון לסגור פוזיציה שכבר נסגרה**
```python
# סוגרים את הפוזיציה
await sugar.close_position(ticket)

# שגיאה: ניסיון לסגור שוב
await sugar.close_position(ticket)  # מחזיר False
```

**פתרון:** לעקוב אחרי טיקטים שנסגרו
```python
success = await sugar.close_position(ticket)

if success:
    closed_tickets.add(ticket)

# מאוחר יותר: לבדוק לפני סגירה
if ticket not in closed_tickets:
    await sugar.close_position(ticket)
```

**מלכודת 3: התעלמות מתנאי שוק**
```python
# השוק סגור בסוף השבוע
success = await sugar.close_position(ticket)  # מחזיר False
```

**פתרון:** לבדוק שעות מסחר או לטפל בחן
```python
success = await sugar.close_position(ticket)

if not success:
    # ייתכן שוק סגור, בעיית חיבור וכו'
    print("הסגירה נכשלה — בדקו את סטטוס השוק")
```

---

## טיפים למקצוענים

**טיפ 1: שילוב עם try-except לעמידות**
```python
try:
    success = await sugar.close_position(ticket)

    if success:
        print("הפוזיציה נסגרה")
    else:
        print("הסגירה החזירה False")

except Exception as e:
    print(f"חריגה במהלך סגירה: {e}")
```

**טיפ 2: שילוב עם בדיקת רווח הפוזיציה**
```python
# רווח סופי לפני הסגירה
profit = await sugar.get_floating_profit()

success = await sugar.close_position(ticket)

if success:
    print(f"נסגר עם רווח: ${profit:.2f}")
```

**טיפ 3: סגירת פוזיציות לפי magic number**
```python
# קבלת כל הפוזיציות
positions_data = await sugar._service.get_opened_orders()

# סגירה רק של פוזיציות עם magic מסוים
magic_to_close = 12345

for pos in positions_data.position_infos:
    if pos.magic_number == magic_to_close:
        success = await sugar.close_position(pos.ticket)
        print(f"נסגר magic {magic_to_close}: #{pos.ticket}")
```

---

## 📚 ראו גם

- [close_all_positions](close_all_positions.md) — סגירת כל הפוזיציות הפתוחות
- [close_position_partial](close_position_partial.md) — סגירה חלקית של פוזיציה
- [buy_market](../4.%20Simple_Trading/buy_market.md) — פתיחת פוזיציית BUY
- [sell_market](../4.%20Simple_Trading/sell_market.md) — פתיחת פוזיציית SELL