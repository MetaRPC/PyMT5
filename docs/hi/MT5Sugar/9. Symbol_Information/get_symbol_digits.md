# symbol के decimal digits लें (`get_symbol_digits`)

> **Sugar method:** symbol की कीमत में दशमलव स्थानों की संख्या लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_symbol_digits(symbol)`
* **रिटर्न:** दशमलव बिंदु के बाद digits की संख्या (integer)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | trading symbol (जैसे "EURUSD") |

---

## रिटर्न वैल्यू

| प्रकार | विवरण |
|------|-------------|
| `int` | दशमलव स्थानों की संख्या (जैसे EURUSD के लिए 5, USDJPY के लिए 3 और XAUUSD के लिए 2) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- symbol की कीमतों में दशमलव की सटीकता बताता है
- कीमत को सही प्रारूप में दिखाने के लिए ज़रूरी है
- कीमत की गणना में इस्तेमाल होता है
- यह मान broker के अनुसार अलग हो सकता है

**मुख्य व्यवहार:**

- प्रमुख forex pairs में आम तौर पर 5 digits होते हैं (EURUSD: 1.08432)
- JPY pairs में आम तौर पर 3 digits होते हैं (USDJPY: 149.385)
- metals में आम तौर पर 2 digits होते हैं (XAUUSD: 2043.50)
- कीमत को सही ढंग से दिखाने के लिए इसकी ज़रूरत होती है
- round करने की गणना में इसका इस्तेमाल होता है

---

## ⚡ अंदरूनी प्रक्रिया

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

**कॉल का क्रम:**

1. Sugar, SYMBOL_DIGITS property के साथ Service.get_symbol_integer() call करता है
2. Service request को Account.symbol_info_integer() तक भेजता है
3. Account property enum के साथ gRPC request भेजता है
4. Terminal symbol के digits का मान प्राप्त करता है
5. दशमलव स्थानों की संख्या वाला integer लौटाता है

**संबंधित files:**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## कब इस्तेमाल करें

**`get_symbol_digits()` का उपयोग करें, जब:**

- कीमतों को दिखाने के लिए format करना हो
- कीमतों को सही precision पर round करना हो
- कीमतों का अंतर निकालना हो
- कीमतों के मान log करने हों
- कीमत के input की validation करनी हो

**इन स्थितियों में उपयोग न करें:**

- `SymbolInfo` पहले से मौजूद हो (`info.digits` इस्तेमाल करें)
- symbol code में तय हो और उसके digits मालूम हों
- सटीक formatting की ज़रूरत न हो
- volumes के साथ काम हो, कीमतों के साथ नहीं

---

## 🔗 उदाहरण

### उदाहरण 1: कीमतों को सही format में दिखाएँ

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
        # digits प्राप्त करें
        digits = await sugar.get_symbol_digits(symbol)

        # मौजूदा price प्राप्त करें
        bid = await sugar.get_bid(symbol)

        # सही precision के साथ format करें
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} अंक)")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### उदाहरण 2: कीमत को सही precision पर round करें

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

    # user अपनी कीमत की गणना करता है
    calculated_price = 1.084567890123  # Too many decimals

    # मान्य precision प्राप्त करें
    digits = await sugar.get_symbol_digits(symbol)

    # मान्य precision तक round करें
    valid_price = round(calculated_price, digits)

    print(f"गणना की गई कीमत: {calculated_price}")
    print(f"{digits} digits तक round की गई कीमत: {valid_price:.{digits}f}")

    # अब इसे order में इस्तेमाल करना सुरक्षित है
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### उदाहरण 3: pip value निकालें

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

    # दो prices प्राप्त करें
    price1 = 1.08432
    price2 = 1.08567

    # pip का आकार जानने के लिए digits लें
    digits = await sugar.get_symbol_digits(symbol)

    # अंतर निकालें
    diff = abs(price2 - price1)

    # digits के आधार पर pips में बदलें
    if digits == 5 or digits == 3:
        # 5-digit pricing में: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4-digit pricing में: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} अंक):")
    print(f"कीमत 1: {price1:.{digits}f}")
    print(f"कीमत 2: {price2:.{digits}f}")
    print(f"अंतर: {pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## आम गलतियाँ

**गलती 1: digits को code में तय कर देना**
```python
# त्रुटि: digits broker के अनुसार अलग हो सकते हैं
price = 1.08432
formatted = f"{price:.5f}"  # Assumes 5 digits

# यह कुछ brokers पर काम करता है, दूसरों पर नहीं
```

**समाधान:** digits को हर बार API से प्राप्त करें
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**गलती 2: digits और point को एक समझना**
```python
# ERROR: digits और point value अलग-अलग हैं
digits = await sugar.get_symbol_digits("EURUSD")  # Returns 5

# यह point (0.00001) के बराबर नहीं है
point = 10 ** -digits  # 0.00001 ✓
```

**समाधान:** point का मान `SymbolInfo` से लें
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**गलती 3: गलत decimal separator इस्तेमाल करना**
```python
# system locale में comma का उपयोग हो सकता है
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # Might print "1,08432" in some locales

# MT5 में comma के बजाय dot ज़रूरी है
```

**समाधान:** decimal separator के रूप में dot का उपयोग करें
```python
# MT5 के लिए हमेशा dot का उपयोग करें
formatted = f"{price:.{digits}f}".replace(',', '.')

# या formatting स्पष्ट रूप से तय करें
formatted = "{:.{}f}".format(price, digits)
```

---

## उपयोगी सुझाव

**सुझाव 1: कीमत format करने वाला helper बनाएँ
```python
async def format_price(sugar, symbol, price):
    """symbol के लिए सही precision में price format करें।"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# Usage
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**सुझाव 2: कीमत जाँचने वाला helper बनाएँ
```python
async def validate_price_precision(sugar, symbol, price):
    """जाँचें कि price की precision मान्य है या नहीं।"""
    digits = await sugar.get_symbol_digits(symbol)

    # मान्य precision तक round करें
    rounded = round(price, digits)

    # Check if it changed
    if rounded != price:
        print(f"चेतावनी: कीमत {price} को round करके {rounded:.{digits}f} किया गया")
        return rounded

    return price

# Usage
price = 1.084567890  # Too many decimals
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**सुझाव 3: कई symbols की कीमतों की table बनाएँ
```python
async def price_table(sugar, symbols):
    """कई symbols की prices को सही format में दिखाएँ।"""
    print(f"{'symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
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

## 📚 यह भी देखें

- [get_symbol_info](get_symbol_info.md) — symbol की पूरी जानकारी देखें (इसमें digits शामिल हैं)
- [get_bid](../3.%20Prices_Quotes/get_bid.md) — मौजूदा BID price लें
- [get_ask](../3.%20Prices_Quotes/get_ask.md) — मौजूदा ASK price लें
