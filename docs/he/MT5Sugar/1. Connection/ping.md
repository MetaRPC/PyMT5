# בדיקת תגובה לשרת MT5 (`ping`)

> **מתודת Sugar:** בודקת את תגובת השרת באמצעות בקשה קלה.

**מידע על ה-API:**

* **מתודה:** `sugar.ping(timeout: float = 5.0)`
* **מחזיר:** `True` אם השרת מגיב, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def ping(self, timeout: float = 5.0) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `timeout` | `float` | לא | `5.0` | פסק זמן בשניות לניסיון ping |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם השרת מגיב בתוך פסק הזמן, אחרת `False` |

---

## 🏛️ עיקרי הדברים

**מה המתודה עושה:**

- שולחת בקשה קלה לשרת MT5
- ממתינה לתגובה בתוך פסק הזמן
- בודקת את בריאות השרת בפועל (לא רק מצב הערוץ)
- מחזירה False בפסק זמן או בכל שגיאה

**התנהגויות עיקריות:**

- משתמשת ב-get_symbols_total() כבקשת ping
- פסק זמן ברירת מחדל של 5 שניות
- תופסת TimeoutError וכל חריגה
- אינה משנה שום מצב

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.ping()
    ↓ עטיפה ב-asyncio.timeout
MT5Service.get_symbols_total(selected_only=True)
    ↓ קריאה ל-
MT5Account.symbols_total()
    ↓ gRPC protobuf
MarketInfoService.SymbolsTotal()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar עוטפת את הבקשה בהקשר asyncio.timeout
2. קוראת ל-Service.get_symbols_total() עם selected_only=True
3. Service מעבירה ל-Account.symbols_total()
4. Account שולחת בקשת gRPC למסוף
5. אם התגובה בתוך פסק הזמן, מחזירה True
6. אם פסק זמן או חריגה, מחזירה False

---

## מתי להשתמש

**כדאי להשתמש ב-`ping()` כאשר:**

- בדיקת תגובת השרת בפועל
- אימות חיבור אחרי פסק זמן
- בדיקות תקינות במערכות ניטור
- לפני פעולות קריטיות

**מתי לא להשתמש:**

- צריך רק מצב ערוץ (השתמשו ב-`is_connected()`)
- מבצעים פעולות בפועל (אין צורך ב-ping מראש)
- בדיקות בתדירות גבוהה (עומס מיותר)

---

## 🔗 דוגמאות

### דוגמה 1: בדיקת ping בסיסית לשרת

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def test_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # בדיקת ping לשרת
    responsive = await sugar.ping()

    if responsive:
        print("השרת מגיב")
    else:
        print("השרת לא מגיב")

# פלט:
# השרת מגיב
```

### דוגמה 2: ping עם פסק זמן מותאם

```python
async def quick_ping():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Quick ping with 2 second פסק זמן
    responsive = await sugar.ping(timeout=2.0)

    if responsive:
        print("Server responded within 2 שניות")
    else:
        print("Server slow or unresponsive")
```

### דוגמה 3: ניטור תקינות חיבור

```python
import asyncio

async def health_monitor():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    consecutive_failures = 0
    max_failures = 3

    while True:
        # בדיקת ערוץ ושרת יחד
        channel_ok = sugar.is_connected()
        server_ok = await sugar.ping(timeout=3.0)

        if channel_ok and server_ok:
            print("Health: OK")
            consecutive_failures = 0
        else:
            consecutive_failures += 1
            print(f"Health: FAIL ({consecutive_failures}/{max_failures})")

            if consecutive_failures >= max_failures:
                print("Reconnecting...")
                await sugar.quick_connect("FxPro-MT5 Demo")
                consecutive_failures = 0

        await asyncio.sleep(30)
```

---

## מלכודות נפוצות

**מלכודת 1: Using for every operation**
```python
# רע: ping לפני כל פעולה
for _ in range(100):
    if await sugar.ping():
        await sugar.get_balance()
    # עומס מיותר מדי!
```

**פתרון:** Ping periodically, not before each operation
```python
# ping פעם אחת בהתחלה
if not await sugar.ping():
    await sugar.quick_connect("FxPro-MT5 Demo")

# ואז פעולות בלי ping
for _ in range(100):
    balance = await sugar.get_balance()
```

**מלכודת 2: Too short timeout**
```python
# שגיאה: פסק זמן של 0.1 שנייה קצר מדי
responsive = await sugar.ping(timeout=0.1)
# עלול להיכשל גם עם חיבור טוב
```

**פתרון:** השתמשו ב-reasonable timeout (2-5 seconds)
```python
# תנו מספיק זמן להליך והשב ברשת
responsive = await sugar.ping(timeout=3.0)
```

**מלכודת 3: Not handling False result**
```python
# אין פעולה כשה-ping נכשל
if not await sugar.ping():
    pass  # What now?
```

**פתרון:** Implement recovery logic
```python
if not await sugar.ping():
    print("Ping נכשל - attempting reconnect")
    try:
        await sugar.quick_connect("FxPro-MT5 Demo")
    except Exception as e:
        print(f"Reconnect נכשל: {e}")
```

---

## טיפים למתקדמים

**טיפ 1: Combine with is_connected for full check**

```python
# בדיקת חיבור מלאה
async def is_fully_connected(sugar):
    channel_ok = sugar.is_connected()  # Fast channel check
    server_ok = await sugar.ping()     # Actual server test

    return channel_ok and server_ok

# לפני פעולות קריטיות
if await is_fully_connected(sugar):
    await sugar.buy_market(volume=1.0)
```

**טיפ 2: השתמשו ב-progressive timeouts**
```python
# קודם ping מהיר, אחר כך ארוך יותר
async def smart_ping(sugar):
    # ניסיון מהיר (שנייה)
    if await sugar.ping(timeout=1.0):
        return True

    # Slower attempt (5 שניות)
    if await sugar.ping(timeout=5.0):
        return True

    return False
```

**טיפ 3: Log ping latency**
```python
import time

async def ping_with_latency(sugar):
    start = time.time()
    responsive = await sugar.ping()
    latency = (time.time() - start) * 1000  # ms

    if responsive:
        print(f"Ping: {latency:.1f}ms")
    else:
        print("Ping: פסק זמן")

    return responsive
```

---

## 📚 ראו גם

- [is_connected](is_connected.md) — בדיקת channel state
- [quick_connect](quick_connect.md) - חיבור לאשכול MT5