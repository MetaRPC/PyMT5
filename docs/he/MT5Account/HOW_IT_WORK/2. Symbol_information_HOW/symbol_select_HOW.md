## symbol_select — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `symbol_select()` כדי **לנהל את תוכן Market Watch** — להוסיף ולהסיר סימבולים.

הדוגמה מממשת משימה מעשית: לנקות את Market Watch מכל הסימבולים מלבד רשימה מוגדרת מראש.

---

## חתימת המתודה

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `symbol` — שם סימבול מסחר
* `select=True` מוסיף את הסימבול ל-Market Watch
* `select=False` מסיר את הסימבול מ-Market Watch
* המתודה מחזירה את תוצאת הפעולה

---

## 🧩 דוגמת קוד — ניקוי Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"הוסר: {symbol}")

    print(f"הוסרו {len(removed)} סימבולים מ-Market Watch")
    return removed
```

דוגמה זו מדגימה שימוש מעשי ב-`symbol_select()` לניהול רשימת הסימבולים המוצגת.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת מספר הסימבולים הנבחרים

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

בשלב זה:

* מתבקש מספר הסימבולים ב-Market Watch
* הערך משמש כגבול האיטרציה

---

### 2️⃣ מעבר על סימבולים לפי אינדקס

```python
for i in range(total):
```

הקוד עובר ברצף על כל הסימבולים שכרגע ב-Market Watch.

---

### 3️⃣ קבלת שם הסימבול

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

בשלב זה:

* מתקבל שם הסימבול לפי אינדקס
* השם משמש להחלטה על הסרה

---

### 4️⃣ הסרת סימבול מ-Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

אם הסימבול לא ברשימת `keep_symbols`:

* קוראים ל-`symbol_select()` עם `select=False`
* נשלחת פקודה למסוף להסיר את הסימבול מ-Market Watch

---

### 5️⃣ בדיקת תוצאת הפעולה

```python
if data.success:
```

המתודה מחזירה אובייקט עם דגל `success`:

* `True` — הפעולה הושלמה בהצלחה
* `False` — הפעולה לא הושלמה

קוד המשתמש מחליט כיצד לפרש את התוצאה.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`symbol_select()`**:

* מוסיפה או מסירה סימבול מ-Market Watch
* מבצעת פעולה אחת ספציפית
* מחזירה את תוצאת הפעולה

**`cleanup_market_watch()`**:

* קובעת אילו סימבולים לשמור
* מנהלת איטרציה על הרשימה
* מחליטה על הסרה
* מצברת את התוצאה

---

## סיכום

דוגמה זו ממחישה דפוס ניהול מצב דרך API ברמה נמוכה:

> **קבלת מצב נוכחי → החלטה → שינוי מצב → בדיקת תוצאה**

המתודה `symbol_select()` מבצעת פעולה אטומית של הוספה או הסרה, בעוד שכל לוגיקת ניהול ה-Market Watch מיושמת בצד קוד המשתמש.