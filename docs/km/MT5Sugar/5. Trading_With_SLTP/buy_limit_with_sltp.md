# ដាក់ BUY LIMIT មាន SL/TP (`buy_limit_with_sltp`)

> **វិធី Sugar៖** ដាក់ order រង់ចាំ BUY LIMIT ព្រម SL និង TP។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ត្រឡប់៖** លេខ ticket របស់ order (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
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
| `volume` | `float` | ទេ | `0.01` | បរិមាណ order ជា lot |
| `price` | `float` | បាទ | `0.0` | តម្លៃ limit (ត្រូវតែក្រោម ASK បច្ចុប្បន្ន) |
| `sl` | `Optional[float]` | ទេ | `None` | តម្លៃ SL (តម្លៃដាច់ខាត) |
| `tp` | `Optional[float]` | ទេ | `None` | តម្លៃ TP (តម្លៃដាច់ខាត) |
| `sl_pips` | `Optional[float]` | ទេ | `None` | SL ជា pip ពីតម្លៃចូល (ជំនួស sl) |
| `tp_pips` | `Optional[float]` | ទេ | `None` | TP ជា pip ពីតម្លៃចូល (ជំនួស tp) |
| `comment` | `str` | ទេ | `""` | comment របស់ order (មើលឃើញក្នុង terminal) |
| `magic` | `int` | ទេ | `0` | magic សម្រាប់សម្គាល់ order |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | លេខ ticket របស់ order (លេខសម្គាល់តែមួយ) |

**បោះ៖**

- `ValueError` បើមិនបានបញ្ជាក់ symbol ហើយគ្មានលំនាំដើម
- `RuntimeError` បើដាក់ order មិនបាន (returned_code != 10009)

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ដាក់ order BUY LIMIT ក្រោមតម្លៃបច្ចុប្បន្ន
- កំណត់ SL/TP លើ order រង់ចាំ
- ពេល order បំពេញ SL/TP ចាប់ដំណើរការភ្លាម
- ប្រើបានទាំងតម្លៃដាច់ខាត និង pip ពីតម្លៃចូល

**ឥរិយាបថសំខាន់៖**

- តម្លៃ BUY LIMIT ត្រូវតែក្រោម ASK បច្ចុប្បន្ន
- SL/TP គណនាពីតម្លៃចូល មិនមែនតម្លៃបច្ចុប្បន្ន
- BUY៖ SL ក្រោមតម្លៃចូល TP លើតម្លៃចូល
- pip យកតម្លៃចូលជាគោល
- order នៅរង់ចាំ រហូតដល់តម្លៃមកដល់

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.buy_limit_with_sltp()
    ↓ if pips provided, fetches
MT5Sugar.get_symbol_info()
    ↓ calculates SL/TP from entry price
    ↓ builds OrderSendRequest with SL/TP
MT5Service.place_order()
    ↓ calls
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**ខ្សែហៅ៖**

1. ស្រទាប់ Sugar ផ្ទៀងតម្លៃចូល
2. បើមាន sl_pips ឬ tp_pips ទាញព័ត៌មាន symbol យកតម្លៃ point
3. គណនា SL/TP ពីតម្លៃចូល៖ SL = price - (pips × point × 10), TP = price + (pips × point × 10)
4. បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_BUY_LIMIT និង SL/TP
5. ផ្ញើតាម Service → Account → gRPC
6. ត្រឡប់ ticket ហើយ order នៅរង់ចាំ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:984`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `buy_limit_with_sltp()` ពេល៖**

- អ្នកចង់ទិញនៅតម្លៃទាប ហើយឱ្យ SL/TP គ្រប់គ្រងហានិភ័យ
- ចូលតាមផែនការ ដែល SL/TP កំណត់ទុកមុន
- ទិញពេលធ្លាក់ ដោយមានការការពារ
- ដាក់ order មុនពេលទីផ្សារផ្លាស់ទី

**កុំប្រើពេល៖**

- អ្នកត្រូវចូលភ្លាម (ប្រើ `buy_market_with_sltp()`)
- ចង់កែ SL/TP ក្រោយពេលបំពេញ
- តម្លៃអាចមិនដល់កម្រិត limit

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ទិញពេលធ្លាក់ ដោយការពារជា pip

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current ASK: 1.0850
    # Place BUY LIMIT at 1.0840 with SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # 50 pips below 1.0840 entry
        tp_pips=100,  # 100 pips above 1.0840 entry
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT order: #{ticket} at 1.0840")
    print(f"When filled: SL=1.0790, TP=1.0940")
```

### ឧទាហរណ៍ 2៖ ចូលនៅកម្រិតទ្រទ្រង់

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Support at 1.0820
    support = 1.0820

    # Place BUY LIMIT at support with absolute SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 30 pips below support
        tp=support + 0.0100,  # TP 100 pips above
        comment="Support bounce"
    )

    print(f"Order at support {support}: #{ticket}")
