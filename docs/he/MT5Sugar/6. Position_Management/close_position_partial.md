# סגירה חלקית של פוזיציה (`close_position_partial`)

> **מתודת Sugar:** סוגרת חלק מפוזיציה לפי נפח (volume) שצוין.

**מידע על ה-API:**

* **מתודה:** `sugar.close_position_partial(ticket, volume)`
* **מחזירה:** `True` אם הסגירה החלקית הצליחה, אחרת `False`
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | כן | - | מספר טיקט של הפוזיציה |
| `volume` | `float` | כן | - | נפח לסגירה (חייב להיות קטן מנפח הפוזיציה) |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `bool` | `True` אם הסגירה החלקית הצליחה (`return_code == 10009`), אחרת `False` |

**זורק:**

- `ValueError` אם הפוזיציה לא נמצאה
- `ValueError` אם `volume` >= נפח הפוזיציה

---

## 🏛️ עיקרי הדברים

**מה היא עושה:**

- סוגרת נפח מסוים מפוזיציה פתוחה
- שארית הנפח נשארת באותה פוזיציה
- יוצרת פקודת שוק בכיוון ההפוך עבור הנפח שצוין
- מספר הטיקט של הפוזיציה המקורית נשמר עם נפח מוקטן

**התנהגויות עיקריות:**

- הנפח חייב להיות קטן מנפח הפוזיציה
- פוזיציית BUY: נסגרת ב-SELL במחיר BID
- פוזיציית SELL: נסגרת ב-BUY במחיר ASK
- לפוזיציה הנותרת נשמר אותו מספר טיקט
- משתמשת ב-slippage ברירת מחדל של 10 נקודות

---

## ⚡ מה קורה מאחורי הקלעים

```
MT5Sugar.close_position_partial()
    ↓ מביאה פוזיציה
MT5Service.get_opened_orders()
    ↓ מאמתת volume < position.volume
    ↓ קובעת סוג פקודה הפוכה
    ↓ מביאה מחיר נוכחי
MT5Service.get_symbol_tick()
    ↓ בונה OrderSendRequest (כיוון הפוך)
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar מביאה את כל הפוזיציות כדי למצוא טיקט תואם
2. זורקת ValueError אם הפוזיציה לא נמצאה
3. מאמתת `volume < position.volume` (זורקת אם `>=`)
4. קובעת סוג פקודה הפוכה (BUY→SELL, SELL→BUY)
5. מביאה מחיר tick נוכחי (BID ל-SELL, ASK ל-BUY)
6. יוצרת OrderSendRequest עם פעולה הפוכה ונפח חלקי
7. שולחת פקודה דרך Service.place_order()
8. מחזירה True אם returned_code == 10009

---

## מתי להשתמש

**השתמשו ב-`close_position_partial()` כש:**

- לוקחים רווח חלקי ביעדי מחיר
- יוצאים מהפוזיציה בהדרגה (scale out)
- מפחיתים חשיפה תוך השארת פוזיציה פתוחה
- מיישמים אסטרטגיות יציאה מדורגות

**אל תשתמשו כש:**

- רוצים לסגור את כל הפוזיציה (השתמשו ב-`close_position()`)
- הנפח שווה או גדול מנפח הפוזיציה
- הפוזיציה כבר סגורה

---

## 🔗 דוגמאות

### דוגמה 1: לקיחת חצי רווח

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציה 0.1 lot
    ticket = await sugar.buy_market(volume=0.10)
    print(f"פוזיציה נפתחה: #{ticket}, 0.10 lots")

    # המתנה לרווח (מפושט)
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # סגירת מחצית הפוזיציה
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("נסגרו 0.05 lots, נותרו 0.05 lots")
    else:
        print("הסגירה החלקית נכשלה")

```

