# យកកម្រិត Stop អប្បបរមា (`get_min_stop_level`)

> **វិធី Sugar៖** ត្រឡប់ចម្ងាយអប្បបរមាដែលអនុញ្ញាតសម្រាប់ SL និង TP ជា point។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_min_stop_level(symbol)`
* **ត្រឡប់៖** កម្រិត stop អប្បបរមាជា point (ចំនួនគត់)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_min_stop_level(self, symbol: str) -> int
```

---

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ចាំបាច់ | លំនាំដើម | ការពិពណ៌នា |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | បាទ | — | symbol ជួញដូរ (ឧ. "EURUSD") |

---

## តម្លៃត្រឡប់

| ប្រភេទ | ការពិពណ៌នា |
|------|-------------|
| `int` | កម្រិត stop អប្បបរមាជា point (0 មានន័យថាគ្មានកំណត់) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកចម្ងាយអប្បបរមាដែលអនុញ្ញាតរវាងតម្លៃ និង SL/TP
- ត្រឡប់ជា point (មិនមែន pip)
- ប្រើផ្ទៀងទីតាំង SL/TP
- កំណត់ដោយ broker

**ឥរិយាបថសំខាន់៖**

- ត្រឡប់ 0 បើគ្មានកម្រិតអប្បបរមា
- តម្លៃជា point (EURUSD៖ 1 point = 0.00001)
- អប្បបរមាដូចគ្នាសម្រាប់ទាំង SL និង TP
- វាស់ពីតម្លៃបច្ចុប្បន្ន មិនមែនតម្លៃបើក
- បើរំលោភ ការជួញដូរត្រូវបានបដិសេធ

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_symbol_integer()` ជាមួយលក្ខណៈ `SYMBOL_TRADE_STOPS_LEVEL`
2. Service បញ្ជូនទៅ `Account.symbol_info_integer()`
3. Account ផ្ញើសំណើ gRPC ជាមួយ enum លក្ខណៈ
4. Terminal យកកម្រិត stop អប្បបរមាសម្រាប់ symbol
5. ត្រឡប់ចំនួនគត់ជា point

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1677`
- Service៖ `src/pymt5/mt5_service.py:497`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_min_stop_level()` ពេល៖**

- ផ្ទៀង SL/TP មុនដាក់ order
- គណនាចម្ងាយ SL/TP ដែលសុវត្ថិភាព
- សរសេរការផ្ទៀង order
- ការពារកំហុសក្នុងការជួញដូរស្វ័យប្រវត្តិ
- កែ SL/TP ឱ្យត្រូវតាមលក្ខខណ្ឌ broker

**កុំប្រើពេល៖**

- broker គ្មានកំណត់ (ត្រឡប់ 0 ដដែល)
- អ្នកដឹងកម្រិតអប្បបរមារួចហើយ
- order មិនប្រើ SL/TP
- ធ្វើតែ market order ដោយគ្មាន SL/TP

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ ពិនិត្យកម្រិត Stop អប្បបរមា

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

### ឧទាហរណ៍ 2៖ ផ្ទៀង SL/TP មុន Order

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

### ឧទាហរណ៍ 3៖ គណនា SL/TP ដែលសុវត្ថិភាព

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

## កំហុសញឹកញាប់

**កំហុស 1៖ ច្រឡំ point និង pip**

```python
# ERROR: min_level is in points, not pips
min_level = await sugar.get_min_stop_level("EURUSD")
# Returns 20 (points), not 2 (pips)

# Setting SL 20 pips away instead of 20 points
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**ដំណោះស្រាយ៖** ប្រើ point ផ្ទាល់

```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# Correct: min_level is already in points
sl = bid - (min_level * info.point)
```

**កំហុស 2៖ មិនពិនិត្យតម្លៃសូន្យ**

```python
# Assuming minimum always exists
min_level = await sugar.get_min_stop_level("EURUSD")

# If returns 0, no minimum required
# Your validation logic might fail
if desired_points < min_level:  # Always False if min_level=0
    print("Too close")
```

**ដំណោះស្រាយ៖** ពិនិត្យសូន្យឱ្យច្បាស់

```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"Too close, minimum is {min_level} points")
```

**កំហុស 3៖ ប្រើតម្លៃបើក ជំនួសតម្លៃបច្ចុប្បន្ន**

```python
# ERROR: Minimum is from CURRENT price, not open price
open_price = 1.08500
sl = open_price - (min_level * info.point)

# If current price moved, this SL might violate minimum
```

**ដំណោះស្រាយ៖** ប្រើតម្លៃទីផ្សារបច្ចុប្បន្នជានិច្ច

```python
# For BUY position (check against BID)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# For SELL position (check against ASK)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ អនុគមន៍ជំនួយផ្ទៀង SL/TP**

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

**គន្លឹះ 2៖ កែឱ្យដល់អប្បបរមាដោយស្វ័យប្រវត្តិ**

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

**គន្លឹះ 3៖ បម្លែង point ទៅតម្លៃ**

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

## 📚 មើលផងដែរ

- [get_symbol_info](get_symbol_info.md) — យកប៉ារ៉ាម៉ែត្រ symbol រួមទាំងតម្លៃ point
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — បើក BUY ជាមួយ SL/TP
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — កែ SL/TP លើទីតាំង
