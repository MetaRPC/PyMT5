# បើកទីតាំង BUY តាមទីផ្សារ (`buy_market`)

> **វិធី Sugar៖** បើកទីតាំង BUY តាមតម្លៃទីផ្សារបច្ចុប្បន្ន ក្នុងការហៅតែម្តង។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.buy_market(symbol, volume, comment, magic)`
* **ត្រឡប់៖** លេខ ticket ទីតាំង (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def buy_market(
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

- យកតម្លៃ ASK បច្ចុប្បន្នពី terminal
- បង្កើតសំណើ order BUY តាមទីផ្សារ
- ប្រតិបត្តិដោយអនុញ្ញាតគម្លាតតម្លៃបាន 10 point
- ត្រឡប់លេខ ticket ពេលជោគជ័យ

**ឥរិយាបថសំខាន់៖**

- BUY = ចំណេញពេលតម្លៃឡើង
- ប្រើតម្លៃ ASK (តម្លៃខ្ពស់ជាង)
- គម្លាតតម្លៃលំនាំដើម៖ 10 point
- បោះ exception បើ order បរាជ័យ
- ទីតាំងបើកភ្លាមតាមទីផ្សារ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.buy_market()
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
2. Sugar បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_BUY
3. Sugar ហៅ Service.place_order() ដោយសំណើនោះ
4. Service បញ្ជូនទៅ Account.order_send()
5. Account ផ្ញើសំណើ gRPC ទៅ terminal
6. Sugar ផ្ទៀង returned_code == 10009 (TRADE_RETCODE_DONE)
7. ត្រឡប់លេខ ticket ពី result.order

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:568`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `buy_market()` ពេល៖**

- អ្នករំពឹងថាតម្លៃនឹងឡើង
- ត្រូវការទីតាំងភ្លាម
- មិនត្រូវការ SL/TP ពេលចូល (ច្រកចូលសាមញ្ញ)
- កំពុងសង់យុទ្ធសាស្ត្រជួញដូរមូលដ្ឋាន

**កុំប្រើពេល៖**

- ត្រូវការ SL/TP ពេលចូល (ប្រើ `buy_market_with_sltp()`)
- ចង់ចូលតាមតម្លៃជាក់លាក់ (ប្រើ `buy_limit()` ឬ `buy_stop()`)
- ទីផ្សារបិទ ឬបរិមាណជួញដូរតិច
- តម្លៃរត់លឿនពេក (គិត order រង់ចាំ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ទីតាំង BUY មូលដ្ឋាន

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open BUY position with default volume (0.01 lot)
    ticket = await sugar.buy_market()
    print(f"Position opened: #{ticket}")

# Output:
# Position opened: #123456789
```

### ឧទាហរណ៍ 2៖ BUY ដោយប៉ារ៉ាម៉ែត្រផ្ទាល់ខ្លួន

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # Open 0.1 lot BUY position on GBPUSD
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY: ticket #{ticket}")
```

### ឧទាហរណ៍ 3៖ ដោះស្រាយកំហុស

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"Success! Ticket: {ticket}")

        # Get current balance after trade
        balance = await sugar.get_balance()
        print(f"New balance: ${balance}")

    except RuntimeError as e:
        print(f"Order failed: {e}")
        # Handle failure (e.g., insufficient margin, market closed)
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ មិនបានបញ្ជាក់ symbol**
```python
# ERROR: No default symbol set
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # Raises ValueError
```

**ដំណោះស្រាយ៖** កំណត់លំនាំដើម ឬដាក់ symbol ឱ្យច្បាស់
```python
# Option 1: Set default
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# Option 2: Pass explicitly
ticket = await sugar.buy_market(symbol="EURUSD")
```

**កំហុស 2៖ margin មិនគ្រប់**
```python
# ERROR: Trying to open position larger than account margin allows
try:
    ticket = await sugar.buy_market(volume=10.0)  # Too large
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**ដំណោះស្រាយ៖** ពិនិត្យ margin ទំនេរមុនជួញដូរ
```python
free_margin = await sugar.get_free_margin()
# Calculate safe volume based on free margin
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**កំហុស 3៖ ទីផ្សារបិទ**
```python
# ERROR: Trying to trade during weekend or holidays
try:
    ticket = await sugar.buy_market()  # Market closed
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**ដំណោះស្រាយ៖** ពិនិត្យម៉ោងទីផ្សារ ឬចាប់កំហុសឱ្យបានស្អាត
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("Market closed, will retry later")
    else:
        raise
```

---

## គន្លឹះ

**គន្លឹះ 1៖ រក្សា ticket សម្រាប់ប្រតិបត្តិការក្រោយ**
```python
# Open position and save ticket
ticket = await sugar.buy_market(volume=0.1)

# Later: close this specific position
await sugar.close_position(ticket)
```

**គន្លឹះ 2៖ ប្រើលេខ magic ដើម្បីដាក់ជាក្រុម**
```python
# Strategy 1 trades use magic 1000
ticket1 = await sugar.buy_market(magic=1000)

# Strategy 2 trades use magic 2000
ticket2 = await sugar.buy_market(magic=2000)

# Close only strategy 1 trades by filtering magic number
```

**គន្លឹះ 3៖ ពិនិត្យតម្លៃមុនបើក**
```python
# Validate entry price is reasonable
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# Only trade if spread is reasonable
if spread < 0.0005:  # 5 pips for EURUSD
    ticket = await sugar.buy_market()
else:
    print(f"Spread too wide: {spread}")
```

---

## 📚 មើលផងដែរ

- [sell_market](sell_market.md) — បើកទីតាំង SELL តាមទីផ្សារ
- [buy_limit](buy_limit.md) — ដាក់ order BUY LIMIT រង់ចាំ
- [buy_stop](buy_stop.md) — ដាក់ order BUY STOP រង់ចាំ
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — បើក BUY ជាមួយ SL/TP
- [close_position](../6.%20Position_Management/close_position.md) — បិទទីតាំងតាម ticket
