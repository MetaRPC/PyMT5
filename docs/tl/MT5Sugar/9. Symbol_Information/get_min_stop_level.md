# Kunin ang Minimum Stop Level (`get_min_stop_level`)

> **Metodong Sugar:** Kinukuha ang minimum na distansya (points) para sa SL/TP ayon sa broker.

**Impormasyon ng API:**

* **Metode:** `sugar.get_min_stop_level(symbol)`
* **Ibinabalik:** Minimum stop level sa points (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 Mga Parameter

| Parameter | Uri | Kailangan | Default | Paglalarawan |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | Oo | - | Simbolo ng trading (hal., `"EURUSD"`) |

---

## Halagang Ibinabalik

| Uri | Paglalarawan |
|------|-------------|
| `int` | Minimum stop level sa points (`0` = walang restriksyon) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Minimum na distansya sa pagitan ng presyo at SL/TP
- Sa points ang halaga (hindi pips)
- Para i-validate ang SL/TP bago mag-order
- Restriksyon ng broker

**Mahahalagang asal:**

- `0` kung walang minimum na restriksyon
- Sa points ang halaga (EURUSD: 1 point = 0.00001)
- Parehong minimum ang SL at TP
- Mula sa kasalukuyang presyo, hindi open price
- Kapag nilabag, mare-reject ang trade

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_min_stop_level()
    ↓ tumatawag sa
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ tumatawag sa
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ nagbabalik ng minimum stop level
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_symbol_integer()` gamit ang property na `SYMBOL_TRADE_STOPS_LEVEL`
2. Ipinapasa ng Service sa `Account.symbol_info_integer()`
3. Nagpapadala ang Account ng gRPC request kasama ang property enum
4. Kinukuha ng terminal ang minimum stop level para sa simbolo
5. Ibinabalik ang integer na halaga sa points

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kailan Gamitin

**Gamitin ang `get_min_stop_level()` kapag:**

- I-validate ang SL/TP bago mag-order
- Kalkulahin ang ligtas na distansya ng SL/TP
- Logic ng order validation
- Maiwasan ang error sa automation
- I-adjust ang SL/TP sa requirement ng broker

**Huwag gamitin kapag:**

- Walang restriksyon ang broker (`0` pa rin ang ibabalik)
- Alam mo na ang minimum
- Walang SL/TP sa order
- Market order lang, walang SL/TP

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Suriin ang Minimum Stop Level

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get minimum stop level
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: No minimum stop level restriction")
    else:
        print(f"{symbol}: Minimum stop level = {min_level} points")

        # Get symbol info to convert points to price
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"Minimum SL/TP distance: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### Halimbawa 2: I-validate ang SL/TP Bago Mag-order

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get current price and min level
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # Desired SL 10 points from price
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # Validate
    if min_level > 0 and desired_sl_points < min_level:
        print(f"ERROR: SL too close to price")
        print(f"Desired: {desired_sl_points} points")
        print(f"Minimum: {min_level} points")

        # Adjust to minimum
        adjusted_sl = bid - (min_level * info.point)
        print(f"Adjusted SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL validation passed")

        # Safe to place order
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### Halimbawa 3: Calculator ng Ligtas na SL/TP

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get requirements
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # User wants 50 pips SL/TP
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # Check against minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adjusted from {desired_pips} to {actual_points/10} pips (broker minimum)")

    # Calculate SL/TP for BUY order
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"Entry: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # Place order
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order placed: {ticket}")
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Confusing points and pips**
```python
# ERROR: min_level is in points, not pips
min_level = await sugar.get_min_stop_level("EURUSD")
# hal. 20 (points), hindi 2 (pips)

# Setting SL 20 pips away instead of 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**Solusyon:** Use points directly
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Correct: min_level is already in points
sl = bid - (min_level * info.point)
```

**Karaniwang Mali 2: Not checking for zero**
```python
# Assuming minimum always exists
min_level = await sugar.get_min_stop_level("EURUSD")

# If returns 0, no minimum required
# Your validation logic might fail
if desired_points < min_level:  # Always False if min_level=0
    print("Too close")
```

**Solusyon:** Check for zero explicitly
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Too close, minimum is {min_level} points")
```

**Karaniwang Mali 3: Using open price instead of current price**
```python
# ERROR: Minimum is from CURRENT price, not open price
open_price = 1.08500
sl = open_price - (min_level * info.point)

# If current price moved, this SL might violate minimum
```

**Solusyon:** Always use current market price
```python
# For BUY position (check against BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# For SELL position (check against ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## Mga Tip

**Tip 1: SL/TP validator helper**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """Validate SL/TP meet minimum distance requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # No restriction

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # Check SL
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL too close: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # Check TP
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP too close: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# Usage
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**Tip 2: Auto-adjust to minimum**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """Ensure SL/TP meets minimum requirement."""
    min_level = await sugar.get_min_stop_level(symbol)

    # Use greater of desired or minimum
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"Adjusted from {desired_points} to {actual_points} points (broker minimum)")

    return actual_points

# Usage
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**Tip 3: Convert points to price helper**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """Calculate SL/TP prices ensuring minimum distance."""
    # Get minimum and adjust
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# Usage
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"Entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 Tingnan Din

- [get_symbol_info](get_symbol_info.md) — parameter ng simbolo kasama ang `point`
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — BUY na may SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — baguhin ang SL/TP sa posisyon
