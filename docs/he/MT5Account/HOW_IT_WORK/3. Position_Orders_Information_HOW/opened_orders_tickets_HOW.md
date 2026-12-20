## opened_orders_tickets — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `opened_orders_tickets()` כדי לעקוב אחר **שינויים במצב חשבון המסחר לפי מזהים (ticket IDs)**.

בניגוד ל-`opened_orders()` שמחזירה מידע מפורט, מתודה זו מיועדת **לניטור קל של שינויים**:

* הופעת הזמנות או פוזיציות חדשות
* סגירת קיימות

מתאימה במיוחד לניטור ברקע וללוגיקה ריאקטיבית.

---

## חתימת המתודה

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* לא מקבלת פרמטרי סינון
* מחזירה רק מזהים (tickets)
* אין מידע מפורט על הזמנות או פוזיציות

---

## 🧩 דוגמת קוד — ניטור שינויים לפי tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] ticket חדש: #{ticket}")
                for ticket in closed:
                    print(f"[-] ticket נסגר: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[שגיאה] {e}")

        await asyncio.sleep(interval)
```

דוגמה זו מממשת לולאת תצפית פשוטה על שינויי מצב המסחר.

---

## 🟢 הסבר מפורט

---

### 1️⃣ שמירת מצב קודם

```python
previous_tickets = set()
```

* `set` מאפשר השוואה מהירה
* שומר tickets מהאיטרציה הקודמת

---

### 2️⃣ קבלת רשימת tickets נוכחית

```python
data = await account.opened_orders_tickets()
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* השרת מחזיר:

  * `opened_orders_tickets`
  * `opened_position_tickets`

שני רשימות מזהים מספריים עצמאיות.

---

### 3️⃣ איחוד הזמנות ופוזיציות

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

כאן:

* הרשימות מתאחדות
* מומרות ל-`set`
* נוצר מצב tickets נוכחי של החשבון

---

### 4️⃣ השוואת מצבים

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

לוגיקת פעולות על קבוצות סטנדרטית:

* `new` — tickets שהופיעו מאז הדגימה האחרונה
* `closed` — tickets שנעלמו

---

### 5️⃣ תגובה לשינויים

```python
for ticket in new:
    print(f"[+] ticket חדש: #{ticket}")
```

קוד המשתמש:

* מחליט איך להגיב
* יכול לרשום ללוג, לעדכן UI, להפעיל לוגיקה

המתודה לא מפרשת שינויים.

---

### 6️⃣ עדכון מצב

```python
previous_tickets = current_tickets
```

המצב הנוכחי נשמר לאיטרציה הבאה.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`opened_orders_tickets()`**:

* מחזירה רק מזהי הזמנות ופוזיציות
* ללא מחירים, נפחים או רווח
* לא עוקבת אחר שינויים לאורך זמן

**`monitor_tickets()`**:

* מממשת לולאת דגימה
* משווה מצבים
* קובעת מה הופיע ומה נעלם
* מקבלת החלטות

---

## סיכום

דוגמה זו מדגימה דפוס **ניטור מצב קל**:

> **קבלת מזהים → השוואת מצבים → תגובה לשינויים**

המתודה `opened_orders_tickets()` מספקת את מינימום הנתונים למעקב, בעוד שכל לוגיקת הניטור והפרשנות מיושמת בצד קוד המשתמש.