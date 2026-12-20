## tick_value_with_size — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה האסינכרונית ברמה הנמוכה `tick_value_with_size()` כדי לקבל **ערך tick וגודל tick של כלי** ולהשתמש בנתונים **לחישוב מרחק Stop Loss מקובל** להפסד מקסימלי נתון.

המתודה משמשת כמקור לפרמטרי שוק של הכלי, בעוד שכל חישובי הסיכון מתבצעים בצד קוד המשתמש.

---

## חתימת המתודה

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

נקודות עיקריות:

* המתודה אסינכרונית ונקראת עם `await`
* מקבלת רשימת סימבולים (גם אם נדרש רק אחד)
* מחזירה פרמטרי tick value ו-tick size
* לא מבצעת חישובי סיכון או SL

---

## 🧩 דוגמת קוד — חישוב מרחק Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """חישוב מרחק SL מקסימלי להפסד נתון"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"הסימבול {symbol} לא נמצא")

    info = data.symbol_tick_size_infos[0]

    # חישוב פיפס מותרים
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nחישוב Stop Loss עבור {symbol}:")
    print(f"  נפח: {lots} lots")
    print(f"  הפסד מקסימלי: ${max_loss:.2f}")
    print(f"  רווח לפיפ: ${profit_per_pip:.2f}")
    print(f"  מרחק SL מקסימלי: {max_pips:.1f} פיפים")

    return max_pips
```

דוגמה זו מדגימה חישוב מלא ברמת המשתמש של פרמטרי Stop Loss על בסיס נתוני שוק.

---

## 🟢 הסבר מפורט

---

### 1️⃣ קבלת פרמטרי tick של הכלי

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

בשלב זה:

* מתבצעת בקשה אסינכרונית אחת
* השרת מחזיר פרמטרי כלי
* הנתונים מגיעים כרשימת `symbol_tick_size_infos`

המתודה לא יודעת איך ישתמשו בערכים.

---

### 2️⃣ בדיקת זמינות נתוני סימבול

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"הסימבול {symbol} לא נמצא")
```

הגנה ברמת המשתמש:

* בודקת שהשרת החזיר נתונים
* עוצרת חישוב אם חסרים נתונים

---

### 3️⃣ חילוץ נתוני הסימבול

```python
info = data.symbol_tick_size_infos[0]
```

כל אלמנט מכיל:

* `TradeTickValue` — ערך tick אחד
* גודל tick ופרמטרי חוזה

המשתמש בוחר באילו שדות להשתמש.

---

### 4️⃣ חישוב ערך פיפ

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

כאן מתחילה לוגיקה עסקית:

* ערך ה-tick מוקנה
* נלקח בחשבון נפח הפוזיציה ב-lots
* נעשה שימוש בהנחה על גודל פיפ

ה-API לא מבצע חישוב זה.

---

### 5️⃣ חישוב מרחק Stop Loss מקובל

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

בשלב זה:

* הפסד מקסימלי מקובל מומר לפיפים
* נוסף הגנה מפני חלוקה באפס

זו החלטה לחלוטין ברמת המשתמש.

---

### 6️⃣ פלט והחזרת תוצאה

```python
return max_pips
```

הפונקציה מחזירה ערך שכבר פורש, מוכן לשימוש בהחלטות מסחר.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`tick_value_with_size()`**:

* מחזירה פרמטרי tick value וגודל
* לא יודעת את נפח הפוזיציה
* לא יודעת את הסיכון המקובל
* לא מחשבת Stop Loss

**קוד המשתמש**:

* קובע נפח וסיכון
* מבצע את כל החישובים
* מקבל החלטות מסחר

---

## סיכום

דוגמה זו ממחישה דפוס סיכון בסיסי:

> **קבלת פרמטרי שוק → חישוב סיכון → קביעת רמות מסחר**

המתודה `tick_value_with_size()` מספקת את נתוני המקור, בעוד שכל לוגיקת ניהול הסיכונים מיושמת בצד המשתמש.