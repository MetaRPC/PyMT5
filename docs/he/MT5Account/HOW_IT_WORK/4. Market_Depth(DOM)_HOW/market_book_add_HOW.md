## market_book_add / market_book_get / market_book_release — איך זה עובד

---

## 📌 סקירה

דוגמה זו מציגה **את מחזור החיים המלא של עבודה עם Depth of Market (DOM)**:

1. הרשמה ל-DOM עבור סמל
2. שליפה תקופתית של מצב ספר הפקודות הנוכחי
3. הצגת רמות הפקודות
4. סגירה נכונה של המנוי

כאן DOM משמש כ**מצב שוק חי** שמתעדכן לאורך זמן, בעוד שהמתודות ברמה הנמוכה משמשות כמקורות נתונים וכפעולות בקרה.

---

## מתודות בשימוש

דוגמה זו משתמשת בשלוש מתודות ברמה נמוכה:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

תפקידיהן:

* `market_book_add` — פותחת DOM ורושמת מנוי
* `market_book_get` — מחזירה תמונת מצב נוכחית של ספר הפקודות
* `market_book_release` — סוגרת DOM ומשחררת משאבים

---

## 🧩 דוגמת קוד — מנוי ומעקב אחר DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """מנוי ומעקב אחר DOM למשך זמן מוגדר"""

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
        # 1. הרשמה ל-DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[נכשל] לא ניתן להירשם ל-DOM של {symbol}")
            return

        print(f"[נרשמתם] מעקב אחר DOM של {symbol} למשך {duration} שניות\n")

        start_time = asyncio.get_event_loop().time()

        # 2. קריאה תקופתית של תמונת מצב DOM
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # ניקוי מסך

            print(f"=== עומק שוק {symbol} ===")
            print(f"סה״כ רמות: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. ביטול מנוי מ-DOM
        await account.market_book_release(symbol)
        print(f"\n[בוטל מנוי] הפסקת מעקב אחר DOM של {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ הרשמה ל-DOM

```python
result = await account.market_book_add(symbol)
```

בשלב זה:

* המסוף פותח את ספר הפקודות עבור הסמל
* השרת מתחיל לתחזק את מצב ה-DOM
* מוחזר דגל הצלחת הפעולה

ללא שלב זה, `market_book_get` לא תעבוד.

---

### 2️⃣ לולאת מעקב

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

הלולאה:

* רצה למשך הזמן שצוין
* מבקשת באופן קבוע את מצב ה-DOM הנוכחי
* לא שומרת היסטוריה — רק את תמונת המצב הנוכחית

---

### 3️⃣ קבלת מצב ספר הפקודות הנוכחי

```python
dom_data = await account.market_book_get(symbol)
```

המתודה מחזירה:

* רשימת רמות פקודות
* כל רמה מכילה מחיר, נפח וסוג

זו **תמונת מצב של השוק ברגע הנוכחי בזמן**.

---

### 4️⃣ הצגת רמות

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

קוד המשתמש:

* בוחר כמה רמות להציג
* מפרש את סוג הפקודה (BUY / SELL)
* מעצב את הפלט

ה-API אינו משתתף בהצגה ויזואלית.

---

### 5️⃣ סגירת מנוי

```python
await account.market_book_release(symbol)
```

חשוב:

* יש לסגור את ה-DOM במפורש
* פעולה זו משחררת משאבים בשרת ובמסוף
* ללא זאת המנוי יישאר פעיל

---

## תפקיד המתודות ברמה הנמוכה

גבול אחריות ברור:

**`market_book_add`**:

* פותחת DOM
* רושמת מנוי

**`market_book_get`**:

* מחזירה תמונת מצב נוכחית של ספר הפקודות
* אינה מזרימה נתונים

**`market_book_release`**:

* סוגרת DOM
* משחררת משאבים

**קוד המשתמש**:

* קובע תדירות polling
* מעצב נתונים
* מחליט כמה זמן לעקוב אחר השוק

---

## סיכום

דוגמה זו ממחישה את דפוס ה-DOM הסטנדרטי:

> **הירשמו → שלפו מצב באופן קבוע → עבדו על הנתונים → בטלו מנוי כראוי**

המתודות ברמה הנמוכה שולטות בגישה ל-DOM, בעוד שכל לוגיקת המעקב והשימוש בנתונים נשארת בצד המשתמש.