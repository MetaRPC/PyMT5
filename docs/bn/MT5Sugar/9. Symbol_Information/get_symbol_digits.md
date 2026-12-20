# Symbol-এর দশমিক ঘরসংখ্যা দেখুন (`get_symbol_digits`)

> **Sugar method:** symbol price-এ দশমিক ঘরের সংখ্যা ফেরত দেয়।

**API-এর তথ্য:**

* **Method:** `sugar.get_symbol_digits(symbol)`
* **ফেরত দেয়:** দশমিক বিন্দুর পরের ঘরের সংখ্যা (integer)
* **স্তর:** উচ্চ (MT5Sugar)

---

## Method signature

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 Input parameters

| Parameter | Type | Required | Default | বিবরণ |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | হ্যাঁ | - | ট্রেডিংয়ের symbol (e.g., "EURUSD") |

---

## Return value

| Type | বিবরণ |
|------|-------------|
| `int` | দশমিক ঘরের সংখ্যা (যেমন EURUSD-এর জন্য 5, USDJPY-এর জন্য 3, XAUUSD-এর জন্য 2) |

---

## 🏛️ মূল কথা

**এটি যা করে:**

- symbol price-এর দশমিক precision বের করে
- price সঠিকভাবে দেখানোর জন্য গুরুত্বপূর্ণ
- price হিসাব করতে ব্যবহৃত হয়
- Broker-specific value

**গুরুত্বপূর্ণ আচরণ:**

- প্রধান forex pair-এ সাধারণত 5টি decimal digit থাকে (EURUSD: 1.08432)
- JPY pair-এ সাধারণত 3টি decimal digit থাকে (USDJPY: 149.385)
- ধাতব instrument-এ সাধারণত ২টি digit থাকে (XAUUSD: 2043.50)
- price সঠিকভাবে দেখাতে এটি দরকার
- round করার হিসাবেও ব্যবহৃত হয়

---

## ⚡ ভেতরে কীভাবে কাজ করে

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

**কলের ধাপ:**

1. Sugar SYMBOL_DIGITS property-সহ Service.get_symbol_integer() call করে
2. Service অনুরোধটি Account.symbol_info_integer()-এ পাঠায়
3. Account property enum-সহ gRPC request পাঠায়
4. Terminal symbol-এর digits মান আনে
5. integer ফেরত দেয় (দশমিক ঘরের সংখ্যা)

**সংশ্লিষ্ট ফাইল:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## কখন ব্যবহার করবেন

**`get_symbol_digits()()` ব্যবহার করুন, যখন:**

- দেখানোর জন্য price format করা
- price-কে গ্রহণযোগ্য precision-এ round করতে
- Calculating price differences
- Logging price values
- price input যাচাইয়ের ব্যবস্থা তৈরি করা

**ব্যবহার করবেন না, যখন:**

- SymbolInfo আগে থেকেই থাকলে (info.digits ব্যবহার করুন)
- digits জানা আছে এমন hardcode করা symbol
- নির্ভুল formatting দরকার না হলে
- volume নিয়ে কাজ করলে (price নয়)

---

## 🔗 উদাহরণ

### উদাহরণ ১: Format Prices Correctly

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
        # digit-এর সংখ্যা দেখুন
        digits = await sugar.get_symbol_digits(symbol)

        # বর্তমান price নিন
        bid = await sugar.get_bid(symbol)

        # সঠিক precision-এ format করুন
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### উদাহরণ ২: price-কে গ্রহণযোগ্য precision-এ round করুন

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

    # ব্যবহারকারী custom price হিসাব করেন
    calculated_price = 1.084567890123  # Too many decimals

    # সঠিক precision নিন
    digits = await sugar.get_symbol_digits(symbol)

    # গ্রহণযোগ্য precision-এ round করুন
    valid_price = round(calculated_price, digits)

    print(f"Calculated: {calculated_price}")
    print(f"round করার পর ({digits} digits): {valid_price:.{digits}f}")

    # এখন order-এ ব্যবহার করা নিরাপদ
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# হিসাব করুনd: 1.084567890123
# Rounded (5 digits): 1.08457
```

### উদাহরণ ৩: Calculate Pip Value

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

    # দুটি price নিন
    price1 = 1.08432
    price2 = 1.08567

    # pip size নির্ধারণ করতে digits নিন
    digits = await sugar.get_symbol_digits(symbol)

    # হিসাব করুন difference
    diff = abs(price2 - price1)

    # digits অনুযায়ী pips-এ রূপান্তর করুন
    if digits == 5 or digits == 3:
        # 5-digit price: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-digit price: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} digits):")
    print(f"Price 1: {price1:.{digits}f}")
    print(f"Price 2: {price2:.{digits}f}")
    print(f"পার্থক্য: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## সাধারণ ভুল

**সাধারণ ভুল ১: Hardcoding digits**
```python
# ERROR: broker অনুযায়ী digits ভিন্ন হতে পারে
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# কিছু broker-এ কাজ করে, অন্যগুলোতে ব্যর্থ হয়
```

**সমাধান:** Always fetch dynamically
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**সাধারণ ভুল ২: Confusing digits with point**
```python
# ERROR: digits ও point value এক নয়
digits = await sugar.get_symbol_digits("EURUSD")  # Returns 5

# এটি point (0.00001)-এর সমান নয়
point = 10 ** -digits  # 0.00001 ✓
```

**সমাধান:** Use SymbolInfo for point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**সাধারণ ভুল ৩: Using wrong decimal separator**
```python
# system locale-এ comma ব্যবহৃত হতে পারে
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 comma নয়, dot প্রত্যাশা করে
```

**সমাধান:** Force dot separator
```python
# MT5-এর জন্য সব সময় dot ব্যবহার করুন
formatted = f"{price:.{digits}f}".replace(',', '.')

# অথবা নির্দিষ্ট format ব্যবহার করুন
formatted = "{:.{}f}".format(price, digits)
```

---

## কার্যকর পরামর্শ

**পরামর্শ ১: Price formatter helper**
```python
async def format_price(sugar, symbol, price):
    """Format price with correct precision for symbol."""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# ব্যবহার
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**পরামর্শ ২: Price validator**
```python
async def validate_price_precision(sugar, symbol, price):
    """Check if price has valid precision."""
    digits = await sugar.get_symbol_digits(symbol)

    # গ্রহণযোগ্য precision-এ round করুন
    rounded = round(price, digits)

    # পরিবর্তন হয়েছে কি না পরীক্ষা করুন
    if rounded != price:
        print(f"সতর্কতা: price {price}, {rounded:.{digits}f}-এ round হয়েছে")
        return rounded

    return price

# ব্যবহার
price = 1.084567890  # Too many decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**পরামর্শ ৩: Multi-symbol price table**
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

# ব্যবহার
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

## 📚 আরও দেখুন

- [get_symbol_info](get_symbol_info.md) - সম্পূর্ণ symbol info সংগ্রহ (includes digits)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - বর্তমান BID price সংগ্রহ
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - বর্তমান ASK price সংগ্রহ
