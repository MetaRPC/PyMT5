# سمبل کے digits حاصل کریں (`get_symbol_digits`)

> **Sugar میتھڈ:** سمبل قیمت میں decimal خانوں کی تعداد واپس کرتی ہے۔

**API کی معلومات:**

* **میتھڈ:** `sugar.get_symbol_digits(symbol)`
* **واپسی:** decimal کے بعد digits کی تعداد (`int`)
* **لیئر:** HIGH (MT5Sugar)

---

## میتھڈ کا دستخط

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 ان پٹ پیرامیٹرز

| پیرامیٹر | قسم | ضروری | ڈیفالٹ | وضاحت |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | ہاں | - | ٹریڈنگ سمبل (مثال: `"EURUSD"`) |

---

## واپسی کی قدر

| قسم | وضاحت |
|------|-------------|
| `int` | decimal خانوں کی تعداد (مثال: EURUSD=5، USDJPY=3، XAUUSD=2) |

---

## 🏛️ اہم نکات

**یہ کیا کرتا ہے:**

- قیمتوں کے decimal digits
- قیمت فارمیٹ کے لیے ضروری
- قیمت کے حساب میں
- بروکر کے مطابق

**اہم رویے:**

- forex majors عام طور پر 5 digits (EURUSD: 1.08432)
- JPY جوڑے عام طور پر 3 digits (USDJPY: 149.385)
- دھاتیں عام طور پر 2 digits (XAUUSD: 2043.50)
- درست قیمت دکھانے کے لیے
- rounding میں

---

## ⚡ اندرونی کام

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

**کال چین:**

1. Sugar calls Service.get_symbol_integer() with SYMBOL_DIGITS property
2. Service forwards to Account.symbol_info_integer()
3. Account sends gRPC request with property enum
4. Terminal retrieves digits value for symbol
5. integer واپس (اعشاریہ خانوں کی تعداد)

**متعلقہ فائلیں:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## کب استعمال کریں

**`get_symbol_digits()` استعمال کریں جب:**

- دکھانے کے لیے قیمت فارمیٹ
- درست precision پر round
- قیمتوں کا فرق
- قیمتیں لاگ کرنا
- قیمت ان پُٹ validation

**استعمال نہ کریں جب:**

- `SymbolInfo` ہے (`info.digits`)
- معلوم digits والے ہارڈ کوڈ سمبل
- درست فارمیٹ ضروری نہیں
- volume پر کام (قیمت نہیں)

---

## 🔗 مثالیں

### مثال 1: قیمتیں درست فارمیٹ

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
        # digits
        digits = await sugar.get_symbol_digits(symbol)

        # موجودہ قیمت
        bid = await sugar.get_bid(symbol)

        # درست precision
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} digits)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### مثال 2: درست precision پر گول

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

    # صارف اپنی قیمت
    calculated_price = 1.084567890123  # بہت زیادہ decimals

    # درست precision
    digits = await sugar.get_symbol_digits(symbol)

    # درست precision پر گول
    valid_price = round(calculated_price, digits)

    print(f"Calculated: {calculated_price}")
    print(f"Rounded ({digits} digits): {valid_price:.{digits}f}")

    # اب آرڈر میں محفوظ
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### مثال 3: pip value کا حساب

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

    # دو قیمتیں
    price1 = 1.08432
    price2 = 1.08567

    # pip سائز کے لیے digits
    digits = await sugar.get_symbol_digits(symbol)

    # فرق
    diff = abs(price2 - price1)

    # digits کے مطابق pips
    if digits == 5 or digits == 3:
        # 5-digit: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-digit: 1 pip = 1 point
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

## عام غلطیاں

**غلطی 1: digits ہارڈ کوڈ**
```python
# غلط: بروکر کے لحاظ سے digits بدلتے ہیں
price = 1.08432
formatted = f"{price:.5f}"  # 5 digits فرض

# کچھ بروکرز پر ٹھیک، دوسروں پر نہیں
```

**حل:** ہمیشہ dynamic fetch
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**غلطی 2: digits اور point میں الجھنا**
```python
# غلط: digits ≠ point value
digits = await sugar.get_symbol_digits("EURUSD")  # 5 واپس

# point (0.00001) کے برابر نہیں
point = 10 ** -digits  # 0.00001 ✓
```

**حل:** point کے لیے SymbolInfo
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**غلطی 3: غلط decimal separator**
```python
# سسٹم locale میں comma
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # کچھ locale میں "1,08432"

# MT5 dot چاہتا ہے، comma نہیں
```

**حل:** dot separator
```python
# MT5 کے لیے dot
formatted = f"{price:.{digits}f}".replace(',', '.')

# یا واضح formatting
formatted = "{:.{}f}".format(price, digits)
```

---

## ماہرانہ تجاویز

**ٹپ 1: قیمت فارمیٹ helper**
```python
async def format_price(sugar, symbol, price):
    """سمبل کے لیے درست precision پر فارمیٹ。"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# استعمال
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**ٹپ 2: قیمت validator**
```python
async def validate_price_precision(sugar, symbol, price):
    """قیمت کی precision درست ہے؟"""
    digits = await sugar.get_symbol_digits(symbol)

    # درست precision پر گول
    rounded = round(price, digits)

    # بدلی؟
    if rounded != price:
        print(f"Warning: Price {price} rounded to {rounded:.{digits}f}")
        return rounded

    return price

# استعمال
price = 1.084567890  # بہت زیادہ decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**ٹپ 3: متعدد سمبل قیمت ٹیبل**
```python
async def price_table(sugar, symbols):
    """متعدد سمبلز کی فارمیٹ شدہ قیمتیں。"""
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

# استعمال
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

## 📚 مزید دیکھیں

- [get_symbol_info](get_symbol_info.md) — مکمل symbol info (digits سمیت)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) — موجودہ BID
- [get_ask](../3.%20Prices_Quotes/get_ask.md) — موجودہ ASK
