# מילון מונחים PyMT5

> מונחים ומושגים ספציפיים לפרויקט. המילון מכסה את ארכיטקטורת PyMT5, הרכיבים ואוצר המילים של אוטומציית מסחר בכל המאגר.

---

## 🏗️ מונחי ארכיטקטורה

### ארכיטקטורה תלת-שכבתית

דפוס העיצוב המרכזי של PyMT5 — שלוש רמות הפשטה:

- **שכבה 1 (MT5Account):** תקשורת gRPC ברמה נמוכה עם טרמינל MT5
- **שכבה 2 (MT5Service):** מתודות wrapper עם dataclasses וטיפוסי Python
- **שכבה 3 (MT5Sugar):** מתודות נוחות ברמה גבוהה עם דפוסים מוכנים

---

### MT5Account

**🔹 שכבה 1 — API ברמה נמוכה**

שכבת הבסיס — גישה ישירה לטרמינל MT5 דרך gRPC.

**מאפיינים עיקריים:**

- קריאות gRPC גולמיות לטרמינל
- עמידות חיבור מובנית עם התחברות מחדש אוטומטית
- עבודה עם אובייקטי protobuf Request/Response
- שליטה מלאה, מורכבות מקסימלית
- **43 מתודות async** לכל פעולות MT5
- מחזיר אובייקטי Data של protobuf
- התחברות מחדש עם exponential backoff
- ניהול סשן עם מעקב UUID

**מתי להשתמש:** משתמשים מתקדמים, אינטגרציות מותאמות, בניית wrappers משלכם.

**מיקום:** `package/MetaRpcMT5/mt5_account.py` (~1900 שורות) — המחלקה ש-`MetaRpcMT5` מייצא

**תיעוד:** [MT5Account.Master.Overview.md](../MT5Account/MT5Account.Master.Overview.md)


---

### MT5Service
**🔸 שכבה 2 — API של Wrappers**

שכבת אמצע עם חתימות מתודה פשוטות יותר, בלי מורכבות proto.

**מאפיינים עיקריים:**

- טיפוסי Python נקיים (float, int, str, datetime)
- פירוק אוטומטי של עטיפות .data ב-protobuf
- המרת Timestamp ל-datetime
- המרת טיפוסים (proto → פרימיטיבים/dataclasses)
- שמות מתודות פשוטים יותר
- בלי נרמול אוטומטי (שליטה בדיוק אצלכם)
- **37 מתודות** לתרחישים נפוצים
- תפקיד עיקרי: שכבת middleware ארכיטקטונית ל-MT5Sugar

**פיזור ערך:**

- ✅ **11 מתודות בעלות ערך גבוהה מאוד** — איגום מספר קריאות RPC, פירוק protobuf מורכב, המרות datetime

- ⚪ **25 מתודות ללא ערך או ערך נמוך** — מעבר ישיר או שליפת שדה בודד

**מתי להשתמש:** אסטרטגיות מותאמות שצריכות יותר שליטה מ-Sugar אבל פחות מ-MT5Account.

**מיקום:** `src/pymt5/mt5_service.py` (1200+ שורות)

**תיעוד:** [MT5Service.Overview.md](../MT5Service/MT5Service.Overview.md)


---

### MT5Sugar
**🔺 שכבה 3 — API נוח**

API ברמה גבוהה לפעולות מסחר נפוצות.

**מאפיינים עיקריים:**

- Properties לגישה מיידית (`await sugar.balance`)
- תמיכה ב-context manager (`async with MT5Sugar(service) as sugar`)
- Enums במקום מספרי קסם (`Period.TODAY`, `OrderType.BUY`)
- מתודות מאוחדות עם ברירות מחדל חכמות
- פעולות בשורה אחת
- type hints בכל מקום
- ה-API הפשוט ביותר, מטפל בקצוות
- **נקודת התחלה מומלצת** ל-95% מהמקרים
- **62 מתודות + 7 properties = 69 סה״כ**

**תכונות בולטות:**

- `buy_market(symbol, volume)` — פתיחת פוזיציה בשורה אחת
- `calculate_position_size(symbol, risk_percent, sl_pips)` — נפח לפי סיכון
- `buy_market_with_pips(symbol, volume, sl_pips, tp_pips)` — פתיחה עם SL/TP ב-pips
- `get_balance()`, `get_equity()` — מידע חשבון (async)
- `close_all_positions()` — יציאת חירום

**מתי להשתמש:** פיתוח מהיר, אב-טיפוס, אסטרטגיות פשוטות, סקריפטים קצרים.

**מיקום:** `src/pymt5/mt5_sugar.py` (2100+ שורות)

**תיעוד:** [MT5Sugar Overview](../MT5Sugar/MT5Sugar.Master.Overview.md)


---

## 🧩 מושגי Python

### דפוס Async/Await
מודל התכנות האסינכרוני המובנה של Python.

