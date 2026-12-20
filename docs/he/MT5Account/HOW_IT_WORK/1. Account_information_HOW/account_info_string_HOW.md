## account_info_string — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **מאפיין מחרוזת של חשבון מסחר** באמצעות המתודה האסינכרונית ברמה הנמוכה `account_info_string()`.

המתודה משמשת לבקש ערכים שמיוצגים כמחרוזות ב-MetaTrader: שם שרת, שם חשבון, מטבע הפקדה ופרמטרים טקסטואליים אחרים.

המתודה מבצעת **בקשה אחת** ומחזירה **ערך מחרוזת אחד (`str`)**.

---

## חתימת המתודה

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* `property_id` מגדיר **איזה מאפיין מחרוזת** לבקש
* `deadline` ו-`cancellation_event` שולטים בזמן הביצוע
* התוצאה מוחזרת כמחרוזת Python רגילה (`str`)

---

## 🧩 דוגמת קוד — אימות חיבור לשרת

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[אזהרה] מחוברים ל-{server}, צפוי {expected_server}")
        return False

    print(f"[אישור] אומת: מחוברים ל-{server}")
    return True
```

בדוגמה זו, `account_info_string()` משמשת לקבלת שם השרת ולאחר מכן לאימות שהחשבון מחובר לסביבת המסחר הצפויה.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בקשת מאפיין מחרוזת

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

בשלב זה מתבקש מאפיין מחרוזת בודד של החשבון.

* `ACCOUNT_SERVER` מגדיר **איזה ערך לקבל**
* המתודה ממתינה אסינכרונית לתשובה
* התוצאה היא מחרוזת Python רגילה

מה **לא** קורה כאן:

* אין אימות תוכן המחרוזת
* אין נרמול רישיות
* אין פרשנות של הערך

המתודה פשוט מחזירה את הטקסט שהתקבל מהמסוף.

---

### 2️⃣ עבודה עם המחרוזת שהתקבלה

```python
if server.lower() != expected_server.lower():
```

אחרי קבלת הערך מתחילה לוגיקת האפליקציה.

בדוגמה זו:

* `server` — שם השרת בפועל מהמסוף
* `expected_server` — שם השרת שהמשתמש או האסטרטגיה מצפים לו

שני הערכים מומרים לאותיות קטנות כדי שההשוואה תהיה בלתי תלוית רישיות.

---

### 3️⃣ תגובה לתוצאת האימות

```python
print(f"[אזהרה] מחוברים ל-{server}, צפוי {expected_server}")
return False
```

אם השרת לא תואם:

* מודפסת אזהרה
* הפונקציה מחזירה `False`

זו החלטה מכוונת בקוד האפליקציה. המתודה `account_info_string()` עצמה:

* לא יודעת איזה שרת נחשב נכון
* לא מחליטה על תקינות החיבור

---

```python
print(f"[אישור] אומת: מחוברים ל-{server}")
return True
```

אם השרת תואם:

* מודפס אישור
* הפונקציה מחזירה `True`

---

## סיכום

בדוגמה זו, `account_info_string()` משמשת כמקור פשוט למאפייני מחרוזת של החשבון.

המתודה מחזירה ערך מחרוזת אחד, בעוד שכל לוגיקת האימות והתגובה לתוצאה נמצאת לחלוטין בקוד הקורא.