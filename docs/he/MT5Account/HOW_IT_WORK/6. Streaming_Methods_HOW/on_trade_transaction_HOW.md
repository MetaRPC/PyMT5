## on_trade_transaction — איך זה עובד

---

## 📌 סקירה

`on_trade_transaction()` היא מתודת streaming ברמה נמוכה לקבלת **טרנזקציות מסחר אטומיות** בזמן אמת.

כל טרנזקציה משקפת **פעולת מסחר או מעבר מצב ספציפיים אחד**, למשל:

* הופעת פקודה
* שינוי מצב פקודה
* ביצוע
* סגירה

בניגוד לזרמי מסחר מצטברים, מתודה זו מיועדת ל**ביקורת, דיבוג ושחזור היסטוריית אירועים מלאה**.

בדוגמה זו `on_trade_transaction()` משמשת ל**מעקב אחר מחזור חיי פקודה**, עם רישום כל המצבים לפי `order_ticket`.

---

## חתימת המתודה

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

מאפיינים עיקריים:

* זרם אסינכרוני (`async for`)
* מחזיר טרנזקציות מסחר אטומיות
* אינה מצרפת אירועים
* אינה שומרת היסטוריה
* מיועדת לניתוח מפורט של תהליכי מסחר

---

## 🧩 דוגמת קוד — מעקב אחר מחזור חיי פקודה

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> רשימת מצבים

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[מחזור חיים] פקודה #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. מצב: {state['state']}, "
                          f"סוג: {state['type']}, "
                          f"מחיר: {state['price']}")

    except KeyboardInterrupt:
        print("\nעוצרים את מעקב מחזור החיים...")
        print(f"\nעקבו אחר {len(order_states)} פקודות")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ מנוי לזרם טרנזקציות מסחר

```python
async for tx_data in account.on_trade_transaction():
```

נוצר מנוי לזרם מסחר ברמה נמוכה:

* השרת שולח כל טרנזקציית מסחר
* אירועים מגיעים כשהם מתרחשים
* הזרם אינו מצרף או מסנן נתונים

כל איטרציה של הלולאה היא **אירוע אטומי אחד**.

---

### 2️⃣ חילוץ הטרנזקציה

```python
tx = tx_data.trade_transaction
```

`trade_transaction` מתארת פעולת מסחר אחת ומכילה:

* מזהה פקודה (`order_ticket`)
* מצב פקודה נוכחי (`order_state`)
* סוג פעולה
* מחיר ונפח

זו יחידת המינימום של היסטוריית מסחר.

---

### 3️⃣ סינון טרנזקציות פקודות

```python
if tx.order_ticket > 0:
```

לא כל טרנזקציית מסחר קשורה לפקודות.

הסינון מאפשר:

* להוציא אירועי שירות ולא רלוונטיים
* להתמקד במחזור חיי פקודות
* לא לערבב סוגי ישויות מסחר שונים

---

### 4️⃣ אתחול היסטוריית פקודה

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

בהופעה הראשונה של `order_ticket`:

* נוצרת רשומה חדשה
* מתחילה איסוף היסטוריית מצבים
* אירועים הבאים מתווספים בסדר

---

### 5️⃣ רישום מצב פקודה

```python
order_states[tx.order_ticket].append({...})
```

כל טרנזקציה נשמרת כשלב במחזור החיים:

* מצב פקודה
* סוג פעולה
* פרמטרי עסקה

המתודה `on_trade_transaction()` אינה שומרת היסטוריה — זו אחריות המשתמש.

---

### 6️⃣ שחזור מחזור חיים

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

היסטוריית הפקודה מוצגת במלואה בכל אירוע חדש:

* רואים את רצף המעברים
* נוח לניתוח התנהגות פקודה
* שימושי לאבחון וביקורת

זו טכניקת אבחון, לא דפוס חובה.

---

### 7️⃣ סיום הזרם

בדוגמה זו הזרם רץ ללא הגבלה:

* סיום ידני (`Ctrl+C`)
* `KeyboardInterrupt` נתפס
* החיבור נסגר כראוי

---

## מודל חלוקת האחריות

**`on_trade_transaction()`**:

* מספקת טרנזקציות מסחר אטומיות
* משקפת כל שלב בתהליך המסחר
* אינה מצרפת או מפרשת אירועים
* אינה שומרת היסטוריה

**קוד המשתמש**:

* מקובץ טרנזקציות
* משחזר מחזורי חיים
* מבצע ביקורת וניתוח
* בונה כלי אבחון

---

## סיכום

דוגמה זו ממחישה את דפוס event sourcing ברמת טרנזקציה:

**הירשמו → קבלו אירועים אטומיים → קבצו לפי ישות → שחזרו מחזור חיים**

נקודות מרכזיות:

* `on_trade_transaction()` מספקת אירועי מסחר אטומיים, לא מצב מצטבר
* כל אירוע מייצג שלב יחיד בתהליך המסחר
* קוד המשתמש אחראי ל:
  * קיבוץ אירועים (לפי `order_ticket`)
  * שמירת הסדר שלהם
  * שחזור משמעות ברמה גבוהה יותר (מחזור חיי פקודה)

ה-API פועל כמקור עובדות בלבד, בעוד שכל הפרשנות, בניית ההיסטוריה והניתוח נשארים לחלוטין בצד המשתמש.