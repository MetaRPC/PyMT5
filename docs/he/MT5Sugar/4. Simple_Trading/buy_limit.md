# הגשת הזמנת BUY LIMIT (`buy_limit`)

> **מתודת Sugar:** מגישה הזמנת BUY LIMIT לקנייה מתחת למחיר הנוכחי.

**מידע על ה-API:**

* **מתודה:** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **מחזיר:** מספר כרטיס הזמנה (`int`)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def buy_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 פרמטרי קלט

| פרמטר | סוג | חובה | ברירת מחדל | תיאור |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | לא | `None` | סמל מסחר (משתמש בברירת המחדל אם לא צוין) |
| `volume` | `float` | לא | `0.01` | Order volume in lots |
| `price` | `float` | כן | `0.0` | Limit price (must be BELOW current ASK) |
| `comment` | `str` | לא | `""` | הערה להזמנה (נראית במסוף) |
| `magic` | `int` | לא | `0` | מספר magic לזיהוי ההזמנה |

---

## ערך מוחזר

| סוג | תיאור |
|------|-------------|
| `int` | מספר כרטיס הזמנה (מזהה ייחודי) |

**חריגות:**

- `ערךError` אם לא צוין סמל ואין ברירת מחדל
- `RuntimeError` if order placement fails (returned_code != 10009)

---

## 🏛️ עיקרי הדברים

**מה המתודה עושה:**

- Creates pending BUY LIMIT order
- Order triggers when ASK price falls to specified level
- Automatically converts to BUY position when triggered
- Order remains pending until triggered or cancelled

**התנהגויות עיקריות:**

- BUY LIMIT price must be BELOW current ASK
- Order executes only at specified price or better
- Used to buy at lower price (buy the dip)
- Does not use slippage (limit order fills at exact price)

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.buy_limit()
    ↓ בניית OrderSendRequest
MT5Service.place_order()
    ↓ קריאה ל-
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar builds OrderSendRequest with TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar calls Service.place_order() with request
3. Service forwards to Account.order_send()
4. Account שולחת בקשת gRPC למסוף
5. Sugar validates returned_code == 10009 (TRADE_RETCODE_DONE)
6. Returns order ticket from result.order
7. Order stays pending in terminal until price reached

---

## מתי להשתמש

**כדאי להשתמש ב-`buy_limit()` כאשר:**

- Want to buy at lower price (wait for pullback)
- Planning entry before price reaches level
- Avoid paying spread on immediate execution
- Implementing buy the dip strategy

**מתי לא להשתמש:**

- Need immediate position (use `buy_market()`)
- Want to buy above current price (use `buy_stop()`)
- Price may never reach limit level (consider market order)

---

## 🔗 דוגמאות

### דוגמה 1: Basic Buy Limit Order

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current ASK: 1.0850
    # Place BUY LIMIT at 1.0840 (below current price)
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT order placed: #{ticket}")

# פלט:
# BUY LIMIT order placed: #123456791
```

### דוגמה 2: Multiple Limit Orders (Grid Trading)

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current price: 1.0850
    # Place BUY LIMIT orders at multiple levels
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"Order #{ticket} at {price}")

    print(f"Total orders placed: {len(tickets)}")
```

### דוגמה 3: Conditional Limit Order

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get current price
    ask = await sugar.get_ask()

    # Place limit 20 pips below current price
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 20 pips below

    # Ensure price is reasonable
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT set at {limit_price}")
    else:
        print("Invalid limit price calculated")
```

---

## מלכודות נפוצות

**מלכודת 1: Price above current ASK**
```python
# שגיאה: BUY LIMIT must be BELOW current price
# Current ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order נכשל: Invalid price for BUY LIMIT"
```

**פתרון:** Ensure limit price is below current ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (below current)
ticket = await sugar.buy_limit(price=limit_price)
```

**מלכודת 2: Wrong price format**
```python
# שגיאה: Using pips instead of price
ticket = await sugar.buy_limit(price=20)  # שגוי: 20 is not a price
```

**פתרון:** השתמשו ב-actual price, not pips
```python
# Get current price first
ask = await sugar.get_ask()  # 1.0850

# Calculate target price
target = ask - 0.0020  # 20 pips below for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## טיפים למתקדמים

**טיפ 1: השתמשו ב-symbol digits for price precision**
```python
# Ensure price has correct decimal places
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Round limit price to symbol digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**טיפ 2: Monitor pending orders**
```python
# Place limit order
ticket = await sugar.buy_limit(price=1.0840)

# Check if order is still pending or filled
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"Order {ticket} still pending")
        break
else:
    print(f"Order {ticket} filled (became position)")
```

**טיפ 3: Combine with Stop Loss**
```python
# Place limit order, then modify with SL once filled
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# Wait for order to fill (becomes position)
# Then add stop loss
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips SL
    )
except ValueError:
    print("Order not yet filled")
```

---

## 📚 ראו גם

- [sell_limit](sell_limit.md) — הגשת SELL LIMIT pending order
- [buy_stop](buy_stop.md) — הגשת BUY STOP pending order
- [buy_market](buy_market.md) — פתיחת BUY position immediately
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - BUY LIMIT with SL/TP