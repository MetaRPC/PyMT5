# הפרויקט הראשון שלכם בתוך 10 דקות (Python)

> **התחלה מעשית ומהירה** — בנו סקריפט PyMT5 קטן ושלם: התחברות, קריאת הצעת מחיר, ביצוע עסקה עם חישוב גודל לפי סיכון והפקת סיכום.

---

## שלב 0: קבלת מפתח API

כדי להתחבר לנקודות הקצה של MetaRPC (`mt5.mrpc.pro:443`), קבלו מפתח API:

1. הירשמו בחינם בכתובת [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. צרו אסימון API בלוח הבקרה שלכם בכתובת [https://mrpc.pro/my](https://mrpc.pro/my).
3. שמרו את האסימון בהישג יד — העבירו אותו באמצעות משתנה הסביבה `MRPC_API_KEY` (או השתמשו בערך המילולי `TRIAL` להתנסות ראשונה ללא מפתח).

הגדירו את המשתנה במעטפת הפקודות לפני הרצת הסקריפט:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

תצטרכו גם חשבון **demo** ב-MT5 (שם משתמש, סיסמה ושרת, למשל `MetaQuotes-Demo`). במדריך [MT5 למתחילים](MT5_For_Beginners.md) מוסבר כיצד ליצור חשבון כזה.

---

## שלב 1: הגדרת הפרויקט

ה-SDK התלת-שכבתי (`MT5Account` → `MT5Service` → `MT5Sugar`) כלול במאגר. שכפלו אותו והתקינו את הלקוח ברמה הנמוכה:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

צרו `main.py` בתיקיית השורש של המאגר. כל הקריאות אסינכרוניות, לכן הסקריפט כולו ירוץ בתוך `asyncio.run(...)`.

---

## שלב 2: התחברות

PyMT5 מאורגנת **בשלוש שכבות** שאפשר לשלב בחופשיות: `MT5Account` ברמה נמוכה (gRPC גולמי), `MT5Service` ברמה בינונית (אובייקטים עם טיפוסים מוגדרים) ו-`MT5Sugar` ברמה גבוהה (פעולות עזר בקריאה אחת). הפרויקט הזה משתמש בשכבת **Sugar** הנוחה, שעוטפת את שתי השכבות האחרות:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # יצירת לקוח ברמה נמוכה (מזהה session נוצר ומצורף אוטומטית).
    account = MT5Account(
        user=591129415,                  # פרטי הכניסה שלכם ל-MT5
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # כתובת ה-gateway של MetaRPC
    )

    # עטיפת הלקוח ב-Service וב-Sugar, עם סימבול ברירת מחדל לכל פעולות העזר.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # התחברות לפי שם הברוקר או האשכול (תוך שימוש בפרטי הגישה שלמעלה).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("מחובר?", sugar.is_connected())
```

> לא רוצים לשמור סודות ישירות בקוד? קראו את `user` ואת `password` ממשתני סביבה והעבירו את מפתח ה-API באמצעות `MRPC_API_KEY` (או את `TRIAL` לבדיקה מהירה ללא מפתח). ראו [תחילת העבודה → מפתח API](GETTING_STARTED.md).

---

## שלב 3: בדיקת מצב השוק

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  Bid {price.bid:.5f}  Ask {price.ask:.5f}  Spread {price.spread:.5f}")
```

`get_price_info()` מחזירה `PriceInfo` עם `.bid`,‏ `.ask`,‏ `.spread` (ההפרש Ask − Bid ביחידות מחיר) ו-`.time`.

---

## שלב 4: ביצוע עסקה עם חישוב גודל לפי סיכון

תנו ל-SDK לחשב את גודל הפוזיציה: סיכון של 1% מהיתרה עם Stop של 20 pips ויעד של 40 pips:

```python
    # חישוב גודל העסקה: סיכון של 1% מהיתרה עם Stop של 20 pips.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # בדיקה מקדימה לפני שליחת בקשה לברוקר.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"לא ניתן לבצע עסקה: {reason}")

    # פקודת BUY בשוק עם SL/TP שמוגדרים ב-pips.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"נפתחה עסקה מס׳ {ticket} בנפח {lots} lots")
```

`can_open_position()` מחזירה tuple של `(can_open, reason)`; ‏`buy_market_with_pips()` מחזירה את **ticket של הפוזיציה**.

---

## שלב 5: ניהול והפקת סיכום

```python
    print("פוזיציות פתוחות:", await sugar.count_open_positions())
    print("רווח/הפסד צף:", await sugar.get_total_profit())

    # ניקוי לקראת סיום דוגמת ה-demo — סגירת כל הפוזיציות שפתחנו.
    await sugar.close_all_positions()

    # סיכום יומי שמבוסס ישירות על היסטוריית הפוזיציות.
    stats = await sugar.get_daily_stats()
    print(f"היום: {stats.deals_count} עסקאות, רווח נקי {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

`close_all_positions()` מחזירה את מספר הפוזיציות שסגרה; `get_daily_stats()` מחזירה `DailyStats` עם `.deals_count`,‏ `.profit`,‏ `.volume`,‏ `.commission` ו-`.swap`.

---

## שלב 6: הרצה

```bash
python main.py
```

תראו את מצב החיבור, הצעת מחיר בזמן אמת, את ה-ticket של העסקה שנפתחה ואת הסיכום היומי, למשל:

```
connected? True
EURUSD  bid 1.08542  ask 1.08559  spread 0.00017
opened #123456789 with 0.5 lots
open positions: 1
floating P/L: -0.17
today: 1 deals, net -0.02
```

---

## 🚀 לאן ממשיכים מכאן?

כל הכבוד! בניתם תהליך מלא של התחברות → קבלת הצעת מחיר → ביצוע עסקה → הפקת סיכום. עכשיו אפשר להמשיך:

- מעקב אחר מחירים בזמן אמת → **[gRPC Streaming](GRPC_STREAM_MANAGEMENT.md)**.
- לולאות אסטרטגיה → **[סקירת האסטרטגיות](../Strategies/Strategies.Master.Overview.md)**.
- כל פעולות העזר → **[API של MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 מתודות ו-7 מאפיינים).
- ה-API המלא של המסוף → **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 מתודות).
