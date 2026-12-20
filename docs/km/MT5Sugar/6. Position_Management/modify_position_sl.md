# កែ SL ទីតាំងតែប៉ុណ្ណោះ (`modify_position_sl`)

> **វិធី Sugar៖** វិធីងាយសម្រាប់កែតែ SL របស់ទីតាំង។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.modify_position_sl(ticket, sl)`
* **ត្រឡប់៖** `True` បើកែបាន `False` បើមិនបាន
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | បាទ | - | លេខ ticket ទីតាំង |
| `sl` | `float` | បាទ | - | តម្លៃ SL ថ្មី |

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

- កែតែតម្លៃ SL
- ទុក TP មិនប្តូរ
- វិធីងាយដែលហៅ `modify_position_sltp()` ខាងក្នុង
- វាក្យសម្ព័ន្ធស្អាតជាង ពេលកែតែ SL

**ឥរិយាបថសំខាន់៖**

- TP នៅដដែល
- ត្រូវគោរពកម្រិត stop អប្បបរមារបស់ broker
- SL ត្រូវត្រឹមត្រូវតាមទិសទីតាំង
- ខាងក្នុងហៅ `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.modify_position_sl()
    ↓ calls
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ fetches position
MT5Service.get_opened_orders()
    ↓ builds OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `modify_position_sltp()` ជាមួយប៉ារ៉ាម៉ែត្រ sl និង `tp=None`
2. មើល [modify_position_sltp](modify_position_sltp.md) សម្រាប់ខ្សែពេញ
3. តម្លៃ TP ត្រូវរក្សាពីទីតាំងបច្ចុប្បន្ន

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1299`
- ហៅខាងក្នុង៖ `src/pymt5/mt5_sugar.py:1196`

---

## ពេលណាគួរប្រើ

**ប្រើ `modify_position_sl()` ពេល៖**

- អ្នកត្រូវការប្តូរតែ SL
- ធ្វើ SL តាមតម្លៃ
- ផ្លាស់ SL ទៅចំណុចស្មើ
- TP គួរនៅដដែល

**កុំប្រើពេល៖**

- អ្នកត្រូវកែទាំង SL និង TP (ប្រើ `modify_position_sltp()`)
- អ្នកចង់កែតែ TP (ប្រើ `modify_position_tp()`)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ផ្លាស់ SL ទៅចំណុចស្មើ

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position at 1.0850
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # Wait for 30 pips profit
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # Move SL to breakeven (TP stays at original target)
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL moved to breakeven: {entry_price}")
                break

        await asyncio.sleep(5)

```

### ឧទាហរណ៍ 2៖ រឹត SL ឱ្យជិត

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open with 50 pip SL
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"Initial SL: {initial_sl}")

    # After some time, tighten to 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL tightened to: {new_sl}")

```

### ឧទាហរណ៍ 3៖ SL តាមតម្លៃសាមញ្ញ

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open position
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # Initial SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # Trail the stop
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # Only move SL up
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL trailed to: {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ភ្លេចថា TP នៅដដែល**
```python
# If position had TP at 1.0950, it stays at 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP is still 1.0950, not removed
```

**ដំណោះស្រាយ៖** បើចង់កែ TP ផង ប្រើ `modify_position_sltp()`
```python
# Modify both
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**កំហុស 2៖ ទិស SL ខុស**
```python
# BUY position at 1.0850
ticket = await sugar.buy_market()

# ERROR: SL above entry price
await sugar.modify_position_sl(ticket, sl=1.0900)  # Wrong direction
```

**ដំណោះស្រាយ៖** ចងចាំ BUY៖ SL នៅក្រោមតម្លៃចូល
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # Correct
```

**កំហុស 3៖ មិនពិនិត្យតម្លៃត្រឡប់**
```python
# Modification may fail (broker limits, etc.)
await sugar.modify_position_sl(ticket, sl=1.0800)
# SL may not have changed if it failed
```

**ដំណោះស្រាយ៖** ពិនិត្យតម្លៃត្រឡប់
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("SL modification failed")
```

---

## គន្លឹះ

**គន្លឹះ 1៖ លុប SL ដោយដាក់ 0**
```python
# Remove Stop Loss (keep TP)
await sugar.modify_position_sl(ticket, sl=0.0)
```

**គន្លឹះ 2៖ កែ SL ទីតាំងទាំងអស់ម្ដង**
```python
# Move all positions to breakeven
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # Move SL to entry price
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"Position #{pos.ticket} moved to breakeven")
```

**គន្លឹះ 3៖ រឹត SL បន្តិចម្តង**
```python
# Gradually tighten SL as price moves
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # Progressively tighter

for new_sl in stops:
    # Wait for price to justify tighter SL
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL tightened to {new_sl}")
```

---

## 📚 មើលផងដែរ

- [modify_position_tp](modify_position_tp.md) — កែតែ TP
- [modify_position_sltp](modify_position_sltp.md) — កែទាំង SL និង TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — បើកជាមួយ SL/TP
- [close_position](close_position.md) — បិទទីតាំង
