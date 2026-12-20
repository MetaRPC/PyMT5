## order_check — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה ברמה הנמוכה `order_check()` כדי **לאמת ניתנות לביצוע של בקשת מסחר** לפני שליחתה בפועל לשרת.

המתודה משמשת בשלב *אימות לפני מסחר* ועונה על שאלה מרכזית:

> «האם השרת יקבל עסקה כזו כרגע בתנאים הנוכחיים?»

חשוב: `order_check()` **אינה פותחת עסקה** ו**אינה משנה את מצב החשבון**. היא משמשת אך ורק לאימות.

---

## חתימת המתודה

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

נקודות עיקריות:

* המתודה אסינכרונית
* מקבלת בקשת מסחר כמעט מלאה
* מבצעת אימות בצד השרת
* אינה יוצרת פקודה ואינה שורה כספים

---

## 🧩 דוגמת קוד — בדיקת מספר נפחים

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("בודקים נפחים עבור EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ איטרציה על נפחים אפשריים

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

כאן קוד המשתמש:

* מגדיר גדלי פוזיציה אפשריים
* אינו יודע מראש אילו מקובלים
* משתמש ב-`order_check()` ככלי אימות

---

### 2️⃣ יצירת בקשת מסחר

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

חשוב:

* מבנה הבקשה תואם פקודה אמיתית
* כל הפרמטרים הקריטיים מוגדרים
* זו עסקה *מתוכננת*, לא בפועל

---

### 3️⃣ אימות פקודה בצד השרת

```python
result = await account.order_check(request)
```

בשלב זה השרת בודק:

* נכונות פרמטרים
* מספיקות כספים
* מגבלות מסחר של הברוקר
* תנאי שוק נוכחיים
* אפשרות ביצוע (filling, deviation)

מצב החשבון אינו משתנה.

---

### 4️⃣ ניתוח תוצאת האימות

```python
result.mql_trade_check_result.returned_code
```

פרשנות:

* `0` — ניתן לבצע את הפקודה
* ערך שאינו אפס — הפקודה תידחה

בנוסף מוחזרים:

* margin מחושב
* free margin אחרי העסקה
* הערה טקסטואלית המסבירה את סיבת הדחייה

---

### 5️⃣ זיהוי טווח נפח מקובל

באיטרציה על הנפחים קוד המשתמש:

* מוצא את הנפח המקסימלי המקובל
* רואה היכן מתחילה הדחייה
* מקבל את הסיבה המדויקת למגבלה

זה השלב האחרון לפני מסחר בפועל.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`order_check()`**:

* מאמתת בקשת מסחר בשרת
* מחזירה תוצאת אימות טכנית
* אינה מקבלת החלטות מסחר

**קוד המשתמש**:

* יוצר פרמטרי מסחר
* עובר על נפחים
* מפרש את התוצאה
* מחליט האם לשלוח את הפקודה

---

## סיכום

דוגמה זו ממחישה את השלב הבטוח האחרון לפני מסחר:

> **בדקו ניתנות לביצוע → נתחו תוצאה → קבלו החלטה**

המתודה `order_check()` מיועדת לאימות קפדני לפני מסחר ויש להשתמש בה **לפני `order_send()`**, במיוחד בבחירת נפח דינמית ובמסחר אוטומטי.