**כל המתודות ב-PyMT5 הן async:**
```python
import asyncio
from MetaRpcMT5 import MT5Account
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Create and connect
    account = MT5Account(user=591129415, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="FxPro-MT5 Demo", base_chart_symbol="EURUSD")

    # Must use 'await' for all async operations
    balance = await account.account_info_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )
    positions = await account.positions_total()

    await account.disconnect()

# Run async function
asyncio.run(main())
```

**למה async?**

- I/O לא חוסם לקריאות gRPC
- ביצועים טובים יותר כשמבצעים פעולות רבות במקביל
- טיפול יעיל בנתוני streaming
- דפוס סטנדרטי ב-Python לפעולות רשת

**תיעוד:** [Python asyncio](https://docs.python.org/3/library/asyncio.html)

---

### Dataclasses
מבני נתונים מובנים ב-Python.

**ב-MT5Service משתמשים ב-dataclasses למבנים נקיים:**
```python
from dataclasses import dataclass
from datetime import datetime

@dataclass
class AccountSummary:
    login: int                                      # Account login number
    balance: float                                  # Account balance
    equity: float                                   # Equity (balance + floating P&L)
    user_name: str                                  # Client name
    leverage: int                                   # Account leverage (e.g., 100)
    trade_mode: Any                                 # Trade mode (demo/real/contest)
    company_name: str                               # Broker company name
    currency: str                                   # Deposit currency
    server_time: Optional[datetime]                 # Server time
    utc_timezone_shift_minutes: int                 # UTC timezone shift
    credit: float                                   # Credit facility
    margin: float                                   # Used margin
    free_margin: float                              # Free margin
    margin_level: float                             # Margin level %
    profit: float                                   # Floating P&L

# Usage
summary = await service.get_account_summary()
print(f"Balance: {summary.balance}")  # Clean attribute access
print(f"Time: {summary.server_time}")  # Already datetime object
```

**יתרונות:**

- type hints להשלמה אוטומטית ב-IDE
- גישה נקייה לשדות (בלי מפתחות מילון)
- `__repr__` ו-`__eq__` אוטומטיים
- אי-שינוי עם `frozen=True`

---

### מחוללי Async (Async Generators)
הדרך ב-Python להזרים נתונים באופן אסינכרוני.

**מתודות streaming מחזירות async generators:**
```python
# Streaming returns async generator
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    tick = tick_data.symbol_tick
    print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    print(f"Time: {tick.time}")

    # Can break anytime
    if some_condition:
        break

# Auto cleanup when loop exits
```

**כללים חשובים:**

- משתמשים ב-`async for` כדי לצרוך נתונים
- המחולל נעצר אוטומטית כשיוצאים עם `break`
- אין צורך בניקוי ידני
- אפשר `async with` ל-streaming בטווח מוגבל

**דוגמה עם timeout:**
```python
import asyncio

try:
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        await asyncio.wait_for(process_tick(tick), timeout=5.0)
except asyncio.TimeoutError:
    print("Processing timeout")
```

---

### ➕ Properties
תכונות מחושבות ב-Python שנראות כמו שדות פשוטים.

**ב-MT5Sugar משתמשים ב-properties לגישה מיידית:**

```python
# Properties - no parentheses needed!
balance = await sugar.balance       # Not sugar.get_balance()
equity = await sugar.equity         # Not sugar.get_equity()
margin = await sugar.margin         # Not sugar.get_margin()
free_margin = await sugar.free_margin
margin_level = await sugar.margin_level
profit = await sugar.profit

# All are async properties
@property
async def balance(self) -> float:
    return await self.get_balance()
```

**יתרונות:**

- תחביר נקי יותר
- נראה כמו גישה לשדה רגיל
- בפועל ממשיך לעבוד באופן אסינכרוני
- נוח לסקריפטים קצרים

---

### Context Managers
דפוס ב-Python לניקוי משאבים אוטומטי.

**MT5Sugar תומך ב-`async with`:**
```python
# Create full stack
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)

service = MT5Service(account)

# Use sugar with context manager
async with MT5Sugar(service) as sugar:
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

# Clean up when done
await account.disconnect()
```

**למה context managers?**

- מבנה קוד מסודר יותר
- דפוס מקובל ב-Python
- שימוש במשאבים בטווח מוגדר

**חשוב: ניקוי ידני נדרש**

כשסיימתם, קראו ל-`await account.disconnect()`. הפעולה סוגרת את חיבור ה-gRPC הקבוע (`account.channel`) ומשחררת משאבים:

- סגירת חיבור ה-gRPC הקבוע
- שחרור משאבי רשת
- מניעת דליפות חיבור
- הימנעות משגיאות DEADLINE_EXCEEDED ביציאה

בלי `disconnect()` החיבור נשאר פתוח ועלול לגרום לדליפות משאבים או שגיאות בסגירת התוכנית.

**דפוס מומלץ עם ניקוי נכון:**

```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )

    service = MT5Service(account)
    sugar = MT5Sugar(service)

    # Work here
    balance = await sugar.balance
    ticket = await sugar.buy_market("EURUSD", 0.01)

finally:
    await account.disconnect()  # תמיד לנקות
```

---

## 📦 מושגים טכניים

### נרמול אוטומטי (Auto-Normalization)
התאמה אוטומטית של פרמטרי מסחר לדרישות הברוקר.

**מה מנורמל:**

- **נפחים:** עיגול לפי צעד הנפח של הברוקר (למשל 0.01 lot)
- **מחירים:** עיגול לפי גודל tick / ספרות הסימבול (למשל 5 ספרות אחרי הנקודה ב-EURUSD)
- **Stop Loss / Take Profit:** התאמה לדיוק הסימבול

**איפה:** הטרמינל MT5 עצמו מבצע נרמול (גם MT5Service וגם MT5Sugar נהנים מזה)

**דוגמה:**
```python
# You pass: volume=0.0234
# Terminal normalizes to: volume=0.02 (if broker's step is 0.01)
ticket = await sugar.buy_market("EURUSD", 0.0234)
```

**נרמול ידני במידת הצורך:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get volume step
volume_step = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP
)

