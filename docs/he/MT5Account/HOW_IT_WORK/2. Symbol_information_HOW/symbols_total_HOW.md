## symbols_total — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `symbols_total()` כדי לקבל **את מספר הסימבולים למסחר** ולחשב על בסיסו שימוש ב-Market Watch.

המתודה `symbols_total()` מחזירה רק ערך מספרי — את סך כל הסימבולים. כל הניתוח והפרשנות מתבצעים בצד קוד המשתמש.

---

## חתימת המתודה

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `selected_only=True` — ספירה רק של סימבולים מ-Market Watch
* `selected_only=False` — ספירה של כל הסימבולים הזמינים בשרת
* המתודה מחזירה אובייקט עם הערך המספרי `total`

---

## 🧩 דוגמת קוד — חישוב שימוש ב-Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"שימוש ב-Market Watch:")
    print(f"  משתמשים ב-{used} מתוך {total} סימבולים ({usage_pct:.1f}%)")

    return result
```

בדוגמה זו המתודה נקראת פעמיים עם פרמטרים שונים, כדי להשוות את סך הסימבולים למספר הסימבולים שב-Market Watch.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת סך כל הסימבולים

```python
all_data = await account.symbols_total(selected_only=False)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* השרת מחזיר את מספר כל הסימבולים הזמינים בפלטפורמה
* הערך זמין בשדה `all_data.total`

---

### 2️⃣ קבלת מספר סימבולים ב-Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

כאן משתמשים שוב במתודה, אך על פרוסת נתונים אחרת:

* נספרים רק סימבולים שב-Market Watch
* התוצאה גם מוחזרת בשדה `mw_data.total`

---

### 3️⃣ חילוץ ערכים מספריים

```python
total = all_data.total
used = mw_data.total
```

בשלב זה:

* אין שימוש נוסף ב-API
* עוקבת עבודה רגילה עם מספרים ב-Python

---

### 4️⃣ חישוב אחוז השימוש

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

קוד המשתמש:

* מגן מפני חלוקה באפס
* מחשב את אחוז הסימבולים ב-Market Watch

---

### 5️⃣ עיצוב התוצאה

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

המתודה `symbols_total()` מחזירה רק מספר, בעוד שמבנה התוצאה נבנה לחלוטין בצד המשתמש.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`symbols_total()`**:

* מחזירה את מספר הסימבולים
* לא משווה ערכים
* לא מחשבת אחוזים
* לא מסיקה מסקנות

**`calculate_mw_usage()`**:

* קוראת למתודה עם פרמטרים שונים
* משווה תוצאות
* מבצעת חישובים
* יוצרת סטטיסטיקה

---

## סיכום

דוגמה זו ממחישה דפוס פשוט אך חשוב לעבודה עם API ברמה נמוכה:

> **קבלת ערכים מספריים → חישוב → פרשנות התוצאה**

המתודה `symbols_total()` מספקת נתוני בסיס, בעוד שכל הניתוח והמסקנות נשארים בצד קוד המשתמש.