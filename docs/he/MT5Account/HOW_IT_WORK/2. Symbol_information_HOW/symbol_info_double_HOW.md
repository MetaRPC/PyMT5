## symbol_info_double — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **מאפיין מספרי של סימבול מסחר** באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_info_double()`.

המתודה משמשת לקריאת פרמטרי סימבול שמיוצגים ב-MetaTrader כמספרי נקודה צפה: swap, spread, צעד מחיר, מרחקים מינימליים ומאפייני מסחר אחרים.

כל קריאה למתודה מבקשת **מאפיין מספרי אחד ספציפי של סימבול אחד**.

---

## חתימת המתודה

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* `symbol` — שם סימבול (למשל `"GBPUSD"`)
* `property` מגדיר **איזה מאפיין מספרי של הסימבול** לשלוף
* `deadline` ו-`cancellation_event` שולטים בזמן הביצוע
* המתודה מחזירה אובייקט עם ערך המאפיין המספרי

---

## 🧩 דוגמת קוד — קבלת שיעורי swap לסימבול

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # swap ללונג
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # swap לשורט
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap עבור {symbol}:")
    print(f"  לונג: {long_swap_data.value:.2f}")
    print(f"  שורט: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

בדוגמה זו, `symbol_info_double()` משמשת לשליפת ערכי swap ללונג ולשורט עבור סימבול אחד.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בקשת מאפיין מספרי של סימבול

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

בשלב זה מתבצעת קריאה אסינכרונית אחת.

* שם הסימבול מועבר למתודה
* הארגומנט השני מגדיר את סוג המאפיין המספרי
* מתבצעת בקשה למסוף

התוצאה היא אובייקט תשובה עם ערך המאפיין.

---

### 2️⃣ קריאה חוזרת למאפיין אחר

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

המתודה נקראת שוב, עם ערך `property` אחר.

חשוב:

* כל קריאה מבקשת **בדיוק מאפיין אחד**
* ערכים לא נשמרים במטמון
* כל פרמטר נשלף בבקשה נפרדת

---

### 3️⃣ חילוץ ערך מספרי

```python
long_swap_data.value
short_swap_data.value
```

לאובייקט שהוחזר יש שדה `value`.

* השדה מכיל את הערך המספרי
* סוג הערך הוא `float`

אחרי חילוץ `.value` אפשר לעבוד עם המספר כערך Python רגיל.

---

### 4️⃣ שימוש בנתונים שנשלפו

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

הערכים משולבים למילון.

זה נעשה רק לנוחות קוד הקורא — המתודה `symbol_info_double()`:

* לא מאגדת מאפיינים
* לא מפרשת ערכים
* לא יודעת איך ישתמשו בהם

---

## סיכום

בדוגמה זו, `symbol_info_double()` משמשת כמקור לפרמטרים מספריים של סימבול מסחר.

המתודה נקראת כמה פעמים שצריך מאפיינים, וכל לוגיקת עיבוד ושילוב הנתונים מתבצעת בצד המשתמש.