# Round to step
volume = 0.0234
normalized_volume = round(volume / volume_step) * volume_step
# Result: 0.02

# Get symbol digits for price normalization
digits = await service.get_symbol_integer(
    "EURUSD",
    market_info_pb2.SymbolInfoIntegerProperty.SYMBOL_DIGITS
)

# Round price to digits
price = 1.09876543
normalized_price = round(price, digits)
# Result: 1.09877 (for 5-digit broker)
```

---

### חישוב נפח לפי סיכון

חישוב גודל פוזיציה לפי סכום סיכון בדולרים, ולא לפי lot קבוע.

**נוסחה:** `volume = risk_amount / (stop_loss_pips * pip_value)`

**פרמטרים:**

- `risk_amount` — הסכום בדולרים שאתם מוכנים לסכן (למשל $50)
- `stop_loss_pips` — מרחק ל-SL ב-pips (למשל 20 pips)
- התוצאה: גודל lot שמסכן בדיוק $50 אם ה-SL מופעל

**מתודות (MT5Sugar):**

```python
# Calculate volume for given risk
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
# 2% risk with 50 pip SL

# Buy with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

**שימוש:** ניהול סיכון אחיד בכל העסקאות.

---

### Points לעומת Pips
**Point:** תנועת המחיר הקטנה ביותר לסימבול (tick אחד).

**Pip:** יחידת מסורת בפורקס (0.0001 ברוב הזוגות).

**הקשר:**

- **ברוקרים ב-5 ספרות:** pip אחד = 10 points (EURUSD: מ-1.10000 ל-1.10010 = pip אחד)
- **ברוקרים ב-3 ספרות:** pip אחד = point אחד (USDJPY: מ-110.00 ל-110.01 = pip אחד)

**ב-PyMT5:** כל ה-API משתמש ב-**points** לשם עקביות.

**המרה:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

# Get point size
point = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)
# point = 0.00001 for 5-digit broker

# Convert pips to points
pips = 20
points = pips * 10  # For 5-digit pairs
```

**למה points?** אוניברסלי לכל סוגי המכשירים (פורקס, מתכות, מדדים, קריפטו).

---

### מתודות מבוססות Pips
מתודות נוחות שעובדות עם pips במקום points — מתאימות לסוחרי פורקס.

**מתודות (MT5Sugar):**

```python
# Market orders with SL/TP in pips
ticket = await sugar.buy_market_with_sltp("EURUSD", 0.01, sl_pips=20, tp_pips=30)
# Or use alias:
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

ticket = await sugar.sell_market_with_sltp("GBPUSD", 0.01, sl_pips=20, tp_pips=30)
# Or use alias:
ticket = await sugar.sell_market_with_pips("GBPUSD", 0.01, sl_pips=20, tp_pips=30)

# Pending orders with SL/TP in pips (requires absolute price)
current_ask = await sugar.get_ask("EURUSD")
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=current_ask - 0.0020, sl_pips=15, tp_pips=30)

current_bid = await sugar.get_bid("EURUSD")
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=current_bid + 0.0020, sl_pips=15, tp_pips=30)
```

**יתרונות:**

- SL/TP מוגדרים ב-pips (מוכר לסוחרי פורקס)
- המרה אוטומטית למחירים
- פחות טעויות מחישוב ידני

---

### Trailing Stop

Stop Loss דינמי שעוקב אחרי המחיר בכיוון הרווח.

**איך זה עובד:**

1. הפוזיציה נפתחת עם SL התחלתי
2. כשהרווח מגיע לסף (למשל +40 pips)
3. ה-SL זז לנקודת איזון או מעבריה
4. ה-SL ממשיך לעקוב במרחק קבוע מהמחיר
5. נועל רווח כשהמחיר נע לטובתכם

**דוגמת יישום:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def trailing_stop_logic(sugar, ticket, symbol):
    # Get position to check profit
    position = await sugar.get_position_by_ticket(ticket)
    if not position:
        return

    current_profit = position.profit
    trailing_threshold = 40.0  # dollars
    trailing_distance_pips = 20  # 20 pips

    point = await sugar.service.get_symbol_double(
        symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT
    )
    trailing_distance = trailing_distance_pips * 10 * point  # For 5-digit

    if current_profit >= trailing_threshold:
        current_price = await sugar.get_bid(symbol)
        new_sl = current_price - trailing_distance

        # Only move SL up (for BUY position)
        if new_sl > position.sl:
            await sugar.modify_position_sltp(ticket, sl=new_sl, tp=position.tp)
```

