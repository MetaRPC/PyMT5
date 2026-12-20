# Kalkulahin ang Kinakailangang Margin (`calculate_required_margin`)

> **Metodong Sugar:** Kinakalkula ang margin na kailangan para sa volume at simbolo.

**Impormasyon ng API:**

* **Metode:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **Ibinabalik:** Kinakailangang margin sa currency ng account (`float`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal., `"EURUSD"`) |
| `volume` | `float` | Oo | - | Dami ng posisyon sa lot |
| `order_type` | `Optional[int]` | Hindi | `None` | Uri ng order (default: BUY) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `float` | Kinakailangang margin sa currency ng account (hal., USD) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinakalkula ang margin para magbuka ng posisyon
- Ginagamit ang built-in margin calculation ng MT5
- Isinasaalang-alang ang leverage at spec ng simbolo
- Halaga sa currency ng account

**Mahahalagang asal:**

- Default na BUY order kung hindi tinukoy ang uri
- Gumagamit ng kasalukuyang presyo ng market (ASK para sa BUY, BID para sa SELL)
- Kalkulasyon: `margin = (volume × contract_size × price) / leverage`
- Nilalaktawan ang layer na Service, direkta sa Account
- Ibinabalik ang aktwal na margin requirement mula sa MT5

**Formula:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.calculate_required_margin()
    ↓ tumatawag sa
MT5Service.get_symbol_tick(symbol)
    ↓ gumagawa ng OrderCalcMarginRequest
    ↓ tumatawag sa
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ kinakalkula ng MT5 Terminal ang margin
    ↓ nagbabalik ng result.margin
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_symbol_tick()` para sa kasalukuyang presyo
2. Tinutukoy ng Sugar ang presyo batay sa `order_type` (ASK para sa BUY, BID para sa SELL)
3. Gumagawa ang Sugar ng `OrderCalcMarginRequest` na may symbol, uri, volume, presyo
4. Kinukuha ng Sugar ang instance ng Account mula sa Service
5. Direktang tinatawag ng Sugar ang `Account.order_calc_margin()`
6. Nagpapadala ang Account ng gRPC margin calculation request
7. Kinakalkula ng terminal ang eksaktong margin requirement
8. Ibinabalik ang halaga ng margin bilang `float`

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## Kailan Gamitin

**Gamitin ang `calculate_required_margin()` kapag:**

- - Suriin kung sapat ang margin bago mag-trade
- - Pinakamalaking posisyong kayang buksan
- Kalkulasyon ng risk management
- - Pre-trade validation
- - Subaybayan ang margin level

**Huwag gamitin kapag:**

- - Hindi kailangan eksaktong margin (estimate lang)
- - Alam na ang tinatayang margin
- - Hindi limitado ng margin
- - Kritikal ang performance

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Suriin ang Margin Bago Mag-trade

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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
    volume = 1.0

    # Calculate required margin
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # Get available margin
    free_margin = await sugar.get_free_margin()

    print(f"Required margin: ${margin_needed:.2f}")
    print(f"Available margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("Sufficient margin - opening position")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"Order opened: {ticket}")
    else:
        print("Insufficient margin")
        shortage = margin_needed - free_margin
        print(f"Short by: ${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### Halimbawa 2: Pinakamalaking Volume na Kaya

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get available margin
    free_margin = await sugar.get_free_margin()

    print(f"Available margin: ${free_margin:.2f}")

    # Binary search for maximum volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Round to symbol step
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"Maximum affordable volume: {best_volume} lots")
    print(f"Margin required: ${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### Halimbawa 3: Ihambing ang Margin sa Iba't Ibang Simbolo

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"Margin required for {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # Get available margin
    free_margin = await sugar.get_free_margin()
    print(f"\nAvailable margin: ${free_margin:.2f}")

    # Find cheapest symbol
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\nCheapest to trade: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Not accounting for existing positions**
```python
# ERROR: Free margin already accounts for open positions
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# This is correct - free_margin is already reduced by open positions
if margin_needed <= free_margin:
    # Safe to open
```

**Karaniwang Mali 2: Using old margin calculation**
```python
# ERROR: Price changes, margin changes
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# Margin calculation is now stale
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Solusyon:** Calculate immediately before trading
```python
# Calculate fresh margin right before trade
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # Immediately execute
    await sugar.buy_market("EURUSD", volume=1.0)
```

**Karaniwang Mali 3: Ignoring order_type parameter**
```python
# For most cases, BUY/SELL margin is same
# But some symbols might have directional margin differences

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# Defaults to BUY
```

**Solusyon:** Specify order type if needed
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# For BUY
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# For SELL
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## Mga Tip

**Tip 1: Margin checker helper**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """Check if sufficient margin for position."""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"Insufficient margin: need ${margin_needed:.2f}, "
            f"have ${free_margin:.2f}, short ${shortage:.2f}"
        )

    return True

# Usage
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"Cannot open: {e}")
```

**Tip 2: Calculate margin level after trade**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """Show how margin level would change after trade."""
    # Current state
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # Calculate additional margin needed
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # Simulated state after trade
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("Current state:")
    print(f"  Margin: ${margin:.2f}")
    print(f"  Free margin: ${free_margin:.2f}")
    print(f"  Margin level: {margin_level:.2f}%")

    print(f"\nAfter opening {volume} lots of {symbol}:")
    print(f"  Margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  Free margin: ${new_free_margin:.2f}")
    print(f"  Margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nWARNING: Margin level would drop below 100%!")

# Usage
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**Tip 3: Find optimal volume for target margin level**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """Calculate volume that maintains target margin level."""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # Calculate maximum additional margin allowed
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"Already below target margin level")
        return 0.0

    # Binary search for volume
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # Round to symbol step
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# Usage
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"Safe volume to maintain 200% margin level: {volume} lots")
```

---

## 📚 Tingnan Din

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) — kunin ang available margin
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) — kunin ang margin level percentage
- [can_open_position](can_open_position.md) — i-validate kung puwedeng magbukas
- [calculate_position_size](calculate_position_size.md) — laki ng posisyon batay sa risk
