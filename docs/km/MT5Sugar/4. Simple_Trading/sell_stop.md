# ដាក់ order SELL STOP (`sell_stop`)

> **វិធី Sugar៖** ដាក់ order SELL STOP រង់ចាំ ដើម្បីលក់ក្រោមតម្លៃបច្ចុប្បន្ន (ចូលពេលបំបែកចុះ)។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **ត្រឡប់៖** លេខ ticket order (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def sell_stop(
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
| `price` | `float` | បាទ | `0.0` | តម្លៃ stop (ត្រូវទាបជាង BID បច្ចុប្បន្ន) |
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

- បង្កើត order SELL STOP រង់ចាំ
- order ដំណើរការពេលតម្លៃ BID ធ្លាក់ដល់កម្រិតដែលកំណត់
- ប្រែទៅជាទីតាំង SELL ដោយស្វ័យប្រវត្តិពេលដំណើរការ
- នៅរង់ចាំរហូតដល់ដំណើរការ ឬអ្នកលុបចោល

**ឥរិយាបថសំខាន់៖**

- តម្លៃ SELL STOP ត្រូវទាបជាង BID បច្ចុប្បន្ន
- ប្រើសម្រាប់ជួញដូរពេលបំបែកចុះ (លក់ពេលតម្លៃបំបែកកម្រិតទ្រទ្រង់)
- ប្រតិបត្តិតាមទីផ្សារពេលតម្លៃ stop ដល់ (មិនមែនត្រឹមតម្លៃពិតប្រាកដ)
- មានប្រយោជន៍សម្រាប់យុទ្ធសាស្ត្រតាមនិន្នាការ និងបំបែកកម្រិតទ្រទ្រង់

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.sell_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_SELL_STOP
2. Sugar ហៅ Service.place_order() ដោយសំណើនោះ
3. Service បញ្ជូនទៅ Account.order_send()
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. Sugar ផ្ទៀង returned_code == 10009 (TRADE_RETCODE_DONE)
6. ត្រឡប់ ticket order ពី result.order
7. order នៅរង់ចាំរហូតដល់តម្លៃដល់កម្រិត stop

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:778`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `sell_stop()` ពេល៖**

- អ្នកជួញដូរពេលបំបែកចុះក្រោមកម្រិតទ្រទ្រង់
- តាមនិន្នាការធ្លាក់ (លក់តាមសន្ទុះ)
- ចង់ចូលតែបើតម្លៃបញ្ជាក់ទិស
- អនុវត្តយុទ្ធសាស្ត្របំបែកចុះ

**កុំប្រើពេល៖**

- ត្រូវការទីតាំងភ្លាម (ប្រើ `sell_market()`)
- ចង់លក់ក្នុងតម្លៃខ្ពស់ (ប្រើ `sell_limit()`)
- តម្លៃអាចបកមុនដល់ stop
- ទីផ្សារក្នុងចន្លោះ (បំបែកចុះក្លែង)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ចូលពេលបំបែកចុះមូលដ្ឋាន

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current BID: 1.0850
    # Support at 1.0830
    # Place SELL STOP below support
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP order placed: #{ticket}")

# Output:
# SELL STOP order placed: #123456794
```

### ឧទាហរណ៍ 2៖ កម្រិតទ្រទ្រង់ច្រើនជាន់

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current price: 1.0850
    # Key support levels
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # Place SELL STOP slightly below each support
        stop_price = support - 0.0005  # 5 pips below

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP at {stop_price}: #{ticket}")

    print(f"Total breakdown orders: {len(tickets)}")
```

### ឧទាហរណ៍ 3៖ តាមនិន្នាការធ្លាក់ដោយ SELL STOP

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get current low
    bid = await sugar.get_bid()

    # Place SELL STOP 20 pips below current price
    # (enters only if downtrend continues)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 20 pips below

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP at {stop_price} (confirms downtrend)")
    print(f"Order: #{ticket}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ តម្លៃខ្ពស់ជាង BID បច្ចុប្បន្ន**
```python
# ERROR: SELL STOP must be BELOW current price
# Current BID: 1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # Above current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**ដំណោះស្រាយ៖** ធានាថាតម្លៃ stop ទាបជាង BID បច្ចុប្បន្ន
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830 (below current)
ticket = await sugar.sell_stop(price=stop_price)
```

**កំហុស 2៖ ច្រឡំ SELL STOP ជាមួយ SELL LIMIT**
```python
# SELL LIMIT: Sell ABOVE current price (better price)
# SELL STOP: Sell BELOW current price (breakdown)

# Current price: 1.0850

# LIMIT: Sell if price rises to 1.0870
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP: Sell if price falls to 1.0830
sell_stop = await sugar.sell_stop(price=1.0830)
```

**កំហុស 3៖ បំបែកចុះក្លែង**
```python
# Price touches stop level then reverses
# Order gets triggered at 1.0830, then price rises to 1.0850
# Result: Immediate loss

# Stop order placed at 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# Price spikes to 1.0829 (triggers order)
# Price rises back to 1.0850 (loss)
```

**ដំណោះស្រាយ៖** ដាក់ stop ហួសកម្រិតសំខាន់ ដោយទុកចន្លោះបន្ថែម
```python
# Add buffer beyond support
support = 1.0830
buffer = 0.0005  # 5 pips buffer

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ប្រើជាមួយកម្រិតទាបប្រចាំថ្ងៃ**
```python
# Breakdown strategy: sell below yesterday's low
yesterday_low = 1.0835

# Place SELL STOP 5 pips below
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**គន្លឹះ 2៖ ផ្សំជាមួយច្រើន timeframe**
```python
# Place SELL STOP below support on multiple timeframes
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# Use the strongest (lowest) support
main_support = min(h4_support, h1_support, m15_support)

# Place below strongest support
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 មើលផងដែរ

- [buy_stop](buy_stop.md) — ដាក់ order BUY STOP រង់ចាំ
- [sell_limit](sell_limit.md) — ដាក់ order SELL LIMIT រង់ចាំ
- [sell_market](sell_market.md) — បើកទីតាំង SELL ភ្លាម
