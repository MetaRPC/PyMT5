# Maaari Bang Magbukas ng Posisyon (`can_open_position`)

> **Metodong Sugar:** Validation bago mag-trade — sinusuri kung maaaring buksan ang posisyon.

**Impormasyon ng API:**

* **Metode:** `sugar.can_open_position(symbol, volume)`
* **Ibinabalik:** Tuple ng `(can_open: bool, reason: str)`
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal., `"EURUSD"`) |
| `volume` | `float` | Oo | - | Dami ng posisyon sa lot |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `Tuple[bool, str]` | Una: `True` kung puwedeng magbukas. Pangalawa: mensahe ng dahilan (`"OK"` o paglalarawan ng error) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Vine-validate ang order bago ilagay
- Sinusuri ang margin requirement
- Sinusuri kung available ang simbolo
- Sinusuri ang volume constraints
- Resulta ng validation kasama ang dahilan

**Mahahalagang asal:**

- Ginagaya ang BUY order sa kasalukuyang presyong ASK
- Hindi talagang naglalagay ng order
- Gumagamit ng `order_check` ng MT5
- Ibinabalik ang tuple `(tagumpay, mensahe)`
- Return code `0` = OK
- Hindi-zero na code = nabigo ang validation

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.can_open_position()
    ↓ tumatawag sa
MT5Service.get_symbol_tick(symbol)
    ↓ gumagawa ng MrpcMqlTradeRequest (BUY sa ASK)
    ↓ binalot sa OrderCheckRequest
    ↓ tumatawag sa
MT5Service.check_order(request)
    ↓ tumatawag sa
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ vine-validate ng MT5 Terminal ang order
    ↓ nagbabalik ng (returned_code, comment)
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_symbol_tick()` para sa kasalukuyang presyo
2. Gumagawa ang Sugar ng `MrpcMqlTradeRequest` na may BUY order
3. Binalot ng Sugar ang request sa `OrderCheckRequest`
4. Tinatawag ng Sugar ang `Service.check_order()`
5. Ipinapasa ng Service sa `Account.order_check()`
6. Nagpapadala ang Account ng gRPC order check request
7. Vine-validate ng terminal ang mga parameter ng order
8. Ibinabalik ang resulta na may code at comment
9. Ibinabalik ng Sugar ang tuple `(tagumpay, dahilan)`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## Kailan Gamitin

**Gamitin ang `can_open_position()` kapag:**
- I-validate ang order bago ilagay
- Suriin kung may sapat na margin
- Pre-flight check sa trading system
- Error prevention
- Ligtas na trading app

**Huwag gamitin kapag:**
- Sigurado nang magtatagumpay ang order
- Kritikal ang performance (may dagdag na tawag)
- Redundant ang validation
- Demo account ang ginagamit

---

## 🔗 Mga Halimbawa

### Halimbawa 1: I-validate Bago Magbukas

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

### Halimbawa 2: Suriin ang Margin Bago Mag-trade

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

### Halimbawa 3: I-validate ang Maraming Simbolo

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

## Karaniwang Mali

**Karaniwang Mali 1: Expecting detailed error messages**
```python
# ERROR: Reason string may not be very descriptive
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # May just be "Check failed: code=1"
```

**Solusyon:** Check specific conditions separately
```python
# Check margin separately
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"Insufficient margin: need ${margin_needed:.2f}, have ${free_margin:.2f}")
```

**Karaniwang Mali 2: Assuming validation guarantees success**
```python
# Validation passed but order still might fail
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Market conditions might change between check and execution
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # May still fail
```

**Solusyon:** Handle order errors
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"Order failed despite validation: {e}")
```

**Karaniwang Mali 3: Validating only BUY orders**
```python
# can_open_position only checks BUY orders
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# But you might want to open SELL
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**Solusyon:** Validation is directional-agnostic for margin
```python
# For margin purposes, BUY/SELL validation is similar
# Volume and margin requirements are same
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # Either direction should work
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## Mga Tip

**Tip 1: Safe trading wrapper**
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

**Tip 2: Find maximum tradable volume**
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

**Tip 3: - Pre-trade validation checklist**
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

## 📚 Tingnan Din

- [calculate_required_margin](calculate_required_margin.md) — kalkulahin ang kinakailangang margin
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) — suriin ang available na margin
- [buy_market](../4.%20Simple_Trading/buy_market.md) — magbukas ng BUY na posisyon
- [calculate_position_size](calculate_position_size.md) — kalkulahin ang ligtas na laki ng posisyon
