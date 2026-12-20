## account_summary — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **סיכום חשבון מסחר** באמצעות המתודה האסינכרונית ברמה הנמוכה `account_summary()`.

בניגוד למתודות `account_info_*` שמחזירות ערך בודד, `account_summary()` משמשת כשצריך **מספר פרמטרים קשורים של החשבון בבת אחת**.

המתודה מבצעת **בקשה אחת** ומחזירה אובייקט עם נתוני מצב החשבון שכבר נאספו מראש.

---

## חתימת המתודה

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* הפרמטרים `deadline` ו-`cancellation_event` שולטים בזמן הביצוע
* המתודה לא מקבלת `property_id` כי היא מחזירה **קבוצת ערכים**, לא שדה בודד

---

## 🧩 דוגמת קוד — הערכת סיכון מסחר

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # חישוב גורמי סיכון
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # דירוג סיכון
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # בדיקת הפסדים נוכחיים
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"הערכת סיכון: {risk}")
    print(f"  מינוף: 1:{leverage}")
    print(f"  יתרה: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

בדוגמה זו, `account_summary()` משמשת לקבלת מצב החשבון הנוכחי ולאחר מכן להערכת רמת הסיכון במסחר.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת נתוני סיכום החשבון

```python
summary = await account.account_summary()
```

בשלב זה מתבצעת קריאה אסינכרונית אחת.

* המתודה מבקשת את מצב החשבון המלא
* התוצאה היא אובייקט `summary`
* אין צורך בקריאות API חוזרות כדי לקרוא שדות בודדים

אחרי השורה הזו, כל הנתונים הדרושים כבר זמינים מקומית.

---

### 2️⃣ חילוץ ערכים מהסיכום

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

כאן לא מתרחשת תקשורת עם השרת.

* `summary` הוא אובייקט Python רגיל
* הערכים נגישים כמאפיינים
* קריאת השדות היא פעולה מקומית

כל שורה פשוט מחלצת את הפרמטר הנדרש מתמונת מצב החשבון שכבר התקבלה.

---

### 3️⃣ הערכת סיכון ראשונית לפי מינוף

```python
if leverage > 200:
    risk = "HIGH"
elif leverage > 100:
    risk = "MEDIUM"
else:
    risk = "LOW"
```

מתחילה לוגיקת האפליקציה להערכת סיכון.

* משתמשים רק בערך המינוף
* מוגדרים ספי סף
* נבחרת רמת סיכון בסיסית

הספים האלה הם חלק מהלוגיקה שלכם ואינם קשורים לפעולת ה-API.

---

### 4️⃣ בדיקה נוספת להפסדים נוכחיים

```python
if equity < balance * 0.9:
    risk = "HIGH"
```

בדיקה שנייה משלימה את ההערכה הראשונית.

* ה-Equity הנוכחי מושווה ליתרה
* אם ההפסד חורג מהסף שהגדרתם, רמת הסיכון עולה

כאן משתמשים בהשוואה אריתמטית רגילה, בלי כללים מיוחדים.

---

### 5️⃣ פלט והחזרת תוצאה

```python
print(f"הערכת סיכון: {risk}")
...
return risk
```

בסוף הפונקציה:

* מודפסת הערכת הסיכון הסופית
* מוחזרת מחרוזת עם רמת הסיכון

מה לעשות עם התוצאה הלאה — תלוי בקוד הקורא.

---

## סיכום

בדוגמה זו, `account_summary()` משמשת כמקור ל**תמונת מצב של החשבון**.

קריאת API אחת מחזירה קבוצת פרמטרים קשורים, ולאחר מכן כל ניתוח והחלטות מתבצעים מקומית, בלי בקשות נוספות לשרת.