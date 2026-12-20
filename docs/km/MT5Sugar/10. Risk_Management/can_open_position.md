# ពិនិត្យថាបើកទីតាំងបាន (`can_open_position`)

> **វិធី Sugar៖** ផ្ទៀងថាបើកទីតាំងនេះបាន មុនពេលដាក់ order ពិត។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.can_open_position(symbol, volume)`
* **ត្រឡប់៖** tuple `(can_open: bool, reason: str)`
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | - | symbol ជួញដូរ (ឧ. "EURUSD") |
| `volume` | `float` | បាទ | - | បរិមាណទីតាំងជា lot |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `Tuple[bool, str]` | ធាតុទីមួយ៖ `True` បើបើកបាន `False` បើមិនបាន។ ធាតុទីពីរ៖ សារមូលហេតុ ("OK" ឬការពិពណ៌នាកំហុស) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- ផ្ទៀង order មុនពេលដាក់ពិត
- ពិនិត្យតម្រូវការ margin
- ពិនិត្យថា symbol មាន
- ពិនិត្យដែនកំណត់ volume
- ត្រឡប់លទ្ធផលផ្ទៀង ព្រមទាំងមូលហេតុ

**ឥរិយាបថសំខាន់៖**

- សាក order BUY នៅតម្លៃ ASK បច្ចុប្បន្ន ដោយមិនដាក់ពិត
- ប្រើ `order_check` របស់ MT5
- ត្រឡប់ tuple (ជោគជ័យ, សារ)
- កូដត្រឡប់ 0 = OK
- កូដមិនសូន្យ = ការផ្ទៀងបរាជ័យ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_symbol_tick()` ដើម្បីយកតម្លៃបច្ចុប្បន្ន
2. Sugar បង្កើត `MrpcMqlTradeRequest` ជា order BUY
3. Sugar រុំសំណើក្នុង `OrderCheckRequest`
4. Sugar ហៅ `Service.check_order()`
5. Service បញ្ជូនទៅ `Account.order_check()`
6. Account ផ្ញើសំណើ gRPC ដើម្បីពិនិត្យ order
7. Terminal ផ្ទៀងប៉ារ៉ាម៉ែត្រ order
8. ត្រឡប់លទ្ធផលជាមួយកូដ និង `comment`
9. Sugar ត្រឡប់ tuple (success: bool, reason: str)

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1774`
- Service៖ `src/pymt5/mt5_service.py:1018`

---

## ពេលណាគួរប្រើ

**ប្រើ `can_open_position()` ពេល៖**

- ផ្ទៀង order មុនដាក់
- ពិនិត្យថា margin មានគ្រប់
- ពិនិត្យមុនចេញក្នុងប្រព័ន្ធជួញដូរ
- ការពារកំហុស
- សង់កម្មវិធីជួញដូរដែលមានសុវត្ថិភាព

**កុំប្រើពេល៖**

- អ្នកប្រាកដរួចហើយថា order នឹងជោគជ័យ
- ល្បឿនសំខាន់ខ្លាំង (បន្ថែមការហៅមួយទៀត)
- ការផ្ទៀង order ស្ទួន
- សាកលើគណនី demo

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ផ្ទៀងមុនបើក

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # Check if can open
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"Validation passed: {reason}")

        # Safe to open
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order opened: {ticket}")
    else:
        print(f"Cannot open position: {reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### ឧទាហរណ៍ 2៖ ពិនិត្យ Margin មុនជួញដូរ

```python
async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Want to open large position
    desired_volume = 10.0

    # Check if possible
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"Cannot open {desired_volume} lots: {reason}")

        # Try smaller size
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"Can open {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"Opened: {ticket}")
                break
    else:
        print(f"Can open full {desired_volume} lots")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### ឧទាហរណ៍ 3៖ ផ្ទៀង symbol ច្រើន

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Check multiple symbols
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("Checking which symbols can be traded:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\nTradable ({len(tradable)}): {tradable}")
    print(f"Not tradable ({len(not_tradable)}): {not_tradable}")
```

---

## កំហុសញឹកញាប់

**កំហុស 1៖ រំពឹងសារកំហុសលម្អិត**

```python
# ERROR: Reason string may not be very descriptive
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # May just be "Check failed: code=1"
```

**ដំណោះស្រាយ៖** ពិនិត្យលក្ខខណ្ឌនីមួយៗដោយឡែក

```python
# Check margin separately
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Insufficient margin: need ${margin_needed:.2f}, have ${free_margin:.2f}")
```

**កំហុស 2៖ គិតថាការផ្ទៀងធានាជោគជ័យ**

```python
# Validation passed but order still might fail
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Market conditions might change between check and execution
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # May still fail
```

**ដំណោះស្រាយ៖** ចាប់កំហុស order

```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order failed despite validation: {e}")
```

**កំហុស 3៖ ផ្ទៀងតែ order BUY**

```python
# can_open_position only checks BUY orders
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# But you might want to open SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**ដំណោះស្រាយ៖** សម្រាប់ margin ការផ្ទៀងមិនអាស្រ័យទិស

```python
# For margin purposes, BUY/SELL validation is similar
# Volume and margin requirements are same
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Either direction should work
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ អនុគមន៍រុំសម្រាប់ជួញដូរដែលមានសុវត្ថិភាព**

```python
async def safe_buy_market(sugar, symbol, volume):
    """Open BUY position with validation."""
    # Validate first
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # Open position
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# Usage
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"Opened: {ticket}")
except ValueError as e:
    print(f"Error: {e}")
```

**គន្លឹះ 2៖ រក volume ធំបំផុតដែលជួញដូរបាន**

```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """Find maximum volume that can be opened."""
    volume = start_volume

    # Binary search for maximum
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # Try half
        volume = volume / 2

    return 0.01  # Minimum

# Usage
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"Maximum volume: {max_vol} lots")
```

**គន្លឹះ 3៖ បញ្ជីពិនិត្យមុនការជួញដូរ**

```python
async def validate_trade(sugar, symbol, volume):
    """Complete trade validation."""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # Check 1: Symbol exists
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol not available"

    # Check 2: Can open position
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"Validation failed: {reason}"

    # Check 3: Margin check
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"Insufficient margin: ${margin_needed:.2f} needed, ${free_margin:.2f} available"

    return checks, "All checks passed"

# Usage
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"Validation: {message}")
print(f"Checks: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 មើលផងដែរ

- [calculate_required_margin](calculate_required_margin.md) — គណនា margin ដែលត្រូវការ
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) — ពិនិត្យ margin ដែលនៅប្រើបាន
- [buy_market](../4.%20Simple_Trading/buy_market.md) — បើកទីតាំង BUY
- [calculate_position_size](calculate_position_size.md) — គណនាទំហំទីតាំងដែលមានសុវត្ថិភាព