```

### ឧទាហរណ៍ 3៖ ជួញដូរ grid មានការការពារ

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current ASK: 1.0850
    # Place grid of BUY LIMIT orders below
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"Grid order #{ticket} at {entry_price}")

    print(f"Total grid orders: {len(tickets)}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ ប្រើតម្លៃបច្ចុប្បន្នគណនា SL/TP**
```python
# WRONG: Calculating SL/TP from current price
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# ERROR: SL/TP should be relative to entry (1.0840), not current (1.0850)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # WRONG: Based on current price
    tp=ask + 0.0100   # WRONG: Based on current price
)
```

**ដំណោះស្រាយ៖** គណនា SL/TP ពីតម្លៃចូល ឬប្រើ pip
```python
entry_price = 1.0840

# Option 1: Use pips (automatic calculation from entry)
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# Option 2: Calculate from entry price
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # From entry
    tp=entry_price + 0.0100   # From entry
)
```

**កំហុស 2៖ តម្លៃចូលលើ ASK បច្ចុប្បន្ន**
```python
# ERROR: BUY LIMIT must be BELOW current price
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # Above current ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**ដំណោះស្រាយ៖** តម្លៃ limit ត្រូវក្រោម ASK បច្ចុប្បន្ន
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840 (below)

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**កំហុស 3៖ ភ្លេចទិស SL/TP**
```python
# ERROR: SL above entry, TP below entry (backwards!)
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # WRONG: Above entry
    tp=1.0830   # WRONG: Below entry
)
```

**ដំណោះស្រាយ៖** BUY មានន័យថា SL ក្រោម TP លើ
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # Below entry
    tp=entry + 0.0100   # Above entry
)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ប្រើ pip ដើម្បីឱ្យ order ស្អាត**
```python
# Pips automatically calculate correct SL/TP from entry
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # Will be 1.0790
    tp_pips=100,  # Will be 1.0940
    comment="Clean setup"
)
```

**គន្លឹះ 2៖ ដាក់ order មុនកម្រិតដែលដឹង**
```python
# Economic calendar: support at 1.0820
# Place order before market reaches level
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# Order waits until price drops to 1.0820
```

**គន្លឹះ 3៖ ពិនិត្យស្ថានភាព order ពេលក្រោយ**
```python
# Place order
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# Later: check if filled
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"Order #{ticket} filled and now a position")
        break

if not filled:
    print(f"Order #{ticket} still pending")
```

---

## 📚 មើលផងដែរ

- [sell_limit_with_sltp](sell_limit_with_sltp.md) — SELL LIMIT មាន SL/TP
- [buy_market_with_sltp](buy_market_with_sltp.md) — BUY តាមទីផ្សារ មាន SL/TP
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) — BUY LIMIT គ្មាន SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — កែ SL/TP ក្រោយពេលបំពេញ
