## on_positions_and_pending_orders_tickets — איך זה עובד

---

## 📌 סקירה

דוגמה זו מדגימה **תרחיש שימוש מלא** במתודת ה-streaming ברמה הנמוכה `on_positions_and_pending_orders_tickets()` למעקב אחר שינויים במצב המסחר של החשבון ולהמרת שינויים אלה לאירועים מוגדרי-משתמש.

הרעיון המרכזי:

> השרת **אינו מדווח מה בדיוק קרה** — הוא מחזיר רק את המצב הנוכחי.
> כל הפרשנות מתבצעת בצד הלקוח.

---

## חתימת המתודה

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 דוגמת קוד — לוג שינויי tickets לקובץ

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ אתחול מצב משתמש

```python
prev_positions = set()
prev_orders = set()
```

קוד המשתמש יוצר מראש **מצב מקומי** שישמש להשוואה.

מתודת ה-API **אינה שומרת היסטוריה** ואינה יודעת על קריאות קודמות.

---

### 2️⃣ פתיחת קובץ לוג

```python
with open('ticket_changes.log', 'w') as logfile:
```

זו אחריות משתמש בלבד:

* פורמט הקובץ
* אופן האחסון
* מדיניות כתיבה

ה-API אינו משתתף בכך.

---

### 3️⃣ מנוי לעדכוני streaming

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

בשלב זה:

* נוצר זרם ארוך-טווח
* השרת שולח מעת לעת **תמונת מצב מלאה**
* הלולאה ממשיכה עד ביטול

---

### 4️⃣ קבלת תמונת מצב נוכחית

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

כל עדכון מכיל:

* רשימה מלאה של מזהי tickets של פוזיציות
* רשימה מלאה של מזהי tickets של פקודות ממתינות

זה **מצב**, לא אירוע.

---

### 5️⃣ לוגיקת diff של המשתמש

```python
current_positions - prev_positions
prev_positions - current_positions
```

כאן מתבצעת העבודה המרכזית של המשתמש:

* לקבוע מה הופיע
* לקבוע מה נעלם

ה-API **בכוונה** אינו עושה זאת עבורכם.

---

### 6️⃣ פרשנות diff כאירועים

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

בשלב זה המשתמש:

* נותן משמעות לשינויים
* מגדיר סוגי אירוע מותאמים
* מחליט מה נחשב חשוב

---

### 7️⃣ שמירת תוצאה

```python
logfile.write(...)
logfile.flush()
```

תוצאת העיבוד:

* נשמרת
* ניתן להעביר הלאה
* ניתן להשתמש לביקורת

---

### 8️⃣ עדכון מצב בסיס

```python
prev_positions = current_positions
prev_orders = current_orders
```

זה סוגר את לולאת העיבוד ומכין את הקוד לתמונת המצב הבאה.

---

## תפקיד המתודה ברמה הנמוכה

**`on_positions_and_pending_orders_tickets()`**:

* מחזירה מצב נוכחי של מזהי tickets
* אינה מנתחת שינויים
* אינה מסווגת אירועים

**לוגיקת המשתמש**:

* שומרת מצב
* מחשבת diff
* מפרשת אירועים
* מחליטה מה לעשות איתם

---

## סיכום

מתודה זו היא בסיס לבניית **לוגיקה מבוססת מצב**:

* לוגים
* ביקורת
* התראות
* סנכרון עם מערכות חיצוניות

היא נשארת במכוון ברמה נמוכה ומאצילה את כל הסמנטיקה למשתמש.