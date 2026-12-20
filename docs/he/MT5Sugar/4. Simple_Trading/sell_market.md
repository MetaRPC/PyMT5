# פתיחת פוזיציית SELL בשוק (`sell_market`)

> **מתודת Sugar:** פותחת פוזיציית SELL במחיר השוק הנוכחי בקריאה אחת.

**מידע על ה-API:**

* **מתודה:** `sugar.sell_market(symbol, volume, comment, magic)`
* **מחזיר:** מספר כרטיס פוזיציה (`int`)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def sell_market(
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

- שולפת מחיר BID נוכחי מהמסוף
- יוצרת בקשת הזמנת שוק SELL
- מבצעת הזמנה עם סובלנות slippage של 10 points
- מחזירה מספר ticket בהצלחה

**התנהגויות עיקריות:**

- SELL = רווח כשהמחיר יורד
- משתמשת במחיר BID (המחיר הנמוך)
- ברירת מחדל slippage: 10 points
- זורקת חריגה אם ההזמנה נכשלת
- הפוזיציה נפתחת מיד בשוק

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.sell_market()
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
2. Sugar בונה OrderSendRequest עם TMT5_ORDER_TYPE_SELL
3. Sugar קוראת ל-Service.place_order() עם הבקשה
4. Service מעבירה ל-Account.order_send()
5. Account שולחת בקשת gRPC למסוף
6. Sugar מאמתת returned_code == 10009 (TRADE_RETCODE_DONE)
7. מחזירה מספר ticket מ-result.order

---

## מתי להשתמש

**כדאי להשתמש ב-`sell_market()` כאשר:**

- מצפים שהמחיר יירד
- נדרש ביצוע מיידי של הפוזיציה
- לא נדרשים Stop Loss או Take Profit (כניסה פשוטה)
- בניית אסטרטגיות מסחר בסיסיות

**מתי לא להשתמש:**

- נדרשים SL/TP בכניסה (השתמשו ב-`sell_market_with_sltp()`)
- רוצים כניסה במחיר מסוים (השתמשו ב-`sell_limit()` או `sell_stop()`)
- השוק סגור או נזילות נמוכה
- המחיר זז מהר מדי (שקלו הזמנות ממתינות)

---

## 🔗 דוגמאות

### דוגמה 1: Basic SELL Position

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open SELL position with default volume (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Position opened: #{ticket}")

# פלט:
# Position opened: #123456790
```

### דוגמה 2: SELL עם פרמטרים מותאמים

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.1 lot SELL position on GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### דוגמה 3: Hedging Strategy (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Open opposite positions to hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge opened: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Monitor and close profitable side later
        balance = await sugar.get_balance()
        print(f"יתרה: ${balance}")

    except RuntimeError as e:
        print(f"Hedging נכשל: {e}")
```

---

## מלכודות נפוצות

**מלכודת 1: Confusing BUY and SELL**
```python
# לא נכון: Thinking SELL means "sell to close" a position
# SELL opens NEW position that profits from price falling
ticket = await sugar.sell_market()  # Opens new SELL position

# To close position, use close_position() instead
await sugar.close_position(ticket)
```

**פתרון:** Remember SELL = open short position
```python
# Open short (SELL) position
sell_ticket = await sugar.sell_market()  # Profit if price drops

# Close that position
await sugar.close_position(sell_ticket)
```

**מלכודת 2: Using ASK instead of BID mentally**
```python
# SELL uses BID price (lower)
# If current prices: BID=1.08430, ASK=1.08445
# SELL opens at 1.08430 (BID)
# Profit if price falls below 1.08430
```

**פתרון:** Remember: SELL uses BID, BUY uses ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL opens at BID
sell_ticket = await sugar.sell_market()  # Opens at 1.08430
```

**מלכודת 3: Wrong expectations about profit direction**
```python
# לא נכון: Expecting profit when price rises
ticket = await sugar.sell_market()
# Price goes from 1.0843 → 1.0850
# Result: LOSS (not profit)

# נכון: Profit when price falls
ticket = await sugar.sell_market()
# Price goes from 1.0843 → 1.0835
# Result: PROFIT
```

---

## טיפים למתקדמים

**טיפ 1: Check trend before SELL**
```python
# Simple moving average crossover for trend
current_price = await sugar.get_bid()

# SELL when price is below moving average (downtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**טיפ 2: Combine with position monitoring**
```python
import asyncio

# Open SELL and monitor profit
ticket = await sugar.sell_market(volume=0.1)

# Poll the position's profit until the target is reached
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position no longer open
    print(f"Current profit: ${pos.profit:.2f}")

    # Close if profit target reached
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**טיפ 3: השתמשו ב-spread check before SELL**
```python
# Ensure tight spread before selling
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread too wide for SELL: {spread}")
```

---

## 📚 ראו גם

- [buy_market](buy_market.md) — פתיחת BUY position at market
- [sell_limit](sell_limit.md) — הגשת SELL LIMIT pending order
- [sell_stop](sell_stop.md) — הגשת SELL STOP pending order
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — פתיחת SELL with SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — סגירת position by ticket