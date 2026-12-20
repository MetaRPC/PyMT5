# យក Digits របស់ Symbol (`get_symbol_digits`)

> **វិធី Sugar៖** ត្រឡប់ចំនួនខ្ទង់ទសភាគក្នុងតម្លៃ symbol។

**ព័ត៌មាន API៖**

* **វិធី៖** `sugar.get_symbol_digits(symbol)`
* **ត្រឡប់៖** ចំនួន digits ក្រោយចុចទសភាគ (ចំនួនគត់)
* **ស្រទាប់៖** ខ្ពស់ (MT5Sugar)

---

## ហត្ថលេខាវិធី

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | ចំនួនខ្ទង់ទសភាគ (ឧ. 5 សម្រាប់ EURUSD, 3 សម្រាប់ USDJPY, 2 សម្រាប់ XAUUSD) |

---

## 🏛️ ចំណុចសំខាន់

**វាធ្វើអ្វី៖**

- យកចំនួនខ្ទង់ទសភាគនៃតម្លៃ symbol
- ចាំបាច់សម្រាប់រៀបទម្រង់តម្លៃ
- ប្រើក្នុងការគណនាតម្លៃ
- តម្លៃអាស្រ័យ broker

**ឥរិយាបថសំខាន់៖**

- គូ forex ធំៗ ជាទូទៅ 5 digits (EURUSD៖ 1.08432)
- គូ JPY ជាទូទៅ 3 digits (USDJPY៖ 149.385)
- លោហៈ ជាទូទៅ 2 digits (XAUUSD៖ 2043.50)
- ត្រូវការសម្រាប់បង្ហាញតម្លៃឱ្យត្រឹមត្រូវ
- ប្រើក្នុងការបង្គត់

---

## ⚡ នៅខាងក្នុង

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**ខ្សែហៅ៖**

1. Sugar ហៅ `Service.get_symbol_integer()` ជាមួយលក្ខណៈ `SYMBOL_DIGITS`
2. Service បញ្ជូនទៅ `Account.symbol_info_integer()`
3. Account ផ្ញើសំណើ gRPC ជាមួយ enum លក្ខណៈ
4. Terminal យកតម្លៃ digits សម្រាប់ symbol
5. ត្រឡប់ចំនួនគត់ (ចំនួនខ្ទង់ទសភាគ)

**ឯកសារពាក់ព័ន្ធ៖**

- Sugar៖ `src/pymt5/mt5_sugar.py:1697`
- Service៖ `src/pymt5/mt5_service.py:497`
- Account៖ `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## ពេលណាគួរប្រើ

**ប្រើ `get_symbol_digits()` ពេល៖**

- រៀបទម្រង់តម្លៃសម្រាប់បង្ហាញ
- បង្គត់តម្លៃឱ្យត្រូវខ្ទង់
- គណនាចន្លោះតម្លៃ
- កត់ត្រាតម្លៃ
- បង្កើតការផ្ទៀងតម្លៃដែលអ្នកបញ្ចូល

**កុំប្រើពេល៖**

- អ្នកមាន SymbolInfo រួច (ប្រើ `info.digits`)
- symbol សរសេរផ្ទាល់ ហើយអ្នកដឹង digits រួច
- មិនត្រូវការទម្រង់ជាក់លាក់
- ធ្វើការជាមួយ volume (មិនមែនតម្លៃ)

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ រៀបទម្រង់តម្លៃឱ្យត្រឹមត្រូវ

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

### ឧទាហរណ៍ 2៖ បង្គត់តម្លៃឱ្យត្រូវភាពជាក់លាក់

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

### ឧទាហរណ៍ 3៖ គណនាតម្លៃ Pip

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

## កំហុសញឹកញាប់

**កំហុស 1៖ សរសេរ digits ផ្ទាល់ក្នុងកូដ**

```python
# ERROR: Digits can vary by broker
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# Works for some brokers, fails for others
```

**ដំណោះស្រាយ៖** ទាញថាមវន្តជានិច្ច

```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**កំហុស 2៖ ច្រឡំ digits ជាមួយ point**

```python
# ERROR: digits != point value
digits = await sugar.get_symbol_digits("EURUSD")  # Returns 5

# This is NOT the same as point (0.00001)
point = 10 ** -digits  # 0.00001 ✓
```

**ដំណោះស្រាយ៖** ប្រើ SymbolInfo សម្រាប់ point

```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**កំហុស 3៖ ប្រើសញ្ញាខណ្ឌចែកទសភាគខុស**

```python
# System locale might use comma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 expects dot, not comma
```

**ដំណោះស្រាយ៖** បង្ខំសញ្ញាចុច

```python
# Always use dot for MT5
formatted = f"{price:.{digits}f}".replace(',', '.')

# Or use explicit formatting
formatted = "{:.{}f}".format(price, digits)
```

---

## គន្លឹះ

**គន្លឹះ 1៖ អនុគមន៍ជំនួយរៀបទម្រង់តម្លៃ**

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

**គន្លឹះ 2៖ ផ្ទៀងភាពជាក់លាក់តម្លៃ**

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

**គន្លឹះ 3៖ តារាងតម្លៃច្រើន symbol**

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

## 📚 មើលផងដែរ

- [get_symbol_info](get_symbol_info.md) — យកព័ត៌មាន symbol ពេញ (រួម digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) — យកតម្លៃ bid បច្ចុប្បន្ន
- [get_ask](../3.%20Prices_Quotes/get_ask.md) — យកតម្លៃ ask បច្ចុប្បន្ន
