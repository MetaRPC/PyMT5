# ដាក់ order BUY STOP (`buy_stop`)

> **វិធី Sugar៖** ដាក់ order BUY STOP រង់ចាំ ដើម្បីទិញខាងលើតម្លៃបច្ចុប្បន្ន (ចូលពេលបំបែកឡើង)។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **ត្រឡប់៖** លេខ ticket order (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def buy_stop(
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
| `price` | `float` | បាទ | `0.0` | តម្លៃ stop (ត្រូវខ្ពស់ជាង ASK បច្ចុប្បន្ន) |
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

- បង្កើត order BUY STOP រង់ចាំ
- order ដំណើរការពេលតម្លៃ ASK ឡើងដល់កម្រិតដែលកំណត់
- ប្រែទៅជាទីតាំង BUY ដោយស្វ័យប្រវត្តិពេលដំណើរការ
- នៅរង់ចាំរហូតដល់ដំណើរការ ឬអ្នកលុបចោល

**ឥរិយាបថសំខាន់៖**

- តម្លៃ BUY STOP ត្រូវខ្ពស់ជាង ASK បច្ចុប្បន្ន
- ប្រើសម្រាប់ជួញដូរពេលបំបែកឡើង (ទិញពេលតម្លៃបំបែកកម្រិតតស៊ូ)
- ប្រតិបត្តិតាមទីផ្សារពេលតម្លៃ stop ដល់ (មិនមែនត្រឹមតម្លៃពិតប្រាកដ)
- មានប្រយោជន៍សម្រាប់យុទ្ធសាស្ត្រតាមនិន្នាការ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.buy_stop()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_BUY_STOP
2. Sugar ហៅ Service.place_order() ដោយសំណើនោះ
3. Service បញ្ជូនទៅ Account.order_send()
4. Account ផ្ញើសំណើ gRPC ទៅ terminal
5. Sugar ផ្ទៀង returned_code == 10009 (TRADE_RETCODE_DONE)
6. ត្រឡប់ ticket order ពី result.order
7. order នៅរង់ចាំរហូតដល់តម្លៃដល់កម្រិត stop

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:738`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `buy_stop()` ពេល៖**

- អ្នកជួញដូរពេលបំបែកឡើងលើកម្រិតតស៊ូ
- តាមនិន្នាការឡើង (ទិញតាមសន្ទុះ)
- ចង់ចូលតែបើតម្លៃបញ្ជាក់ទិស
- អនុវត្តយុទ្ធសាស្ត្របំបែកឡើង

**កុំប្រើពេល៖**

- ត្រូវការទីតាំងភ្លាម (ប្រើ `buy_market()`)
- ចង់ទិញក្នុងតម្លៃទាប (ប្រើ `buy_limit()`)
- តម្លៃអាចបកមុនដល់ stop
- ទីផ្សារក្នុងចន្លោះ (បំបែកឡើងក្លែង)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ចូលពេលបំបែកឡើងមូលដ្ឋាន

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current ASK: 1.0850
    # Resistance at 1.0870
    # Place BUY STOP above resistance
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP order placed: #{ticket}")

# Output:
# BUY STOP order placed: #123456793
```

### ឧទាហរណ៍ 2៖ កម្រិតបំបែកឡើងច្រើនជាន់

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current price: 1.0850
    # Key resistance levels
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # Place BUY STOP slightly above each resistance
        stop_price = resistance + 0.0005  # 5 pips above

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP at {stop_price}: #{ticket}")

    print(f"Total breakout orders: {len(tickets)}")
```

### ឧទាហរណ៍ 3៖ តាមនិន្នាការដោយ BUY STOP

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Get current high
    ask = await sugar.get_ask()

    # Place BUY STOP 20 pips above current price
    # (enters only if uptrend continues)
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 20 pips above

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP at {stop_price} (confirms uptrend)")
    print(f"Order: #{ticket}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ តម្លៃទាបជាង ASK បច្ចុប្បន្ន**
```python
# ERROR: BUY STOP must be ABOVE current price
# Current ASK: 1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # Below current price
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**ដំណោះស្រាយ៖** ធានាថាតម្លៃ stop ខ្ពស់ជាង ASK បច្ចុប្បន្ន
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870 (above current)
ticket = await sugar.buy_stop(price=stop_price)
```

**កំហុស 2៖ ច្រឡំ BUY STOP ជាមួយ BUY LIMIT**
```python
# BUY LIMIT: Buy BELOW current price (better price)
# BUY STOP: Buy ABOVE current price (breakout)

# Current price: 1.0850

# LIMIT: Buy if price drops to 1.0840
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP: Buy if price rises to 1.0870
buy_stop = await sugar.buy_stop(price=1.0870)
```

**កំហុស 3៖ បំបែកឡើងក្លែង**
```python
# Price touches stop level then reverses
# Order gets triggered at 1.0870, then price falls to 1.0850
# Result: Immediate loss

# Stop order placed at 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# Price spikes to 1.0871 (triggers order)
# Price falls back to 1.0850 (loss)
```

**ដំណោះស្រាយ៖** ដាក់ stop ហួសកម្រិតសំខាន់ ដោយទុកចន្លោះបន្ថែម
```python
# Add buffer beyond resistance
resistance = 1.0870
buffer = 0.0005  # 5 pips buffer

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ផ្សំជាមួយ SL**
```python
# Place BUY STOP with immediate SL plan
stop_price = 1.0870
stop_loss = 1.0850  # 20 pips below entry

# Place order
ticket = await sugar.buy_stop(price=stop_price)

# After order fills (becomes position), add SL
# Monitor and modify once position opens
```

**គន្លឹះ 2៖ ប្រើជាមួយកម្រិតខ្ពស់ប្រចាំថ្ងៃ**
```python
# Breakout strategy: buy above yesterday's high
yesterday_high = 1.0865

# Place BUY STOP 5 pips above
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 មើលផងដែរ

- [sell_stop](sell_stop.md) — ដាក់ order SELL STOP រង់ចាំ
- [buy_limit](buy_limit.md) — ដាក់ order BUY LIMIT រង់ចាំ
- [buy_market](buy_market.md) — បើកទីតាំង BUY ភ្លាម
