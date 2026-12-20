# បើកទីតាំង SELL តាមទីផ្សារ (`sell_market`)

> **វិធី Sugar៖** បើកទីតាំង SELL តាមតម្លៃទីផ្សារបច្ចុប្បន្ន ក្នុងការហៅតែម្តង។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.sell_market(symbol, volume, comment, magic)`
* **ត្រឡប់៖** លេខ ticket ទីតាំង (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | ទេ | `None` | symbol ជួញដូរ (ប្រើលំនាំដើម បើមិនបញ្ជាក់) |
| `volume` | `float` | ទេ | `0.01` | ទំហំទីតាំងគិតជា lot |
| `comment` | `str` | ទេ | `""` | comment របស់ order (ឃើញក្នុង terminal) |
| `magic` | `int` | ទេ | `0` | លេខ magic សម្រាប់សម្គាល់ order |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | លេខ ticket ទីតាំង (លេខមិនស្ទួន) |

**បោះ៖**

- `ValueError` បើមិនបានបញ្ជាក់ symbol ហើយគ្មានលំនាំដើម
- `RuntimeError` បើប្រតិបត្តិ order មិនបាន (returned_code != 10009)

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកតម្លៃ BID បច្ចុប្បន្នពី terminal
- បង្កើតសំណើ order SELL តាមទីផ្សារ
- ប្រតិបត្តិដោយអនុញ្ញាតគម្លាតតម្លៃបាន 10 point
- ត្រឡប់លេខ ticket ពេលជោគជ័យ

**ឥរិយាបថសំខាន់៖**

- SELL = ចំណេញពេលតម្លៃធ្លាក់
- ប្រើតម្លៃ BID (តម្លៃទាបជាង)
- គម្លាតតម្លៃលំនាំដើម៖ 10 point
- បោះ exception បើ order បរាជ័យ
- ទីតាំងបើកភ្លាមតាមទីផ្សារ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.sell_market()
    ↓ fetches price
MT5Service.get_symbol_tick()
    ↓ builds OrderSendRequest
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. Sugar យក tick បច្ចុប្បន្នតាមស្រទាប់ Service
2. Sugar បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_SELL
3. Sugar ហៅ Service.place_order() ដោយសំណើនោះ
4. Service បញ្ជូនទៅ Account.order_send()
5. Account ផ្ញើសំណើ gRPC ទៅ terminal
6. Sugar ផ្ទៀង returned_code == 10009 (TRADE_RETCODE_DONE)
7. ត្រឡប់លេខ ticket ពី result.order

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:613`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `sell_market()` ពេល៖**

- អ្នករំពឹងថាតម្លៃនឹងធ្លាក់
- ត្រូវការទីតាំងភ្លាម
- មិនត្រូវការ SL/TP ពេលចូល (ច្រកចូលសាមញ្ញ)
- កំពុងសង់យុទ្ធសាស្ត្រជួញដូរមូលដ្ឋាន

**កុំប្រើពេល៖**

- ត្រូវការ SL/TP ពេលចូល (ប្រើ `sell_market_with_sltp()`)
- ចង់ចូលតាមតម្លៃជាក់លាក់ (ប្រើ `sell_limit()` ឬ `sell_stop()`)
- ទីផ្សារបិទ ឬបរិមាណជួញដូរតិច
- តម្លៃរត់លឿនពេក (គិត order រង់ចាំ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ទីតាំង SELL មូលដ្ឋាន

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open SELL position with default volume (0.01 lot)
    ticket = await sugar.sell_market()
    print(f"Position opened: #{ticket}")

# Output:
# Position opened: #123456790
```

### ឧទាហរណ៍ 2៖ SELL ដោយប៉ារ៉ាម៉ែត្រផ្ទាល់ខ្លួន

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.1 lot SELL position on GBPUSD
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL: ticket #{ticket}")
```

### ឧទាហរណ៍ 3៖ យុទ្ធសាស្ត្រ hedge (BUY + SELL)

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # Open opposite positions to hedge
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"Hedge opened: BUY #{buy_ticket}, SELL #{sell_ticket}")

        # Monitor and close profitable side later
        balance = await sugar.get_balance()
        print(f"Balance: ${balance}")

    except RuntimeError as e:
        print(f"Hedging failed: {e}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំ BUY និង SELL**
```python
# WRONG: Thinking SELL means "sell to close" a position
# SELL opens NEW position that profits from price falling
ticket = await sugar.sell_market()  # Opens new SELL position

# To close position, use close_position() instead
await sugar.close_position(ticket)
```

**ដំណោះស្រាយ៖** ចាំថា SELL = បើកទីតាំងខ្លី
```python
# Open short (SELL) position
sell_ticket = await sugar.sell_market()  # Profit if price drops

# Close that position
await sugar.close_position(sell_ticket)
```

**កំហុស 2៖ គិតថាប្រើ ASK ជំនួស BID**
```python
# SELL uses BID price (lower)
# If current prices: BID=1.08430, ASK=1.08445
# SELL opens at 1.08430 (BID)
# Profit if price falls below 1.08430
```

**ដំណោះស្រាយ៖** ចាំថា SELL ប្រើ BID ចំណែក BUY ប្រើ ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL opens at BID
sell_ticket = await sugar.sell_market()  # Opens at 1.08430
```

**កំហុស 3៖ រំពឹងទិសចំណេញខុស**
```python
# WRONG: Expecting profit when price rises
ticket = await sugar.sell_market()
# Price goes from 1.0843 → 1.0850
# Result: LOSS (not profit)

# CORRECT: Profit when price falls
ticket = await sugar.sell_market()
# Price goes from 1.0843 → 1.0835
# Result: PROFIT
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ពិនិត្យនិន្នាការមុន SELL**
```python
# Simple moving average crossover for trend
current_price = await sugar.get_bid()

# SELL when price is below moving average (downtrend)
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**គន្លឹះ 2៖ ផ្សំជាមួយការតាមដានទីតាំង**
```python
import asyncio

# Open SELL and monitor profit
ticket = await sugar.sell_market(volume=0.1)

# Poll the position's profit until the target is reached
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # position no longer open
    print(f"Current profit: ${pos.profit:.2f}")

    # Close if profit target reached
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**គន្លឹះ 3៖ ពិនិត្យ spread មុន SELL**
```python
# Ensure tight spread before selling
spread = await sugar.get_spread()

if spread < 0.0002:  # 2 pips for EURUSD
    ticket = await sugar.sell_market()
else:
    print(f"Spread too wide for SELL: {spread}")
```

---

## 📚 មើលផងដែរ

- [buy_market](buy_market.md) — បើកទីតាំង BUY តាមទីផ្សារ
- [sell_limit](sell_limit.md) — ដាក់ order SELL LIMIT រង់ចាំ
- [sell_stop](sell_stop.md) — ដាក់ order SELL STOP រង់ចាំ
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) — បើក SELL ជាមួយ SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — បិទទីតាំងតាម ticket
