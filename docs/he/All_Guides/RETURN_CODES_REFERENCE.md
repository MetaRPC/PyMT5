# מדריך קודי החזרה (RetCodes) של MT5 — Python

## 🛡️ מה זה RetCode?

**RetCode** (קוד החזרה) הוא קוד סטטוס שהטרמינל MT5 מחזיר אחרי פעולת מסחר. הקוד מציין הצלחה או את סיבת הכישלון.

RetCodes **מופיעים רק במתודות מסחר**, כי רק פעולות מסחר עוברות דרך הברוקר ויכולות להידחות (מרג׳ין לא מספיק, מחיר לא תקין, שוק סגור וכו׳).

### דוגמה מהירה: טיפול נכון ב-RetCode

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Place order
result = await service.place_order(request)

# ✅ ALWAYS check returned_code explicitly
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade successful! Order #{result.order}")
else:
    print(f"✗ Trade failed: {get_retcode_message(result.returned_code)}")
    # Example: "Insufficient funds" (10019) or "Market closed" (10018)
```

**העיקר:** אין exception = קריאת ה-API הצליחה, אבל **חובה לבדוק RetCode** כדי לדעת אם **העסקה הצליחה**.

---

## מקור ה-RetCodes

RetCodes הם **קודי MQL5 סטנדרטיים** בתיעוד הרשמי של MetaQuotes:

**MQL5 Documentation**: [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

הקודים:

- **אחידים בכל השפות** (C#, Python, Java, Node.js, Go, PHP)
- **אחידים עם טרמינל MT5** — מגיעים ישירות משרת המסחר
- **מוגדרים ב-protobuf** — בשדה `uint32` בשם `returned_code` במבני תוצאת מסחר
- **זמינים כקבועי Python** — ב-`package/MetaRpcMT5/helpers/errors.py`

---

## 📥 איפה משתמשים ב-RetCode ב-API?

RetCode מוחזר ב**כל פעולות המסחר** שמשנות פוזיציות או הוראות:

### 1. OrderSend (פתיחת הוראות)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Using Sugar API
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Order opened: #{ticket}")
except ApiError as e:
    # Check if it's a trade error with RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode: {retcode}")
    print(f"Description: {e.mql_error_trade_description()}")

# Using Service API (mid-level)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Order opened! Ticket: {result.order}")
else:
    print(f"[X] Order failed: {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (שינוי SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Using Sugar API
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modified successfully")
except ApiError as e:
    print(f"[X] Modification failed: {e.mql_error_trade_description()}")

# Using Service API
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modified successfully")
else:
    print(f"[X] Modification failed: {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (סגירת פוזיציות)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Using Sugar API
try:
    await sugar.close_position(ticket)
    print("[OK] Position closed")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed")
    else:
        print(f"[X] Close failed: {e}")

# Using Service API
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position closed")
```

---

## 👁️ למה RetCode רק במתודות מסחר?

**מתודות מידע** (מחירים, סימבולים, יתרה) **לא מחזירות RetCode**, כי:

- הן לא עוברות דרך הברוקר
- אי אפשר „לדחות“ אותן — או שיש נתונים או שיש שגיאת gRPC
- הן עובדות מול נתוני טרמינל מקומיים

**מתודות מסחר** מחזירות RetCode כי:

- הבקשה נשלחת לברוקר דרך שרת המסחר
- הברוקר מאמת: מרג׳ין, כללי סימבול, שעות מסחר, מגבלות
- הברוקר יכול לדחות מעשרות סיבות
- לכל סיבה קוד ייחודי

---

## רשימת RetCodes מלאה

### קודי הצלחה

| Code | Python Constant | תיאור | מתי מוחזר |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **הבקשה הושלמה בהצלחה** | פתיחה/סגירה של הוראת שוק |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **ביצוע חלקי** | רק חלק מהנפח בוצע |
| **10008** | `TRADE_RETCODE_PLACED` | **הוראה ממתינה הוצבה** | Limit/Stop הוצב |

### קודי Requote (מומלץ לנסות שוב)

| Code | Python Constant | תיאור | פעולה |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | המחיר השתנה — לשלוח שוב |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **המחיר השתנה** | כמו requote — לנסות שוב |

**פונקציית עזר:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Retry with updated price
    pass
