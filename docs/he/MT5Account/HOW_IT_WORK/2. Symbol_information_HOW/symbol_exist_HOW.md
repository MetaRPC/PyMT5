## symbol_exist — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לבדוק **האם סימבול מסחר קיים במסוף** באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_exist()`.

המתודה משמשת לאימות בסיסי של קלט: לפני מנוי, לפני מסחר או לפני טעינת פרמטרי סימבול.

היא עונה רק על שאלה אחת:

> *האם סימבול בשם הזה ידוע למסוף?*

---

## חתימת המתודה

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* `symbol` — שם הסימבול כמחרוזת (למשל `"EURUSD"`)
* `deadline` ו-`cancellation_event` שולטים בזמן הביצוע
* המתודה מחזירה אובייקט עם מידע על קיום הסימבול

---

## 🧩 דוגמת קוד — בדיקת מספר סימבולים

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[שגיאה]"
        print(f"{status} {symbol}: {'קיים' if exists else 'לא נמצא'}")

    return results
```

בדוגמה זו, `symbol_exist()` משמשת לבדיקה עוקבת של רשימת סימבולים.

---

## 🟢 הסבר מפורט

---

### 1️⃣ מעבר על רשימת הסימבולים

```python
for symbol in symbols:
```

הפונקציה עוברת על רשימת מחרוזות, שכל אחת מהן הוא שם סימבול.

הבדיקות מתבצעות **עוקבות**, סימבול אחר סימבול.

---

### 2️⃣ בדיקת קיום הסימבול

```python
data = await account.symbol_exist(symbol=symbol)
```

בשלב זה מתבצעת קריאה אסינכרונית אחת.

* שם הסימבול מועבר למתודה
* המסוף בודק האם הסימבול ידוע
* התוצאה מוחזרת כאובייקט תשובה

המתודה לא זורקת שגיאה אם הסימבול לא נמצא — המידע מוחזר בנתוני התשובה.

---

### 3️⃣ חילוץ תוצאת הבדיקה

```python
results[symbol] = data.exists
```

לאובייקט התשובה יש שדה `exists`.

* `True` — הסימבול קיים
* `False` — הסימבול לא נמצא

רק העובדה הזו נשמרת במילון, בלי מידע נוסף על הסימבול.

---

### 4️⃣ עיבוד התוצאות

```python
for symbol, exists in results.items():
```

אחרי שכל הבדיקות הסתיימו, התוצאות מעובדות בנפרד.

זה מאפשר:

* קודם לאסוף נתונים
* אחר כך להחליט או להציג מידע

---

### 5️⃣ הצגת מידע

```python
status = "[OK]" if exists else "[שגיאה]"
print(f"{status} {symbol}: {'קיים' if exists else 'לא נמצא'}")
```

כאן משתמשים בלוגיקת אפליקציה רגילה:

* נוצר סטטוס קריא
* מוצגים שם הסימבול ותוצאת הבדיקה

קוד זה לא משפיע על הבדיקה עצמה — רק על הנוחות.

---

## סיכום

בדוגמה זו, `symbol_exist()` משמשת כדרך פשוטה לאמת נכונות שמות סימבולים.

המתודה נקראת לכל סימבול בנפרד, מחזירה מידע על קיומו, וכל לוגיקת עיבוד התוצאות נשארת בקוד הקורא.