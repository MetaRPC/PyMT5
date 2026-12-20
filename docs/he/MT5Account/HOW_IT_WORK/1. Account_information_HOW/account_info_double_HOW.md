## account_info_double — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **מאפיין מספרי בודד של החשבון** באמצעות המתודה האסינכרונית ברמה הנמוכה `account_info_double()`.

המתודה מיועדת לבקש **בדיוק ערך אחד** של החשבון שנשמר כמספר עשרוני (למשל יתרה, Equity, רמת ביטחונות).

היא מבצעת **בקשה אחת** ומחזירה **ערך אחד מסוג `float`**.

המתודה לא מבצעת צבירה, אימות או לוגיקת מסחר.

בקצרה:

> המתודה פשוט מבקשת *«תן לי את המאפיין המספרי הזה של החשבון»*
> ומחזירה את התוצאה כ-`float` רגיל ב-Python.

---

## חתימת המתודה

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**נקודות עיקריות:**

* המתודה **אסינכרונית** ויש לקרוא לה עם `await`.
* `property_id` מגדיר **איזה מאפיין חשבון** לבקש.
* `deadline` ו-`cancellation_event` שולטים **בזמן ביצוע הקריאה**.
* ערך החזרה הוא **`float` רגיל ב-Python**.

---

## 🧩 דוגמת קוד — בדיקת רמת ביטחונות לפני מסחר

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"רמת ביטחונות: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"רמת ביטחונות {margin_level:.2f}% נמוכה מהמינימום {min_level:.2f}%"
        )

    return True
```

בדוגמה זו, `account_info_double()` משמשת כ**אבן בניין** לבדיקת בטיחות פשוטה לפני פתיחת עסקאות.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קריאת המתודה

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

שורה זו מבצעת **בקשה אחת** למאפיין מספרי בודד של החשבון.

* `ACCOUNT_MARGIN_LEVEL` מגדיר **איזה ערך לקבל**
* המתודה ממתינה אסינכרונית לתשובת המסוף
* בביצוע מוצלח מוחזר `float`

בשלב זה:

* לא מתבצע אימות
* אין פרשנות של הערך
* המספר מוחזר בדיוק כפי שהמסוף מספק

---

### 2️⃣ עבודה עם ערך החזרה

```python
print(f"רמת ביטחונות: {margin_level:.2f}%")
```

ערך החזרה הוא **מספר Python רגיל**.

* אין אובייקטי protobuf
* אין מבנים מקוננים
* אין צורך בפרסור נוסף

אפשר להשתמש בערך מיד בחישובים, בלוגים או בתנאים.

---

### 3️⃣ הפעלת לוגיקה עסקית

```python
if margin_level < min_level:
    raise ValueError(...)
```

אחרי קבלת הערך המספרי מתחילה **לוגיקת האפליקציה הרגילה**.

בדוגמה זו:

* `margin_level` הוא הערך שהוחזר מ-`account_info_double()`
* `min_level` הוא סף שהגדרתם באסטרטגיה או בניהול סיכונים

הקוד משווה שני מספרים ומחליט:

* אם רמת הביטחונות נמוכה מהמותר — הביצוע נעצר
* אם התנאי מתקיים — הפונקציה מסתיימת בהצלחה

חשוב להבין את גבול האחריות:

* `account_info_double()` **רק מחזירה מספר**
* ההשוואה, הפרשנות והתגובה לערך **אינן חלק מה-API**

כך נועדו מתודות ברמה נמוכה לשמש — מקור נתונים שמעליו בונים את לוגיקת האסטרטגיה שלכם.

---

## מה המתודה עושה

* מבקשת **מאפיין מספרי אחד** של החשבון
* מבצעת **קריאה אסינכרונית אחת**
* מחזירה **ערך אחד מסוג `float`**

שימושים טיפוסיים:

* בדיקת יתרה
* מעקב אחר Equity
* בקרת מרג'ין ומרג'ין פנוי
* תנאים בניהול סיכונים


---

## סיכום

* `account_info_double()` היא **getter ברמה נמוכה** למאפיינים מספריים של החשבון.
* היא שולפת **בדיוק מאפיין אחד** בכל קריאה.
* המתודה מחזירה **`float` נקי ב-Python**, מוכן לשימוש.
* כל לוגיקת ההחלטות נשארת בצד קוד הקורא.