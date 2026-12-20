# កែ TP ទីតាំងតែប៉ុណ្ណោះ (`modify_position_tp`)

> **វិធី Sugar៖** វិធីងាយសម្រាប់កែតែ TP របស់ទីតាំង។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.modify_position_tp(ticket, tp)`
* **ត្រឡប់៖** `True` បើកែបាន `False` បើមិនបាន
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | បាទ | - | លេខ ticket ទីតាំង |
| `tp` | `float` | បាទ | - | តម្លៃ TP ថ្មី |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `bool` | `True` បើការកែបាន (`return_code == 10009`) បើមិនដូច្នោះ `False` |

**បោះ៖**
- `ValueError` បើរកទីតាំងតាម ticket នោះមិនឃើញ

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- កែតែតម្លៃ TP
- ទុក SL មិនប្តូរ
- វិធីងាយដែលហៅ `modify_position_sltp()` ខាងក្នុង
- វាក្យសម្ព័ន្ធស្អាតជាង ពេលកែតែ TP

**ឥរិយាបថសំខាន់៖**

- SL នៅដដែល
- ត្រូវគោរពកម្រិត stop អប្បបរមារបស់ broker
- TP ត្រូវត្រឹមត្រូវតាមទិសទីតាំង
- ខាងក្នុងហៅ `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.modify_position_tp()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `modify_position_sltp()` ជាមួយប៉ារ៉ាម៉ែត្រ tp និង `sl=None`
2. មើល [modify_position_sltp](modify_position_sltp.md) សម្រាប់ខ្សែពេញ
3. តម្លៃ SL ត្រូវរក្សាពីទីតាំងបច្ចុប្បន្ន

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1315`
- ហៅខាងក្នុង៖ `src/pymt5/mt5_sugar.py:1196`

---

## ពេលណាគួរប្រើ

**ប្រើ `modify_position_tp()` ពេល៖**

- អ្នកត្រូវការប្តូរតែ TP
- ពង្រីកគោលដៅចំណេញ
- បន្ថែម TP ទៅទីតាំងដែលមិនទាន់មាន TP
- SL គួរនៅដដែល

**កុំប្រើពេល៖**

- អ្នកត្រូវកែទាំង SL និង TP (ប្រើ `modify_position_sltp()`)
- អ្នកចង់កែតែ SL (ប្រើ `modify_position_sl()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ បន្ថែម TP ទៅទីតាំង

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position without TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # No TP initially
    )

    print(f"Position opened: #{ticket} with SL only")

    # Later, add Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # 100 pips TP

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP added at {tp_price}")

```

### ឧទាហរណ៍ 2៖ ពង្រីកគោលដៅចំណេញ

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open with conservative TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # Conservative 1:1 R/R
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"Initial TP: {initial_tp} (50 pips)")

    # If trend continues, extend TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # Extend TP to 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP extended to {new_tp} (100 pips)")

```

### ឧទាហរណ៍ 3៖ TP តាមភាពប្រែប្រួល

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # Calculate TP based on recent price movement (simplified)
    # In real scenario, use ATR or other volatility measure
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # Set TP to 3x current spread
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"Dynamic TP set at {tp_price}")
        print(f"TP distance: {tp_distance:.5f}")

```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ភ្លេចថា SL នៅដដែល**
```python
# If position had SL at 1.0800, it stays at 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL is still 1.0800, not removed
```

**ដំណោះស្រាយ៖** បើចង់កែ SL ផង ប្រើ `modify_position_sltp()`
```python
# Modify both
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**កំហុស 2៖ ទិស TP ខុស**
```python
# BUY position at 1.0850
ticket = await sugar.buy_market()

# ERROR: TP below entry price
await sugar.modify_position_tp(ticket, tp=1.0800)  # Wrong direction
```

**ដំណោះស្រាយ៖** ចងចាំ BUY៖ TP នៅលើតម្លៃចូល
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # Correct
```

**កំហុស 3៖ កំណត់ TP ជិតពេក**
```python
# Broker requires minimum distance
bid = await sugar.get_bid()  # 1.0850

# ERROR: TP only 2 pips away (broker minimum is 10)
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# Returns False
```

**ដំណោះស្រាយ៖** គោរពកម្រិត stop អប្បបរមារបស់ broker
```python
bid = await sugar.get_bid()

# Use at least broker minimum (e.g., 10 pips)
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ លុប TP ដោយដាក់ 0**
```python
# Remove Take Profit (keep SL)
await sugar.modify_position_tp(ticket, tp=0.0)
```

**គន្លឹះ 2៖ កំណត់ TP តាមទំហំទីតាំង**
```python
# Larger positions = closer TP (less risk)
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # Large position: conservative TP (50 pips)
        tp = pos.price_open + 0.0050
    else:
        # Small position: aggressive TP (100 pips)
        tp = pos.price_open + 0.0100

    # For BUY positions
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**គន្លឹះ 3៖ កែ TP បន្តិចម្តង**
```python
# Extend TP as position moves in profit
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # Progressive targets

for new_tp in tps:
    # Wait for price to move closer to current TP
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP extended to {new_tp}")
```

---

## 📚 មើលផងដែរ

- [modify_position_sl](modify_position_sl.md) — កែតែ SL
- [modify_position_sltp](modify_position_sltp.md) — កែទាំង SL និង TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — បើកជាមួយ SL/TP
- [close_position](close_position.md) — បិទទីតាំង
