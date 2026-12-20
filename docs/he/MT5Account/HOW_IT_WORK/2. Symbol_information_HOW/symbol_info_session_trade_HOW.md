## symbol_info_session_trade — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבוע **האם מותר לסחור בסימבול ברגע הנוכחי** באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_info_session_trade()`.

בניגוד לסשני ציטוט, סשני מסחר עונים על שאלה אחרת:

> *האם אפשר **לפתוח ולסגור עסקאות** בסימבול הזה עכשיו?*

זו בדיקת בטיחות טיפוסית לפני שליחת הזמנות.

---

## חתימת המתודה

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `symbol` — שם סימבול מסחר
* `day_of_week` — יום השבוע לבדיקת סשן המסחר
* `session_index` — אינדקס סשן מסחר ביום (מספור מ-`0`)
* המתודה מחזירה אובייקט עם זמני התחלה וסיום סשן המסחר

---

## 🧩 דוגמת קוד — בדיקה האם מותר לסחור עכשיו

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # Sunday
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

בדוגמה זו המתודה משמשת לבדיקת **סשן מסחר בודד** ברגע הנוכחי.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קביעת יום השבוע הנוכחי

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

כאן מכינים נתונים לקריאת ה-API.

* `datetime.weekday()` מחזיר מספר מ-`0` (שני) עד `6` (ראשון)
* ב-enum `DayOfWeek` של MT5:

  * `0` — ראשון
  * `1` — שני
  * …

הקוד ממיר לפורמט שהמתודה `symbol_info_session_trade()` מצפה לו.

---

### 2️⃣ בקשת סשן מסחר

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

בשלב זה מתבצעת קריאה אסינכרונית אחת.

המתודה עונה:

> *האם יש סשן מסחר עם אינדקס 0 לסימבול ביום הזה?*

אם הסשן קיים:

* מוחזר אובייקט עם זמני התחלה וסיום מסחר

אם אין:

* השרת מחזיר שגיאה
* השליטה עוברת ל-`except`

---

### 3️⃣ המרת הזמן הנוכחי לפורמט ה-API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

זמן סשן המסחר מוחזר כ**מספר שניות מתחילת היום**.

כדי להשוות נכון לגבולות הסשן, הזמן הנוכחי מומר לאותו פורמט.

---

### 4️⃣ בדיקת התאמה למרווח הזמן

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

זו הבדיקה המרכזית בדוגמה.

* אם הזמן הנוכחי בתוך סשן המסחר
* המסחר נחשב מותר

אם הזמן מחוץ למרווח — המסחר סגור.

---

### 5️⃣ טיפול בהיעדר סשן מסחר

```python
except Exception:
    return False
```

אם:

* אין סשן מסחר
* היום לא יום מסחר
* חסר אינדקס הסשן

הפונקציה מחזירה `False`.

היעדר סשן נחשב מצב תקין.

---

## סיכום

בדוגמה זו, `symbol_info_session_trade()` משמשת לבדוק האם מותר לסחור בסימבול ברגע הנוכחי.

המתודה מחזירה את גבולות הזמן של סשן מסחר אחד, בעוד שכל לוגיקת קביעת הזמן הנוכחי, ההשוואה ופרשנות התוצאה מתבצעת בצד קוד המשתמש.