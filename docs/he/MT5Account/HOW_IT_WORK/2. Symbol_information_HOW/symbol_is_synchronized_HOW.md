## symbol_is_synchronized — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `symbol_is_synchronized()` כדי לקבוע **האם סימבול מוכן לשימוש**, וכיצד לממש המתנה לסנכרון הסימבול עם השרת.

סנכרון סימבול משמעו:

* המסוף טען נתונים לכלי
* הסימבול זמין לשליפת ציטוטים, סשנים ו-ticks

לפני שהסנכרון הושלם, מתודות שוק רבות עלולות להחזיר נתונים ריקים או שגויים.

---

## חתימת המתודה

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `symbol` — שם סימבול מסחר
* המתודה מחזירה אובייקט עם דגל סנכרון
* המתודה לא מתחילה סנכרון — רק מדווחת על המצב הנוכחי

---

## 🧩 דוגמת קוד — המתנה לסנכרון סימבול

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} כבר מסונכרן")
        return True

    print(f"בוחרים את {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} מסונכרן אחרי {attempt + 1} ניסיון/ים")
            return True

        print(f"ניסיון {attempt + 1}/{max_retries}: עדיין ממתינים...")

    print(f"לא הצלחנו לסנכרן את {symbol} אחרי {max_retries} ניסיונות")
    return False
```

דוגמה זו מדגימה דפוס טיפוסי: **בדיקה → ייזום → המתנה → בדיקה חוזרת**.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בדיקת מצב סנכרון נוכחי

```python
result = await account.symbol_is_synchronized(symbol)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* השרת מדווח האם הסימבול מסונכרן
* התוצאה זמינה בשדה `result.synchronized`

אם הערך `True`, אין צורך בעבודה נוספת.

---

### 2️⃣ בחירת סימבול במסוף

```python
await account.symbol_select(symbol, True)
```

אם הסימבול עדיין לא מסונכרן:

* בוחרים אותו בכוח (מוסיפים) ל-Market Watch
* זה מתחיל את תהליך טעינת הנתונים

חשוב: הסנכרון לא קורה מיידית.

---

### 3️⃣ בדיקות חוזרות עם המתנה

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

מיושמת המתנה עם השהיה גדלה:

* ניסיון ראשון — אחרי 0.5 שניות
* לאחר מכן ההשהיה גדלה בהדרגה

כך נותנים לשרת לסיים טעינת נתונים.

---

### 4️⃣ בדיקת תוצאה אחרי ההמתנה

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

אחרי כל הפסקה:

* מתבצעת בדיקה חוזרת
* אם הסנכרון הושלם, הפונקציה מחזירה `True`

---

### 5️⃣ טיפול בכשל סנכרון

```python
print(f"לא הצלחנו לסנכרן את {symbol} אחרי {max_retries} ניסיונות")
return False
```

אם אחרי כל הניסיונות הסימבול לא מסונכרן:

* נחשב ללא זמין
* לא ממשיכים לעבוד איתו

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`symbol_is_synchronized()`**:

* מדווחת על מצב הסנכרון הנוכחי
* לא מתחילה טעינת נתונים
* לא ממתינה לסיום סנכרון

**`ensure_symbol_synchronized()`**:

* מחליטה מה לעשות כשאין סנכרון
* מייזמת בחירת סימבול
* מממשת המתנה וניסיונות חוזרים
* מקבלת החלטה סופית

---

## סיכום

דוגמה זו ממחישה דפוס טיפוסי לעבודה עם מצבים ב-API ברמה נמוכה:

> **בדיקת מצב → ייזום פעולה → בדיקה חוזרת → החלטה**

המתודה `symbol_is_synchronized()` מספקת רק מידע על המצב הנוכחי, בעוד שכל לוגיקת ההמתנה וניהול תהליך הסנכרון מיושמת בצד קוד המשתמש.