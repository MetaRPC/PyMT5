# MT5Account — מידע חשבון — סקירה

> יתרה, equity, מרג'ין, מינוף, מטבע ומאפייני חשבון נוספים. בעמוד הזה בוחרים את ה-API הנכון לגישה למצב החשבון.

## 📁 מה נמצא כאן

* **[account_summary](./account_summary.md)** — **כל מידע החשבון** בבת אחת (יתרה, equity, מינוף, אשראי, שעון שרת וכו׳). **מומלץ**
* **[account_info_double](./account_info_double.md)** — **ערך double בודד** מהחשבון (יתרה, equity, מרג'ין, רווח, אשראי, רמת מרג'ין וכו׳).
* **[account_info_integer](./account_info_integer.md)** — **ערך integer בודד** (login, מינוף, מצב מסחר, מגבלת הזמנות, האם מסחר מותר וכו׳).
* **[account_info_string](./account_info_string.md)** — **ערך string בודד** (שם, שרת, מטבע, חברה).

---

## 📚 מדריכים שלב-אחר-שלב

רוצים הסברים מפורטים עם פירוק קוד שורה-שורה? עברו למדריכים האלה:

* **[account_summary — איך זה עובד](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double — איך זה עובד](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer — איך זה עובד](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string — איך זה עובד](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 במילים פשוטות

* **account_summary** — **נקודה אחת** לתמונת מצב מלאה (יתרה, equity, מינוף, מטבע וכו׳).
* **account_info_double** — **מאפיין מספרי בודד** כשצריך רק יתרה או מרג'ין.
* **account_info_integer** — **מאפיין integer בודד** כמו מספר login או מינוף.
* **account_info_string** — **מאפיין טקסט בודד** כמו שם חשבון או מטבע.

> כלל אצבע: צריך **תמונה מלאה** — `account_summary()`; צריך **ערך ספציפי אחד** — `account_info_*` (double/integer/string).

---

## בחירה מהירה

| אם אתם צריכים | השתמשו ב | מחזיר | קלט עיקרי |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| תמונת מצב חשבון מלאה (כל הערכים) | `account_summary` | AccountSummaryData | *(אין)* |
| ערך מספרי בודד (יתרה, equity, מרג'ין וכו׳) | `account_info_double` | `float` בודד | enum מאפיין (BALANCE, EQUITY וכו׳) |
| ערך integer בודד (login, מינוף וכו׳) | `account_info_integer` | `int` בודד | enum מאפיין (LOGIN, LEVERAGE וכו׳) |
| ערך טקסט בודד (שם, מטבע, שרת וכו׳) | `account_info_string` | `str` בודד | enum מאפיין (NAME, CURRENCY וכו׳) |

---

## ℹ️ הפניות ומלכודות נפוצות

* **רמת מרג'ין** — `account_info_double(ACCOUNT_MARGIN_LEVEL)` באחוזים.
* **מרג'ין פנוי** — `account_info_double(ACCOUNT_MARGIN_FREE)` למרג'ין זמין.
* **account_summary** כולל מידע בסיסי (יתרה, equity, מינוף); למרג'ין השתמשו ב-`account_info_double`.
* **account_info_*** קל יותר כשצריך מאפיין בודד בלבד.
* **מטבע** משפיע על חישוב הרווח — תמיד בדקו מטבע חשבון.
* **מינוף** קובע דרישות מרג'ין — מינוף גבוה = פחות מרג'ין נדרש.
* **Deadline/timeout** — הגדירו deadline מתאים לקריאות async.

---

## 🟢 קטעי קוד מינימליים

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# תמונת מצב חשבון מלאה
summary = await account.account_summary()

print(f"יתרה: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"מינוף: 1:{summary.account_leverage}")
```

```python
# מאפיין בודד — יתרת חשבון
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"יתרה: ${balance:.2f}")
```

```python
# מינוף חשבון
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"מינוף: 1:{leverage}")
```

```python
# מטבע חשבון
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"מטבע: {currency}")
```

```python
# בדיקת בריאות חשבון
summary = await account.account_summary()

# רמת מרג'ין (account_summary לא כולל מרג'ין — קריאה נפרדת)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[אזהרה] רמת מרג'ין קריטית!")
elif margin_level < 200:
    print("[אזהרה] רמת מרג'ין נמוכה")
else:
    print("[OK] רמת מרג'ין תקינה")
```

```python
# אימות חשבון לפני מסחר
summary = await account.account_summary()

# האם מסחר מותר
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("מסחר מושבת בחשבון זה")

# יתרה מינימלית
if summary.account_balance < 100:
    raise ValueError(f"יתרה נמוכה מדי: ${summary.account_balance:.2f}")

print(f"[OK] החשבון מוכן למסחר")
print(f"   יתרה: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   מינוף: 1:{summary.account_leverage}")
```

```python
# מעקב equity בזמן אמת
async def monitor_equity(interval: float = 5.0):
    """מעקב equity כל N שניות"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"רווח/הפסד צף: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# כל פרטי החשבון ללוג
async def log_account_details():
    """רישום מידע חשבון מקיף"""
    summary = await account.account_summary()

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"פרטי חשבון")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"שם:             {summary.account_user_name}")
    print(f"ברוקר:          {summary.account_company_name}")
    print(f"מצב:            {mode}")
    print(f"מטבע:           {summary.account_currency}")
    print(f"מינוף:          1:{summary.account_leverage}")
    print(f"")
    print(f"יתרה:           ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"אשראי:          ${summary.account_credit:,.2f}")
    print(f"מרג'ין פנוי:    ${free_margin:,.2f}")
    print(f"רמת מרג'ין:     {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 ראו גם

* **מידע סימבול:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) — נתוני שוק וסימבול
* **פוזיציות והזמנות:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) — ניהול פוזיציות והזמנות
* **מסחר:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) — שליחה וניהול עסקאות