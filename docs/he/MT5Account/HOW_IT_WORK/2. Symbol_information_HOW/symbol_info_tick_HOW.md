## symbol_info_tick — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `symbol_info_tick()` כדי לקבל את ה-tick הנוכחי לסימבול ולבצע **אימות מותאם של נתוני שוק לפני מסחר**.

tick הוא המידע השוקי העדכני ביותר (Bid, Ask, זמן וכו'). מעצמו הוא לא מבטיח שהנתונים מתאימים למסחר, ולכן הדוגמה מיד מדגימה אימות בצד המשתמש.

---

## חתימת המתודה

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `symbol` — שם סימבול מסחר
* המתודה מחזירה אובייקט עם ה-tick הידוע האחרון
* המתודה לא בודקת תקינות הנתונים

---

## 🧩 דוגמת קוד — אימות tick לפני מסחר

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"מחירים לא תקינים: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"spread לא תקין: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"ה-tick ישן מדי: {age} שניות")
                return False

        print("אימות ה-tick עבר בהצלחה")
        return True

    except Exception as e:
        print(f"שגיאת אימות: {e}")
        return False
```

דוגמה זו מדגימה בדיקת בטיחות טיפוסית שמתבצעת **לפני שליחת פעולות מסחר**.

---

## 🟢 הסבר מפורט

---

### 1️⃣ שליפת ה-tick האחרון

```python
tick = await account.symbol_info_tick(symbol)
```

בשלב זה:

* מתבצעת קריאה אסינכרונית אחת
* המסוף מחזיר את ה-tick הידוע האחרון לסימבול
* לאובייקט `tick` יש מחירים וזמן

המתודה מחזירה נתונים «כמו שהם», בלי פרשנות.

---

### 2️⃣ בדיקת מחירי Bid ו-Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

נבדקת קיום מחירים תקינים:

* ערכים `<= 0` מצביעים על היעדר ציטוטים תקפים
* נתונים כאלה לא ניתן להשתמש בהם למסחר

---

### 3️⃣ בדיקת Spread

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

כאן נבדקת תקינות לוגית של המחירים:

* Ask חייב להיות גדול מ-Bid
* ה-spread חייב להיות חיובי

---

### 4️⃣ בדיקת רעננות ה-Tick

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

זמן ה-tick מושווה לזמן הנוכחי:

* `tick.time_utc` — חותמת Unix
* גיל ה-tick מחושב בשניות

---

```python
if age > 10:
```

בדוגמה נקבע כלל מותאם:

* tick בן יותר מ-10 שניות נחשב לא מתאים למסחר

זו לא חוק של ה-API, אלא החלטת קוד האפליקציה.

---

### 5️⃣ אימות מוצלח

```python
print("אימות ה-tick עבר בהצלחה")
return True
```

אם כל הבדיקות עוברות, ה-tick נחשב תקף.

---

### 6️⃣ טיפול בשגיאות

```python
except Exception:
    return False
```

כל שגיאה בשליפה או בבדיקת ה-tick מובילה לאיסור מסחר.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`symbol_info_tick()`**:

* מחזירה את ה-tick האחרון
* לא בודקת תקינות
* לא מעריכה רעננות

**`validate_tick()`**:

* בודקת מחירים
* בודקת spread
* בודקת גיל ה-tick
* מחליטה האם מותר לסחור

---

## סיכום

דוגמה זו ממחישה את הדפוס הבסיסי לעבודה עם API ברמה נמוכה:

> **נתונים ברמה נמוכה → אימות מותאם → החלטת מסחר**

המתודה `symbol_info_tick()` מספקת נתוני שוק גולמיים, בעוד שכל לוגיקת הפרשנות והאימות נשארת בצד המשתמש.