# ដាក់ order BUY LIMIT (`buy_limit`)

> **វិធី Sugar៖** ដាក់ order BUY LIMIT រង់ចាំ ដើម្បីទិញក្រោមតម្លៃបច្ចុប្បន្ន។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **ត្រឡប់៖** លេខ ticket order (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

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

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | symbol ជួញដូរ (ប្រើលំនាំដើម បើមិនបញ្ជាក់) |
| `volume` | `float` | ទេ | `0.01` | ទំហំ order គិតជា lot |
| `price` | `float` | បាទ | `0.0` | តម្លៃ limit (ត្រូវទាបជាង ASK បច្ចុប្បន្ន) |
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

- បង្កើត order BUY LIMIT រង់ចាំ
- order ដំណើរការពេលតម្លៃ ASK ធ្លាក់ដល់កម្រិតដែលកំណត់
- ប្រែទៅជាទីតាំង BUY ដោយស្វ័យប្រវត្តិពេលដំណើរការ
- នៅរង់ចាំរហូតដល់ដំណើរការ ឬអ្នកលុបចោល

**ឥរិយាបថសំខាន់៖**

- តម្លៃ BUY LIMIT ត្រូវទាបជាង ASK បច្ចុប្បន្ន
- ប្រតិបត្តិតែនៅតម្លៃដែលកំណត់ ឬតម្លៃល្អជាង
- ប្រើដើម្បីទិញក្នុងតម្លៃទាប (ទិញពេលតម្លៃធ្លាក់)
- មិនមានគម្លាតតម្លៃពេលបំពេញ (order ប្រភេទ limit បំពេញត្រឹមតម្លៃដែលកំណត់)

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.buy_limit()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_BUY_LIMIT
2. Sugar ហៅ Service.place_order() ដោយសំណើនោះ
3. Service បញ្ជូនទៅ Account.order_send()
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. Sugar ផ្ទៀង returned_code == 10009 (TRADE_RETCODE_DONE)
6. ត្រឡប់ ticket order ពី result.order
7. order នៅរង់ចាំក្នុង terminal រហូតដល់តម្លៃដល់

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:658`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `buy_limit()` ពេល៖**

- អ្នកចង់ទិញក្នុងតម្លៃទាប (រង់ចាំឱ្យតម្លៃថយ)
- រៀបចំច្រកចូលមុនពេលតម្លៃដល់កម្រិត
- ចង់ចៀសវាងចំណាយ spread ពេលប្រតិបត្តិភ្លាម
- អនុវត្តយុទ្ធសាស្ត្រទិញពេលតម្លៃធ្លាក់

**កុំប្រើពេល៖**

- ត្រូវការទីតាំងភ្លាម (ប្រើ `buy_market()`)
- ចង់ទិញខាងលើតម្លៃបច្ចុប្បន្ន (ប្រើ `buy_stop()`)
- តម្លៃប្រហែលមិនដល់កម្រិត limit (គិត order តាមទីផ្សារ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ order BUY LIMIT មូលដ្ឋាន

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

# Output:
# BUY LIMIT order placed: #123456791
```

### ឧទាហរណ៍ 2៖ order ប្រភេទ limit ច្រើន (ជួញដូរបែប grid)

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

### ឧទាហរណ៍ 3៖ order ប្រភេទ limit តាមលក្ខខណ្ឌ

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

## កំហុសញឹកញាប់

**កំហុស 1៖ តម្លៃខ្ពស់ជាង ASK បច្ចុប្បន្ន**
```python
# ERROR: BUY LIMIT must be BELOW current price
# Current ASK: 1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**ដំណោះស្រាយ៖** ធានាថាតម្លៃ limit ទាបជាង ASK បច្ចុប្បន្ន
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840 (below current)
ticket = await sugar.buy_limit(price=limit_price)
```

**កំហុស 2៖ ទម្រង់តម្លៃខុស**
```python
# ERROR: Using pips instead of price
ticket = await sugar.buy_limit(price=20)  # WRONG: 20 is not a price
```

**ដំណោះស្រាយ៖** ប្រើតម្លៃពិត មិនមែនចំនួន pip
```python
# Get current price first
ask = await sugar.get_ask()  # 1.0850

# Calculate target price
target = ask - 0.0020  # 20 pips below for EURUSD

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ប្រើខ្ទង់ទសភាគរបស់ symbol ឱ្យតម្លៃត្រឹមត្រូវ**
```python
# Ensure price has correct decimal places
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# Round limit price to symbol digits
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**គន្លឹះ 2៖ តាមដាន order រង់ចាំ**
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

**គន្លឹះ 3៖ ផ្សំជាមួយ SL**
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

## 📚 មើលផងដែរ

- [sell_limit](sell_limit.md) — ដាក់ order SELL LIMIT រង់ចាំ
- [buy_stop](buy_stop.md) — ដាក់ order BUY STOP រង់ចាំ
- [buy_market](buy_market.md) — បើកទីតាំង BUY ភ្លាម
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) — BUY LIMIT ជាមួយ SL/TP
