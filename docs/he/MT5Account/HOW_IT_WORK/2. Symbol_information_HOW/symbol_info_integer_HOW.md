## symbol_info_integer — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **מאפייני שלם של סימבול מסחר** באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_info_integer()`.

המתודה משמשת לקריאת פרמטרים שמיוצגים ב-MetaTrader כמספרים שלמים: מספר ספרות עשרוניות, spread, מצבי מסחר ומאפיינים מספריים אחרים.

כל קריאה למתודה מבקשת **מאפיין שלם אחד ספציפי של סימבול אחד**.

---

## חתימת המתודה

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* `symbol` — שם סימבול (למשל `"EURUSD"`)
* `property` מגדיר **איזה מאפיין שלם של הסימבול** לשלוף
* `deadline` ו-`cancellation_event` שולטים בזמן הביצוע
* המתודה מחזירה אובייקט עם ערך המאפיין השלם

---

## 🧩 דוגמת קוד — קבלת Digits ו-Spread

```python
# מספר ספרות עשרוניות
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# spread בנקודות
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} נקודות")
```

בדוגמה זו, `symbol_info_integer()` משמשת לפרמטרים שמשפיעים ישירות על חישובי מחיר ותנאי מסחר של הסימבול.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בקשת מספר ספרות עשרוניות

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

בשלב זה מתבצעת קריאה אסינכרונית אחת.

* שם הסימבול מועבר למתודה
* הארגומנט השני מגדיר את סוג המאפיין (`SYMBOL_DIGITS`)
* המסוף מחזיר אובייקט תשובה עם התוצאה

הערך המספרי נמצא בשדה `result.value`.

---

### 2️⃣ שימוש בערך שנשלף

```python
print(f"Digits: {result.value}")
```

* `result.value` — מספר הספרות העשרוניות
* סוג הערך — `int`
* אפשר להשתמש בערך ישירות בחישובי מחיר

בשלב זה אין קריאות API נוספות.

---

### 3️⃣ בקשת Spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

המתודה נקראת שוב לאותו סימבול, עם מאפיין אחר.

חשוב:

* כל קריאה שולפת **בדיוק מאפיין אחד**
* ערכים לא נשמרים במטמון אוטומטית
* כל מאפיין נשלף בקריאה נפרדת

---

### 4️⃣ עבודה עם ערך ה-Spread

```python
print(f"Spread: {spread_result.value} נקודות")
```

* `spread_result.value` — spread בנקודות
* הערך שלם
* משמש ישירות, בלי המרות

---

## סיכום

בדוגמה זו, `symbol_info_integer()` משמשת כמקור לפרמטרים שלמים של סימבול מסחר.

המתודה נקראת בנפרד לכל מאפיין נדרש, וכל לוגיקת השימוש בערכים נשארת בקוד הקורא.