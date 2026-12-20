## order_calc_margin — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה ברמה הנמוכה `order_calc_margin()` כדי **להעריך גודל פוזיציה מקובל על בסיס סיכון מוגדר**.

חשוב: בדוגמה זו **לא מתבצעת פעולת מסחר**. המתודה משמשת אך ורק לחישוב — כמחשבון, לא כפעולה.

המשימה העיקרית של הדוגמה:

> להבין איזה נפח פוזיציה ניתן לפתוח בלי לחרוג מהסיכון שקבעתם לחשבון.

---

## חתימת המתודה

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

נקודות עיקריות:

* המתודה אסינכרונית
* אינה פותחת עסקאות
* אינה שורה כספים
* אינה משנה מצב חשבון
* מחזירה רק את ערך ה-margin המחושב

---

## 🧩 דוגמת קוד — קביעת גודל פוזיציה לפי סיכון

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """חישוב גודל פוזיציה לפי אחוז סיכון"""

    # קבלת מידע סיכום חשבון
    summary = await account.account_summary()

    # סיכון מקסימלי מקובל בכסף
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"קביעת גודל פוזיציה לפי סיכון עבור {symbol}:")
    print(f"  יתרת חשבון: ${summary.account_balance:,.2f}")
    print(f"  סיכון: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # בדיקת מספר נפחים אפשריים
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # מחיר מחושב
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת יתרת החשבון

```python
summary = await account.account_summary()
```

בשלב זה:

* מתקבלת יתרת החשבון הנוכחית
* היא משמשת כבסיס לחישוב הסיכון

זה מקור נתונים, לא קשור למסחר.

---

### 2️⃣ המרת סיכון מאחוזים לכסף

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

דוגמה:

* יתרה = $10,000
* סיכון = 2%
* סיכון מקובל = $200

זו **לוגיקת עסקים טהורה של המשתמש**, לא חלק מה-API.

---

### 3️⃣ יצירת עסקה היפותטית

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

חשוב להבין:

* העסקה **אינה נפתחת**
* הפרמטרים משמשים רק לחישוב
* `open_price` יכול להיות ערך תנאי

הבקשה מתארת פעולה *מתוכננת*, לא אמיתית.

---

### 4️⃣ חישוב margin נדרש

```python
result = await account.order_calc_margin(request)
```

בשלב זה:

* השרת מחשב את ה-margin
* נלקחים בחשבון הגדרות החשבון, הסמל וסוג הפקודה
* מוחזר מספר יחיד — `result.margin`

מצב החשבון אינו משתנה בתהליך.

---

### 5️⃣ השוואה לסיכון מקובל

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

כאן קוד המשתמש:

* משווה את ה-margin המחושב לסיכון המקובל
* מחליט האם נפח זה מקובל

ה-API אינו משתתף בשלב זה.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`order_calc_margin()`**:

* מבצעת חישוב margin בצד השרת
* אינה פותחת דבר
* אינה משפיעה על החשבון

**קוד המשתמש**:

* מגדיר סיכון
* בוחר נפחים
* מפרש את התוצאה
* מקבל החלטות מסחר

---

## סיכום

דוגמה זו ממחישה דפוס בטוח ונכון:

> **תכננו עסקה → חשבו margin → העריכו סיכון → קבלו החלטה**

המתודה `order_calc_margin()` מיועדת בדיוק לשלב התכנון ויש להשתמש בה **לפני פתיחת עסקה**, לא אחרי.

היא מאפשרת החלטות מושכלות בלי לסכן את מצב החשבון.