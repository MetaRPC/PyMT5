# symbol की जानकारी लें (`get_symbol_info`)

> **Sugar method:** symbol के सभी trading parameters लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_symbol_info(symbol)`
* **रिटर्न:** trading parameters वाला `SymbolInfo` dataclass
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | trading symbol (जैसे "EURUSD") |

---

## रिटर्न वैल्यू

`SymbolInfo` dataclass में ये fields होते हैं:

| field | प्रकार | विवरण |
|-------|------|-------------|
| `name` | `str` | symbol का नाम |
| `bid` | `float` | मौजूदा BID price |
| `ask` | `float` | मौजूदा ASK price |
| `spread` | `int` | मौजूदा spread, points में |
| `digits` | `int` | कीमत में दशमलव स्थानों की संख्या |
| `point` | `float` | कीमत में न्यूनतम बदलाव (EURUSD के लिए 0.00001) |
| `volume_min` | `float` | lots में न्यूनतम volume |
| `volume_max` | `float` | lots में अधिकतम volume |
| `volume_step` | `float` | volume का step (जैसे 0.01) |
| `contract_size` | `float` | contract का आकार (standard forex के लिए 100,000) |

**यह exception उठाता है:**

- symbol न मिलने पर `ValueError`

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- एक call में symbol के सभी parameters प्राप्त करता है
- व्यवस्थित `SymbolInfo` object लौटाता है
- कई अलग-अलग calls करने से अधिक efficient है
- मौजूदा कीमतें और trading की सीमाएँ भी शामिल करता है

**मुख्य व्यवहार:**

- symbol मौजूद न होने पर `ValueError` उठाता है
- मौजूदा कीमतें (BID/ASK) लौटाता है
- validation के लिए volume की सीमाएँ शामिल करता है
- margin और pip की गणना के लिए contract का आकार देता है

---

## ⚡ अंदरूनी प्रक्रिया

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**कॉल का क्रम:**

1. Sugar symbol filter के साथ Service.get_symbol_params_many() call करता है
2. Service request को Account.symbol_params_many() तक भेजता है
3. Account terminal को gRPC request भेजता है
4. Sugar, SymbolParams से 10 ज़रूरी fields निकालता है
5. `SymbolInfo` dataclass लौटाता है

**संबंधित files:**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## कब इस्तेमाल करें

**`get_symbol_info()` का उपयोग करें, जब:**

- symbol के कई parameters चाहिए हों
- trade करने से पहले volume जाँचना हो
- pip value निकालनी हो
- सही digits के साथ price format करनी हो
- trading की सीमाएँ जाँचनी हों

**इन स्थितियों में उपयोग न करें:**

- केवल मौजूदा कीमत चाहिए हो (`get_bid()`/`get_ask()` इस्तेमाल करें)
- केवल एक parameter चाहिए हो (उसके लिए बना method इस्तेमाल करें)
- सभी symbols चाहिए हों (`get_all_symbols()` इस्तेमाल करें)

---

## 🔗 उदाहरण

### उदाहरण 1: symbol की बुनियादी जानकारी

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

    # EURUSD की जानकारी प्राप्त करें
    info = await sugar.get_symbol_info("EURUSD")

    print(f"symbol: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"दशमलव अंक: {info.digits}")
    print(f"point: {info.point}")
    print(f"volume की सीमा: {info.volume_min} - {info.volume_max}")
    print(f"volume step: {info.volume_step}")
    print(f"contract का आकार: {info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# दशमलव अंक: 5
# point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### उदाहरण 2: volume की जाँच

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

    # symbol की जानकारी प्राप्त करें
    info = await sugar.get_symbol_info(symbol)

    # volume validate करें
    if desired_volume < info.volume_min:
        print(f"volume बहुत कम है (न्यूनतम: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"volume बहुत ज़्यादा है (अधिकतम: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # सबसे नज़दीकी step पर round करें
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"volume समायोजित की गई: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # अब trade करना सुरक्षित है
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### उदाहरण 3: pip value निकालें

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

    # 1 lot की pip value निकालें
    # forex के लिए: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} की pip value (1 lot):")
    print(f"  point: {info.point}")
    print(f"  contract का आकार: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 0.1 lot के लिए
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: हर pip पर ${pip_value_mini:.2f}")

# Output:
# EURUSD Pip Value (1 lot):
#   point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## आम गलतियाँ

**गलती 1: `ValueError` को न संभालना**
```python
# त्रुटि: Symbol doesn't exist
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**समाधान:** try-except का उपयोग करें या पहले जाँच लें
```python
# Check if exists first
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**गलती 2: पुरानी कीमतों का उपयोग करना
```python
# SymbolInfo में कीमतें snapshot के रूप में होती हैं
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# अब info.bid और info.ask की कीमतें 60 सेकंड पुरानी हैं!
```

**समाधान:** जानकारी फिर से लें या `get_bid()`/`get_ask()` इस्तेमाल करें
```python
# मौजूदा कीमत पाने के लिए अलग methods इस्तेमाल करें
current_bid = await sugar.get_bid("EURUSD")

# या symbol की जानकारी refresh करें
info = await sugar.get_symbol_info("EURUSD")
```

**गलती 3: point और pip को एक समझना**
```python
# point और pip अलग-अलग हैं
info = await sugar.get_symbol_info("EURUSD")

# Point = कीमत में न्यूनतम बदलाव (0.00001)
# Pip = 10 points (0.0001)

# points से pips निकालें
spread_pips = info.spread / 10  # Convert points to pips
```

---

## उपयोगी सुझाव

**सुझाव 1: कीमतों को सही format करें**
```python
info = await sugar.get_symbol_info("EURUSD")

# formatting के लिए digits का उपयोग करें
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"price: {formatted}")  # 1.08432 (5 decimals)
```

**सुझाव 2: volume जाँचें और समायोजित करें**
```python
def adjust_volume(desired, info):
    """symbol की सीमाओं के अनुसार volume समायोजित करें।"""
    # min/max सीमा के भीतर रखें
    volume = max(info.volume_min, min(desired, info.volume_max))

    # step के अनुसार round करें
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**सुझाव 3: symbol की जानकारी cache करें**
```python
# अक्सर इस्तेमाल होने वाले symbols को cache करें
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """cache का उपयोग करके symbol की जानकारी लें।"""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# cache में मौजूद जानकारी इस्तेमाल करें
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 यह भी देखें

- [get_all_symbols](get_all_symbols.md) — सभी उपलब्ध symbols की सूची लें
- [is_symbol_available](is_symbol_available.md) — जाँचें कि symbol उपलब्ध है या नहीं
- [get_symbol_digits](get_symbol_digits.md) — केवल दशमलव स्थानों की संख्या लें
- [get_min_stop_level](get_min_stop_level.md) — SL/TP की न्यूनतम दूरी लें
