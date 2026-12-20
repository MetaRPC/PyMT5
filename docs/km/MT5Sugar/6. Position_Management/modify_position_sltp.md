# កែ SL/TP ទីតាំង (`modify_position_sltp`)

> **វិធី Sugar៖** កែ SL និង/ឬ TP នៃទីតាំងបើក។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.modify_position_sltp(ticket, sl, tp)`
* **ត្រឡប់៖** `True` បើកែបាន `False` បើមិនបាន
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | បាទ | - | លេខ ticket ទីតាំង |
| `sl` | `Optional[float]` | ទេ | `None` | តម្លៃ SL ថ្មី (`None` ដើម្បីទុកតម្លៃបច្ចុប្បន្ន) |
| `tp` | `Optional[float]` | ទេ | `None` | តម្លៃ TP ថ្មី (`None` ដើម្បីទុកតម្លៃបច្ចុប្បន្ន) |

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

- យកទីតាំងបច្ចុប្បន្នតាម ticket
- កែ SL និង/ឬ TP
- រក្សាតម្លៃដែលមិនបានកែ
- ផ្ទៀងការកែជាមួយ terminal

**ឥរិយាបថសំខាន់៖**

- ដាក់ `None` ដើម្បីទុក SL ឬ TP បច្ចុប្បន្ន
- ត្រូវគោរពកម្រិត stop អប្បបរមារបស់ broker
- SL/TP ត្រូវត្រឹមត្រូវតាមទិសទីតាំង
- ត្រឡប់ `False` បើការកែបរាជ័យ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.modify_position_sltp()
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ finds position, preserves current SL/TP
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ calls
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar យកទីតាំងទាំងអស់តាម `Service.get_opened_orders()`
2. Sugar រកទីតាំងដែល ticket ត្រូវគ្នា
3. បើរកមិនឃើញ បោះ `ValueError`
4. Sugar រក្សា SL/TP បច្ចុប្បន្ន បើតម្លៃថ្មីជា `None`
5. Sugar បង្កើត `OrderModifyRequest` ជាមួយ ticket និង SL/TP ថ្មី
6. Sugar ហៅ `Service.modify_order()`
7. Service បញ្ជូនទៅ `Account.order_modify()`
8. ត្រឡប់ `True` បើ `returned_code == 10009` បើមិនដូច្នោះ `False`

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1196`
- Service៖ `src/pymt5/mt5_service.py:963`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## ពេលណាគួរប្រើ

**ប្រើ `modify_position_sltp()` ពេល៖**

- កែ SL បន្ទាប់ពីទីតាំងមានចំណេញ
- កំណត់ TP បន្ទាប់ពីបើកទីតាំង
- រំកិល SL តាមតម្លៃ
- កែការគ្រប់គ្រងហានិភ័យ

**កុំប្រើពេល៖**

- អ្នកចង់កែតែ SL (ប្រើ `modify_position_sl()` ឱ្យច្បាស់)
- អ្នកចង់កែតែ TP (ប្រើ `modify_position_tp()` ឱ្យច្បាស់)
- ទីតាំងបានបិទរួចហើយ

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ បន្ថែម SL/TP ទៅទីតាំងដែលមានស្រាប់

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position without SL/TP
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Position opened: #{ticket}")

    # Add SL/TP after opening
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss at 1.0800
        tp=1.0950   # Take Profit at 1.0950
    )

    if success:
        print("SL/TP added successfully")
    else:
        print("Failed to add SL/TP")

```

### ឧទាហរណ៍ 2៖ ផ្លាស់ SL ទៅចំណុចស្មើ

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # Initial SL 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Monitor position
    while True:
        current_price = await sugar.get_bid()

        # Move SL to breakeven when in 30 pips profit
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # Move SL to entry (breakeven)
                tp=None          # Keep TP unchanged
            )

            if success:
                print("Stop Loss moved to breakeven")
                break

        await asyncio.sleep(5)

```

### ឧទាហរណ៍ 3៖ SL តាមតម្លៃ

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # Initial SL 50 pips

    # Set initial SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # Trail the stop
    while True:
        current_price = await sugar.get_bid()

        # Update best price
        if current_price > best_price:
            best_price = current_price

            # Calculate new SL
            new_sl = best_price - trailing_distance

            # Only move SL up, never down
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL trailed to {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ទិស SL/TP ខុស**
```python
# BUY position opened at 1.0850
ticket = await sugar.buy_market()

# ERROR: SL above entry, TP below entry (backwards!)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # WRONG: SL above entry
    tp=1.0800   # WRONG: TP below entry
)
# Modification will likely fail
```

**ដំណោះស្រាយ៖** ចងចាំ BUY៖ SL នៅក្រោម TP នៅលើ
```python
# BUY position at 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # Correct: SL below entry
    tp=1.0950   # Correct: TP above entry
)
```

**កំហុស 2៖ មិនដោះស្រាយករណីរកទីតាំងមិនឃើញ**
```python
# Position already closed or invalid ticket
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**ដំណោះស្រាយ៖** ពិនិត្យថាទីតាំងមានជាមុន
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"Position {ticket} not found")
```

**កំហុស 3៖ SL/TP ជិតតម្លៃបច្ចុប្បន្នពេក**
```python
# Broker requires minimum 10 pips stop level
bid = await sugar.get_bid()  # 1.0850

# ERROR: SL only 2 pips away (broker minimum is 10)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # Too close!
)
# Returns False
```

**ដំណោះស្រាយ៖** គោរពកម្រិត stop អប្បបរមារបស់ broker
```python
bid = await sugar.get_bid()

# Use at least broker minimum (e.g., 10 pips)
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 10 pips away
)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ កែតែអ្វីដែលត្រូវការ**
```python
# Only modify SL, keep TP unchanged
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# Only modify TP, keep SL unchanged
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# Modify both
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**គន្លឹះ 2៖ លុប SL/TP ដោយដាក់ 0**
```python
# Remove Stop Loss and Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**គន្លឹះ 3៖ កែទីតាំងច្រើនម្ដង**
```python
# Modify SL for all positions
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # Move SL to breakeven for all profitable positions
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # Entry price
            tp=None
        )
        print(f"Position #{pos.ticket} moved to breakeven")
```

---

## 📚 មើលផងដែរ

- [modify_position_sl](modify_position_sl.md) — កែតែ SL
- [modify_position_tp](modify_position_tp.md) — កែតែ TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — បើកជាមួយ SL/TP
- [close_position](close_position.md) — បិទទីតាំងទាំងស្រុង
