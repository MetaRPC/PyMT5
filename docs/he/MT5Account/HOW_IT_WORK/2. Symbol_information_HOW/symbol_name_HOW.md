## symbol_name — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **שמות סימבולי מסחר לפי אינדקס** באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_name()`, וכיצד לבנות בבטחה רשימת סימבולים עם טיפול בשגיאות.

המתודה `symbol_name()` פשוטה מאוד — היא מחזירה שם סימבול לפי אינדקס נתון. בפועל משתמשים בה כמעט תמיד **בזוג עם `symbols_total()`** ובתוך לולאה.

---

## חתימת המתודה

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `index` — אינדקס סימבול (מספור מ-`0`)
* `selected` קובע מאיפה נלקחת רשימת הסימבולים:

  * `True` — רק סימבולים מ-Market Watch
  * `False` — כל הסימבולים הזמינים
* המתודה מחזירה אובייקט עם שם הסימבול

---

## 🧩 דוגמת קוד — שליפה בטוחה של רשימת סימבולים

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"שגיאה בשליפת סימבול באינדקס {i}: {e}")
                continue

        print(f"נשלפו בהצלחה {len(symbols)} מתוך {total} סימבולים")

    except Exception as e:
        print(f"שגיאה בשליפת מספר הסימבולים: {e}")

    return symbols
```

דוגמה זו מדגימה דרך עמידה לשגיאות לעבור על רשימת הסימבולים.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת מספר הסימבולים

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

בשלב זה:

* מתבצעת קריאה נמוכה נפרדת
* השרת מחזיר את סך כל הסימבולים
* הערך משמש כגבול הלולאה

בלי שלב זה אי אפשר להשתמש נכון ב-`symbol_name()`.

---

### 2️⃣ מעבר על אינדקסים

```python
for i in range(total):
```

הקוד עובר על כל האינדקסים האפשריים:

* כל אינדקס מתאים לסימבול אחד
* הסדר נקבע על ידי השרת

אינדקסים אינם מזהים יציבים לסימבולים.

---

### 3️⃣ קבלת שם סימבול לפי אינדקס

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* השרת מחזיר את שם הסימבול לאינדקס הנתון
* השם זמין בשדה `symbol_data.name`

המתודה לא מחזירה מידע נוסף על הסימבול.

---

### 4️⃣ טיפול מקומי בשגיאות

```python
except Exception as e:
    print(f"שגיאה בשליפת סימבול באינדקס {i}: {e}")
    continue
```

כאן מיושמת לוגיקת הגנה חשובה:

* שגיאה בסימבול אחד לא עוצרת את כל התהליך
* האינדקס הבעייתי מדולג
* הלולאה ממשיכה

זה חשוב במיוחד ברשימות סימבולים גדולות.

---

### 5️⃣ טיפול בשגיאת מספר הסימבולים

```python
except Exception as e:
    print(f"שגיאה בשליפת מספר הסימבולים: {e}")
```

אם לא ניתן היה לקבל את מספר הסימבולים:

* אי אפשר להמשיך באיטרציה
* הפונקציה מחזירה רשימה ריקה

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`symbol_name()`**:

* מחזירה שם סימבול לפי אינדקס
* לא יודעת את סך כל הסימבולים
* לא מנהלת איטרציה על רשימה
* לא מטפלת בשגיאות איטרציה

**`get_symbols_safe()`**:

* שולפת את מספר הסימבולים
* מנהלת את הלולאה
* מטפלת בשגיאות
* יוצרת את הרשימה הסופית

---

## סיכום

דוגמה זו ממחישה את הדפוס הסטנדרטי לעבודה עם מתודות מבוססות אינדקס ברמה נמוכה:

> **קבלת גודל → איטרציה → טיפול בשגיאות → איסוף תוצאה**

המתודה `symbol_name()` מספקת גישה מינימלית לנתונים, בעוד שכל לוגיקת האיטרציה והעמידות מיושמת בצד קוד המשתמש.