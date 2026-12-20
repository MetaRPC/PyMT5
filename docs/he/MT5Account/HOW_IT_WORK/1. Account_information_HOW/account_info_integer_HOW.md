## account_info_integer — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **מאפייני חשבון מסוג שלם** באמצעות המתודה האסינכרונית ברמה הנמוכה `account_info_integer()`.

המתודה משמשת לבקש ערכים שמיוצגים ב-MetaTrader כמספרים שלמים: האם מסחר מותר, גודל מינוף, מספר התחברות לחשבון, מצב מסחר ודגלים או פרמטרים נוספים.

בניגוד ל-`account_info_double()`, המתודה הזו תמיד מחזירה **מספר שלם (`int`)**.

---

## חתימת המתודה

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**נקודות עיקריות:**

* המתודה אסינכרונית ונקראת עם `await`.
* `property_id` מגדיר **איזה מאפיין שלם** של החשבון לבקש.
* `deadline` ו-`cancellation_event` שולטים בזמן ביצוע הקריאה.
* התוצאה מוחזרת כ-`int` רגיל ב-Python.

---

## 🧩 דוגמת קוד — אימות מקדים של החשבון לפני מסחר

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # בדיקה: האם מסחר מותר בחשבון
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[שגיאה] מסחר מושבת בחשבון זה")
        return False

    # בדיקה: האם המינוף מוגדר כהלכה
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[שגיאה] הגדרת מינוף לא תקינה")
        return False

    print(f"[אישור] החשבון מוכן למסחר (מינוף: 1:{leverage})")
    return True
```

בדוגמה זו, `account_info_integer()` משמשת כמקור ל**דגלים ופרמטרים** הדרושים לאימות בסיסי של מוכנות החשבון למסחר.

---

## 🟢 הסבר מפורט

---

### 1️⃣ בדיקת הרשאת מסחר

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

כאן מתבצעת בקשה למאפיין שלם בודד — דגל שמציין האם מסחר מותר.

* המתודה מבצעת קריאה אסינכרונית
* ערך החזרה הוא מספר שלם (`int`)

בפועל משתמשים בערך כדגל בוליאני:

* `0` — מסחר מושבת
* ערך שאינו אפס — מסחר מותר

המתודה עצמה **לא מפרשת** את הערך — היא רק מחזירה מספר.

---

### 2️⃣ שימוש בערך בלוגיקת האפליקציה

```python
if not trade_allowed:
    print("[שגיאה] מסחר מושבת בחשבון זה")
    return False
```

בשלב זה מתחילה לוגיקת המשתמש הרגילה:

* הערך מ-`account_info_integer()` משמש בתנאי
* כשמסחר מושבת, ביצוע הפונקציה נעצר

ההחלטה הזו לחלוטין **מחוץ לאחריות ה-API ברמה הנמוכה**.

---

### 3️⃣ בדיקת מינוף

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

כאן מתבצעת קריאה שנייה לאותה מתודה, עם `property_id` אחר.

חשוב:

* כל קריאה מבקשת **בדיוק מאפיין אחד**
* המתודה לא שומרת ערכים במטמון
* כל ערך נשלף בנפרד

---

### 4️⃣ הפעלת הבדיקה

```python
if leverage < 1:
    print("[שגיאה] הגדרת מינוף לא תקינה")
    return False
```

הערך שהתקבל משמש ישירות:

* מושווה לסף הצפוי
* כשהערך שגוי, הביצוע נעצר

כמו בדוגמה הקודמת:

* המתודה לא יודעת איזה מינוף נחשב תקין
* פרשנות הערך היא אחריות קוד הקורא

---

## סיכום

בדוגמה זו, `account_info_integer()` משמשת כמקור פשוט לפרמטרים שלמים של החשבון.

המתודה נקראת מספר פעמים עם `property_id` שונה, וכל לוגיקת ההחלטות נבנית מעל הערכים שהוחזרו.

גישה זו מאפשרת:

* להפריד שליפת נתונים מפרשנות
* לעשות שימוש חוזר ב-API ברמה נמוכה באסטרטגיות שונות
* לשלוט במפורש בהתנהגות לוגיקת המסחר