### דוגמה 2: אסטרטגיית יציאה מדורגת

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציה 0.3 lot
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"פוזיציה: #{ticket}, 0.30 lots ב-{entry_price}")

    # יציאה בשלושה שלבים
    targets = [
        (entry_price + 0.0030, 0.10, "יעד 1: +30 pips"),
        (entry_price + 0.0060, 0.10, "יעד 2: +60 pips"),
        (entry_price + 0.0100, 0.10, "יעד 3: +100 pips")
    ]

    for target_price, close_volume, label in targets:
        # המתנה עד שהמחיר מגיע ליעד
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} — נסגרו {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("כל היעדים הושגו, הפוזיציה נסגרה במלואה")

```

### דוגמה 3: הפחתת סיכון ברווח

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # פתיחת פוזיציה
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # סגירת 75% ברווח של 50 pips, השארת 25%
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # סגירת 0.15 lots (75%), שמירה על 0.05 lots (25%)
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("נסגרו 75%, 25% נשארים עם trailing stop")

                # מעבר לנקודת כניסה ל-0.05 lots הנותרים
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## מלכודות נפוצות

**מלכודת 1: נפח גדול מדי**
```python
# לפוזיציה יש 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# שגיאה: אי אפשר לסגור 0.10 או יותר
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**פתרון:** תמיד לסגור פחות מנפח הפוזיציה
```python
# סגירה חלקית, לא הכל
await sugar.close_position_partial(ticket, volume=0.05)  # OK
await sugar.close_position_partial(ticket, volume=0.09)  # OK
```

**מלכודת 2: לא לעקוב אחרי הנפח הנותר**
```python
# פתיחת 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# סגירת 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# שגיאה: אי אפשר לסגור 0.06 (נותרו רק 0.05)
await sugar.close_position_partial(ticket, volume=0.06)
```

**פתרון:** לעקוב או לבדוק נפח נותר
```python
# בדיקת נפח הפוזיציה לפני סגירה
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"נפח נותר: {remaining}")

        # סגירה רק במה שנשאר
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**מלכודת 3: סגירות חלקיות מרובות בלי עדכון נפח**
```python
# פתיחת 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# סגירה בשלבים
await sugar.close_position_partial(ticket, 0.10)  # נותר 0.20
await sugar.close_position_partial(ticket, 0.10)  # נותר 0.10
await sugar.close_position_partial(ticket, 0.10)  # נותר 0.00

# שגיאה: הפוזיציה נסגרה במלואה, הטיקט לא תקף לסגירה חלקית נוספת
await sugar.close_position_partial(ticket, 0.05)
```

**פתרון:** לבדוק אם הפוזיציה עדיין קיימת
```python
# אחרי כל סגירה חלקית — לוודא שהפוזיציה קיימת
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("הפוזיציה נסגרה במלואה")
```

---

## טיפים למקצוענים

**טיפ 1: יציאה לפי אחוז**
```python
# נפח פוזיציה נוכחי
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # סגירת 50% מהפוזיציה
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"נסגרו 50%: {close_volume} lots")
```

**טיפ 2: שילוב עם התאמת SL**
```python
# סגירה חלקית והעברת SL לנקודת כניסה
entry_price = 1.0850

# סגירת 50%
await sugar.close_position_partial(ticket, volume=0.05)

# SL לנקודת כניסה לשארית
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**טיפ 3: יציאה בפירמידה**
```python
# יציאה בפירמידה (כמויות גדולות קודם)
total_volume = 0.30

exits = [
    (0.15, "50%"),  # חצי
    (0.10, "33%"),  # שליש ממה שנשאר
    (0.05, "17%")   # כמות קטנה להמשך
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"נסגר {label}: {volume} lots")

    await asyncio.sleep(60)  # המתנה בין יציאות
```

---

## 📚 ראו גם

- [close_position](close_position.md) — סגירת פוזיציה במלואה
- [close_all_positions](close_all_positions.md) — סגירת כל הפוזיציות
- [modify_position_sltp](modify_position_sltp.md) — שינוי SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — פתיחת פוזיציית BUY