```

### ⚠️ שגיאות אימות בקשה

| Code | Python Constant | תיאור | סיבה נפוצה |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **בקשה לא תקינה** | פרמטרים שגויים |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **נפח לא תקין** | נפח < Min או > Max |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **מחיר לא תקין** | לא תואם כללי סימבול |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **stops לא תקינים** | SL/TP קרוב מדי (StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **תאריך תפוגה לא תקין** | זמן תפוגה שגוי |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **סוג מילוי הוראה לא תקין** | סוג מילוי אסור |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **סוג הוראה לא תקין** | סוג הוראה אסור לסימבול |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **נפח סגירה לא תקין** | נפח סגירה עולה על נפח הפוזיציה |

### 🚫 הגבלות מסחר

| Code | Python Constant | תיאור | סיבה |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **מסחר מושבת** | מסחר מושבת לסימבול |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **השוק סגור** | מחוץ לשעות מסחר |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **מסחר אוטומטי מושבת בשרת** | השרת השבית מסחר אוטומטי |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **מסחר אוטומטי מושבת בלקוח** | הטרמינל השבית מסחר אוטומטי |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **רק חשבונות אמיתיים** | הפעולה לא זמינה ב-demo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **רק פוזיציות long** | short אסור |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **רק פוזיציות short** | long אסור |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **רק סגירת פוזיציות** | פתיחת פוזיציות חדשות אסורה |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **סגירה לפי FIFO בלבד** | כלל FIFO פעיל |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **פוזיציות הפוכות אסורות** | גידור מושבת |

### 💰 מגבלות משאבים

| Code | Python Constant | תיאור | מה לעשות |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **אין מספיק כסף** | לבדוק free margin |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **מגבלת הוראות ממתינות** | לסגור חלק מההוראות הממתינות |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **מגבלת נפח** | להקטין נפח פוזיציה |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **מגבלת פוזיציות** | לסגור חלק מהפוזיציות |

### 🔄 בעיות טכניות (ניתן לנסות שוב)

| Code | Python Constant | תיאור | לנסות שוב? |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **שגיאת עיבוד** | לא |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **פג תוקף בקשה** | כן |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **אין הצעות מחיר** | כן |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **הגבלת קצב** | כן (עם השהיה) |
| **10028** | `TRADE_RETCODE_LOCKED` | **הבקשה נעולה לעיבוד** | כן |
| **10029** | `TRADE_RETCODE_FROZEN` | **הוראה או פוזיציה קפואה** | כן |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **אין חיבור** | כן |

**פונקציית עזר:**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Safe to retry with exponential backoff
    await asyncio.sleep(2)
    # Retry operation...
```

### ניהול מצב

| Code | Python Constant | תיאור | משמעות |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **מצב ההוראה השתנה** | ההוראה כבר שונתה/נסגרה |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **אין שינויים** | הפרמטרים החדשים = הנוכחיים |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **הפוזיציה סגורה** | הפוזיציה לא קיימת |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **קיימת הוראת סגירה** | אי אפשר לסגור יותר מנפח הפוזיציה |

### ❌ קודי דחייה

| Code | Python Constant | תיאור | סיבה |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **הבקשה נדחתה** | הברוקר דחה |
| **10007** | `TRADE_RETCODE_CANCEL` | **הבקשה בוטלה** | בוטלה על ידי הסוחר |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **הפעלת הוראה ממתינה נדחתה** | ההפעלה נדחתה וההוראה בוטלה |

---

## מטפל שגיאות מרכזי (`package/MetaRpcMT5/helpers/errors.py`)

**ב-PyMT5 יש מודול טיפול בשגיאות מרכזי** שמפשט עבודה עם RetCodes.

במקום לבדוק ידנית ולכתוב הודעות משלכם, אפשר להשתמש בפונקציות העזר ב-`package/MetaRpcMT5/helpers/errors.py`:

### מה בפנים

המודול כולל:

