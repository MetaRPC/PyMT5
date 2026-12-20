# בדיקת מצב החיבור (`is_connected`)

> **מתודת Sugar:** בודקת אם חיבור ה-gRPC לשרת MT5 פעיל.

**מידע על ה-API:**

* **מתודה:** `sugar.is_connected()`
* **מחזיר:** `True` אם מחובר, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)
* **סוג:** מתודה סינכרונית (ללא async/await)

---

## חתימת המתודה

```python
def is_connected(self) -> bool
```

---

## 🔽 פרמטרי קלט

אין

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם ערוץ ה-gRPC במצב READY או IDLE, אחרת `False` |

---

## 🏛️ עיקרי הדברים

**מה המתודה עושה:**

- בודקת את מצב הקישוריות של ערוץ ה-gRPC
- מחזירה True במצבי READY או IDLE
- מחזירה False אם הערוץ לא זמין או במצב שגיאה
- לא מנסה להתחבר (בדיקה לא חוסמת)

**התנהגויות עיקריות:**

- מתודה סינכרונית (ללא await)
- בטוח לקריאה בכל עת (תופסת חריגות)
- אינה משנה את מצב החיבור
- מחזירה False בכל חריגה

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.is_connected()
    ↓ accesses
MT5Service.get_account()
    ↓ checks channel state
grpc.Channel.get_state(try_to_connect=False)
    ↓ returns
ChannelConnectivity enum (READY/IDLE/...)
```

**שרשרת הקריאות:**

1. Sugar ניגשת ל-MT5Account שמתחת from service
2. בודקת אם ל-account יש מאפיין channel
3. קוראת ל-channel.get_state() עם try_to_connect=False
4. משווה את המצב ל-READY או IDLE
5. מחזירה True אם מחובר, אחרת False
6. תופסת כל חריגה ומחזירה False

---

## מתי להשתמש

**כדאי להשתמש ב-`is_connected()` כאשר:**

- בדיקת חיבור לפני פעולות
- יישום ניטור תקינות חיבור
- אימות מצב לפני פעולות קריטיות
- בניית לוגיקת ניסיון חיבור מחדש

**מתי לא להשתמש:**

- רוצים לבדוק את השרת (השתמשו ב-`ping()`)
- צריך לבדוק תגובת שרת בפועל
- רוצים ליצור חיבור (השתמשו ב-quick_connect())

---

## 🔗 דוגמאות

### דוגמה 1: חיבור בסיסי Check

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

# יצירת מצביע MT5Sugar
account = MT5Account.create(
    user=591129415,
    password="your_password",
    grpc_server="mt5.mrpc.pro:443"
)
service = MT5Service(account)
sugar = MT5Sugar(service)

# בדיקת החיבור (no await needed - synchronous)
if sugar.is_connected():
    print("מחובר to MT5 server")
else:
    print("לא מחובר")

# פלט:
# מחובר to MT5 server
```

### דוגמה 2: פעולות מותנות

```python
async def safe_get_balance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # קודם מתחברים
    await sugar.quick_connect("FxPro-MT5 Demo")

    # בדיקה לפני הפעולה
    if sugar.is_connected():
        balance = await sugar.get_balance()
        print(f"יתרה: ${balance}")
    else:
        print("לא ניתן לקבל יתרה — לא מחוברים")
```

### דוגמה 3: לולאת ניטור חיבור

```python
import asyncio

async def monitor_connection():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Monitor connection every 10 שניות
    while True:
        if sugar.is_connected():
            print("החיבור תקין")
        else:
            print("החיבור נותק — מתחברים מחדש...")
            await sugar.quick_connect("FxPro-MT5 Demo")

        await asyncio.sleep(10)
```

---

## מלכודות נפוצות

**מלכודת 1: Confusing with ping**
```python
# is_connected() בודקת רק מצב ערוץ, לא בריאות השרת
if sugar.is_connected():
    # הערוץ פתוח, אך השרת עלול לא להגיב
    pass
```

**פתרון:** השתמשו ב-ping() for actual server health check
```python
# בדיקת מצב הערוץ
channel_ok = sugar.is_connected()

# בדיקת תגובת השרת
server_ok = await sugar.ping()

if channel_ok and server_ok:
    print("מחוברים לחלוטין והשרת מגיב")
```

**מלכודת 2: Using await (it's synchronous)**
```python
# שגיאה: is_connected() אינה async
connected = await sugar.is_connected()  # SyntaxError
```

**פתרון:** Call without await
```python
# נכון: synchronous call
connected = sugar.is_connected()
```

**מלכודת 3: Assuming False means permanent failure**
```python
if not sugar.is_connected():
    print("החיבור אבד לצמיתות")
    # לא בהכרח נכון — אולי רק בתהליך אתחול
```

**פתרון:** Combine with retry logic
```python
if not sugar.is_connected():
    print("לא מחובר - attempting to connect")
    await sugar.quick_connect("FxPro-MT5 Demo")
```

---

## טיפים למתקדמים

**טיפ 1: Quick pre-flight check**
```python
# בדיקה לפני פעולות קריטיות
if not sugar.is_connected():
    await sugar.quick_connect("FxPro-MT5 Demo")

# המשך לפעולות
balance = await sugar.get_balance()
```

**טיפ 2: השתמשו ב-in assertion for debugging**
```python
# ודאו חיבור בבדיקות
assert sugar.is_connected(), "Must be connected before test"

# הרצת פעולות בדיקה
await sugar.buy_market(volume=0.01)
```

**טיפ 3: Log connection state changes**
```python
previous_state = sugar.is_connected()

while True:
    current_state = sugar.is_connected()

    if current_state != previous_state:
        if current_state:
            print("החיבור שוחזר")
        else:
            print("החיבור נותק")

        previous_state = current_state

    await asyncio.sleep(5)
```

---

## 📚 ראו גם

- [ping](ping.md) - בדיקת תגובת השרת
- [quick_connect](quick_connect.md) - חיבור לאשכול MT5