**שימוש:** נעילת רווח בשווקים במגמה.

---

### גידור (Hedging)
פתיחת פוזיציה הפוכה כדי לנעול את רמת הרווח/ההפסד הנוכחית.

**איך זה עובד:**

1. פוזיציה ראשית פתוחה (למשל BUY EURUSD ב-0.1 lot)
2. המחיר נע נגדכם (‎-50 pips)
3. מופעל גידור: SELL EURUSD ב-0.1 lot
4. פוזיציה נטו = 0 (ההפסד ננעל ב-‎-50 pips)

**מטרה:**

- לנעול הפסדים בלי לסגור ב-stop-loss
- להגן על הפוזיציה בתנודתיות/חדשות
- לחכות להזדמנות טובה יותר ליציאה

**יישום:**
```python
# Main position
buy_ticket = await sugar.buy_market("EURUSD", 0.1)

# ... price moves against you ...

# Hedge
sell_ticket = await sugar.sell_market("EURUSD", 0.1)
# Net position = 0, loss locked
```

**אזהרה:** לא כל הברוקרים והרגולציות מאפשרים גידור. ברוקרים בארה״ב בדרך כלל אינם תומכים בגידור.

---

### הזמנה תלויה (Pending Order)
הזמנה שמתבצעת אוטומטית כשהמחיר מגיע לרמה שקבעתם.

**סוגים:**

- **BUY LIMIT:** קנייה במחיר **מתחת** למחיר הנוכחי (ציפייה למשיכה ואז עלייה)
- **SELL LIMIT:** מכירה במחיר **מעל** המחיר הנוכחי (ציפייה לעלייה ואז ירידה)
- **BUY STOP:** קנייה במחיר **מעל** המחיר הנוכחי (פריצה כלפי מעלה)
- **SELL STOP:** מכירה במחיר **מתחת** למחיר הנוכחי (פריצה כלפי מטה)

**מתודות (MT5Sugar):**

```python
# Buy limit without SL/TP
ticket = await sugar.buy_limit("EURUSD", 0.01, price=1.09950)

# Buy limit with SL/TP
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.09950, sl=1.09900, tp=1.10050)

# Sell stop without SL/TP
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)

# Sell stop with SL/TP (no dedicated method, use sell_stop + modify)
ticket = await sugar.sell_stop("EURUSD", 0.01, price=1.09950)
await sugar.modify_position_sltp(ticket, sl=1.10000, tp=1.09900)
```

---

## 🔌 מונחי gRPC ופרוטוקול

### gRPC

מסגרת RPC (Remote Procedure Call) בעלת ביצועים גבוהים, מבוססת HTTP/2.

**ב-PyMT5:**

- שכבת MT5Account שולחת בקשות gRPC לטרמינל MT5
- הטרמינל מריץ שרת gRPC (מוגדר דרך gateway)
- דפוס Request/Response לכל הפעולות
- async/await לקריאות לא חוסמות

**הגדרת חיבור:**
```python
account = MT5Account(
    user=591129415,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="FxPro-MT5 Demo",
    base_chart_symbol="EURUSD"
)
```

