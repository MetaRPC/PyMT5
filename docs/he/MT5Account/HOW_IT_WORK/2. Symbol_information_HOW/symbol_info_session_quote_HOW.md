## symbol_info_session_quote — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד לקבל **סשני ציטוט** לסימבול מסחר באמצעות המתודה האסינכרונית ברמה הנמוכה `symbol_info_session_quote()`.

המתודה משמשת לקבוע **באילו שעות המסוף מפרסם ציטוטים** לסימבול מסוים ביום מסוים בשבוע.

חשוב:

* מדובר ב*ציטוטים*, לא בזמינות מסחר
* סשנים עשויים להשתנות לפי יום בשבוע
* ביום אחד יכולים להיות מספר סשנים

---

## חתימת המתודה

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* `symbol` — שם סימבול (למשל `"EURUSD"`)
* `day_of_week` — יום בשבוע
* `session_index` — אינדקס סשן ביום (מספור מ-`0`)
* המתודה מחזירה אובייקט עם זמן התחלה וסיום הסשן

---

## 🧩 דוגמת קוד — כל סשני הציטוט השבועיים

```python
days = {
    market_info_pb2.SUNDAY: "ראשון",
    market_info_pb2.MONDAY: "שני",
    market_info_pb2.TUESDAY: "שלישי",
    market_info_pb2.WEDNESDAY: "רביעי",
    market_info_pb2.THURSDAY: "חמישי",
    market_info_pb2.FRIDAY: "שישי",
    market_info_pb2.SATURDAY: "שבת"
}

print("סשני ציטוט ל-EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} אין סשן")
```

בדוגמה זו מתבקש **סשן הציטוט הראשון (`session_index = 0`)** לכל יום בשבוע.

---

## 🟢 הסבר מפורט

---

### 1️⃣ מעבר על ימי השבוע

```python
for day_enum, day_name in days.items():
```

הקוד עובר ברצף על כל ימי השבוע.

* `day_enum` משמש בקריאת ה-API
* `day_name` משמש רק לפלט מעוצב

כל יום מעובד בנפרד.

---

### 2️⃣ בקשת סשן ציטוט

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

בשלב זה מתבצעת קריאה אסינכרונית אחת.

המתודה עונה על השאלה:

> *האם יש סשן ציטוט עם אינדקס 0 לסימבול הזה ביום הזה?*

אם הסשן קיים:

* מוחזר אובייקט עם זמן התחלה וסיום

אם אין סשן:

* השרת מחזיר שגיאה
* השליטה עוברת ל-`except`

---

### 3️⃣ פורמט זמן הסשן

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

זמן התחלה וסיום מוחזר כ**מספר שניות מתחילת היום**.

המרה לפורמט `HH:MM` מתבצעת לחלוטין בצד קוד המשתמש.

ה-API מחזיר רק ערכי זמן גולמיים.

---

### 4️⃣ הצגת מידע על הסשן

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

אם הסשן קיים:

* מוצג יום השבוע
* מוצג מרווח הציטוט

זו ייצוג ויזואלי בלבד של הנתונים.

---

### 5️⃣ טיפול בסשן חסר

```python
except Exception:
    print(f"  {day_name:10s} אין סשן")
```

אם אין סשן ציטוט עם אינדקס `0` ליום הנתון:

* נתפסת החריגה
* מוצגת הודעה «אין סשן»

היעדר סשן נחשב מצב תקין.

---

## סיכום

בדוגמה זו, `symbol_info_session_quote()` משמשת לקבלת מידע על סשני ציטוט לסימבול מסחר.

המתודה מחזירה זמן התחלה וסיום לסשן אחד ליום ולאינדקס שצוינו, וכל לוגיקת המעבר על ימים, עיצוב הזמן וטיפול בסשנים חסרים נשארת בצד קוד המשתמש.