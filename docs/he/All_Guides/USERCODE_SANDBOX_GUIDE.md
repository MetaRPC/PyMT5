# מדריך ארגז החול לקוד משתמש

## מה זה?

זה **ארגז החול שלכם** לכתיבת קוד מסחר MT5 מותאם ב-Python. החיבור כבר מוגדר — רק להוסיף את לוגיקת המסחר!

## 🏁 התחלה מהירה

1. **ה-case כבר פעיל ב-main.py**
   - לפתוח `examples/main.py`
   - Case "17" לארגז החול מוכן לשימוש

2. **לפתוח `examples/5_usercode/17_usercode.py`**
   - לכתוב קוד או להסיר הערות מדוגמאות

3. **להריץ:**
   ```bash
   cd examples
   python main.py usercode
   ```

זהו. הקוד רץ עם חיבור MT5 מלא.

## איך להשתמש

### אפשרות 1: להפעיל דוגמאות מוכנות

הקובץ כולל 5 דוגמאות מוכנות:

```python
# Example 1: Get account balance (Sugar - easiest)
# balance = await sugar.get_balance()
# print(f"Balance: {balance:.2f}")
```

פשוט מסירים את ה-`#`!

### אפשרות 2: קוד משלכם

להוסיף לוגיקה בין הסימנים:

```python
# =================================================================
# YOUR CODE HERE
# =================================================================

# Your trading strategy here...

# TODO: Write your trading logic here
```

## פקודות הרצה

```bash
# מתוך תיקיית examples
python main.py usercode
python main.py 17
python main.py user
python main.py sandbox
```

## מה כבר מוגדר

+ **Connection** — טרמינל MT5 מחובר דרך gRPC

+ **Configuration** — נטען מ-`examples/0_common/settings.json`

+ **account** — לקוח gRPC ברמה נמוכה (MT5Account)

+ **service** — עטיפה בינונית (MT5Service)

+ **sugar** — Sugar API ברמה גבוהה (MT5Sugar)

+ **async/await** — כל המתודות אסינכרוניות

## 🧩 אפשר לערבב רמות API?

**כן!** אפשר להשתמש בכל שלוש הרמות באותו קובץ:

```python
# Low-level (direct gRPC protobuf)
summary = await account.account_summary()
balance_pb = summary.account_balance

# Mid-level (MT5Service)
account_info = await service.get_account_summary()
balance_svc = account_info.balance

# High-level (MT5Sugar)
balance_sugar = await sugar.get_balance()
```

שלוש המשתנים זמינים במקביל:

- `account` — שליטה מלאה (gRPC protobuf)
- `service` — מתודות נוחות (שכבת Service)
- `sugar` — השימוש הפשוט ביותר (Sugar API)

## עזר מהיר

### מידע חשבון

```python
# Sugar API (הכי קל)
balance = await sugar.get_balance()
print(f"Balance: {balance:.2f}")

# Service API (יותר פרטים)
account_info = await service.get_account_summary()
print(f"Balance: {account_info.balance:.2f} {account_info.currency}")
print(f"Equity:  {account_info.equity:.2f}")

# Account API (שליטה מלאה)
summary = await account.account_summary()
print(f"Balance: {summary.account_balance:.2f}")
```

### מחיר נוכחי

```python
# Sugar API
bid = await sugar.get_bid("EURUSD")
ask = await sugar.get_ask("EURUSD")
print(f"EURUSD: Bid={bid:.5f}, Ask={ask:.5f}")

# Service API
tick = await service.get_symbol_tick("EURUSD")
print(f"EURUSD Bid: {tick.bid:.5f}, Ask: {tick.ask:.5f}")
```

### פתיחת הוראת שוק

```python
# Sugar API (הכי קל)
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Order failed: {e}")

# עם SL/TP ב-pips
ticket = await sugar.buy_market_with_pips("EURUSD", 0.01, sl_pips=20, tp_pips=30)

# גודל פוזיציה לפי סיכון (2% עם SL של 50 pip)
lot_size = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=50)
ticket = await sugar.buy_market_with_pips("EURUSD", lot_size, sl_pips=50, tp_pips=100)
```

