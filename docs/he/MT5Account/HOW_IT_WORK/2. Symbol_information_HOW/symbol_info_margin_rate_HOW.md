## symbol_info_margin_rate — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **דרישות מרג'ין לסימבול מסחר** לפי כיוון העסקה באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_info_margin_rate()`.

בניגוד לפרמטרי סימבול שלא תלויים בכיוון (digits, spread, swap וכו'), דרישות המרג'ין **עשויות להשתנות בין BUY ל-SELL**.

המתודה משמשת כשצריך להבין:

* כמה מרג'ין נדרש לפתיחת פוזיציה
* האם התנאים זהים לקנייה ולמכירה
* איך סוג החשבון או הכלי משפיע על חישובי מרג'ין

---

## חתימת המתודה

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* `symbol` — שם סימבול (למשל `"XAUUSD"`)
* `order_type` מגדיר כיוון מסחר (`BUY`, `SELL` וכו')
* `deadline` ו-`cancellation_event` שולטים בזמן הביצוע
* המתודה מחזירה אובייקט עם מקדמי מרג'ין

---

## 🧩 דוגמת קוד — השוואת מרג'ין ל-BUY ול-SELL

```python
# מקדמי מרג'ין ל-BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# מקדמי מרג'ין ל-SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"מקדמי מרג'ין ל-XAUUSD:")
print(f"  BUY  - התחלתי: {buy_rates.initial_margin_rate}, תחזוקה: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - התחלתי: {sell_rates.initial_margin_rate}, תחזוקה: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  אותם מקדמים בשני הכיוונים (חשבון hedge)")
else:
    print("  מקדמים שונים (בדקו סוג חשבון)")
```

בדוגמה זו המתודה נקראת פעמיים לאותו סימבול עם כיווני מסחר שונים.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בקשת פרמטרי מרג'ין ל-BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* שם הסימבול וסוג הזמנת BUY מועברים למסוף
* מוחזר אובייקט עם פרמטרי מרג'ין לקנייה

האובייקט מכיל מקדמים שהמסוף משתמש בהם בחישוב מרג'ין לפוזיציית BUY.

---

### 2️⃣ בקשת פרמטרי מרג'ין ל-SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

המתודה נקראת שוב:

* אותו סימבול
* אותה מתודה
* כיוון מסחר אחר

התוצאה היא אובייקט שני עם פרמטרי מרג'ין — הפעם לפוזיציית SELL.

כל קריאה:

* עצמאית
* מתבצעת בבקשה נפרדת
* מחזירה נתונים רק לכיוון שצוין

---

### 3️⃣ עבודה עם הנתונים

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

לשני האובייקטים (`buy_rates` ו-`sell_rates`) אותם שדות:

* `initial_margin_rate` — מקדם מרג'ין התחלתי
* `maintenance_margin_rate` — מקדם מרג'ין תחזוקה

אלה ערכים מספריים שניתן:

* להשוות
* לרשום בלוג
* להשתמש בהם בחישובים משלכם

---

### 4️⃣ השוואת דרישות מרג'ין

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

מתחילה לוגיקת האפליקציה.

בדוגמה משווים את **המרג'ין ההתחלתי** ל-BUY ול-SELL:

* אם הערכים שווים — התנאים סימטריים
* אם שונים — הדרישות תלויות בכיוון העסקה

ההשוואה אינה חלק מה-API — זו החלטת קוד המשתמש.

---

### 5️⃣ פרשנות התוצאות

```python
print("אותם מקדמים בשני הכיוונים (חשבון hedge)")
```

כשהערכים תואמים, לרוב אפשר להסיק:

* החשבון ב-hedge
* דרישות המרג'ין זהות ל-BUY ול-SELL

---

```python
print("מקדמים שונים (בדקו סוג חשבון)")
```

אם הערכים שונים:

* המרג'ין תלוי בכיוון הפוזיציה
* זה עלול להיות קשור לסוג חשבון או לכלי

הקוד לא מניח הנחות — רק מתעד את ההבדל.

---

## סיכום

בדוגמה זו, `symbol_info_margin_rate()` משמשת לשליפה והשוואה של דרישות מרג'ין לסימבול אחד בכיווני מסחר שונים.

המתודה מחזירה מקדמי מרג'ין לסימבול ולסוג ההזמנה שצוינו, וכל הניתוח והפרשנות נשארים בקוד הקורא.