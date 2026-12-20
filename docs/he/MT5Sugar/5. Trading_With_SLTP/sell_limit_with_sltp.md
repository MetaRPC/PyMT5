# הגשת SELL LIMIT עם SL/TP (`sell_limit_with_sltp`)

> **מתודת Sugar:** מגישה הזמנת SELL LIMIT ממתינה עם Stop Loss ו-Take Profit.

**מידע על ה-API:**

* **מתודה:** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **מחזיר:** מספר כרטיס הזמנה (`int`)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def sell_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `price` | `float` | כן | `0.0` | Limit price (must be ABOVE current BID) |
| `sl` | `Optional[float]` | לא | `None` | מחיר Stop Loss (מחיר מוחלט) |
| `tp` | `Optional[float]` | לא | `None` | מחיר Take Profit (מחיר מוחלט) |
| `sl_pips` | `Optional[float]` | לא | `None` | Stop Loss ב-pips מהכניסה (חלופה ל-sl) |
| `tp_pips` | `Optional[float]` | לא | `None` | Take Profit ב-pips מהכניסה (חלופה ל-tp) |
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

- Places SELL LIMIT order above current price
- Sets SL/TP on the pending order
- When order fills, SL/TP automatically active
- Supports both absolute prices and pips from entry

**התנהגויות עיקריות:**

- SELL LIMIT price must be ABOVE current BID
- SL/TP calculated from entry price (not current price)
- SELL: SL above entry, TP below entry
- Pips calculation uses entry price as reference
- Order stays pending until price reached

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.sell_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ בניית OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ קריאה ל-
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar validates entry price parameter
2. If sl_pips or tp_pips provided, fetches symbol info for point value
3. Calculates SL/TP from entry price: SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. Builds OrderSendRequest with TMT5_ORDER_TYPE_SELL_LIMIT and SL/TP
5. Sends order through Service → Account → gRPC
6. Returns order ticket, order stays pending

---

## מתי להשתמש

**כדאי להשתמש ב-`sell_limit_with_sltp()` כאשר:**

- Want to sell at higher price with automatic risk management
- Planning entry with predefined SL/TP
- Sell the rally strategy with protection
- Setting up orders before market moves

**מתי לא להשתמש:**

- Need immediate entry (use `sell_market_with_sltp()`)
- Want to modify SL/TP after order fills
- Price may never reach limit level

---

## 🔗 דוגמאות

### דוגמה 1: Sell Rally with Pips Protection

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current BID: 1.0850
    # Place SELL LIMIT at 1.0870 with SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips above 1.0870 entry
        tp_pips=100,  # 100 pips below 1.0870 entry
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT order: #{ticket} at 1.0870")
    print(f"When filled: SL=1.0920, TP=1.0770")
```

### דוגמה 2: Resistance Level Entry

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Resistance at 1.0900
    resistance = 1.0900

    # Place SELL LIMIT at resistance with absolute SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Resistance rejection"
    )

    print(f"Order at resistance {resistance}: #{ticket}")
```

### דוגמה 3: Profit Target Ladder

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open SELL position first
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Then place SELL LIMIT orders as profit targets
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Profit target #{ticket} at {entry}")
```

---

## מלכודות נפוצות

**מלכודת 1: Entry price below current BID**
```python
# שגיאה: SELL LIMIT must be ABOVE current price
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Below current BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order נכשל: Invalid price"
```

**פתרון:** Ensure limit price above current BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (above)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**מלכודת 2: Wrong SL/TP direction for SELL**
```python
# שגיאה: SL below entry, TP above entry (backwards!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # שגוי: Below entry
    tp=1.0900   # שגוי: Above entry
)
```

**פתרון:** SELL = SL above, TP below
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Above entry (1.0920)
    tp=entry - 0.0100   # Below entry (1.0770)
)
```

**מלכודת 3: Calculating from current price instead of entry**
```python
# לא נכון: SL/TP relative to current, not entry
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # שגוי: From current (1.0900)
    tp=bid - 0.0100   # שגוי: From current (1.0750)
)
# When order fills at 1.0870, SL is only 30 pips away!
```

**פתרון:** השתמשו ב-pips or calculate from entry price
```python
entry = 1.0870

# Option 1: Use pips (automatic)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips from entry
    tp_pips=100   # 100 pips from entry
)

# Option 2: Calculate from entry
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # From entry
    tp=entry - 0.0100   # From entry
)
```

---

## טיפים למתקדמים

**טיפ 1: Pre-place orders at key levels**
```python
# Place orders before market reaches resistance
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Placed {len(tickets)} resistance orders")
```

**טיפ 2: Dynamic SL based on entry distance**
```python
# Tighter SL for closer targets
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Close target = tight SL
    (1.0880, 40),  # Medium target = medium SL
    (1.0900, 50)   # Far target = wider SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**טיפ 3: Combine with position scaling**
```python
# Open small position, add more with limits
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Add more if price rallies to resistance
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips above
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initial: #{initial}, Add-on: #{add_on}")
```

---

## 📚 ראו גם

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT with SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) - SELL at market with SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - SELL LIMIT without SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modify SL/TP after fill