### הוראה ממתינה

```python
# Buy Limit עם מחיר מוחלט ו-SL/TP ב-pips
ticket = await sugar.buy_limit_with_sltp("EURUSD", 0.01, price=1.0850,
                                          sl_pips=20, tp_pips=30)

# Buy Stop עם מחיר מוחלט
ticket = await sugar.buy_stop("EURUSD", 0.01, price=1.0950)

# Sell Limit עם מחיר מוחלט ו-SL/TP
ticket = await sugar.sell_limit_with_sltp("EURUSD", 0.01, price=1.1050,
                                           sl=1.1070, tp=1.1030)
```

### פוזיציות פתוחות

```python
# Sugar API
positions = await sugar.get_open_positions()
print(f"Open positions: {len(positions)}")
for pos in positions:
    print(f"  #{pos.ticket} {pos.symbol} {pos.volume:.2f} lot, "
          f"Profit: {pos.profit:.2f}")

# Service API עם סינון
opened_data = await service.get_opened_orders()
positions = opened_data.position_infos
```

### סגירת פוזיציות

```python
# סגירת פוזיציה ספציפית
await sugar.close_position(ticket)

# סגירת כל הפוזיציות לסימבול
await sugar.close_all_positions("EURUSD")

# סגירת הכל (כל הסימבולים)
await sugar.close_all_positions()
```

### שינוי פוזיציה

```python
# שינוי SL/TP
await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)

# רק Stop Loss
await sugar.modify_position_sl(ticket, sl=1.0850)

# רק Take Profit
await sugar.modify_position_tp(ticket, tp=1.0950)
```

### חישוב גודל פוזיציה

```python
# לפי סיכון
volume = await sugar.calculate_position_size("EURUSD", risk_percent=2.0, sl_pips=20)
print(f"Volume for 2% risk with 20 pip SL: {volume:.2f} lot")

# ואז שימוש בנפח המחושב
ticket = await sugar.buy_market("EURUSD", volume)
```

## Return Codes (RetCodes)

**תמיד לבדוק `returned_code` אחרי פעולות מסחר!**

```python
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

# בניית בקשה
request = OrderSendRequest(
    symbol="EURUSD",
    volume=0.01,
    operation=pb_trading.TMT5_ORDER_TYPE_BUY,
    price=0.0,  # Market order (price will be filled by broker)
    # ... other fields
)

result = await service.place_order(request)

# בדיקת RetCode
if result.returned_code == 10009:  # Success for market orders
    print(f"[OK] Order opened: #{result.order}")
elif result.returned_code == 10008:  # Success for pending orders
    print(f"[OK] Pending order placed: #{result.order}")
else:
    print(f"[X] Order failed: {result.comment} (code {result.returned_code})")
```

**RetCodes נפוצים:**

- `10009` — הוראת שוק בוצעה בהצלחה
- `10008` — הוראה ממתינה הוצבה בהצלחה
- `10019` — אין מספיק כסף (מרג׳ין)
- `10016` — stops לא תקינים (SL/TP קרוב מדי למחיר)
- `10018` — השוק סגור

רשימה מלאה: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)

## ℹ️ טיפול בשגיאות

ב-PyMT5 משתמשים ב-exceptions של Python:

### 1. שגיאות חיבור/רשת

```python
try:
    result = await service.place_order(request)
except Exception as e:
    print(f"Connection or network error: {e}")
    return
```

### 2. שגיאות מסחר (RetCode)

```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade rejected: {result.comment}")
```

**לבדוק את שניהם!**

### תבנית מומלצת:

```python
try:
    result = await service.place_order(request)

    if result.returned_code == 10009:
        print(f"[OK] Success: Order #{result.order}")
    else:
        print(f"[X] Failed: {result.comment} (code: {result.returned_code})")

except Exception as e:
    print(f"[X] Error: {e}")
```

## 📝 תיעוד

