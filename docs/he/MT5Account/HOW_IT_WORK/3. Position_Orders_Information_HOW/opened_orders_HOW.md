## opened_orders — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `opened_orders()` כדי לקבל **תמונת מצב נוכחית של חשבון המסחר**:

* רשימת הזמנות ממתינות (pending)
* רשימת פוזיציות פתוחות

המתודה משמשת לניטור חשבון, הצגת מצב מסחר וקבלת החלטות המשך.

---

## חתימת המתודה

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `sort_mode` משפיע **רק על סדר ההזמנות הממתינות**
* פוזיציות מוחזרות בלי מיון
* המתודה מחזירה אובייקט מצב מצטבר אחד

---

## 🧩 דוגמת קוד — הזמנות פתוחות ופוזיציות

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"הזמנות ממתינות: {len(data.opened_orders)}")
print(f"פוזיציות פתוחות: {len(data.position_infos)}")

# פוזיציות
for pos in data.position_infos:
    print(
        f"פוזיציה #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, רווח/הפסד: ${pos.profit:.2f}"
    )

# הזמנות
for order in data.opened_orders:
    print(
        f"הזמנה #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

דוגמה זו מדגימה עבודה עם התוצאה בלי סינון או טרנספורמציות נוספות.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קריאה ל-opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

בשלב זה:

* מתבצעת בקשה אסינכרונית אחת
* השרת יוצר את מצב המסחר הנוכחי של החשבון
* הנתונים מוחזרים כאובייקט אחד

אובייקט זה הוא **תמונת מצב ברגע נתון**.

---

### 2️⃣ מבנה התוצאה

בתשובה שני רשימות עצמאיות:

```python
data.opened_orders     # הזמנות ממתינות
data.position_infos    # פוזיציות פתוחות
```

אלה ישויות שונות:

* פוזיציות — עסקאות שכבר נפתחו
* הזמנות — הוראות שממתינות לביצוע

הן מוחזרות יחד כי הן משקפות את אותו מצב חשבון.

---

### 3️⃣ ספירת הזמנות ופוזיציות

```python
len(data.opened_orders)
len(data.position_infos)
```

כאן:

* הרשימות כבר נוצרו בשרת
* הלקוח רק סופר אלמנטים

המתודה לא מסננת או מסתירה נתונים.

---

### 4️⃣ מעבר על פוזיציות פתוחות

```python
for pos in data.position_infos:
```

כל אלמנט ברשימת הפוזיציות מכיל שדות כמו:

* `ticket` — מזהה פוזיציה
* `symbol` — כלי מסחר
* `volume` — נפח הפוזיציה
* `price_open` — מחיר פתיחה
* `profit` — רווח או הפסד נוכחי

קוד המשתמש:

* בוחר שדות נדרשים
* מעצב פלט
* מחליט מה חשוב

---

### 5️⃣ מעבר על הזמנות ממתינות

```python
for order in data.opened_orders:
```

הזמנות ממתינות:

* אין להן רווח נוכחי
* משתמשות ב-`volume_initial` במקום `volume`
* קיימות בנפרד מפוזיציות

זה מדגיש למה המתודה מחזירה שתי רשימות שונות.

---

### 6️⃣ תפקיד פרמטר sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

חשוב:

* המיון חל **רק על הזמנות ממתינות**
* פוזיציות לא ממוינות
* המיון מתבצע בצד השרת

הלקוח מקבל רשימת הזמנות שכבר מסודרת.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`opened_orders()`**:

* מחזירה מצב נוכחי של הזמנות ופוזיציות
* מאגדת נתונים בצד השרת
* לא מסננת ולא מנתחת
* לא מקבלת החלטות מסחר

**קוד המשתמש**:

* מחליט אילו שדות להשתמש
* איך להציג נתונים
* אילו פעולות לבצע הלאה

---

## סיכום

דוגמה זו ממחישה דפוס בסיסי לעבודה עם מתודות מצטברות ברמה נמוכה:

> **קבלת תמונת מצב → פירוש נתונים → החלטה**

המתודה `opened_orders()` מספקת את מצב המסחר הנוכחי, בעוד שכל הניתוח והפעולות הבאות נשארים בצד קוד המשתמש.