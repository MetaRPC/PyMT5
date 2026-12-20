# जाँचें कि symbol उपलब्ध है (`is_symbol_available`)

> **Sugar method:** जाँचता है कि trading symbol मौजूद है और उपलब्ध है या नहीं।

**API जानकारी:**

* **विधि:** `sugar.is_symbol_available(symbol)`
* **रिटर्न:** symbol मौजूद होने पर `True`, अन्यथा `False`
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | जाँचने के लिए trading symbol (जैसे "EURUSD") |

---

## रिटर्न वैल्यू

| प्रकार | विवरण |
|------|-------------|
| `bool` | symbol मौजूद और उपलब्ध हो तो `True`, अन्यथा `False` |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- जाँचता है कि symbol broker पर मौजूद है या नहीं
- जाँचता है कि symbol अभी उपलब्ध है या नहीं
- trade से पहले जल्दी validation करता है
- boolean (`True`/`False`) लौटाता है

**मुख्य व्यवहार:**

- symbol मौजूद न हो तो `False` लौटाता है
- symbol बंद हो तो `False` लौटाता है
- symbol name में uppercase और lowercase का अंतर मायने रखता है
- एक तेज़ query करता है (batch में नहीं)
- यह नहीं जाँचता कि symbol पर trade किया जा सकता है या नहीं; केवल उसका मौजूद होना जाँचता है

---

## ⚡ अंदरूनी प्रक्रिया

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**कॉल का क्रम:**

1. Sugar symbol name के साथ Service.symbol_exist() call करता है
2. Service request को Account.symbol_exist() तक भेजता है
3. Account terminal को gRPC request भेजता है
4. Terminal जाँचता है कि symbol मौजूद है या नहीं
5. `(exists: bool, unknown)` tuple लौटाता है
6. Sugar `exists` का boolean मान निकालकर लौटाता है

**संबंधित files:**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## कब इस्तेमाल करें

**`is_symbol_available()` का उपयोग करें, जब:**

- trade से पहले user input जाँचना हो
- जानकारी लेने से पहले symbol का मौजूद होना जाँचना हो
- trading loops में errors रोकने हों
- configuration में symbol जाँचना हो
- सुरक्षित trading application बनानी हो

**इन स्थितियों में उपयोग न करें:**

- symbol का मौजूद होना पहले से मालूम हो (जाँच छोड़ दें)
- symbol की पूरी जानकारी चाहिए हो (`get_symbol_info()` इस्तेमाल करें)
- सभी symbols की सूची चाहिए हो (`get_all_symbols()` इस्तेमाल करें)
- symbol code में तय हो और पहले से valid हो

---

## 🔗 उदाहरण

### उदाहरण 1: trade से पहले symbol जाँचें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # Check if symbol exists
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} उपलब्ध है")

        # trade करना सुरक्षित है
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"Order भेजा गया: {ticket}")
    else:
        print(f"यह symbol इस broker पर उपलब्ध नहीं है: {symbol}")

# Output:
# EURUSD is available
# Order placed: 123456789
```

### उदाहरण 2: user input जाँचें

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # user symbol देता है
    user_symbol = input("Enter symbol: ").upper()

    # Validate
    if not await sugar.is_symbol_available(user_symbol):
        print(f"त्रुटि: '{user_symbol}' उपलब्ध नहीं है")
        print("symbol name जाँचें और फिर कोशिश करें")
        return

    # valid symbol के साथ आगे बढ़ें
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# उदाहरण संवाद:
# symbol दर्ज करें: FAKEUSD
# त्रुटि: 'FAKEUSD' is not available
# symbol name जाँचें और फिर कोशिश करें
```

### उदाहरण 3: symbols की सूची जाँचें

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # user की watchlist
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # सभी symbols validate करें
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"मान्य symbols ({len(valid_symbols)}): {valid_symbols}")
    print(f"अमान्य symbols ({len(invalid_symbols)}): {invalid_symbols}")

# Output:
# मान्य symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## आम गलतियाँ

**गलती 1: uppercase और lowercase का अंतर भूलना**
```python
# ERROR: Symbol के uppercase/lowercase का महत्व है
exists = await sugar.is_symbol_available("eurusd")
# broker "EURUSD" नाम इस्तेमाल करे तो यह False लौटाता है
```

**समाधान:** हमेशा uppercase इस्तेमाल करें
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**गलती 2: उपलब्ध होने को trade किए जा सकने के बराबर मानना**
```python
# symbol मौजूद है, लेकिन अभी उस पर trade करना संभव न हो
if await sugar.is_symbol_available("EURUSD"):
    # Symbol मौजूद है, लेकिन हो सकता है कि:
    # - market बंद है
    # - trading बंद है
    # - margin पर्याप्त नहीं है
    await sugar.buy_market("EURUSD", volume=0.1)  # May still fail
```

**समाधान:** trade से जुड़े errors अलग से संभालें
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"trade विफल हुआ: {e}")
```

**गलती 3: हर operation से पहले जाँच करना**
```python
# एक ही जाँच बार-बार करना
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # Already validates

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # Also validates
```

**समाधान:** एक बार जाँचें, फिर आगे बढ़ें
```python
# एक ही validation
if await sugar.is_symbol_available("EURUSD"):
    # इसके बाद की calls काम करेंगी
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## उपयोगी सुझाव

**सुझाव 1: fallback के साथ validation करें
```python
async def get_symbol_with_fallback(primary, fallback):
    """पहले मुख्य symbol आज़माएँ; उपलब्ध न हो तो वैकल्पिक symbol इस्तेमाल करें।"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} उपलब्ध नहीं है; {fallback} इस्तेमाल कर रहे हैं")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# इस्तेमाल का उदाहरण
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**सुझाव 2: batch validation helper बनाएँ
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """कई symbols की कुशलता से जाँच करें।"""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# इस्तेमाल का उदाहरण
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"मान्य: {valid}")
print(f"अमान्य: {invalid}")
```

**सुझाव 3: सुरक्षित symbol getter बनाएँ
```python
async def get_symbol_info_safe(symbol: str):
    """पहले जाँचें कि symbol मौजूद है, फिर उसकी जानकारी लें।"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' उपलब्ध नहीं है")

    return await sugar.get_symbol_info(symbol)

# इस्तेमाल का उदाहरण
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"जानकारी मिली: {info.name}")
except ValueError as e:
    print(f"त्रुटि: {e}")
```

---

## 📚 यह भी देखें

- [get_symbol_info](get_symbol_info.md) — symbol की पूरी जानकारी लें
- [get_all_symbols](get_all_symbols.md) — सभी उपलब्ध symbols की सूची लें
- [get_symbol_digits](get_symbol_digits.md) — दशमलव स्थानों की संख्या लें