- **כל קבועי RetCode** (למשל `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **פונקציות עזר** לבדיקת קודים (`is_retcode_success`, `is_retcode_requote` וכו׳)

- **הודעות קריאות** לכל RetCode

- **לוגיקת טיפול מוכנה** לתרחישים נפוצים

### למה להשתמש?

✅ **בלי מספרים קסומים** — קבועים במקום `10009`, `10019`

✅ **תיאור אוטומטי** — הודעה קריאה לכל RetCode

✅ **קטגוריזציה חכמה** — requote, שגיאות זמניות וכו׳

✅ **אחידות** — אותה לוגיקה בכל הפרויקט

### מתי חובה לבדוק RetCode במפורש

**קריטי:** **חובה לבדוק** `returned_code` אחרי כל פעולת מסחר:

```python
# ❌ WRONG - Only catching exceptions is NOT enough!
try:
    result = await service.place_order(request)
    print(f"Order placed: {result.order}")  # ← This doesn't mean success!
except ApiError as e:
    print(f"Error: {e}")

# ✅ CORRECT - Always check returned_code
try:
    result = await service.place_order(request)

    # MUST check RetCode explicitly
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Order placed: {result.order}")
    else:
        print(f"✗ Order failed: {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"API Error: {e}")
```

**למה?** כי:

- אין exception = **קריאת ה-API הצליחה** (חיבור תקין, הטרמינל הגיב)

- זה **לא** אומר שה**עסקה הצליחה** (הברוקר אולי דחה)

- רק `returned_code` מספר את **תוצאת המסחר האמיתית**

---

## פונקציות עזר ב-Python

המודול `package/MetaRpcMT5/helpers/errors.py` מספק פונקציות עזר לעבודה עם RetCodes:

### is_retcode_success()

בודק אם RetCode מציין ביצוע מסחר מוצלח.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Usage
if is_retcode_success(result.returned_code):
    print("Trade successful!")

# Returns True only for retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

בודק אם המחיר השתנה (requote) — בטוח לנסות שוב מיד.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Usage
if is_retcode_requote(result.returned_code):
    print("Price changed, retrying...")
    # Retry with updated price

# Returns True for 10004 or 10020
```

### is_retcode_retryable()

בודק שגיאה זמנית — בטוח לנסות שוב אחרי המתנה.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Usage
if is_retcode_retryable(result.returned_code):
    # These errors are temporary, retry with delay
    await asyncio.sleep(2)
    # Retry operation

# Returns True for: Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

מחזיר תיאור קריא לכל RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Usage
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Error: {get_retcode_message(result.returned_code)}")

# Returns human-readable description for any RetCode
```

### check_retcode()

מדפיס הודעה מעוצבת עם רמזים ומחזיר `True` בהצלחה.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Usage
result = await service.place_order(request)
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Prints formatted message and helpful hints for common errors
```

---

## דוגמאות שימוש

### דוגמה 1: פתיחת הוראה עם בדיקת RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Create MT5Account instance
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Connect to MT5 server
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Create service and sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Place buy market order
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Market order
        )

        result = await service.place_order(request)

        # Check RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Order opened successfully!")
            print(f"   Ticket: #{result.order}")
            print(f"   Volume: {result.volume:.2f} lots")
            print(f"   Price: {result.price:.5f}")
        else:
            print(f"[X] Order failed!")
            print(f"   RetCode: {result.returned_code}")
            print(f"   Description: {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### דוגמה 2: שגיאות נפוצות (if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Order #{ticket} opened")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Insufficient funds!")
        print("   Solution: Reduce volume or add margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Market closed")
        print("   Solution: Try during trading hours")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP too close to market price")
        print("   Solution: Increase distance (check StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Invalid volume")
        # Get symbol limits
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min: {symbol_info.volume_min:.2f}, "
              f"Max: {symbol_info.volume_max:.2f}, "
              f"Step: {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Price changed, retrying...")
        await asyncio.sleep(0.1)
        # Retry order

    else:
        print(f"[X] Error: {e.mql_error_trade_description()}")
```

### דוגמה 3: לוגיקת ניסיון חוזר לשגיאות זמניות

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Place order with automatic retry logic."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Success
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - retry immediately
            if is_retcode_requote(retcode):
                print(f"Requote on attempt {attempt}, retrying...")
                await asyncio.sleep(0.1)
                continue

            # Retryable error - exponential backoff
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Temporary error on attempt {attempt}, "
                      f"waiting {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Permanent error - stop retrying
            raise RuntimeError(
                f"Permanent error: {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Other error (network, etc.)
            raise

    raise RuntimeError(f"Failed after {max_retries} attempts")

# Usage
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Order placed: #{ticket}")
except Exception as e:
    print(f"Failed to place order: {e}")
```

### דוגמה 4: שימוש ב-check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode prints formatted message and returns True on success
if check_retcode(result.returned_code, "Order placement"):
    print(f"Order ticket: {result.order}")

# Output on success:
#   [OK] Order placement successful (RetCode: 10009)

