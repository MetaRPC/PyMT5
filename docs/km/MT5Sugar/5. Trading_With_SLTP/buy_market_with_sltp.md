# បើកទីតាំង BUY មាន SL/TP (`buy_market_with_sltp`)

> **វិធី Sugar៖** បើកទីតាំង BUY តាមទីផ្សារ ព្រម SL និង TP ក្នុងការហៅតែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ត្រឡប់៖** លេខ ticket របស់ទីតាំង (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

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

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | symbol ជួញដូរ (ប្រើលំនាំដើម បើមិនបញ្ជាក់) |
| `volume` | `float` | ទេ | `0.01` | បរិមាណទីតាំងជា lot |
| `sl` | `Optional[float]` | ទេ | `None` | តម្លៃ SL (តម្លៃដាច់ខាត) |
| `tp` | `Optional[float]` | ទេ | `None` | តម្លៃ TP (តម្លៃដាច់ខាត) |
| `sl_pips` | `Optional[float]` | ទេ | `None` | SL ជា pip (ជំនួស sl) |
| `tp_pips` | `Optional[float]` | ទេ | `None` | TP ជា pip (ជំនួស tp) |
| `comment` | `str` | ទេ | `""` | comment របស់ order (មើលឃើញក្នុង terminal) |
| `magic` | `int` | ទេ | `0` | magic សម្រាប់សម្គាល់ order |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | លេខ ticket របស់ទីតាំង (លេខសម្គាល់តែមួយ) |

**បោះ៖**

- `ValueError` បើមិនបានបញ្ជាក់ symbol ហើយគ្មានលំនាំដើម
- `RuntimeError` បើដំណើរការ order មិនបាន (returned_code != 10009)

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បើកទីតាំង BUY តាម ASK បច្ចុប្បន្ន
- កំណត់ SL និង TP ដោយស្វ័យប្រវត្តិ
- ប្រើបានទាំងតម្លៃដាច់ខាត និង pip
- គណនា SL/TP ពី pip ដោយយក point របស់ symbol

**ឥរិយាបថសំខាន់៖**

- BUY៖ SL ក្រោមតម្លៃចូល TP លើតម្លៃចូល
- ប្រើបានតម្លៃដាច់ខាត (sl, tp) ឬ pip (sl_pips, tp_pips)
- គណនា pip៖ `price ± (pips × point × 10)`
- ទាញព័ត៌មាន symbol បើប្រើ pip
- slippage លំនាំដើម៖ 10 point

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.buy_market_with_sltp()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP prices
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar ទាញ tick បច្ចុប្បន្ន (តម្លៃ ASK)
2. បើមាន sl_pips ឬ tp_pips ទាញព័ត៌មាន symbol យកតម្លៃ point
3. គណនាតម្លៃ SL/TP៖ SL = ask - (pips × point × 10), TP = ask + (pips × point × 10)
4. បង្កើត OrderSendRequest ដែលមានវាល stop_loss និង take_profit
5. ផ្ញើតាម Service → Account → gRPC
6. ត្រឡប់លេខ ticket ពេលជោគជ័យ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:824`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `buy_market_with_sltp()` ពេល៖**

- អ្នកត្រូវគ្រប់គ្រងហានិភ័យតាំងពីចូល (ត្រូវមាន SL/TP)
- អ្នកចង់កំណត់ SL/TP ជា pip (ងាយជាងគណនាតម្លៃ)
- យុទ្ធសាស្ត្រស្វ័យប្រវត្តិ ដែលមានសមាមាត្រហានិភ័យថេរ
- ត្រូវបើកទីតាំងឱ្យមានការការពារភ្លាម

**កុំប្រើពេល៖**

- ចង់ដាក់ SL/TP ពេលក្រោយ (ប្រើ `buy_market()` រួច `modify_position_sltp()`)
- ត្រូវការកែ order ដែលស្មុគស្មាញ
- ដំបូងមិនត្រូវការ SL/TP

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ប្រើ pip (ណែនាំ)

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

# Output:
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### ឧទាហរណ៍ 2៖ ប្រើតម្លៃដាច់ខាត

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

### ឧទាហរណ៍ 3៖ យុទ្ធសាស្ត្រគ្រប់គ្រងហានិភ័យ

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

## កំហុសញឹកញាប់

**កំហុស 1៖ លាយ pip ជាមួយតម្លៃ**
```python
# ERROR: Don't mix sl/tp with sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # Absolute price
    tp_pips=100     # Pips
)
# Both will be used, tp_pips overwrites tp
```

**ដំណោះស្រាយ៖** ប្រើតម្លៃដាច់ខាត ឬ pip មួយយ៉ាង កុំប្រើទាំងពីរ
```python
# Option 1: All pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# Option 2: All absolute
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**កំហុស 2៖ ទិស SL/TP ខុសសម្រាប់ BUY**
```python
# ERROR: SL above entry, TP below entry (backwards!)
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # WRONG: SL above entry
    tp=1.0800   # WRONG: TP below entry
)
# Order will likely fail or trigger immediately
```

**ដំណោះស្រាយ៖** ចងចាំ BUY៖ SL ក្រោម TP លើ
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # Correct: SL below entry (50 pips)
    tp=1.0950   # Correct: TP above entry (100 pips)
)
```

**កំហុស 3៖ SL/TP ជិតតម្លៃចូលពេក**
```python
# ERROR: Broker minimum stop level not respected
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # Too close (broker min is 10 pips)
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**ដំណោះស្រាយ៖** ពិនិត្យកម្រិត stop អប្បបរមារបស់ broker
```python
# Use reasonable SL/TP distances
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # Above broker minimum
    tp_pips=40
)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ សមាមាត្រហានិភ័យ/ផលចំណេញ 1:2 រហ័ស**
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

**គន្លឹះ 2៖ ប្រើ pip ដើម្បីឱ្យហានិភ័យដូចគ្នាគ្រប់ symbol**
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

**គន្លឹះ 3៖ គណនាទឹកប្រាក់ហានិភ័យពិត**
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

## 📚 មើលផងដែរ

- [sell_market_with_sltp](sell_market_with_sltp.md) — បើក SELL មាន SL/TP
- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT មាន SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) — បើក BUY គ្មាន SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — កែ SL/TP ក្រោយពេលបើក
