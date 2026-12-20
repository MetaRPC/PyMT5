## order_calc_profit — איך זה עובד

---

## 📌 סקירה

דוגמה זו מראה כיצד להשתמש במתודה ברמה הנמוכה `order_calc_profit()` כדי **לחשב רווח או הפסד פוטנציאליים לפני ביצוע עסקה**.

חשוב: בדוגמה זו **לא מתבצעת פעולת מסחר**. המתודה משמשת אך ורק לחישוב — כמחשבון, לא כפעולה.

המשימה העיקרית של הדוגמה:

> לחשב יחס סיכון/תגמול כדי להעריך כדאיות עסקה לפני פתיחת פוזיציה.

---

## חתימת המתודה

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

נקודות עיקריות:

* המתודה אסינכרונית
* אינה פותחת עסקאות
* אינה שורה כספים
* אינה משנה מצב חשבון
* מחזירה רק את ערך הרווח/ההפסד המחושב

---

## 🧩 דוגמת קוד — חישוב Risk/Reward

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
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
        entry = 1.10000
        stop_loss = 1.09950  # SL של 50 pips
        take_profit = 1.10100  # TP של 100 pips

        # חישוב הפסד פוטנציאלי (פגיעה ב-SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # חישוב רווח פוטנציאלי (פגיעה ב-TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[ניתוח סיכון/תגמול]")
        print(f"  כניסה: {entry}")
        print(f"  SL: {stop_loss} (סיכון: ${risk:.2f})")
        print(f"  TP: {take_profit} (תגמול: ${reward:.2f})")
        print(f"  יחס R:R: 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 הסבר מפורט

---

### 1️⃣ חיבור והגדרה

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

בשלב זה:

* נוצר מופע MT5Account עם פרטי החיבור
* נוצר חיבור למסוף MetaTrader 5 דרך gRPC
* מצוין סמל גרף בסיסי לאתחול

זו פרוצדורת חיבור סטנדרטית הנדרשת לפני כל פעולה.

---

### 2️⃣ הגדרת פרמטרי העסקה

```python
entry = 1.10000
stop_loss = 1.09950  # SL של 50 pips
take_profit = 1.10100  # TP של 100 pips
```

כאן:

* מוגדר מחיר כניסה (מחיר פתיחה מתוכנן)
* רמת stop loss מוגדרת 50 pips מתחת לכניסה
* רמת take profit מוגדרת 100 pips מעל הכניסה

אלו **ערכים היפותטיים** לצורכי תכנון. עדיין לא נפתחה עסקה.

---

### 3️⃣ חישוב הפסד פוטנציאלי (סיכון)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

חשוב להבין:

* העסקה **אינה נפתחת**
* מחשבים מה יקרה אם stop loss ייפגע
* `open_price=entry` ו-`close_price=stop_loss` מדמים תרחיש גרוע
* `abs()` משמש כי הפסד מוחזר כערך שלילי

הבקשה מתארת פעולה *מתוכננת*, לא אמיתית.

---

### 4️⃣ חישוב רווח פוטנציאלי (תגמול)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

בשלב זה:

* השרת מחשב רווח אם take profit ייפגע
* אותם פרמטרי עסקה (סמל, נפח, סוג פקודה)
* רק `close_price` שונה — כעת זו רמת take profit
* התוצאה היא ערך חיובי המייצג רווח פוטנציאלי

מצב החשבון אינו משתנה בתהליך.

---

### 5️⃣ חישוב יחס Risk/Reward

```python
rr_ratio = reward / risk
```

כאן קוד המשתמש:

* מחלק תגמול פוטנציאלי בסיכון פוטנציאלי
* מקבל את יחס Risk/Reward
* דוגמה: אם תגמול=$100 וסיכון=$50, R:R = 2.0 (או 1:2)

ה-API אינו משתתף בשלב זה — זו לוגיקת עסקים טהורה.

---

### 6️⃣ הצגת תוצאות

```python
print(f"[ניתוח סיכון/תגמול]")
print(f"  כניסה: {entry}")
print(f"  SL: {stop_loss} (סיכון: ${risk:.2f})")
print(f"  TP: {take_profit} (תגמול: ${reward:.2f})")
print(f"  יחס R:R: 1:{rr_ratio:.2f}")
```

דוגמת פלט:

```
[ניתוח סיכון/תגמול]
  כניסה: 1.1
  SL: 1.0995 (סיכון: $50.00)
  TP: 1.101 (תגמול: $100.00)
  יחס R:R: 1:2.00
```

כך הסוחר רואה שלכל $1 בסיכון אפשר לקבל $2 — יחס סיכון/תגמול נוח של 1:2.

---

## תפקיד המתודה ברמה הנמוכה

גבול אחריות ברור:

**`order_calc_profit()`**:

* מבצעת חישוב רווח בצד השרת
* לוקחת בחשבון מאפייני סמל, גודל lot ותנועת מחיר
* אינה פותחת דבר
* אינה משפיעה על החשבון

**קוד המשתמש**:

* מגדיר רמות כניסה, stop loss ו-take profit
* מבצע שני חישובים (סיכון ותגמול)
* מפרש את התוצאה
* מקבל החלטות מסחר על בסיס יחס R:R

---

## סיכום

דוגמה זו ממחישה דפוס מסחר מקצועי:

> **תכננו עסקה → חשבו סיכון → חשבו תגמול → העריכו יחס → קבלו החלטה**

המתודה `order_calc_profit()` מיועדת בדיוק לשלב התכנון ויש להשתמש בה **לפני פתיחת עסקה**, לא אחרי.

היא מאפשרת החלטות מושכלות בלי לסכן את מצב החשבון.

**מקרי שימוש אופייניים:**

* חישוב יחס סיכון/תגמול לפני כניסה לעסקה
* לבדוק האם מבנה העסקה עומד בכללי המסחר שלכם (למשל מינימום 1:2 R:R)
* חישוב ערך pip לגדלי lot שונים
* השוואת רווחיות בין סמלים שונים
* תכנון אסטרטגיות יציאה על בסיס רווח/הפסד צפויים