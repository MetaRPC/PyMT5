## symbol_params_many — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `symbol_params_many()` כדי לשלוף **פרמטרים לכל הסימבולים** עם טעינה מדורגת (pagination).

המתודה `symbol_params_many()` מיועדת לשליפה אצווה של מידע על מספר סימבולים בבת אחת. מכיוון שמספר הסימבולים עלול להיות גדול, ה-API משתמש ב**דפדוף**.

---

## חתימת המתודה

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* פרמטרי הבקשה מועברים דרך אובייקט `SymbolParamsManyRequest`
* הגדרות הדפדוף מצוינות בבקשה
* המתודה מחזירה דף נתונים אחד בכל קריאה

---

## 🧩 דוגמת קוד — מעבר על כל הדפים

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"דף {page_number}: נשלפו {len(data.symbol_infos)} סימבולים")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"סה״כ סימבולים שנשלפו: {len(all_symbols)}")
    return all_symbols
```

בדוגמה זו, `symbol_params_many()` משמשת בתוך לולאה לשליפה עוקבת של כל הדפים.

---

## 🟢 הסבר מפורט

---

### 1️⃣ אתחול פרמטרי דפדוף

```python
page_number = 0
items_per_page = 100
```

* `page_number` מגדיר מספר דף (מספור מ-`0`)
* `items_per_page` קובע מקסימום סימבולים לדף

גודל הדף נבחר לפי איזון בין מהירות לנפח נתונים.

---

### 2️⃣ עיצוב הבקשה

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

בכל איטרציה:

* נוצר אובייקט בקשה חדש
* מוגדרים בו פרמטרי הדף הנוכחי

המתודה לא שומרת מצב דפדוף — כל הניהול בצד קוד המשתמש.

---

### 3️⃣ שליפת דף נתונים אחד

```python
data = await account.symbol_params_many(request)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* השרת מחזיר דף סימבולים אחד
* בתשובה:

  * רשימת פרמטרי סימבול לדף הנוכחי
  * סך כל הסימבולים (`symbols_total`)

---

### 4️⃣ צבירת תוצאות

```python
all_symbols.extend(data.symbol_infos)
```

הנתונים מתווספים לרשימה הכוללת.

ה-API לא מאגד דפים אוטומטית — זה נעשה ידנית בקוד.

---

### 5️⃣ תנאי יציאה מהלולאה

```python
if len(all_symbols) >= data.symbols_total:
    break
```

הלולאה נעצרת כש:

* מספר הסימבולים שנאספו מגיע לסך הכולל

---

```python
if len(data.symbol_infos) == 0:
    break
```

בדיקת בטיחות נוספת:

* אם השרת החזיר דף ריק
* אין טעם בבקשות נוספות

---

### 6️⃣ מעבר לדף הבא

```python
page_number += 1
```

אחרי עיבוד הדף הנוכחי המספר גדל והלולאה ממשיכה.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`symbol_params_many()`**:

* מחזירה דף אחד של פרמטרי סימבולים
* מדווחת על סך כל הסימבולים
* לא מנהלת דפדוף
* לא מאגדת נתונים

**`get_all_symbols()`**:

* מנהלת מספרי דפים
* צוברת תוצאות
* קובעת תנאי סיום
* יוצרת את הרשימה הסופית

---

## סיכום

דוגמה זו מדגימה את הדפוס הסטנדרטי לעבודה עם מתודות מדורגות ברמה נמוכה:

> **בקשת דף → עיבוד נתונים → בדיקת תנאים → בקשת דף הבא**

המתודה `symbol_params_many()` מספקת גישה לנתונים לפי דפים, בעוד שכל לוגיקת האיטרציה והצבירה מיושמת בצד קוד המשתמש.