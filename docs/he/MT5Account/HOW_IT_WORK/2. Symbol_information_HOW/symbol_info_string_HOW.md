## symbol_info_string — איך זה עובד (SYMBOL_PATH)

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `symbol_info_string()` כדי לשלוף מאפיין מחרוזת של סימבול ולפרסר אותו ברמת קוד האפליקציה.

הדוגמה משתמשת במאפיין `SYMBOL_PATH`, שמתאר את מיקום הסימבול בהיררכיית Market Watch של מסוף MetaTrader.

---

## חתימת המתודה

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `symbol` — שם סימבול מסחר
* `property` מגדיר איזה מאפיין מחרוזת של הסימבול לשלוף
* המתודה מחזירה אובייקט עם ערך המאפיין המחרוזתי

---

## 🧩 דוגמת קוד — שליפה ופרסור נתיב סימבול

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"נתיב סימבול: {path}")
print(f"היררכיה: {' > '.join(folders)}")
```

בדוגמה זו, `symbol_info_string()` משמשת לקבלת נתיב הסימבול, ואחר כך המחרוזת מפורקת לרמות נפרדות.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בקשת מאפיין מחרוזת של סימבול

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* שם הסימבול וסוג המאפיין המחרוזתי מועברים למסוף
* מוחזר אובייקט תשובה

המתודה עצמה לא מפרשת את הערך — רק מחזירה את המחרוזת המשויכת לסימבול.

---

### 2️⃣ חילוץ הערך

```python
path = result.value
```

כאן:

* `result.value` — מחרוזת Python רגילה
* דוגמה לערך:

```
Forex\\Majors\\EURUSD
```

אחרי השורה הזו עבודת ה-API הושלמה; ממשיכים רק עם הערך המקומי.

---

### 3️⃣ פרסור המחרוזת לרמות

```python
folders = path.split("\\")
```

מפריד הרמות הוא התו `\\`.

התוצאה היא רשימת מחרוזות:

```python
["Forex", "Majors", "EURUSD"]
```

פרסור המחרוזת מתבצע לחלוטין בצד קוד המשתמש.

---

### 4️⃣ ייצוג קריא לאדם

```python
print(f"היררכיה: {' > '.join(folders)}")
```

שלב זה לא קשור ל-API.

הוא נועד רק ל:

* הצגה ויזואלית של ההיררכיה
* דיבוג
* פלט בממשק

---

## מה המשמעות של SYMBOL_PATH

`SYMBOL_PATH` הוא תיאור מחרוזתי של **איפה הסימבול נמצא בעץ Market Watch** במסוף MetaTrader.

האלמנט האחרון בנתיב תמיד מתאים לסימבול עצמו, וכל האלמנטים שלפניו הם הקבוצות שבהן הוא מוצג.

לדוגמה:

```
Forex\\Majors\\EURUSD
```

משמע:

> הסימבול `EURUSD` נמצא בקבוצה `Majors`, שנמצאת בקבוצה `Forex`

---

## הערה חשובה

מבנה `SYMBOL_PATH`:

* אינו סטנדרטי
* עלול להשתנות בין ברוקרים
* עומק העץ עלול להיות שונה

לכן יש לראות בנתיב **מטא-נתונים תיאוריים**, לא פורמט קשיח.

---

## סיכום

בדוגמה זו, `symbol_info_string()` משמשת לשליפת מאפיין מחרוזת של סימבול ולפרסורו בקוד האפליקציה.

המתודה מחזירה את המחרוזת בלי פרשנות, בעוד שכל לוגיקת הניתוח והשימוש בערך נמצאת בצד המשתמש.