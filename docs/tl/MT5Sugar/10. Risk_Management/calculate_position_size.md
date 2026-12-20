# Kalkulahin ang Laki ng Posisyon (`calculate_position_size`)

> **Metodong Sugar:** Kinakalkula ang optimal na laki ng posisyon batay sa risk percent at SL sa pips.

**Impormasyon ng API:**

* **Metode:** `sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **Ibinabalik:** Laki ng posisyon sa lot (`float`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal., `"EURUSD"`) |
| `risk_percent` | `float` | Oo | - | Risk bilang porsyento ng saldo (hal., `2.0` = 2%) |
| `sl_pips` | `float` | Oo | - | Layo ng Stop Loss sa pips |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `float` | Optimal na laki sa lot, naaayon sa constraints ng simbolo |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinakalkula ang laki ng posisyon batay sa fixed risk percent
- Gumagamit ng karaniwang forex risk formula
- Awtomatikong ina-adjust sa volume constraints ng simbolo
- Volume na handang gamitin sa order

**Mahahalagang asal:**

- Formula: `volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- Kalkulasyon ng pip value: `point × 10 × contract_size`
- Nira-round sa `volume_step` ng simbolo
- Ini-clamp sa `volume_min` at `volume_max`
- Batay sa kasalukuyang saldo ng account

**Formula ng risk management:**

1. Kalkulahin ang halaga ng risk sa currency ng account
2. Kalkulahin ang halaga ng pip para sa 1 lot
3. `volume = risk_amount / (sl_pips × pip_value)`
4. I-round at i-clamp sa constraints ng simbolo

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.calculate_position_size()
    ↓ tumatawag sa
MT5Sugar.get_balance()
    ↓ tumatawag sa
MT5Sugar.get_symbol_info(symbol)
    ↓ kinakalkula:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ nira-round sa volume_step
    ↓ ini-clamp sa volume_min/volume_max
    ↓ nagbabalik ng adjusted volume
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `get_balance()` para sa kasalukuyang saldo
2. Tinatawag ng Sugar ang `get_symbol_info()` para sa parameter ng simbolo
3. Kinakalkula ng Sugar ang `risk_amount` mula sa saldo at `risk_percent`
4. Kinakalkula ng Sugar ang `pip_value` gamit ang `point` at `contract_size`
5. Kinakalkula ng Sugar ang raw volume gamit ang formula
6. Nira-round ng Sugar ang volume sa `volume_step`
7. Ini-clamp ng Sugar sa `volume_min` at `volume_max`
8. Ibinabalik ang panghuling volume

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1724`
- Ginagamit: `get_balance` (line 386), `get_symbol_info` (line 1615)

---

## Kailan Gamitin

**Gamitin ang `calculate_position_size()` kapag:**

- Fixed percentage na risk management
- Automated na trading system
- Ligtas na laki ng posisyon
- Risk-based na position sizing
- Pagsunod sa money management

**Huwag gamitin kapag:**

- Fixed lot size ang ginagamit
- Manual na position sizing
- Walang stop loss
- Mas komplikadong risk calculation ang kailangan
- Nakatakda na ang laki ng posisyon

---

## 🔗 Mga Halimbawa

### Halimbawa 1: 2% Risk Bawat Trade

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # Risk 2% per trade
    sl_pips = 50  # 50 pip stop loss

    # Calculate position size
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # Get account info
    balance = await sugar.get_balance()

    print(f"Account balance: ${balance:.2f}")
    print(f"Risk per trade: {risk_percent}% = ${balance * 0.02:.2f}")
    print(f"Stop loss: {sl_pips} pips")
    print(f"Position size: {volume} lots")

    # Place order with calculated size
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"Order placed: {ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### Halimbawa 2: Iba't Ibang Antas ng Risk

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # Try different risk levels
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"Position sizes for {symbol} with {sl_pips} pip SL:")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  {risk_pct}% risk: {volume} lots")

# Output:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### Halimbawa 3: Sikip vs Malawak na Stop Loss

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # Different stop loss sizes
    stop_losses = [20, 50, 100, 200]

    print(f"Position sizes at {risk_percent}% risk:")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  {sl_pips} pip SL: {volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Using points instead of pips**
```python
# ERROR: sl_pips expects pips, not points
sl_points = 200  # 200 points = 20 pips for EURUSD

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# Calculates for 200 pips instead of 20 pips, volume will be 10x too small
```

**Solusyon:** Convert points to pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**Karaniwang Mali 2: Not checking minimum volume**
```python
# Very tight SL or low risk might give volume < minimum
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# Nagbabalik ng volume_min (0.01) kahit 0.001 ang resulta ng kalkulasyon
```

**Solusyon:** Check what you get
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"Warning: Using minimum volume {volume}")
    print("Consider increasing risk% or widening stop loss")
```

**Karaniwang Mali 3: Balance changes during trading**
```python
# Calculated volume based on starting balance
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# After several trades, balance changed
# But using old volume calculation
await sugar.buy_market("EURUSD", volume=volume)  # May risk more/less than 2%
```

**Solusyon:** Recalculate before each trade
```python
# Always calculate fresh before each trade
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# Immediately use it
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## Mga Tip

**Tip 1: Safe position sizer with validation**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """Calculate position size with validation."""
    # Calculate
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Get constraints
    info = await sugar.get_symbol_info(symbol)

    # Check if at minimum
    if volume == info.volume_min:
        print(f"WARNING: At minimum volume {volume}")
        print(f"Actual risk may be higher than {risk_pct}%")

    # Check if at maximum
    if volume == info.volume_max:
        print(f"WARNING: At maximum volume {volume}")
        print(f"Risk exceeds {risk_pct}% - reduce risk or widen SL")

    return volume

# Usage
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**Tip 2: Calculate actual dollar risk**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """Calculate and display dollar risk."""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # Get symbol info
    info = await sugar.get_symbol_info(symbol)

    # Calculate pip value
    pip_value = info.point * 10 * info.contract_size

    # Calculate dollar risk
    dollar_risk = sl_pips * pip_value * volume

    print(f"Balance: ${balance:.2f}")
    print(f"Risk: {risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"Volume: {volume} lots")
    print(f"SL: {sl_pips} pips")
    print(f"Actual risk: ${dollar_risk:.2f}")

# Usage
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**Tip 3: Multi-position risk allocation**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """Allocate total risk across multiple positions."""
    # Divide risk equally
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# Usage
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# Each position risks 2% (6% / 3 positions)

for symbol, volume in sizes.items():
    print(f"{symbol}: {volume} lots")
```

---

## 📚 Tingnan Din

- [calculate_required_margin](calculate_required_margin.md) — kalkulahin ang margin para sa posisyon
- [can_open_position](can_open_position.md) — suriin kung puwedeng magbukas ng posisyon
- [get_balance](../2.%20Account_Properties/get_balance.md) — kunin ang account balance
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) — parameter ng simbolo