**תיעוד:** [gRPC Python](https://grpc.io/docs/languages/python/)

---

### Protobuf

Protocol Buffers — פורמט סריאליזציה של Google, בלתי תלוי שפה.

**ב-PyMT5:**

- כל המתודות ב-MT5Account משתמשות ב-Request/Response של protobuf
- נוצרו מקבצי `.proto`
- סריאליזציה בינארית יעילה
- מבני הודעות עם בטיחות טיפוסים

**דוגמה:**

```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# MT5Account level - already unpacks protobuf response internally
balance = await account.account_info_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (e.g., 10000.0)
# NOTE: The method internally extracts res.data.requested_value before returning

# MT5Service level - same result, just different method name
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
)
# Returns: float (e.g., 10000.0)
```

**גם MT5Account וגם MT5Service מחזירים טיפוסי Python נקיים (float, int, str), לא אובייקטי protobuf.**

---

### ℹ️ קודי החזרה (Return Codes)

קודי החזרה של protobuf שמציינים הצלחה או כישלון של פעולה.

**קודים נפוצים:**

- **10009** = הצלחה (TRADE_RETCODE_DONE)
- **10008** = הזמנה תלויה הונחה (TRADE_RETCODE_PLACED)
- **10004** = הצעת מחיר מחודשת (Requote)
- **10006** = הבקשה נדחתה
- **10013** = בקשה לא תקינה
- **10014** = נפח לא תקין
- **10015** = מחיר לא תקין
- **10016** = stops לא תקינים
- **10018** = השוק סגור
- **10019** = אין מספיק כסף
- **10031** = אין חיבור לשרת המסחר

**תמיד בדקו את `returned_code` בפעולות מסחר.**

**דוגמה:**

```python
result = await account.order_send(request)

if result.returned_code == 10009:  # TRADE_RETCODE_DONE
    print(f"Trade successful! Ticket: {result.order}")
elif result.returned_code == 10019:
    print("Not enough money")
else:
    print(f"Trade failed: code {result.returned_code}")
```

**תיעוד:** [Return Codes Reference](RETURN_CODES_REFERENCE.md)

---

### 📡 דפוס Streaming
זרמי נתונים בזמן אמת באמצעות async generators.

**מתודות streaming:**
```python
# Stream tick data
async for tick_data in account.on_symbol_tick(["EURUSD"]):
    if tick_data.symbol_tick:
        tick = tick_data.symbol_tick
        print(f"Bid: {tick.bid}, Ask: {tick.ask}")
    if should_stop:
        break  # Auto cleanup

# Stream trade events
async for trade_data in account.on_trade():
    print(f"Type: {trade_data.type}")
    if trade_data.event_data:
        print(f"New orders: {len(trade_data.event_data.new_orders)}")

# Stream position profit (poll every 500ms)
async for profit_data in account.on_position_profit(interval_ms=500):
    for pos in profit_data.updated_positions:
        print(f"Ticket {pos.ticket}: ${pos.profit}")
```

**כללים חשובים:**

- משתמשים ב-`async for` כדי לצרוך את הזרם
- `break` עוצר את הזרם (ניקוי אוטומטי)
- אין צורך בניקוי ידני
- אפשר `asyncio.timeout` להגבלת זמן (Python 3.11+)

**עם timeout:**
```python
import asyncio

# Python 3.11+
async with asyncio.timeout(60):  # 60 seconds max
    async for tick_data in account.on_symbol_tick(["EURUSD"]):
        tick = tick_data.symbol_tick
        process(tick)

# Python 3.10 and earlier - use asyncio.wait_for instead
try:
    await asyncio.wait_for(stream_processing(), timeout=60)
except asyncio.TimeoutError:
    pass
```

**תיעוד:** [gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)

---

## 🏛️ מונחי מסחר

### מונחי מסחר בסיסיים

מושגי יסוד שכל סוחר צריך להכיר לפני עבודה עם MT5.

| מונח | תיאור | דוגמה / פרטים |
|------|--------|----------------|
| **Bid** | המחיר שבו הברוקר **קונה** מכם (אתם **מוכרים** ב-Bid) | EURUSD Bid: 1.10000 |
| **Ask** | המחיר שבו הברוקר **מוכר** לכם (אתם **קונים** ב-Ask) | EURUSD Ask: 1.10002 |
| **Spread** | ההפרש בין Ask ל-Bid (עמלת הברוקר) | Ask 1.10002 − Bid 1.10000 = spread של 2 pips |
| **Long / Buy** | פתיחת פוזיציית BUY (רווח כשהמחיר עולה) | קניית EURUSD ב-1.10000, סגירה ב-1.10050 = +50 pips רווח |
| **Short / Sell** | פתיחת פוזיציית SELL (רווח כשהמחיר יורד) | מכירת EURUSD ב-1.10000, סגירה ב-1.09950 = +50 pips רווח |
| **Position** | עסקה פתוחה (BUY או SELL) שיכולה להניב רווח או הפסד | BUY 0.1 lot EURUSD ב-1.10000 (כרגע ברווח +$50) |
| **Order** | פקודה לפתיחת פוזיציה | Market Order (מיידי), Pending Order (במחיר מסוים) |
| **Market Order** | הזמנה שמתבצעת מיד במחיר השוק | BUY EURUSD במחיר ה-Ask הנוכחי |
| **Pending Order** | הזמנה שמופעלת אוטומטית כשהמחיר מגיע לרמה | BUY LIMIT ב-1.09950 (כשהמחיר יורד לרמה הזו) |
| **Lot / Volume** | גודל הפוזיציה (1 lot = 100,000 יחידות של מטבע הבסיס) | 0.01 lot = 1,000 יחידות (micro lot) |
| **Stop Loss (SL)** | רמת מחיר ליציאה אוטומטית שמגבילה הפסד | SL ב-1.09950 מגביל הפסד ל-50 pips |
| **Take Profit (TP)** | רמת מחיר ליציאה אוטומטית ששואבת רווח | TP ב-1.10050 נועל 50 pips רווח |
| **Pip** | יחידת תנועת מחיר סטנדרטית (0.0001 ברוב הפורקס) | EURUSD: מ-1.10000 ל-1.10001 = pip אחד |
| **Point** | תנועת המחיר הקטנה ביותר (tick אחד) | בברוקר 5 ספרות: pip אחד = 10 points |
| **Leverage** | הון ממונף מהברוקר (למשל 1:100) | ב-1:100 שולטים ב-$100,000 עם $1,000 margin |
| **Margin** | כספים שנעולים כבטוחה לפוזיציות פתוחות | 1 lot EURUSD ב-leverage 1:100 = $1,000 margin |
| **Free Margin** | כספים פנויים לפתיחת פוזיציות חדשות | Balance $10,000 − Margin $1,000 = Free Margin $9,000 |
| **Balance** | כספי החשבון בלי פוזיציות פתוחות | הפקדה + רווח/הפסד מעסקאות סגורות |
| **Equity** | שווי החשבון הנוכחי (Balance ± רווח/הפסד צף) | Balance $10,000 + רווח צף $500 = Equity $10,500 |
| **Floating P/L** | רווח/הפסד לא ממומש מפוזיציות פתוחות | הפוזיציה כרגע ב-+ $50 רווח (עדיין לא נסגרה) |
| **Margin Level** | יחס Equity ל-Margin (%) | Equity $10,500 / Margin $1,000 = 1050% |
| **Margin Call** | אזהרה כש-Margin Level יורד מתחת לסף | הברוקר מתריע ב-100% Margin Level |
| **Stop Out** | סגירה כפויה כש-Margin Level נמוך מדי | הברוקר סוגר פוזיציות ב-50% Margin Level |
| **Drawdown** | ירידה משיא היתרה/הון העצמי | משיא $11,000 לנוכחי $10,000 = drawdown של $1,000 (9.09%) |
| **Slippage** | הפרש בין המחיר המבוקש למחיר הביצוע | ביקשתם 1.10000, בוצע ב-1.10003 = slippage של 3 pips |

**חשוב לשימוש ב-API:**

```python
# Get prices
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")

# Get account state
balance = await sugar.balance
equity = await sugar.equity
margin = await sugar.margin
free_margin = await sugar.free_margin

# Open positions
buy_ticket = await sugar.buy_market("EURUSD", 0.01)
sell_ticket = await sugar.sell_market("EURUSD", 0.01)

# Close positions
await sugar.close_position(buy_ticket)

# Modify SL/TP
await sugar.modify_position_sltp(buy_ticket, sl=1.09950, tp=1.10050)
```

---

### סכום סיכון (Risk Amount)
סכום בדולרים שאתם מוכנים לסכן אם ה-Stop Loss מופעל.

**דוגמה:** סיכון של $50 לעסקה פירושו שאם ה-SL מופעל, תאבדו בדיוק $50.

**בשימוש:**

```python
# Calculate volume for 2% risk with 50 pip SL
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)

# Open with risk-based calculation
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
ticket = await sugar.buy_market("EURUSD", lot_size, sl_pips=50, tp_pips=100)
# סיכון בדיוק 2% מהיתרה
```

---

### נקודת איזון (Breakeven)
הזזת Stop Loss למחיר הכניסה כדי לבטל סיכון.

**דוגמה:**

- כניסה: BUY ב-1.10000
- המחיר עולה ל-1.10050 (+50 pips רווח)
- הזיזו SL מ-1.09950 ל-1.10000 (breakeven)
- עכשיו בלי סיכון: במקרה הגרוע = breakeven

**יישום:**
```python
position = await sugar.get_position_by_ticket(ticket)
entry_price = position.price_open
breakeven_threshold = 40.0  # pips

current_profit = position.profit
if current_profit >= breakeven_threshold:
    await sugar.modify_position_sltp(ticket, sl=entry_price, tp=position.tp)
```

---

### מסחר רשת (Grid Trading)
אסטרטגיה שמניחה מספר הזמנות תלויות במרווחים שווים מעל ומתחת למחיר הנוכחי.

**איך זה עובד:**

1. הזמנות Buy Limit מתחת למחיר הנוכחי (למשל כל 20 pips)
2. הזמנות Sell Limit מעל המחיר הנוכחי (למשל כל 20 pips)
3. כשהמחיר מתנדנד, הזמנות מופעלות ונסגרות ב-TP
4. מתאים במיוחד לשווקים בטווח (ranging)

**דוגמה:**
```
Price: 1.10000
Buy Limits:  1.09980 (-20 pips), 1.09960 (-40 pips), 1.09940 (-60 pips)
Sell Limits: 1.10020 (+20 pips), 1.10040 (+40 pips), 1.10060 (+60 pips)
```

**יישום:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

grid_step_pips = 20
levels = 5

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

for i in range(1, levels + 1):
    offset = i * grid_step_pips * 10 * point  # Convert pips to points

    # Buy Limit below Ask
    buy_price = ask - offset
    await sugar.buy_limit("EURUSD", 0.01, price=buy_price, sl=buy_price - 15*10*point, tp=buy_price + 30*10*point)

    # Sell Limit above Bid
    sell_price = bid + offset
    await sugar.sell_limit("EURUSD", 0.01, price=sell_price, sl=sell_price + 15*10*point, tp=sell_price - 30*10*point)
```

**אזהרה:** תנודתיות גבוהה עלולה להפעיל הרבה הזמנות ולהגדיל את החשיפה.

---

### סקאלפינג (Scalping)
אסטרטגיית מסחר מהיר עם רווחים קטנים (5–25 pips) ו-stops צמודים (10–20 pips).

**מאפיינים:**

- זמן החזקה קצר מאוד (שניות–דקות)
- אחוז הצלחה גבוה, רווח קטן לעסקה
- יחס סיכון:רווח בדרך כלל 1:1 עד 1:2
- דורש spread נמוך

**יישום:**
```python
# Scalp with 10 pip SL, 15 pip TP
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=10, tp_pips=15)
```

---

### מסחר חדשות (News Trading)
הצבת הזמנות משני צדי המחיר לפני אירועי חדשות משמעותיים.

**איך זה עובד:**

1. לפני החדשות: Buy Stop מעל + Sell Stop מתחת
2. עם פרסום החדשות: המחיר נשבר לכיוון אחד
3. הזמנה אחת מופעלת, מבטלים את השנייה
4. תפיסת קפיצת תנודתיות

**דוגמה:**
```
Current price: 1.10000
Buy Stop:  1.10030 (+30 pips)
Sell Stop: 1.09970 (-30 pips)
News -> Price spikes to 1.10050 -> Buy Stop triggers -> Cancel Sell Stop
```

**יישום:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

ask = await sugar.get_ask("EURUSD")
bid = await sugar.get_bid("EURUSD")
point = await sugar.service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_POINT)

offset = 30 * 10 * point  # 30 pips

buy_ticket = await sugar.buy_stop("EURUSD", 0.01, price=ask + offset)
sell_ticket = await sugar.sell_stop("EURUSD", 0.01, price=bid - offset)

# ... wait for news ...

# NOTE: MT5Sugar doesn't have delete_order method
# To cancel pending orders, use MT5Service or MT5Account level methods
```

