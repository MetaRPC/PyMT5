# បើកទីតាំង SELL មាន SL/TP (`sell_market_with_sltp`)

> **វិធី Sugar៖** បើកទីតាំង SELL តាមទីផ្សារ ព្រម SL និង TP ក្នុងការហៅតែមួយ។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ត្រឡប់៖** លេខ ticket របស់ទីតាំង (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def sell_market_with_sltp(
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

- បើកទីតាំង SELL តាម BID បច្ចុប្បន្ន
- កំណត់ SL និង TP ដោយស្វ័យប្រវត្តិ
- ប្រើបានទាំងតម្លៃដាច់ខាត និង pip
- គណនា SL/TP ពី pip ដោយយក point របស់ symbol

**ឥរិយាបថសំខាន់៖**

- SELL៖ SL លើតម្លៃចូល TP ក្រោមតម្លៃចូល
- ប្រើបានតម្លៃដាច់ខាត (sl, tp) ឬ pip (sl_pips, tp_pips)
- គណនា pip៖ SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
- ទាញព័ត៌មាន symbol បើប្រើ pip
- slippage លំនាំដើម៖ 10 point

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.sell_market_with_sltp()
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

1. ស្រទាប់ Sugar ទាញ tick បច្ចុប្បន្ន (តម្លៃ BID)
2. បើមាន sl_pips ឬ tp_pips ទាញព័ត៌មាន symbol យកតម្លៃ point
3. គណនាតម្លៃ SL/TP៖ SL = bid + (pips × point × 10), TP = bid - (pips × point × 10)
4. បង្កើត OrderSendRequest ដែលមានវាល stop_loss និង take_profit
5. ផ្ញើតាម Service → Account → gRPC
6. ត្រឡប់លេខ ticket ពេលជោគជ័យ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:903`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `sell_market_with_sltp()` ពេល៖**

- អ្នកត្រូវគ្រប់គ្រងហានិភ័យតាំងពីចូល (ត្រូវមាន SL/TP)
- អ្នកចង់កំណត់ SL/TP ជា pip (ងាយជាងគណនាតម្លៃ)
- យុទ្ធសាស្ត្រស្វ័យប្រវត្តិ ដែលមានសមាមាត្រហានិភ័យថេរ
- រំពឹងតម្លៃធ្លាក់ ហើយហានិភ័យកំណត់ច្បាស់

**កុំប្រើពេល៖**

- ចង់ដាក់ SL/TP ពេលក្រោយ (ប្រើ `sell_market()` រួច `modify_position_sltp()`)
- ត្រូវការកែ order ដែលស្មុគស្មាញ
- ដំបូងមិនត្រូវការ SL/TP

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ប្រើ pip (ណែនាំ)

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open SELL with 50 pips SL and 100 pips TP
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Stop Loss 50 pips above entry
        tp_pips=100,  # Take Profit 100 pips below entry
        comment="1:2 risk/reward"
    )

    print(f"SELL position opened: #{ticket}")
    print(f"SL: 50 pips, TP: 100 pips (1:2 R/R)")

# Output:
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### ឧទាហរណ៍ 2៖ ប្រើតម្លៃដាច់ខាត

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get current price
    bid = await sugar.get_bid()  # 1.0850

    # Open SELL with specific SL/TP prices
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss at 1.0900 (above entry)
        tp=1.0750,  # Take Profit at 1.0750 (below entry)
        comment="Resistance/Support levels"
    )

    print(f"SELL at {bid}")
    print(f"SL: 1.0900, TP: 1.0750")
```

### ឧទាហរណ៍ 3៖ យុទ្ធសាស្ត្រទិសចុះ

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Check if in downtrend (simplified)
    bid = await sugar.get_bid()

    # Open SELL expecting continuation
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # Tight stop
        tp_pips=120,  # 3x reward
        comment="Downtrend continuation"
    )

    print(f"SELL position: #{ticket}")
    print(f"Risk/Reward: 1:3")

    # Monitor position
    floating_profit = await sugar.get_floating_profit()
    print(f"Current P&L: ${floating_profit:.2f}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ទិស SL/TP ខុសសម្រាប់ SELL**
```python
# ERROR: SL below entry, TP above entry (backwards!)
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # WRONG: SL below entry
    tp=1.0900   # WRONG: TP above entry
)
# Order will likely fail or trigger immediately
```

**ដំណោះស្រាយ៖** ចងចាំ SELL៖ SL លើ TP ក្រោម
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Correct: SL above entry (50 pips)
    tp=1.0750   # Correct: TP below entry (100 pips)
)
```

**កំហុស 2៖ ច្រឡំរបៀបដាក់ SL/TP រវាង BUY និង SELL**
```python
# BUY: SL below, TP above
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 50 pips BELOW entry
    tp_pips=100  # 100 pips ABOVE entry
)

# SELL: SL above, TP below (opposite!)
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 50 pips ABOVE entry
    tp_pips=100  # 100 pips BELOW entry
)
```

**កំហុស 3៖ ប្រើតម្លៃដាច់ខាតដដែល សម្រាប់ការជួញដូរច្រើនដង**
```python
# ERROR: Market moved, old SL/TP prices invalid
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 hour later, price at 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # Still valid but very far (100 pips!)
    tp=1.0750   # Already hit! Order fails
)
```

**ដំណោះស្រាយ៖** ប្រើ pip ដើម្បីឱ្យលទ្ធផលដូចគ្នា
```python
# Works regardless of current price
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# Later, still works correctly
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ តាមតម្លៃធ្លាក់ ដើម្បីចូល SELL បានល្អជាង**
```python
# If price moving down, wait for better entry
initial_bid = await sugar.get_bid()  # 1.0850

# Wait 60 seconds
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# Better entry (price dropped)
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**គន្លឹះ 2៖ ប្រើជាមួយកម្រិតតទល់**
```python
# Sell at resistance with SL above resistance
resistance = 1.0900
bid = await sugar.get_bid()

# Only trade if near resistance
if abs(bid - resistance) < 0.0010:  # Within 10 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 10 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Sell at resistance"
    )
```

**គន្លឹះ 3៖ បន្ថែមទីតាំងជាជំហាន**
```python
# Open multiple SELL positions with different TP levels
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # 50, 75, 100 pips TP

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"Opened {len(tickets)} scaled positions")
```

---

## 📚 មើលផងដែរ

- [buy_market_with_sltp](buy_market_with_sltp.md) — បើក BUY មាន SL/TP
- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT មាន SL/TP
- [sell_market](../4.%20Simple_Trading/sell_market.md) — បើក SELL គ្មាន SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — កែ SL/TP ក្រោយពេលបើក
