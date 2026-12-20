# סגירת כל הפוזיציות (`close_all_positions`)

> **מתודת Sugar:** סוגרת את כל הפוזיציות הפתוחות, עם אפשרות לסינון לפי סמל.

**מידע על ה-API:**

* **מתודה:** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **מחזירה:** מספר הפוזיציות שנסגרו (`int`)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | אם מצוין — סוגרות רק פוזיציות של סמל זה |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `int` | מספר הפוזיציות שנסגרו בהצלחה |

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- מביאה את כל הפוזיציות הפתוחות מהמסוף
- סוגרת כל פוזיציה בנפרד
- אפשר לסנן לפי סמל
- ממשיכה לסגור גם אם חלק מהסגירות נכשלות

**התנהגויות עיקריות:**

- מחזירה את מספר הסגירות המוצלחות
- מסננת לפי סמל אם סופק פרמטר
- ממשיכה גם כשסגירה בודדת נכשלת (נרשם error)
- בטוחה לרשימת פוזיציות ריקה (מחזירה 0)

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.close_all_positions()
    ↓ מביאה את כל הפוזיציות
MT5Service.get_opened_orders()
    ↓ עוברת וסוגרת כל אחת
MT5Sugar.close_position() (לכל פוזיציה)
    ↓ קוראת ל-
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar קוראת ל-Service.get_opened_orders() כדי להביא את כל הפוזיציות
2. Sugar עוברת על רשימת position_infos
3. אם יש מסנן סמל — מדלגת על פוזיציות שלא תואמות
4. לכל פוזיציה קוראת פנימית ל-close_position()
5. סופרת סגירות מוצלחות (כאשר close_position החזירה True)
6. ממשיכה גם אם סגירות בודדות נכשלות (רושמת error)
7. מחזירה את סך הסגירות המוצלחות

---

## מתי להשתמש

**השתמשו ב-`close_all_positions()` כש:**

- ניקוי בסוף יום או סשן מסחר
- יציאת חירום מכל הפוזיציות
- איפוס או הפעלה מחדש של אסטרטגיה
- ניהול סיכונים ברמת החשבון

**אל תשתמשו כש:**

- רוצים לסגור פוזיציה ספציפית (השתמשו ב-`close_position()`)
- צריכים סגירה חלקית (השתמשו ב-`close_position_partial()`)
- רוצים להשאיר חלק מהפוזיציות פתוחות

---

## 🔗 דוגמאות

### דוגמה 1: סגירת כל הפוזיציות (ללא סינון)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת מספר פוזיציות
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"פוזיציות שנפתחו: #{ticket1}, #{ticket2}, #{ticket3}")

    # סגירת כל הפוזיציות
    closed_count = await sugar.close_all_positions()

    print(f"נסגרו {closed_count} פוזיציות")

# פלט:
# פוזיציות שנפתחו: #123456, #123457, #123458
# נסגרו 3 פוזיציות
```

### דוגמה 2: סגירת פוזיציות לסמל מסוים

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציות על סמלים שונים
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # סגירת EURUSD בלבד
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"נסגרו {eurusd_closed} פוזיציות EURUSD")
    print("פוזיציית GBPUSD עדיין פתוחה")

# פלט:
# נסגרו 2 פוזיציות EURUSD
# פוזיציית GBPUSD עדיין פתוחה
```

### דוגמה 3: ניקוי בסוף יום מסחר

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # לוגיקת מסחר במהלך היום...
    # (פתיחת פוזיציות, מעקב וכו')

    # בשעה 17:00 — סגירת כל הפוזיציות
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 17:00

        if now >= close_time:
            print("סוף יום מסחר — סוגרים את כל הפוזיציות")

            closed_count = await sugar.close_all_positions()
            print(f"נסגרו {closed_count} פוזיציות")

            # יתרה סופית
            balance = await sugar.get_balance()
            print(f"יתרה סופית: ${balance}")

            break

        await asyncio.sleep(60)  # בדיקה כל דקה
```

---

## מלכודות נפוצות

**מלכודת 1: לצפות שכל הפוזיציות ייסגרו**
```python
# חלק מהפוזיציות עלולות להיכשל בסגירה
closed = await sugar.close_all_positions()

# אם היו 5 פוזיציות, closed עשוי להיות 4 או 3
# (חלקן עלולות להיכשל בגלל תנאי שוק וכו')
```

**פתרון:** לבדוק את ערך ההחזרה ולאמת
```python
# ספירה לפני הסגירה
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# סגירת הכל
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"אזהרה: נסגרו רק {closed_count}/{initial_count}")
    # ניסיון חוזר או בדיקה
```

**מלכודת 2: פוזיציות לצד פקודות תלויות**
```python
# close_all_positions() סוגרת רק פוזיציות, לא פקודות תלויות
await sugar.buy_limit(price=1.0840)  # פקודה תלויה
await sugar.buy_market()              # פוזיציה פתוחה

closed = await sugar.close_all_positions()  # סוגרת רק את הפוזיציה
# הפקודה התלויה עדיין פעילה!
```

**פתרון:** לבטל פקודות תלויות בנפרד
```python
# סגירת פוזיציות
await sugar.close_all_positions()

# הערה: close_all_positions() סוגרת פוזיציות פתוחות בלבד; פקודות תלויות
# לא מושפעות ויש לבטל אותן דרך שכבת service/account.
```

**מלכודת 3: לא לטפל בכשלים חלקיים**
```python
# אם אחת מ-5 נכשלת, אולי לא תשימו לב
closed = await sugar.close_all_positions()
# ממשיכה בשקט ומחזירה 4 במקום 5
```

**פתרון:** לרשום ולבדוק
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"נכשלה סגירה של {initial - closed} פוזיציות")

    # אילו פוזיציות נשארו
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"פוזיציה #{pos.ticket} עדיין פתוחה")
```

---

## טיפים למקצוענים

**טיפ 1: רווח כולל לפני סגירה**
```python
# בדיקת P&L כולל לפני סגירת הכל
total_profit = await sugar.get_floating_profit()

print(f"סה״כ P&L: ${total_profit:.2f}")

# סגירת כל הפוזיציות
closed = await sugar.close_all_positions()

print(f"נסגרו {closed} פוזיציות עם P&L של ${total_profit:.2f}")
```

**טיפ 2: סגירה לפי סמל ברצף**
```python
# סגירה סמל אחר סמל לשליטה טובה יותר
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}: נסגרו {count} פוזיציות")
    total_closed += count

print(f"סה״כ נסגרו: {total_closed}")
```

**טיפ 3: ניסיון חוזר בכשל חלקי**
```python
# ניסיון חוזר לסגור את הנותרות
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("כל הפוזיציות נסגרו")
        break

    print(f"ניסיון {attempt + 1}: סוגרים {remaining} פוזיציות")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("כל הפוזיציות נסגרו")
        break

    await asyncio.sleep(2)  # המתנה לפני ניסיון חוזר
```

---

## 📚 ראו גם

- [close_position](close_position.md) — סגירת פוזיציה ספציפית לפי טיקט
- [close_position_partial](close_position_partial.md) — סגירה חלקית של פוזיציה
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) — סה״כ רווח צף לא ממומש