**אזהרה:** slippage בזמן חדשות עלול להפעיל את שתי ההזמנות.

---

### מגבלות נפח (Volume Limits)
הגבלות הברוקר על גודל הפוזיציה.

**שליפה:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

min_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
max_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
step_vol = await service.get_symbol_double("EURUSD", market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)
```

**שימוש:** אימות נפח.

**אימות:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2

async def validate_volume(service, symbol, volume):
    min_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MIN)
    max_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_MAX)
    step_vol = await service.get_symbol_double(symbol, market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_VOLUME_STEP)

    if volume < min_vol:
        volume = min_vol
    if volume > max_vol:
        volume = max_vol

    # Round to step
    volume = round(volume / step_vol) * step_vol
    return volume
```

---

## 🔑 מונחי הגדרה

### settings.json

הדוגמאות קוראות את ההגדרות מ-**`examples/0_common/settings.json`** — JSON פשוט שנטען דרך `load_settings()` ב-`examples/0_common/demo_helpers.py`. בפרויקט אין שכבת `.env` / משתני סביבה נפרדת.

**שדות:**
```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "FxPro-MT5 Demo",
  "test_symbol": "EURUSD",
  "api_key": "TRIAL",
  "host": "mt5.mrpc.pro",
  "port": 443,
  "test_volume": 0.01
}
```

