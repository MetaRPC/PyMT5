## positions_history — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `positions_history()` כדי לשלוף **היסטוריית פוזיציות סגורות לתקופה נתונה** ולהשתמש בה **לייצוא לפורמט חיצוני (CSV)**.

בתרחיש זה המתודה משמשת כמקור נתונים היסטוריים, בעוד שכל עיצוב, חישוב ושמירה מיושמים בצד קוד המשתמש.

---

## חתימת המתודה

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `open_from` / `open_to` מגדירים טווח זמן פתיחת פוזיציה
* `size=0` מחזיר את כל הרשומות בתשובה אחת
* המתודה מחזירה רק נתונים היסטוריים בלי צבירה

---

## 🧩 דוגמת קוד — ייצוא היסטוריית פוזיציות ל-CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ייצוא פוזיציות סגורות ל-CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[אישור] יוצאו {len(data.history_positions)} פוזיציות ל-{filename}")
```

דוגמה זו מדגימה תרחיש ייצוא מלא ברמת המשתמש על גבי מתודה ברמה נמוכה.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קריאה ל-positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

בשלב זה:

* מתבצעת בקשה אסינכרונית לשרת
* השרת מסנן פוזיציות היסטוריות לפי זמן פתיחה
* הנתונים מוחזרים כרשימת `history_positions`

המתודה לא מבצעת חישובים ולא משנה נתונים.

---

### 2️⃣ הכנת קובץ CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

זו לוגיקת משתמש לחלוטין:

* בחירת פורמט (CSV)
* קידוד
* שיטת כתיבה

ה-API לא משתתף בתהליך.

---

### 3️⃣ כתיבת כותרות

```python
writer.writerow([
    'Ticket', 'Symbol', 'Open Time', 'Close Time',
    ...
])
```

כותרות העמודות:

* מוגדרות על ידי המשתמש
* משקפות את קבוצת השדות שנבחרה

---

### 4️⃣ מעבר על פוזיציות היסטוריות

```python
for pos in data.history_positions:
```

כל אלמנט `pos` מייצג פוזיציה סגורה אחת ומכיל:

* מזהים
* מחירי פתיחה וסגירה
* מדדים פיננסיים

---

### 5️⃣ המרת זמן

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

ערכי זמן:

* מגיעים בפורמט protobuf
* מומרים ל-`datetime` לעיצוב נוח

---

### 6️⃣ חישובי משתמש

```python
total = pos.profit - pos.commission + pos.swap
```

חישוב תוצאה סופית של הפוזיציה:

* מתבצע בצד הלקוח
* ה-API לא מחשב ערכים מצטברים

---

### 7️⃣ כתיבת שורה ל-CSV

```python
writer.writerow([...])
```

בשלב זה:

* נבחרים שדות נדרשים
* הנתונים מומרים למחרוזות
* נוצרת שורת CSV אחת

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`positions_history()`**:

* מחזירה היסטוריית פוזיציות לפי מסננים
* מבצעת מיון וסינון זמן
* לא מנתחת ולא מעצבת נתונים

**קוד המשתמש**:

* מגדיר פורמט ייצוא
* מבצע חישובים
* מנהל פלט נתונים

---

## סיכום

דוגמה זו ממחישה דפוס סטנדרטי לעבודה עם נתונים היסטוריים:

> **שליפת היסטוריה → טרנספורמציה → שמירה בפורמט חיצוני**

המתודה `positions_history()` מספקת גישה לפוזיציות היסטוריות, בעוד שכל לוגיקת הייצוא והעיבוד מיושמת לחלוטין בצד המשתמש.