## market_book_release — איך זה עובד

---

## 📌 סקירה

המתודה `market_book_release()` מיועדת **לסיום מפורש של העבודה עם Depth of Market (DOM)** עבור סמל.

היא אינה קיימת לשליפת נתונים או לניתוח שוק, אלא ל**ניהול נכון של מחזור החיים של DOM כמשאב**.

יש לקרוא למתודה זו **תמיד** כאשר העבודה עם ספר הפקודות הושלמה.

---

## מדוע קיימת market_book_release

DOM **אינו בקשה חד-פעמית**, אלא משאב פעיל:

* נפתח בקריאה ל-`market_book_add()`
* מתוחזק על ידי השרת והמסוף
* צורך משאבים
* קיים לאורך זמן

`market_book_release()` נדרשת כדי **להודיע במפורש למערכת**:

> «ספר הפקודות הזה כבר לא נדרש — אפשר לשחרר משאבים»

ללא קריאה זו, DOM נחשב פעיל.

---

## חתימת המתודה

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית
* פועלת בתוך חיבור שכבר הוקם
* אינה מחזירה נתוני שוק
* אינה סוגרת את החיבור לשרת

---

## 🧩 דוגמת קוד — ביטול מנוי מובטח באמצעות Context Manager

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"נכשלה ההרשמה ל-DOM של {symbol}")

        print(f"[נרשמתם] DOM של {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[שוחרר] DOM של {symbol}")
```

דוגמה זו מדגימה את דפוס השימוש הנכון ב-`market_book_release()`.

---

## 🟢 הסבר מפורט

---

### 1️⃣ פתיחת DOM

```python
await account.market_book_add(symbol)
```

ה-DOM עובר למצב פעיל:

* המסוף מתחיל לתחזק את ספר הפקודות
* הנתונים זמינים דרך `market_book_get()`

---

### 2️⃣ עבודה עם ספר הפקודות בתוך ההקשר

```python
yield
```

בבלוק זה:

* מובטח שה-DOM פתוח
* ניתן לבקש את מצבו בבטחה
* קוד המשתמש יכול להסתיים בכל דרך

---

### 3️⃣ ביטול מנוי אוטומטי

```python
await account.market_book_release(symbol)
```

קוד זה מתבצע **תמיד**:

* ביציאה רגילה
* ב-`return`
* בחריגה

זו ערובה מרכזית לשחרור משאבים נכון.

---

## מה market_book_release עושה ומה לא

**עושה:**

* סוגרת DOM עבור הסמל
* משחררת משאבים במסוף ובשרת
* מסיימת מנוי לספר הפקודות

**לא עושה:**

* אינה סוגרת את החיבור
* אינה מסיימת את סשן המסחר
* אינה משפיעה על סמלים אחרים
* אינה מחזירה נתונים

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`market_book_release()`**:

* מנהלת את מחזור החיים של DOM
* מסיימת עבודה עם המשאב

**קוד המשתמש**:

* מחליט מתי DOM כבר לא נדרש
* מבטיח את קריאת השחרור
* מגדיר ארכיטקטורה (try/finally, context manager וכו')

---

## סיכום

המתודה `market_book_release()` נוצרה למטרה אחת ספציפית:

> **לסיים במפורש ובבטחה את העבודה עם ספר הפקודות**

היא אינה אופציונלית ויש לראות בה **שלב חובה** בכל עבודה עם DOM.

דפוס שימוש נכון:

> **פתחו DOM → עבדו → שחררו משאב תמיד**