# Output on failure (e.g., market closed):
#   [FAIL] Order placement failed (RetCode: 10018)
#      Market is closed
#      Hint: Market is closed - check trading hours
```

### דוגמה 5: שינוי SL/TP עם אימות

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP updated successfully")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] New SL/TP same as current - no action taken")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position already closed by SL/TP or manually")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Invalid SL/TP distance")
        # Get symbol stop level
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Minimum distance: {symbol_info.spread} points")

    else:
        print(f"[X] Modification failed: {get_retcode_message(retcode)}")
```

---

## שיטות עבודה מומלצות

### כדאי:

1. **תמיד לבדוק returned_code** אחרי מסחר
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Success
       pass
   ```

2. **להשתמש בפונקציות העזר** לקוד נקי
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **לנסות שוב אחרי requote** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Retry with updated price
       pass
   ```

4. **לבדוק מרג׳ין לפני מסחר** כדי להימנע מ-10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Insufficient margin!")
   ```

### לא כדאי:

1. **לא להתעלם מ-returned_code** — catch בלבד לא מספיק!
   ```python
   # ❌ WRONG - Dangerous! This looks like success but trade might have failed!
   try:
       result = await service.place_order(request)
       print(f"Order: {result.order}")  # ← NO! This might be 0 if trade failed
       # Missing RetCode check = silent failures!
   except ApiError:
       pass

   # ✅ CORRECT - Always check returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Now we KNOW trade succeeded
           print(f"Order: {result.order}")
       else:
           # Trade failed - handle the error
           print(f"Failed: {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Handle API/connection error
       print(f"API Error: {e}")
   ```

2. **לא להשתמש במספרים קסומים** — קבועים
   ```python
   # WRONG:
   if retcode == 10009: ...

   # CORRECT:
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **לא לנסות שוב על שגיאות קבועות** (אין כסף, שוק סגור)
   ```python
   # Use is_retcode_retryable() to check
   if is_retcode_retryable(retcode):
       # Safe to retry
       pass
   ```

4. **לא להניח שאין exception = הצלחה**
   ```python
   # Need to check both exception AND RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade failed: {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Handle error
       pass
   ```

---

## ℹ️ טבלת עזר מהירה

| קטגוריה | RetCodes | פעולה |
|----------|----------|--------|
| **הצלחה** | 10008, 10009, 10010 | להמשיך כרגיל |
| **Requote** | 10004, 10020 | לנסות שוב מיד |
| **זמני** | 10012, 10021, 10024, 10028, 10029, 10031 | לנסות שוב עם השהיה |
| **אימות** | 10013-10016, 10022, 10030, 10035, 10038 | לתקן פרמטרים |
| **הגבלות** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | לבדוק תנאי מסחר |
| **מגבלות** | 10019, 10033, 10034, 10040 | להקטין נפח/פוזיציות |
| **מצב** | 10023, 10025, 10036, 10039 | לבדוק מצב נוכחי |
| **דחייה** | 10006, 10007, 10041 | לבדוק את הבקשה |
| **טכני** | 10011 | לפנות לתמיכה |

---

## רפרנס קבועים

כל קבועי ה-RetCode מוגדרים ב-`package/MetaRpcMT5/helpers/errors.py`:

```python
# קודי הצלחה
TRADE_RETCODE_SUCCESS = 0           # הצלחה (כללי, לעיתים רחוקות — העדיפו DONE)
TRADE_RETCODE_DONE = 10009          # הבקשה הושלמה בהצלחה
TRADE_RETCODE_DONE_PARTIAL = 10010  # רק חלק מהבקשה הושלם
TRADE_RETCODE_PLACED = 10008        # הוראה הוצבה (הוראה ממתינה הופעלה)

# קודי requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (המחיר השתנה, צריך לנסות שוב)
TRADE_RETCODE_PRICE_CHANGED = 10020 # המחירים השתנו (כמו requote)

# קודי דחיית בקשה
TRADE_RETCODE_REJECT = 10006        # הבקשה נדחתה בשרת
TRADE_RETCODE_CANCEL = 10007        # הבקשה בוטלה על ידי הסוחר
TRADE_RETCODE_INVALID_REQUEST = 10013       # בקשה לא תקינה
TRADE_RETCODE_INVALID_VOLUME = 10014        # נפח לא תקין בבקשה
TRADE_RETCODE_INVALID_PRICE = 10015         # מחיר לא תקין בבקשה
TRADE_RETCODE_INVALID_STOPS = 10016         # stops לא תקינים (SL/TP קרוב מדי למחיר)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # תאריך תפוגת הוראה לא תקין
TRADE_RETCODE_INVALID_FILL = 10030          # סוג מילוי הוראה לא תקין
TRADE_RETCODE_INVALID_ORDER = 10035         # סוג הוראה שגוי או אסור
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # נפח סגירה לא תקין

# כינוי לתאימות לאחור
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# קודי הגבלות מסחר
TRADE_RETCODE_TRADE_DISABLED = 10017    # מסחר מושבת
TRADE_RETCODE_MARKET_CLOSED = 10018     # השוק סגור
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # מסחר אוטומטי מושבת בשרת
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # מסחר אוטומטי מושבת בטרמינל הלקוח
TRADE_RETCODE_ONLY_REAL = 10032         # הפעולה מותרת רק בחשבונות live
TRADE_RETCODE_LONG_ONLY = 10042         # מותרות רק פוזיציות long
TRADE_RETCODE_SHORT_ONLY = 10043        # מותרות רק פוזיציות short
TRADE_RETCODE_CLOSE_ONLY = 10044        # מותרות רק פעולות סגירת פוזיציה
TRADE_RETCODE_FIFO_CLOSE = 10045        # סגירת פוזיציה רק לפי FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # פוזיציות הפוכות אסורות (גידור מושבת)

# קודי מגבלות משאבים
TRADE_RETCODE_NO_MONEY = 10019          # אין מספיק כסף (מרג׳ין לא מספיק)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # מספר ההוראות הממתינות הגיע למגבלה
TRADE_RETCODE_LIMIT_VOLUME = 10034      # נפח ההוראות והפוזיציות הגיע למגבלה
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # מספר הפוזיציות הפתוחות הגיע למגבלה

# קודי בעיות טכניות
TRADE_RETCODE_ERROR = 10011             # שגיאה בעיבוד הבקשה
TRADE_RETCODE_TIMEOUT = 10012           # הבקשה בוטלה בגלל timeout
TRADE_RETCODE_NO_QUOTES = 10021         # אין הצעות מחיר לעיבוד הבקשה
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # בקשות תכופות מדי
TRADE_RETCODE_LOCKED = 10028            # הבקשה נעולה לעיבוד
TRADE_RETCODE_FROZEN = 10029            # הוראה או פוזיציה קפואה
TRADE_RETCODE_NO_CONNECTION = 10031     # אין חיבור לשרת המסחר

# כינויים לתאימות לאחור
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# קודי ניהול מצב
TRADE_RETCODE_ORDER_CHANGED = 10023     # מצב ההוראה השתנה במהלך הבקשה
TRADE_RETCODE_NO_CHANGES = 10025        # אין שינויים בבקשה
TRADE_RETCODE_POSITION_CLOSED = 10036   # פוזיציה עם המזהה שצוין כבר סגורה
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # כבר קיימת הוראת סגירה לפוזיציה
TRADE_RETCODE_REJECT_CANCEL = 10041     # הפעלת הוראה ממתינה נדחתה ובוטלה
```


## תוצאת מסחר לא ידועה (כשל תעבורה)

קריאת מסחר — `order_send`, `order_modify`, `order_close` — עלולה להיכשל ב**שכבת התעבורה** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` או `INTERNAL`) **אחרי שהבקשה אולי כבר הגיעה לטרמינל**. שליחה חוזרת עלולה ליצור עסקה **כפולה**, ולכן ה-SDK **לא** מנסה שוב אוטומטית — הוא מעלה `TradeOutcomeUnknownError`. קריאות שאינן מסחר (קריאה בלבד) עדיין מקבלות ניסיון חוזר/התחברות מחדש בשקיפות.

`TradeOutcomeUnknownError` הוא גם `ApiError` (`error_code` הוא `"TRADE_OUTCOME_UNKNOWN"`) וגם `grpc.aio.AioRpcError` שבו `code()` / `details()` נושאים את סטטוס התעבורה המקורי — כך גם `except ApiError` וגם `except grpc.RpcError` תופסים אותו. המאפיין `operation` מציין איזו קריאה נכשלה.

**לא לשלוח שוב בעיוורון.** ההוראה אולי בוצעה ואולי לא. קודם ליישר מול המצב בפועל (`order_history`, `opened_orders`) ולשלוח מחדש רק אם מאושר שהעסקה לא עברה.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # כשל תעבורה אחרי שהבקשה אולי הגיעה לטרמינל — אל תשלחו שוב.
    # יישרו מול order_history / opened_orders לפני כל ניסיון חוזר.
    print(f"תוצאה לא ידועה עבור {e.operation}: {e.code()} {e.details()}")
```