- **חובה** (נבדק ב-`load_settings()`): `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`.
- **אופציונלי:** `api_key` — נופל חזרה למשתנה הסביבה `MRPC_API_KEY`, ואז ל-`"TRIAL"`.
- `host`, `port` ו-`test_volume` נשמרים לעיון בלבד ו-**אינם** נקראים ב-`load_settings()` / `create_and_connect_mt5()`.

`grpc_server` הוא כתובת ה-gateway של MetaRPC; `mt_cluster` הוא שם שרת MT5 שמועבר ל-`connect_by_server_name()`.

**שימוש:**
```python
from demo_helpers import load_settings, create_and_connect_mt5

config = load_settings()                        # reads settings.json
account = await create_and_connect_mt5(config)  # builds MT5Account, then connect_by_server_name(server_name=config["mt_cluster"])
```

**אזהרה:** ב-`settings.json` יש פרטי התחברות אמיתיים — אל תעלו אותו ל-git (הוסיפו ל-`.gitignore`).

---

## מונחים בין-רכיביים

### פעולות אצווה (Batch Operations)
ביצוע פעולה על מספר פוזיציות/הזמנות בבת אחת.

**מתודות (MT5Sugar):**
```python
# Close all positions
count = await sugar.close_all_positions()          # All positions
count = await sugar.close_all_positions("EURUSD")  # By symbol only
```

**הערה:** למחיקת הזמנות תלויות השתמשו במתודות ברמת MT5Service או MT5Account.

**שימוש:** יציאות חירום, ניקוי בסוף סשן, איפוס אסטרטגיה.

