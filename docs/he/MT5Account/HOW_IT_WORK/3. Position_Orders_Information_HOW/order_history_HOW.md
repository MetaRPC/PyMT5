## order_history — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `order_history()` כדי לשלוף **נתוני מסחר היסטוריים לטווח זמן נתון** ולבצע **ניתוח מותאם של עסקאות** בצד הלקוח.

בתרחיש זה המתודה משמשת כמקור נתונים גולמי לחישוב:

* מספר עסקאות מנצחות
* מספר עסקאות מפסידות
* שיעור ניצחונות (win rate)
* סך רווח והפסד

כל לוגיקת הניתוח מיושמת בקוד המשתמש.

---

## חתימת המתודה

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* `from_dt` / `to_dt` מגדירים את טווח ההיסטוריה
* `items_per_page=0` מבטל דפדוף ומחזיר את כל הנתונים בבת אחת
* המתודה מחזירה רשומות היסטוריה בלי ניתוח

---

## 🧩 דוגמת קוד — ניתוח עסקאות מנצחות מול מפסידות

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """ניתוח עסקאות מנצחות מול מפסידות"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("סטטיסטיקת מסחר:")
    print(f"  סה״כ עסקאות: {total_trades}")
    print(f"  ניצחונות: {wins} ({win_rate:.1f}%)")
    print(f"  הפסדים: {losses}")
    print(f"  רווח מנצחות: ${total_win_profit:.2f}")
    print(f"  רווח מהפסדים: ${total_loss_profit:.2f}")
    print(f"  רווח נקי: ${result['net_profit']:+.2f}")

    return result
```

דוגמה זו מדגימה זרימת ניתוח מלאה ברמת המשתמש על גבי נתונים היסטוריים גולמיים.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קריאה ל-order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

בשלב זה:

* מתבצעת בקשה אסינכרונית אחת
* השרת מחזיר את כל הרשומות בטווח הזמן
* אין סינון, צבירה או סיווג

התוצאה היא **נתוני מסחר היסטוריים גולמיים**.

---

### 2️⃣ אתחול מונים ומצברים

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

משתנים אלה חלק מלוגיקת המשתמש:

* ה-API לא עוקב אחר סטטיסטיקת win/loss
* כל המונים מאותחלים ידנית

---

### 3️⃣ מעבר על רשומות ההיסטוריה

```python
for item in data.history_data:
```

`history_data` היא רשימת רשומות היסטוריה.

כל רשומה עלולה לייצג ישויות שונות (הזמנות, deals וכו'), ולכן קוד המשתמש מחליט מה לעבד.

---

### 4️⃣ סינון רק deals שבוצעו

```python
if item.history_deal:
```

בדוגמה זו:

* מנתחים רק deals שבוצעו
* רשומות בלי deal מדולגות

כלל הסינון מוגדר לחלוטין בצד המשתמש.

---

### 5️⃣ סיווג עסקאות לפי רווח

```python
profit = item.history_deal.profit
```

ערך הרווח מסווג:

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

ה-API לא מגדיר מה נחשב ניצחון או הפסד.

---

### 6️⃣ חישוב סטטיסטיקה סופית

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

כל החישובים הסטטיסטיים בקוד המשתמש, כולל מקרי קצה.

---

### 7️⃣ בניית אובייקט התוצאה

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

תוצאת הניתוח הסופית היא בנייה לחלוטין בצד הלקוח.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`order_history()`**:

* שולפת רשומות מסחר היסטוריות
* מסננת לפי טווח זמן
* תומכת במיון ודפדוף
* לא מנתחת ולא מצברת נתונים

**קוד המשתמש**:

* בוחר אילו רשומות לעבד
* מגדיר לוגיקת win/loss
* מחשב סטטיסטיקה
* מפיק פלט אנליטי

---

## סיכום

דוגמה זו ממחישה את הדפוס הסטנדרטי לעבודה עם נתונים היסטוריים:

> **שליפת היסטוריה גולמית → סינון רשומות → ניתוח תוצאות → בניית סטטיסטיקה**

המתודה `order_history()` מספקת גישה לנתונים היסטוריים, בעוד שכל הניתוח וההחלטות נשארים בצד המשתמש.