- [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) — רפרנס API מלא (43 מתודות)
- [MT5Service Overview](../MT5Service/MT5Service.Overview.md) — שכבת ביניים (37 מתודות)
- [MT5Sugar Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — Sugar API (62 מתודות + 7 properties)
- [מדריך ENUM](ENUMS_USAGE_REFERENCE.md) — כל ה-ENUM במקום אחד

## 🔑 הגדרות

הדוגמאות קוראות הגדרות מ-`examples/0_common/settings.json` דרך `load_settings()` — אין שכבת `.env` בפרויקט.

```json
{
  "user": 591129415,
  "password": "YourPassword",
  "grpc_server": "mt5.mrpc.pro:443",
  "mt_cluster": "MetaQuotes-Demo",
  "test_symbol": "EURUSD",
  "test_volume": 0.01,
  "api_key": "TRIAL"
}
```

חובה: `user`, `password`, `grpc_server`, `mt_cluster`, `test_symbol`. `api_key` אופציונלי — נופל ל-`MRPC_API_KEY` ואז ל-`"TRIAL"`.

ראו [`demo_helpers.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/0_common/demo_helpers.py) לטעינה.

## טיפים

1. **להתחיל פשוט** — דוגמה אחת בכל פעם

2. **Sugar API** — מתודות כמו `buy_market_with_pips()` ו-`calculate_position_size()` קלות יותר מהרמה הנמוכה

3. **לבדוק returned_code** — לאמת פעולות מסחר (10009 = הצלחה)

4. **דמו קודם** — לוודא שעובדים על חשבון דמו

5. **לקרוא תיעוד** — [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) מסביר את כל קודי השגיאה

6. **async/await** — כל המתודות אסינכרוניות

7. **Type hints** — autocomplete ב-IDE

8. **דוגמאות** — תיקיית `examples/` עם 15+ דוגמאות עובדות

## טעויות נפוצות

[X] **שכחתם await**
```python
balance = sugar.get_balance()  # DON'T forget await!
```

[+] **תמיד עם await**
```python
balance = await sugar.get_balance()
```

[X] **בלי try/except**
```python
ticket = await sugar.buy_market("EURUSD", 0.01)  # No try/except!
```

[+] **לטפל בשגיאות**
```python
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"Order opened: #{ticket}")
except Exception as e:
    print(f"Error: {e}")
```

[X] **בלי בדיקת returned_code**
```python
result = await service.place_order(request)
# Assuming it's success!
```

[+] **לבדוק returned_code במסחר**
```python
result = await service.place_order(request)
if result.returned_code != 10009:
    print(f"Trade failed: {result.comment}")
    return
```

## עזרה נוספת

- **טיפוסי protobuf**: תיקיית `package/MetaRpcMT5/`
- **קודי שגיאה**: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- **דוגמאות**: תיקיית `examples/`
- **תיעוד API**: תיקיית `docs/`

## דוגמה: אסטרטגיה שלמה

דוגמה עם טיפול בשגיאות נכון:

```python
async def run_user_code():
    """פונקציית ארגז החול — הקוד שלכם כאן!"""

    try:
        # Load configuration
        config = load_settings()
    except Exception as e:
        print(f"Config error: {e}")
        return

    try:
        # Connect to MT5
        account = await create_and_connect_mt5(config)
    except Exception as e:
        print(f"Connection error: {e}")
        return

    # Create service and sugar wrappers
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config.get('test_symbol', 'EURUSD'))

    # Get account information
    try:
        balance = await sugar.get_balance()
        print(f"Balance: {balance:.2f}")
    except Exception as e:
        print(f"Balance error: {e}")
        return

    # Calculate position size based on risk (1% with 50 pip SL)
    try:
        volume = await sugar.calculate_position_size("EURUSD",
                                                      risk_percent=1.0,
                                                      sl_pips=50)
    except Exception as e:
        print(f"Position size error: {e}")
        return

    # Open position with calculated volume
    try:
        ticket = await sugar.buy_market_with_pips("EURUSD", volume,
                                                   sl_pips=50, tp_pips=100)
        print(f"[OK] Position opened: #{ticket} with {volume:.2f} lot")
    except Exception as e:
        print(f"Order error: {e}")
        return

    print("Strategy execution completed!")


if __name__ == "__main__":
    asyncio.run(run_user_code())
```

**מסחר מוצלח!**