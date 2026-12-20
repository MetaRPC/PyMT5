# Kunin ang Impormasyon ng Simbolo (`get_symbol_info`)

> **Metodong Sugar:** Kumukuha ng kumpletong snapshot ng impormasyon ng simbolo.

**Impormasyon ng API:**

* **Metode:** `sugar.get_symbol_info(symbol)`
* **Ibinabalik:** `SymbolInfo` dataclass na may mga parameter ng trading
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal., `"EURUSD"`) |

---

## Halagang Ibinabalik

`SymbolInfo` dataclass na may mga field na ito:

| Field | Uri | Paglalarawan |
|-------|------|-------------|
| `name` | `str` | Pangalan ng simbolo |
| `bid` | `float` | Kasalukuyang presyong BID |
| `ask` | `float` | Kasalukuyang presyong ASK |
| `spread` | `int` | Kasalukuyang spread sa points |
| `digits` | `int` | Bilang ng decimal sa presyo |
| `point` | `float` | Minimum na pagbabago ng presyo (0.00001 sa EURUSD) |
| `volume_min` | `float` | Minimum na volume sa lot |
| `volume_max` | `float` | Maximum na volume sa lot |
| `volume_step` | `float` | Volume step (hal., 0.01) |
| `contract_size` | `float` | Contract size (100,000 sa standard forex) |

**Maaaring mag-throw ng:**

- `ValueError` kung hindi nahanap ang simbolo

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kumpletong parameter ng simbolo sa isang tawag
- `SymbolInfo` object ang ibinabalik
- Mas mabisa kaysa maraming hiwalay na tawag
- Kasama ang kasalukuyang presyo at trading constraints

**Mahahalagang asal:**

- Mag-throw ng `ValueError` kung wala ang simbolo
- Kasalukuyang presyo (bid/ask)
- May volume constraints para sa validation
- Contract size para sa margin/pip

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_symbol_info()
    ↓ tumatawag sa
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ tumatawag sa
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ kinukuha ang 10 pangunahing field sa SymbolInfo
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_symbol_params_many()` na may filter ng simbolo
2. Ipinapasa ng Service sa `Account.symbol_params_many()`
3. Nagpapadala ang Account ng gRPC request sa terminal
4. Kinukuha ng Sugar ang 10 pangunahing field mula sa `SymbolParams`
5. Ibinabalik ang `SymbolInfo` dataclass

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## Kailan Gamitin

**Gamitin ang `get_symbol_info()` kapag:**

- Maraming parameter ng simbolo ang kailangan
- I-validate ang volume bago mag-trade
- Kinakalkula ang halaga ng pip
- Format ng presyo gamit ang tamang digits
- Suriin ang trading constraints

**Huwag gamitin kapag:**

- Kasalukuyang presyo lang (gamitin ang `get_bid()`/`get_ask()`)
- Isang parameter lang (gamitin ang naka-dedicate na metode)
- Lahat ng simbolo (gamitin ang `get_all_symbols()`)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Batayang Impormasyon ng Simbolo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Get EURUSD information
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"Digits: {info.digits}")
    print(f"Point: {info.point}")
    print(f"Volume limits: {info.volume_min} - {info.volume_max}")
    print(f"Volume step: {info.volume_step}")
    print(f"Contract size: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### Halimbawa 2: Pag-validate ng Volume

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # Get symbol info
    info = await sugar.get_symbol_info(symbol)

    # Validate volume
    if desired_volume < info.volume_min:
        print(f"Volume too small (min: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"Volume too large (max: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # Round to nearest step
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"Volume adjusted: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # Now safe to trade
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### Halimbawa 3: Kalkulahin ang Halaga ng Pip

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # Calculate pip value for 1 lot
    # For forex: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip Value (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  Contract size: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # For 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: ${pip_value_mini:.2f} per pip")

# Output:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Not handling ValueError**
```python
# ERROR: Symbol doesn't exist
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**Solusyon:** Wrap in try-except or check first
```python
# Check if exists first
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**Karaniwang Mali 2: Using stale prices**
```python
# Prices in SymbolInfo are snapshot
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# info.bid and info.ask are 60 seconds old now!
```

**Solusyon:** Refresh info or use get_bid()/get_ask()
```python
# For current price, use dedicated methods
current_bid = await sugar.get_bid("EURUSD")

# Or refresh symbol info
info = await sugar.get_symbol_info("EURUSD")
```

**Karaniwang Mali 3: Confusing point and pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = minimum price change (0.00001)
# Pip = 10 points (0.0001)

# Calculate pips from points
spread_pips = info.spread / 10  # Convert points to pips
```

---

## Mga Tip

**Tip 1: Format prices correctly**
```python
info = await sugar.get_symbol_info("EURUSD")

# Use digits for formatting
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"Price: {formatted}")  # 1.08432 (5 decimals)
```

**Tip 2: Validate and adjust volume**
```python
def adjust_volume(desired, info):
    """Adjust volume to symbol constraints."""
    # Clamp to min/max
    volume = max(info.volume_min, min(desired, info.volume_max))

    # Round to step
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**Tip 3: Cache symbol info**
```python
# Cache frequently used symbols
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """Get symbol info with caching."""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# Use cached info
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 Tingnan Din

- [get_all_symbols](get_all_symbols.md) — listahan ng lahat ng available na simbolo
- [is_symbol_available](is_symbol_available.md) — suriin kung umiiral ang simbolo
- [get_symbol_digits](get_symbol_digits.md) — decimal places lang
- [get_min_stop_level](get_min_stop_level.md) — pinakamababang distansya ng SL/TP
