# פתיחת פוזיציית BUY בשוק (`buy_market`)

> **מתודת Sugar:** פותחת פוזיציית BUY במחיר השוק הנוכחי בקריאה אחת.

**מידע על ה-API:**

* **מתודה:** `sugar.buy_market(symbol, volume, comment, magic)`
* **מחזיר:** מספר כרטיס פוזיציה (`int`)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def buy_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | סמל מסחר (משתמש בברירת המחדל אם לא צוין) |
| `volume` | `float` | לא | `0.01` | נפח פוזיציה בלוטים |
| `comment` | `str` | לא | `""` | הערה להזמנה (נראית במסוף) |
| `magic` | `int` | לא | `0` | מספר magic לזיהוי ההזמנה |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `int` | מספר כרטיס פוזיציה (מזהה ייחודי) |

**חריגות:**

- `ערךError` אם לא צוין סמל ואין ברירת מחדל
- `RuntimeError` אם ביצוע ההזמנה נכשל (returned_code != 10009)

---

## 🏛️ עיקרי הדברים

**מה המתודה עושה:**

- שולפת מחיר ASK נוכחי מהמסוף
- יוצרת בקשת הזמנת שוק BUY
- מבצעת הזמנה עם סובלנות slippage של 10 points
- מחזירה מספר ticket בהצלחה

**התנהגויות עיקריות:**

- BUY = רווח כשהמחיר עולה
- משתמשת במחיר ASK (המחיר הגבוה)
- ברירת מחדל slippage: 10 points
- זורקת חריגה אם ההזמנה נכשלת
- הפוזיציה נפתחת מיד בשוק

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.buy_market()
    ↓ שליפת מחיר
MT5Service.get_symbol_tick()
    ↓ בניית OrderSendRequest
MT5Service.place_order()
    ↓ קריאה ל-
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar שולפת tick נוכחי דרך שכבת Service
2. Sugar בונה OrderSendRequest עם TMT5_ORDER_TYPE_BUY
3. Sugar קוראת ל-Service.place_order() עם הבקשה
4. Service מעבירה ל-Account.order_send()
5. Account שולחת בקשת gRPC למסוף
6. Sugar מאמתת returned_code == 10009 (TRADE_RETCODE_DONE)
7. מחזירה מספר ticket מ-result.order

---

## מתי להשתמש

**כדאי להשתמש ב-`buy_market()` כאשר:**

- מצפים שהמחיר יעלה
- נדרש ביצוע מיידי של הפוזיציה
- לא נדרשים Stop Loss או Take Profit (כניסה פשוטה)
- בניית אסטרטגיות מסחר בסיסיות

**מתי לא להשתמש:**

- נדרשים SL/TP בכניסה (השתמשו ב-`buy_market_with_sltp()`)
- רוצים כניסה במחיר מסוים (השתמשו ב-`buy_limit()` או `buy_stop()`)
- השוק סגור או נזילות נמוכה
- המחיר זז מהר מדי (שקלו הזמנות ממתינות)

---

## 🔗 דוגמאות

### דוגמה 1: פוזיציית BUY בסיסית

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position with default volume (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Position opened: #{ticket}")

# פלט:
# Position opened: #123456789
```

### דוגמה 2: BUY עם פרמטרים מותאמים

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.1 lot BUY position on GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### דוגמה 3: טיפול בשגיאות

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Success! Ticket: {ticket}")

        # Get current balance after trade
        balance = await sugar.get_balance()
        print(f"New balance: ${balance}")

    except RuntimeError as e:
        print(f"Order נכשל: {e}")
        # Handle failure (e.g., insufficient margin, market closed)
```

---

## מלכודות נפוצות

**מלכודת 1: No symbol specified**
```python
# שגיאה: No default symbol set
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Raises ValueError
```

**פתרון:** Always set default or pass symbol explicitly
```python
# Option 1: Set default
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Option 2: Pass explicitly
ticket = await sugar.buy_market(symbol="EURUSD")
```

**מלכודת 2: Insufficient margin**
```python
# שגיאה: Trying to open position larger than account margin allows
try:
    ticket = await sugar.buy_market(volume=10.0)  # Too large
except RuntimeError as e:
    print(e)  # "Order נכשל: code=10019, comment=Insufficient margin"
```

**פתרון:** Check free margin before trading
```python
free_margin = await sugar.get_free_margin()
# Calculate safe volume based on free margin
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**מלכודת 3: Market closed**
```python
# שגיאה: Trying to trade during weekend or holidays
try:
    ticket = await sugar.buy_market()  # Market closed
except RuntimeError as e:
    print(e)  # "Order נכשל: code=10018, comment=Market is closed"
```

**פתרון:** Check market hours or handle gracefully
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Market closed, will retry later")
    else:
        raise
```

---

## טיפים למתקדמים

**טיפ 1: Save ticket for later operations**
```python
# Open position and save ticket
ticket = await sugar.buy_market(volume=0.1)

# Later: close this specific position
await sugar.close_position(ticket)
```

**טיפ 2: השתמשו ב-magic numbers to group trades**
```python
# Strategy 1 trades use magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Strategy 2 trades use magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Close only strategy 1 trades by filtering magic number
```

**טיפ 3: Check price before opening**
```python
# Validate entry price is reasonable
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Only trade if spread is reasonable
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread too wide: {spread}")
```

---

## 📚 ראו גם

- [sell_market](sell_market.md) — פתיחת SELL position at market
- [buy_limit](buy_limit.md) — הגשת BUY LIMIT pending order
- [buy_stop](buy_stop.md) — הגשת BUY STOP pending order
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — פתיחת BUY with SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — סגירת position by ticket