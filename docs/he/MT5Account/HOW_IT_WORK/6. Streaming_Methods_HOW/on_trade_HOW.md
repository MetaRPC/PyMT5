## on_trade — איך זה עובד

---

## 📌 סקירה

`on_trade()` היא מתודת streaming ברמה נמוכה למנוי ל**כל אירועי המסחר של החשבון** בזמן אמת.

היא מספקת זרם מאוחד של שינויים הקשורים ל:

* פוזיציות
* פקודות
* deals

המתודה אינה מפרידה אירועים לזרמים שונים ואינה מבצעת לוגיקת עסקים. היא רק **מתעדת את העובדה שמצב המסחר השתנה**, ומשאירה פרשנות ותגובה לחלוטין בצד המשתמש.

בדוגמה זו `on_trade()` משמשת כ**לוג מסחר אוניברסלי**, שעוקב ומציג את כל סוגי אירועי המסחר.

---

## חתימת המתודה

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

מאפיינים עיקריים:

* מתודת streaming אסינכרונית (`async for`)
* מחזירה זרם אירועי מסחר של החשבון
* משלבת פוזיציות, פקודות ו-deals
* אין timeout מובנה
* ניתן לעצור באמצעות `cancellation_event` או הפרעה חיצונית

---

## 🧩 דוגמת קוד — לוג אירועי מסחר

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- סה״כ אירועים שנרשמו: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nעוצרים את הלוג. סה״כ אירועים: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ מנוי לאירועי מסחר

```python
async for trade_data in account.on_trade():
```

נוצר מנוי לזרם שינויי מסחר:

* השרת שולח עדכונים על כל אירוע מסחר
* הזרם פועל ברציפות
* כל איטרציה היא **אצווה של שינויים**, לא אירוע בודד

---

### 2️⃣ מכל אירועים `event_data`

```python
event = trade_data.event_data
```

`event_data` מכיל רשימות שינויים מקובצות לפי סוג:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

כל רשימה יכולה להיות ריקה או להכיל מספר איברים.

---

### 3️⃣ עיבוד אירועים כרשימות

```python
for pos in event.new_positions:
```

עדכון מסחר אחד יכול לכלול **מספר אירועים מאותו סוג**.

לכן:

* העיבוד תמיד דרך לולאות
* אין להניח אובייקט אחד לעדכון
* הקוד עמיד לפעילות מסחר גבוהה

---

### 4️⃣ רישום עובדות אירוע

עבור כל אירוע שזוהה:

* נרשם זמן מקומי
* מונה האירועים מתעדכן
* מוצגים סוג האירוע וה-index שלו

דוגמת לוג:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ מונה אירועים

```python
event_count += 1
```

המונה משמש ל:

* מעקב אחר פעילות הזרם
* סטטיסטיקת דיבוג
* פלט תקופתי של מצב הלוג

```python
if event_count % 10 == 0:
```

כל 10 אירועים מוצג סיכום ביניים.

---

### 6️⃣ סיום הזרם

בדוגמה זו הזרם נחשב אינסופי:

* הסיום מתבצע ידנית (`Ctrl+C`)
* `KeyboardInterrupt` נתפס במפורש
* החיבור נסגר כראוי

---

## מודל חלוקת האחריות

**`on_trade()`**:

* מספקת אירועי מסחר
* משלבת פוזיציות, פקודות ו-deals
* אינה מפרשת שינויים
* אינה מקבלת החלטות מסחר

**קוד המשתמש**:

* בוחר אילו אירועים לעבד
* מיישם לוגיקת תגובה או רישום
* מנהל את אורך חיים הזרם

---

## סיכום

דוגמה זו ממחישה את דפוס streaming של אירועי מסחר מאוחדים:

**הירשמו → קבלו אירועי מסחר → סווגו לפי סוג → עבדו כל קטגוריה**

נקודות מרכזיות:

* `on_trade()` מספקת זרם מאוחד של כל פעילות המסחר (פוזיציות, פקודות, deals)
* כל עדכון עלול לכלול מספר סוגי אירוע בו-זמנית
* קוד המשתמש אחראי ל:
  * איטרציה על רשימות האירועים (`new_positions`, `disappeared_positions` וכו')
  * סיווג סוגי אירוע
  * יישום לוגיקת עסקים לפי סוג אירוע
  * רישום או תגובה לשינויים

ה-API פועל כמקור מקיף לאירועי מסחר, שמשלב פוזיציות, פקודות ו-deals לזרם אחד, בעוד שכל טיפול באירועים ולוגיקת העסקים נשארים לחלוטין בצד המשתמש.