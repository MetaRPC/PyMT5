# Kunin ang Digits ng Simbolo (`get_symbol_digits`)

> **Metodong Sugar:** Kinukuha ang bilang ng decimal digits ng simbolo para sa tamang pag-format ng presyo.

**Impormasyon ng API:**

* **Metode:** `sugar.get_symbol_digits(symbol)`
* **Ibinabalik:** Bilang ng digit pagkatapos ng decimal point (`int`)
* **Antas:** HIGH (MT5Sugar)

---

## Signature ng Metode

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | Bilang ng decimal (hal., 5 sa EURUSD, 3 sa USDJPY, 2 sa XAUUSD) |

---

## 🏛️ Mga Pangunahing Punto

**Ano ang ginagawa nito:**

- Kinukuha ang decimal precision ng presyo
- Mahalaga para sa pag-format ng presyo
- Ginagamit sa kalkulasyon ng presyo
- Halaga na tinukoy ng broker

**Mahahalagang asal:**

- Kadalasan 5 digit ang forex major (EURUSD: 1.08432)
- Kadalasan 3 digit ang JPY pair (USDJPY: 149.385)
- Kadalasan 2 digit ang metal (XAUUSD: 2043.50)
- Kailangan para sa tamang pagpapakita ng presyo
- Ginagamit sa pag-round ng presyo

---

## ⚡ Sa Likod ng mga Kulisin

```
MT5Sugar.get_symbol_digits()
    ↓ tumatawag sa
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ tumatawag sa
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ nagbabalik ng digits value
```

**Kadena ng tawag:**

1. Tinatawag ng Sugar ang `Service.get_symbol_integer()` gamit ang property na `SYMBOL_DIGITS`
2. Ipinapasa ng Service sa `Account.symbol_info_integer()`
3. Nagpapadala ang Account ng gRPC request kasama ang property enum
4. Kinukuha ng terminal ang halaga ng digits para sa simbolo
5. Ibinabalik ang integer (bilang ng decimal places)

**Mga kaugnay na file:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## Kailan Gamitin

**Gamitin ang `get_symbol_digits()` kapag:**

- Pag-format ng presyo para sa display
- Pag-round sa tamang precision
- Kalkulasyon ng pagkakaiba ng presyo
- Pag-log ng halaga ng presyo
- Validation ng price input

**Huwag gamitin kapag:**

- May `SymbolInfo` ka na (gamitin ang `info.digits`)
- Hardcoded na simbolo na alam na ang digits
- Hindi kailangan ng eksaktong format
- Volume ang pinag-uusapan (hindi presyo)

---

## 🔗 Mga Halimbawa

### Halimbawa 1: Tamang Pag-format ng Presyo

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # Get digits
        digits = await sugar.get_symbol_digits(symbol)

        # Get current price
        bid = await sugar.get_bid(symbol)

        # Format with correct precision
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### Halimbawa 2: I-round sa Tamang Precision

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # User calculates custom price
    calculated_price = 1.084567890123  # Too many decimals

    # Get valid precision
    digits = await sugar.get_symbol_digits(symbol)

    # Round to valid precision
    valid_price = round(calculated_price, digits)

    print(f"Calculated: {calculated_price}")
    print(f"Rounded ({digits} digits): {valid_price:.{digits}f}")

    # Now safe to use in order
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### Halimbawa 3: Kalkulahin ang Halaga ng Pip

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Get two prices
    price1 = 1.08432
    price2 = 1.08567

    # Get digits to determine pip size
    digits = await sugar.get_symbol_digits(symbol)

    # Calculate difference
    diff = abs(price2 - price1)

    # Convert to pips based on digits
    if digits == 5 or digits == 3:
        # 5-digit pricing: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-digit pricing: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Price 1: {price1:.{digits}f}")
    print(f"Price 2: {price2:.{digits}f}")
    print(f"Difference: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## Karaniwang Mali

**Karaniwang Mali 1: Hardcoding digits**
```python
# ERROR: Digits can vary by broker
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# Works for some brokers, fails for others
```

**Solusyon:** Always fetch dynamically
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**Karaniwang Mali 2: Confusing digits with point**
```python
# ERROR: digits != point value
digits = await sugar.get_symbol_digits("EURUSD")  # hal. 5

# This is NOT the same as point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**Solusyon:** Use SymbolInfo for point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**Karaniwang Mali 3: Using wrong decimal separator**
```python
# System locale might use comma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 expects dot, not comma
```

**Solusyon:** Force dot separator
```python
# Always use dot for MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Or use explicit formatting
formatted = "{:.{}f}".format(price, digits)
```

---

## Mga Tip

**Tip 1: Price formatter helper**
```python
async def format_price(sugar, symbol, price):
    """Format price with correct precision for symbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Usage
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**Tip 2: Price validator**
```python
async def validate_price_precision(sugar, symbol, price):
    """Check if price has valid precision."""
    digits = await sugar.get_symbol_digits(symbol)

    # Round to valid precision
    rounded = round(price, digits)

    # Check if it changed
    if rounded != price:
        print(f"Warning: Price {price} rounded to {rounded:.{digits}f}")
        return rounded

    return price

# Usage
price = 1.084567890  # Too many decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**Tip 3: Multi-symbol price table**
```python
async def price_table(sugar, symbols):
    """Display formatted prices for multiple symbols."""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# Usage
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 Tingnan Din

- [get_symbol_info](get_symbol_info.md) — kumpletong impormasyon ng simbolo (kasama ang digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) — kasalukuyang presyong BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) — kasalukuyang presyong ASK
