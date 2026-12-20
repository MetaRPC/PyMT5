# פתיחת BUY עם SL/TP (`buy_market_with_sltp`)

> **מתודת Sugar:** פותחת פוזיציית BUY בשוק עם Stop Loss ו-Take Profit בקריאה אחת.

**מידע על ה-API:**

* **מתודה:** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **מחזיר:** מספר כרטיס פוזיציה (`int`)
* **שכבה:** HIGH (MT5Sugar)

---

## חתימת המתודה

```python
async def buy_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | לא | `0.01` | נפח פוזיציה בלוטים |
| `sl` | `Optional[float]` | לא | `None` | מחיר Stop Loss (מחיר מוחלט) |
| `tp` | `Optional[float]` | לא | `None` | מחיר Take Profit (מחיר מוחלט) |
| `sl_pips` | `Optional[float]` | לא | `None` | Stop Loss ב-pips (חלופה ל-sl) |
| `tp_pips` | `Optional[float]` | לא | `None` | Take Profit ב-pips (חלופה ל-tp) |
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

- Opens BUY position at current ASK price
- Sets Stop Loss and Take Profit automatically
- Supports both absolute prices and pips notation
- Calculates SL/TP from pips using symbol point value

**התנהגויות עיקריות:**

- BUY: SL below entry, TP above entry
- Can use absolute prices (sl, tp) OR pips (sl_pips, tp_pips)
- Pips calculation: `price ± (pips × point × 10)`
- Fetches symbol info if pips used
- ברירת מחדל slippage: 10 points

---

## ⚡ מאחורי הקלעים

```
MT5Sugar.buy_market_with_sltp()
    ↓ שליפת מחיר
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ בניית OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ קריאה ל-
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ מסוף MT5
```

**שרשרת הקריאות:**

1. Sugar fetches current tick (ASK price)
2. If sl_pips or tp_pips provided, fetches symbol info for point value
3. Calculates SL/TP prices: SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. Builds OrderSendRequest with stop_loss and take_profit fields
5. Sends order through Service → Account → gRPC
6. Returns ticket number on success

---

## מתי להשתמש

**כדאי להשתמש ב-`buy_market_with_sltp()` כאשר:**

- Need risk management from entry (SL/TP required)
- Want to set SL/TP in pips (easier than calculating prices)
- Implementing automated strategies with fixed risk/reward
- Need position opened with protection immediately

**מתי לא להשתמש:**

- Want to add SL/TP later (use `buy_market()` then `modify_position_sltp()`)
- Need complex order modification logic
- SL/TP not required initially

---

## 🔗 דוגמאות

### דוגמה 1: Using Pips (Recommended)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY with 50 pips SL and 100 pips TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips below entry
        tp_pips=100,  # Take Profit 100 pips above entry
        comment="1:2 risk/reward"
    )

    print(f"BUY position opened: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# פלט:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### דוגמה 2: Using Absolute Prices

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get current price
    ask = await sugar.get_ask()  # 1.0850

    # Open BUY with specific SL/TP prices
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950,  # Take Profit at 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY at {ask}")
    print(f"SL: 1.0800, TP: 1.0950")
```

### דוגמה 3: ניהול סיכון Strategy

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Fixed risk: 1% account balance
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 1% risk

    # Calculate volume based on 50 pip SL
    # For EURUSD: 1 pip = $1 per 0.1 lot
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # Simplified

    # Open with 1:2 risk/reward
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 2x reward
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"Position: #{ticket}")
    print(f"Risk: ${risk_amount:.2f} (1% of ${balance})")
    print(f"Volume: {volume:.2f} lots")
```

---

## מלכודות נפוצות

**מלכודת 1: Mixing pips and prices**
```python
# שגיאה: Don't mix sl/tp with sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute price
    tp_pips=100     # Pips
)
# Both will be used, tp_pips overwrites tp
```

**פתרון:** השתמשו ב-either absolute OR pips, not both
```python
# Option 1: All pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Option 2: All absolute
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**מלכודת 2: Wrong SL/TP direction for BUY**
```python
# שגיאה: SL above entry, TP below entry (backwards!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # שגוי: SL above entry
    tp=1.0800   # שגוי: TP below entry
)
# Order will likely fail or trigger immediately
```

**פתרון:** Remember BUY: SL below, TP above
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correct: SL below entry (50 pips)
    tp=1.0950   # Correct: TP above entry (100 pips)
)
```

**מלכודת 3: SL/TP too close to entry**
```python
# שגיאה: Broker minimum stop level not respected
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Too close (broker min is 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order נכשל: Invalid stops"
```

**פתרון:** Check broker's minimum stop level
```python
# Use reasonable SL/TP distances
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Above broker minimum
    tp_pips=40
)
```

---

## טיפים למתקדמים

**טיפ 1: Quick 1:2 risk/reward ratio**
```python
# Set TP to 2x SL for 1:2 R/R
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**טיפ 2: השתמשו ב-pips for consistent risk across symbols**
```python
# Same pip values work across different symbols
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} position: #{ticket}")
```

**טיפ 3: Calculate actual risk amount**
```python
# Check actual dollar risk before trading
sl_pips = 50
volume = 0.1

# For EURUSD: 1 pip ≈ $1 per 0.1 lot
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"Risk: ${risk_dollars} for {volume} lots with {sl_pips} pip SL")

if risk_dollars <= 100:  # Max risk check
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 ראו גם

- [sell_market_with_sltp](sell_market_with_sltp.md) — פתיחת SELL with SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - BUY LIMIT with SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — פתיחת BUY without SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - Modify SL/TP after opening