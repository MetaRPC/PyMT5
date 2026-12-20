## on_symbol_tick — איך זה עובד

---

## 📌 סקירה

`on_symbol_tick()` היא מתודת streaming ברמה נמוכה שמיועדת לקבל **נתוני tick גולמיים בזמן אמת** עבור סמל אחד או מספר סמלים.

המתודה מספקת גישה לכל tick של השוק (bid / ask), אך **אינה מבצעת חישובים ואינה שומרת מצב**. כל מדדים נגזרים, אנליטיקה ולוגיקת מסחר מיושמים אך ורק בצד המשתמש.

בדוגמה זו זרם ה-ticks משמש ל**איסוף סטטיסטיקת spread bid-ask** לאורך תקופה קבועה.

---

## חתימת המתודה

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

מאפיינים עיקריים:

* מתודת streaming אסינכרונית (`async for`)
* מחזירה זרם עדכוני tick
* אין מנגנון עצירה מובנה
* אורך החיים נשלט במלואו על ידי המשתמש

---

## 🧩 דוגמת קוד — מעקב אחר סטטיסטיקת spread

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== סטטיסטיקת Spread ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks שהתקבלו: {len(values)}")
            print(f"  Spread ממוצע: {avg_spread * 10000:.1f} pips")
            print(f"  Spread מינימלי: {min(values) * 10000:.1f} pips")
            print(f"  Spread מקסימלי: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ הכנת אחסון נתונים

```python
spreads = defaultdict(list)
```

נוצרת מבנה לצבירת נתוני משתמש:

* מפתח — שם סמל המסחר
* ערך — רשימת ערכי spread שנרשמו

המתודה `on_symbol_tick()` **אינה מצרפת ואינה שומרת היסטוריה**, ולכן כל הסטטיסטיקה נאספת ידנית.

---

### 2️⃣ ניהול אורך חיים של הזרם

```python
cancel_event = asyncio.Event()
```

לזרם אין מנגנון סיום מובנה.

אורך חיים הזרם נשלט במלואו על ידי המשתמש באמצעות `cancellation_event`.

---

### 3️⃣ סיום לפי טיימר אסינכרוני

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

coroutine עזר:

* רץ במקביל לעיבוד ticks
* ממתין למרווח הזמן שצוין
* מסיים את הזרם כראוי ללא חריגות

---

### 4️⃣ מנוי לזרם ticks

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

בשלב זה:

* נוצר מנוי לסמלים שצוינו
* השרת מתחיל לשלוח עדכוני tick
* כל איטרציה של הלולאה מתאימה ל-tick אחד בשוק

המתודה מחזירה **זרם אירועים**, לא מצב שוק.

---

### 5️⃣ עיבוד tick בצד המשתמש

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

כאן מתבצעת כל לוגיקת העסקים:

* חישוב ערכים נגזרים
* צבירת נתונים
* הכנה לאנליטיקה

ה-API פועל אך ורק כמקור נתונים בתהליך זה.

---

### 6️⃣ סיום הזרם ועיבוד לאחר מכן

לאחר הגדרת `cancel_event`:

* זרם הנתונים מסתיים כראוי
* קוד המשתמש עובר לניתוח
* מתבצעים חישובים נדרשים

---

### 7️⃣ עיבוד לאחר מכן ופלט סטטיסטיקה

```python
print("\n=== סטטיסטיקת Spread ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks שהתקבלו: {len(values)}")
    print(f"  Spread ממוצע: {avg_spread * 10000:.1f} pips")
    print(f"  Spread מינימלי: {min(values) * 10000:.1f} pips")
    print(f"  Spread מקסימלי: {max(values) * 10000:.1f} pips")
```

בשלב זה הזרם כבר הסתיים, והקוד עובד **אך ורק עם הנתונים שנצברו**.

מתבצעים כאן:

* איטרציה על כל הסמלים שעבורם התקבלו ticks
* ניתוח ערכי spread שנאספו
* חישוב מדדים מצטברים

---

#### מספר ה-ticks שהתקבלו

```python
len(values)
```

מראה:

* כמה אירועי שוק התקבלו
* צפיפות זרם בפועל
* הערכה עקיפה של נזילות הסמל לתקופה שנבחרה

---

#### Spread ממוצע

```python
avg_spread = sum(values) / len(values)
```

הממוצע מחושב **אחרי סיום הזרם**:

* ה-API אינו מספק צבירות מוכנות
* החישובים מתבצעים בצד המשתמש
* ניתן לשנות את הנוסחה לפי דרישות

המרה ל-pips:

```python
avg_spread * 10000
```

— זו מוסכמה של המשתמש, לא חלק מה-API.

---

#### Spread מינימלי ומקסימלי

```python
min(values)
max(values)
```

מאפשר:

* להעריך את טווח תנודות ה-spread
* לזהות ערכי קיצון
* להשוות התנהגות בין סמלים שונים

---

## מודל חלוקת האחריות

**`on_symbol_tick()`**:

* מספקת אירועי שוק גולמיים
* אינה מפרשת נתונים
* אינה מנהלת אורך חיים
* אינה שומרת היסטוריה

**קוד המשתמש**:

* מנהל מנוי
* קובע משך עיבוד
* מחשב מדדים
* בונה אנליטיקה או אסטרטגיות

---

## סיכום

דוגמה זו ממחישה את דפוס streaming של נתונים גולמיים:

**הירשמו → קבלו ticks גולמיים → צברו נתונים → חשבו סטטיסטיקה**

נקודות מרכזיות:

* `on_symbol_tick()` מספקת ticks גולמיים של השוק (bid/ask), לא מדדים נגזרים
* כל tick הוא אירוע שוק אטומי
* קוד המשתמש אחראי ל:
  * שמירת היסטוריית ticks
  * חישוב ערכים נגזרים (spread, ממוצעים, min/max)
  * קביעת אורך חיים של הזרם
  * עיבוד לאחר מכן של הנתונים שנצברו

ה-API פועל כמקור נתונים בלבד, בעוד שכל האנליטיקה, הצבירה והפרשנות נשארים לחלוטין בצד המשתמש.