---

### 📝 שאילתות היסטוריה
שליפת הזמנות ופוזיציות מהעבר לניתוח.

**מתודות (MT5Account):**
```python
from datetime import datetime, timedelta
from MetaRpcMT5 import mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get order history
end_date = datetime.now()
start_date = end_date - timedelta(days=30)

history = await account.order_history(
    from_dt=start_date,
    to_dt=end_date,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_OPEN_TIME_ASC,
    page_number=0,
    items_per_page=100
)

# Get position history
positions = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=start_date,
    open_to=end_date,
    page=0,
    size=100
)
```

**שימוש:** ניתוח ביצועים, יומני מסחר, אימות אסטרטגיה.

---

### פרויקט לימודי

דוגמאות ועזרי PyMT5 הם חומר לימוד והדגמות API — **לא** מערכות מסחר לייצור.

**מה זה אומר בפועל:**

- ללמוד מהקוד והדפוסים — כן
- להתאים לצרכים שלכם — כן
- לבדוק בחשבונות demo — כן
- להשתמש כתבנית לבניית אסטרטגיות — כן
- להריץ כמו שהוא עם כסף אמיתי — לא
- לצפות לניהול סיכון ברמת production — לא
- לצפות לטיפול בשגיאות בכל מקרי הקצה — לא

**זכרו:** אלה דוגמאות לימודיות, לא מערכות שנבדקו בשדה בייצור.

---

## דפוסי Python ספציפיים

### טיפול בחריגות (Exception Handling)
מנגנון טיפול בשגיאות ב-Python לשגיאות API.

**חריגות מותאמות:**
```python
from MetaRpcMT5 import ConnectExceptionMT5, ApiExceptionMT5

try:
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD"
    )
except ConnectExceptionMT5 as e:
    print(f"החיבור נכשל: {e}")
except ApiExceptionMT5 as e:
    print(f"שגיאת API: {e}")
```

**שגיאות בפעולות מסחר:**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"הפוזיציה נפתחה: ticket {ticket}")
except RuntimeError as e:
    # MT5Sugar מעלה RuntimeError אם returned_code != 10009
    print(f"העסקה נכשלה: {e}")
except Exception as e:
    print(f"שגיאה בלתי צפויה: {e}")
```

---

### רמזי טיפוסים (Type Hints)
טיפוסים סטטיים אופציונליים ב-Python לתמיכה טובה יותר ב-IDE.

**כל קוד PyMT5 משתמש ב-type hints:**
```python
from typing import Optional, List
from datetime import datetime

async def get_balance(self) -> float:
    """Get account balance."""
    from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2
    return await self.service.get_account_double(
        account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
    )

async def buy_market(
    self,
    symbol: str,
    volume: float,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> int:
    """Open BUY position at market price.

    Returns:
        int: Ticket number
    """
    pass
```

**יתרונות:**

- השלמה אוטומטית ב-IDE
- בדיקת טיפוסים סטטית (mypy)
- תיעוד טוב יותר
- תפיסת שגיאות לפני הרצה

---

### 🧱 Enums
סוגי enumeration ב-Python לקבועים בשם.

**ב-PyMT5 משתמשים ב-enums במקום מספרי קסם:**
```python
# MT5Sugar enums
from pymt5.mt5_sugar import OrderType, Period

# Protobuf enums
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_info_pb2
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Instead of magic numbers
order_type = OrderType.BUY  # Not 0
period = Period.TODAY       # Not 0

# Symbol properties
bid = await service.get_symbol_double(
    "EURUSD",
    market_info_pb2.SymbolInfoDoubleProperty.SYMBOL_BID  # Not 1
)

# Account properties
balance = await service.get_account_double(
    account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # Not 0
)
```

**תיעוד:** [Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)

---

## ראו גם

- **[MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)** — מדריך מלא ל-API ברמה נמוכה
- **[MT5Service API Overview](../MT5Service/MT5Service.Overview.md)** — API של wrappers ברמת אמצע
- **[MT5Sugar API Reference](../MT5Sugar/MT5Sugar.Master.Overview.md)** — API של Sugar ברמה גבוהה
- **[gRPC Stream Management](GRPC_STREAM_MANAGEMENT.md)** — מדריך למנויי streaming
- **[Return Codes Reference](RETURN_CODES_REFERENCE.md)** — מדריך מלא לקודי החזרה
- **[User Code Sandbox Guide](USERCODE_SANDBOX_GUIDE.md)** — איך לכתוב קוד מותאם
- **[Your First Project](Your_First_Project.md)** — הגדרה והתחלה מהירה
- **[Enums Usage Reference](ENUMS_USAGE_REFERENCE.md)** — כל ה-enums הזמינים
- **[Protobuf Inspector Guide](PROTOBUF_INSPECTOR_GUIDE.md)** — לחקור טיפוסי protobuf

---

«סחרו בזהירות, כתבו קוד נקי, ושהפונקציות האסינכרוניות שלכם תמיד ימתינו בחן.»
