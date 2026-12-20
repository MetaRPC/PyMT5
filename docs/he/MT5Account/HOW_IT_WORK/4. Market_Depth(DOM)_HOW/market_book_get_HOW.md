## market_book_get — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `market_book_get()` כדי לקבל **תמונת מצב נוכחית של Depth of Market (DOM)** ולבצע **חישובי נזילות מותאמים** לפי צדדי BUY ו-SELL.

בתרחיש זה DOM משמש כמקור למצב שוק רגעי, בעוד שכל האנליטיקה והפרשנות מתבצעות בצד הלקוח.

---

## חתימת המתודה

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ויש לקרוא לה עם `await`
* מחזירה **תמונת מצב DOM נוכחית**, לא זרם עדכונים
* אינה מצרפת או מנתחת נתונים
* מניחה שמנוי ה-DOM כבר פתוח

---

## 🧩 דוגמת קוד — חישוב סה״כ נזילות

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # 1. פתיחת DOM
        await account.market_book_add(symbol)

        # 2. קבלת תמונת מצב DOM נוכחית
        dom_data = await account.market_book_get(symbol)

        # 3. חישוב סה״כ נפח לפי צד
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[נזילות] {symbol}")
        print(f"  סה״כ רמות DOM: {len(dom_data.mql_book_infos)}")
        print(f"  נפח צד BUY: {buy_volume:.2f} lots")
        print(f"  נפח צד SELL: {sell_volume:.2f} lots")
        print(f"  נפח כולל: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [אות] נזילות חזקה בצד BUY")
            elif sell_percent > 60:
                print("  [אות] נזילות חזקה בצד SELL")
            else:
                print("  [אות] נזילות מאוזנת")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

דוגמה זו מדגימה חישוב נזילות מלא ברמת המשתמש על בסיס נתוני DOM.

---

## 🟢 הסבר מפורט

---

### 1️⃣ פתיחת DOM

```python
await account.market_book_add(symbol)
```

בשלב זה:

* המסוף מתחיל לתחזק את ספר הפקודות עבור הסמל
* ללא קריאה זו, `market_book_get` עלולה להחזיר נתונים ריקים

---

### 2️⃣ קבלת תמונת מצב DOM

```python
dom_data = await account.market_book_get(symbol)
```

המתודה מחזירה:

* רשימת רמות פקודות `mql_book_infos`
* כל איבר מייצג רמת ספר פקודות אחת

זו **תמונת מצב רגעית**, לא stream.

---

### 3️⃣ הפרדת פקודות לפי צדדים

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

סוג הפקודה קובע את צד השוק:

* SELL — הצעות נזילות
* BUY — ביקוש לנזילות

פרשנות הסוג מתבצעת על ידי המשתמש.

---

### 4️⃣ צבירת נפחים

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

בשלב זה:

* נפחים מסוכמים לפי צדדים
* ה-API אינו מבצע צבירה

---

### 5️⃣ אנליטיקה ברמת המשתמש

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

ערכי הסף:

* נבחרים על ידי המשתמש
* אין להם ערכים קבועים ב-API

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`market_book_get()`**:

* מחזירה את מצב ספר הפקודות הנוכחי
* אינה שומרת היסטוריה
* אינה מחשבת נזילות
* אינה מייצרת אותות

**קוד המשתמש**:

* מצרף נפחים
* מחשב אחוזים
* מפרש את מאזן ההיצע והביקוש

---

## סיכום

דוגמה זו ממחישה את דפוס ניתוח ה-DOM:

> **קבלו תמונת מצב של ספר הפקודות → צברו רמות → העריכו נזילות → הסיקו מסקנות**

המתודה `market_book_get()` מספקת נתוני DOM גולמיים, בעוד שכל האנליטיקה והאותות נבנים במלואם בצד המשתמש.