# ដាក់ order SELL LIMIT (`sell_limit`)

> **វិធី Sugar៖** ដាក់ order SELL LIMIT រង់ចាំ ដើម្បីលក់ខាងលើតម្លៃបច្ចុប្បន្ន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **ត្រឡប់៖** លេខ ticket order (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | symbol ជួញដូរ (ប្រើលំនាំដើម បើមិនបញ្ជាក់) |
| `volume` | `float` | ទេ | `0.01` | ទំហំ order គិតជា lot |
| `price` | `float` | បាទ | `0.0` | តម្លៃ limit (ត្រូវខ្ពស់ជាង BID បច្ចុប្បន្ន) |
| `comment` | `str` | ទេ | `""` | comment របស់ order (ឃើញក្នុង terminal) |
| `magic` | `int` | ទេ | `0` | លេខ magic សម្រាប់សម្គាល់ order |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | លេខ ticket order (លេខមិនស្ទួន) |

**បោះ៖**

- `ValueError` បើមិនបានបញ្ជាក់ symbol ហើយគ្មានលំនាំដើម
- `RuntimeError` បើដាក់ order មិនបាន (returned_code != 10009)

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- បង្កើត order SELL LIMIT រង់ចាំ
- order ដំណើរការពេលតម្លៃ BID ឡើងដល់កម្រិតដែលកំណត់
- ប្រែទៅជាទីតាំង SELL ដោយស្វ័យប្រវត្តិពេលដំណើរការ
- នៅរង់ចាំរហូតដល់ដំណើរការ ឬអ្នកលុបចោល

**ឥរិយាបថសំខាន់៖**

- តម្លៃ SELL LIMIT ត្រូវខ្ពស់ជាង BID បច្ចុប្បន្ន
- ប្រតិបត្តិតែនៅតម្លៃដែលកំណត់ ឬតម្លៃល្អជាង
- ប្រើដើម្បីលក់ក្នុងតម្លៃខ្ពស់ (លក់ពេលតម្លៃងើប)
- មិនមានគម្លាតតម្លៃពេលបំពេញ (order ប្រភេទ limit បំពេញត្រឹមតម្លៃដែលកំណត់)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.sell_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_SELL_LIMIT
2. Sugar ហៅ Service.place_order() ដោយសំណើនោះ
3. Service បញ្ជូនទៅ Account.order_send()
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. Sugar ផ្ទៀង returned_code == 10009 (TRADE_RETCODE_DONE)
6. ត្រឡប់ ticket order ពី result.order
7. order នៅរង់ចាំក្នុង terminal រហូតដល់តម្លៃដល់

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:698`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `sell_limit()` ពេល៖**

- អ្នកចង់លក់ក្នុងតម្លៃខ្ពស់ (រង់ចាំឱ្យតម្លៃងើប)
- រៀបចំច្រកចូលមុនពេលតម្លៃដល់កម្រិត
- រំពឹងថាតម្លៃឡើងសិន រួចធ្លាក់ (លក់នៅកំពូល)
- អនុវត្តយុទ្ធសាស្ត្រលក់ពេលតម្លៃងើប

**កុំប្រើពេល៖**

- ត្រូវការទីតាំងភ្លាម (ប្រើ `sell_market()`)
- ចង់លក់ក្រោមតម្លៃបច្ចុប្បន្ន (ប្រើ `sell_stop()`)
- តម្លៃប្រហែលមិនដល់កម្រិត limit (គិត order តាមទីផ្សារ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ order SELL LIMIT មូលដ្ឋាន

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current BID: 1.0850
    # Place SELL LIMIT at 1.0860 (above current price)
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT order placed: #{ticket}")

# Output:
# SELL LIMIT order placed: #123456792
```

### ឧទាហរណ៍ 2៖ គោលដៅ TP

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position first
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY position: #{buy_ticket}")

    # Set SELL LIMIT orders as profit targets
    # Current price: 1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # Take profit 30 pips: 0.1 lot
        (0.1, bid + 0.0050),  # Take profit 50 pips: 0.1 lot
        (0.1, bid + 0.0100)   # Take profit 100 pips: 0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"Profit target #{ticket} at {price}")
```

### ឧទាហរណ៍ 3៖ លក់នៅកម្រិតតស៊ូ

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

    # Known resistance level
    resistance = 1.0900

    # Current price
    bid = await sugar.get_bid()

    # Only place order if below resistance
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT at resistance {resistance}: #{ticket}")

        # Distance to resistance
        pips_away = (resistance - bid) / 0.0001
        print(f"Resistance is {pips_away:.1f} pips away")
    else:
        print("Already above resistance level")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ តម្លៃទាបជាង BID បច្ចុប្បន្ន**
```python
# ERROR: SELL LIMIT must be ABOVE current price
# Current BID: 1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**ដំណោះស្រាយ៖** ធានាថាតម្លៃ limit ខ្ពស់ជាង BID បច្ចុប្បន្ន
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860 (above current)
ticket = await sugar.sell_limit(price=limit_price)
```

**កំហុស 2៖ ច្រឡំនឹងការបិទទីតាំង BUY**
```python
# WRONG: Thinking SELL LIMIT will close a BUY position
buy_ticket = await sugar.buy_market()

# This does NOT close the BUY position
# It creates a NEW pending SELL LIMIT order
sell_ticket = await sugar.sell_limit(price=1.0870)

# To close BUY position, use:
await sugar.close_position(buy_ticket)
```

**កំហុស 3៖ ឆ្ងាយពីតម្លៃបច្ចុប្បន្នពេក**
```python
# Order may never fill if price too far away
bid = await sugar.get_bid()  # 1.0850

# Placing 500 pips above (may never reach)
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# Order sits pending indefinitely
```

**ដំណោះស្រាយ៖** ប្រើគោលដៅតម្លៃដែលសមហេតុផល
```python
bid = await sugar.get_bid()

# Reasonable target: 20-50 pips above
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ យុទ្ធសាស្ត្រលក់បែប grid**
```python
# Place multiple SELL LIMIT orders above current price
bid = await sugar.get_bid()

# Create grid every 10 pips
for i in range(1, 6):
    price = bid + (i * 0.0010)  # +10, +20, +30, +40, +50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"Grid level {i}: {price}")
```

**គន្លឹះ 2៖ ផ្សំជាមួយកម្រិតទ្រទ្រង់/តស៊ូ**
```python
# Technical analysis: place order at resistance
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# Place SELL LIMIT at nearest resistance above
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"Order placed at resistance: {level}")
        break
```

---

## 📚 មើលផងដែរ

- [buy_limit](buy_limit.md) — ដាក់ order BUY LIMIT រង់ចាំ
- [sell_stop](sell_stop.md) — ដាក់ order SELL STOP រង់ចាំ
- [sell_market](sell_market.md) — បើកទីតាំង SELL ភ្លាម
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) — SELL LIMIT ជាមួយ SL/TP
