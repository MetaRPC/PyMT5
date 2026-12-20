## positions_total — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `positions_total()` כדי לקבל **את מספר הפוזיציות הפתוחות הנוכחי** בחשבון ולהשוותו לערך יעד.

תרחיש טיפוסי לניהול סיכונים ולבקרת מצב מסחר:

* הגבלת מספר מקסימלי של פוזיציות
* שמירה על מספר עסקאות מוגדר
* מניעת עומס יתר על החשבון

המתודה משמשת אך ורק כמקור למצב בפועל.

---

## חתימת המתודה

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* לא מקבלת מסננים או פרמטרים
* מחזירה **רק את מספר הפוזיציות הפתוחות**
* לא מבצעת בדיקות או השוואות

---

## 🧩 דוגמת קוד — השוואת מספר פוזיציות ליעד

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[אישור] בדיוק ביעד: {current} פוזיציות")
    elif difference > 0:
        print(f"[מידע] {abs(difference)} מעל היעד ({current}/{target_positions})")
    else:
        print(f"[מידע] {abs(difference)} מתחת ליעד ({current}/{target_positions})")

    return result
```

דוגמה זו מדגימה בדיקה יישומית של מצב המסחר מול מגבלה שהוגדרה.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת מספר הפוזיציות הנוכחי

```python
data = await account.positions_total()
current = data.total_positions
```

בשלב זה:

* מתבצעת בקשה אסינכרונית אחת
* השרת מחזיר את מספר הפוזיציות **הפתוחות**
* לא מועבר מידע נוסף

המתודה מחזירה מצב נוכחי, לא היסטוריה.

---

### 2️⃣ השוואה לערך היעד

```python
difference = current - target_positions
```

כאן מתחילה לוגיקת המשתמש:

* מחושב הסטייה מהיעד
* ערך חיובי — חריגה מהמגבלה
* ערך שלילי — פחות פוזיציות מהנדרש

---

### 3️⃣ קביעת סטטוס

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

הסטטוס מוגדר לחלוטין בצד המשתמש:

* `exact` — המספר תואם ליעד
* `above` — יותר פוזיציות מהנדרש
* `below` — פחות פוזיציות מהנדרש

ה-API לא מפרש את התוצאה.

---

### 4️⃣ תגובה לתוצאה

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

בשלב זה:

* מתקבלת החלטה
* מתבצע רישום ללוג
* אם צריך — כאן יכולה להיות לוגיקת מסחר (סגירה / פתיחה)

---

### 5️⃣ החזרת תוצאה מצטברת

```python
return result
```

הפונקציה מחזירה מבנה עם מצב שכבר פורש.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`positions_total()`**:

* מחזירה רק את מספר הפוזיציות הפתוחות
* לא יודעת מהו «יעד» או «מגבלה»
* לא מחליטה

**קוד המשתמש**:

* קובע את היעד
* משווה מצב נוכחי ליעד
* מפרש את התוצאה
* נוקט פעולות המשך

---

## סיכום

דוגמה זו ממחישה דפוס פשוט אך חשוב לבקרת מצב:

> **קבלת ערך נוכחי → השוואה ליעד → קבלת החלטה**

המתודה `positions_total()` מספקת את מצב החשבון בפועל, בעוד שכל לוגיקת הבקרה והניהול מיושמת בצד המשתמש.