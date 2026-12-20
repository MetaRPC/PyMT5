# ដាក់ SELL LIMIT មាន SL/TP (`sell_limit_with_sltp`)

> **វិធី Sugar៖** ដាក់ order រង់ចាំ SELL LIMIT ព្រម SL និង TP។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **ត្រឡប់៖** លេខ ticket របស់ order (`int`)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | បាទ | `0.0` | តម្លៃ limit (ត្រូវតែលើ BID បច្ចុប្បន្ន) |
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

- ដាក់ order SELL LIMIT លើតម្លៃបច្ចុប្បន្ន
- កំណត់ SL/TP លើ order រង់ចាំ
- ពេល order បំពេញ SL/TP ចាប់ដំណើរការភ្លាម
- ប្រើបានទាំងតម្លៃដាច់ខាត និង pip ពីតម្លៃចូល

**ឥរិយាបថសំខាន់៖**

- តម្លៃ SELL LIMIT ត្រូវតែលើ BID បច្ចុប្បន្ន
- SL/TP គណនាពីតម្លៃចូល មិនមែនតម្លៃបច្ចុប្បន្ន
- SELL៖ SL លើតម្លៃចូល TP ក្រោមតម្លៃចូល
- pip យកតម្លៃចូលជាគោល
- order នៅរង់ចាំ រហូតដល់តម្លៃមកដល់

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.sell_limit_with_sltp()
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
3. គណនា SL/TP ពីតម្លៃចូល៖ SL = price + (pips × point × 10), TP = price - (pips × point × 10)
4. បង្កើត OrderSendRequest ជាមួយ TMT5_ORDER_TYPE_SELL_LIMIT និង SL/TP
5. ផ្ញើតាម Service → Account → gRPC
6. ត្រឡប់ ticket ហើយ order នៅរង់ចាំ

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1059`
- Service៖ `src/pymt5/mt5_service.py:929`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## ពេលណាគួរប្រើ

**ប្រើ `sell_limit_with_sltp()` ពេល៖**

- អ្នកចង់លក់នៅតម្លៃខ្ពស់ ហើយឱ្យ SL/TP គ្រប់គ្រងហានិភ័យ
- ចូលតាមផែនការ ដែល SL/TP កំណត់ទុកមុន
- លក់ពេលឡើង ដោយមានការការពារ
- ដាក់ order មុនពេលទីផ្សារផ្លាស់ទី

**កុំប្រើពេល៖**

- អ្នកត្រូវចូលភ្លាម (ប្រើ `sell_market_with_sltp()`)
- ចង់កែ SL/TP ក្រោយពេលបំពេញ
- តម្លៃអាចមិនដល់កម្រិត limit

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ លក់ពេលឡើង ដោយការពារជា pip

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Current BID: 1.0850
    # Place SELL LIMIT at 1.0870 with SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # 50 pips above 1.0870 entry
        tp_pips=100,  # 100 pips below 1.0870 entry
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT order: #{ticket} at 1.0870")
    print(f"When filled: SL=1.0920, TP=1.0770")
```

### ឧទាហរណ៍ 2៖ ចូលនៅកម្រិតតទល់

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

    # Resistance at 1.0900
    resistance = 1.0900

    # Place SELL LIMIT at resistance with absolute SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 30 pips above resistance
        tp=resistance - 0.0100,  # TP 100 pips below
        comment="Resistance rejection"
    )

    print(f"Order at resistance {resistance}: #{ticket}")
```

### ឧទាហរណ៍ 3៖ ជណ្តើរគោលដៅចំណេញ

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # Open SELL position first
    sell_ticket = await sugar.sell_market(volume=0.3)

    # Then place SELL LIMIT orders as profit targets
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips: close 0.1, SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips: close 0.1, SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips: close 0.1, SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"Profit target #{ticket} at {entry}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ តម្លៃចូលក្រោម BID បច្ចុប្បន្ន**
```python
# ERROR: SELL LIMIT must be ABOVE current price
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # Below current BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**ដំណោះស្រាយ៖** តម្លៃ limit ត្រូវលើ BID បច្ចុប្បន្ន
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870 (above)

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**កំហុស 2៖ ទិស SL/TP ខុសសម្រាប់ SELL**
```python
# ERROR: SL below entry, TP above entry (backwards!)
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # WRONG: Below entry
    tp=1.0900   # WRONG: Above entry
)
```

**ដំណោះស្រាយ៖** SELL មានន័យថា SL លើ TP ក្រោម
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # Above entry (1.0920)
    tp=entry - 0.0100   # Below entry (1.0770)
)
```

**កំហុស 3៖ គណនាពីតម្លៃបច្ចុប្បន្ន ជំនួសតម្លៃចូល**
```python
# WRONG: SL/TP relative to current, not entry
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # WRONG: From current (1.0900)
    tp=bid - 0.0100   # WRONG: From current (1.0750)
)
# When order fills at 1.0870, SL is only 30 pips away!
```

**ដំណោះស្រាយ៖** ប្រើ pip ឬគណនាពីតម្លៃចូល
```python
entry = 1.0870

# Option 1: Use pips (automatic)
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 50 pips from entry
    tp_pips=100   # 100 pips from entry
)

# Option 2: Calculate from entry
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # From entry
    tp=entry - 0.0100   # From entry
)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ ដាក់ order ទុកមុន នៅកម្រិតសំខាន់**
```python
# Place orders before market reaches resistance
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"Placed {len(tickets)} resistance orders")
```

**គន្លឹះ 2៖ SL ប្រែតាមចម្ងាយតម្លៃចូល**
```python
# Tighter SL for closer targets
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # Close target = tight SL
    (1.0880, 40),  # Medium target = medium SL
    (1.0900, 50)   # Far target = wider SL
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**គន្លឹះ 3៖ ប្រើជាមួយការបន្ថែមទីតាំង**
```python
# Open small position, add more with limits
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# Add more if price rallies to resistance
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 20 pips above
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"Initial: #{initial}, Add-on: #{add_on}")
```

---

## 📚 មើលផងដែរ

- [buy_limit_with_sltp](buy_limit_with_sltp.md) — BUY LIMIT មាន SL/TP
- [sell_market_with_sltp](sell_market_with_sltp.md) — SELL តាមទីផ្សារ មាន SL/TP
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) — SELL LIMIT គ្មាន SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — កែ SL/TP ក្រោយពេលបំពេញ
