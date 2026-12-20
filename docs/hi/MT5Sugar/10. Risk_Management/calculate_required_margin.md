# ज़रूरी margin calculate करें (`calculate_required_margin`)

> **Sugar method:** दिए गए parameters के साथ position खोलने के लिए ज़रूरी margin calculate करता है।

**API जानकारी:**

* **विधि:** `sugar.calculate_required_margin(symbol, volume, order_type)`
* **रिटर्न:** account currency में ज़रूरी margin (float)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | Type | ज़रूरी | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | trading symbol (जैसे "EURUSD") |
| `volume` | `float` | हाँ | - | lots में position volume |
| `order_type` | `Optional[int]` | नहीं | `None` | order type enum (डिफ़ॉल्ट रूप से BUY) |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `float` | account currency में ज़रूरी margin (जैसे USD) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- position खोलने के लिए ज़रूरी margin calculate करता है
- MT5 की built-in margin calculation इस्तेमाल करता है
- leverage और symbol specifications को ध्यान में रखता है
- account currency में राशि लौटाता है

**मुख्य व्यवहार:**

- type न देने पर BUY order को default मानता है
- मौजूदा market price इस्तेमाल करता है (BUY के लिए ASK, SELL के लिए BID)
- गणना का सूत्र: `margin = (volume × contract_size × price) / leverage`
- Service layer को छोड़कर सीधे Account को call करता है
- MT5 से वास्तविक margin requirement लौटाता है

**सूत्र:**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**कॉल का क्रम:**

1. Sugar मौजूदा price पाने के लिए Service.get_symbol_tick() को call करता है
2. Sugar, order_type के आधार पर price तय करता है (BUY के लिए ASK, SELL के लिए BID)
3. Sugar symbol, type, volume और price से OrderCalcMarginRequest बनाता है
4. Sugar, Service से Account instance लेता है
5. Sugar सीधे Account.order_calc_margin() को call करता है
6. Account gRPC margin calculation request भेजता है
7. Terminal सटीक margin requirement की गणना करता है
8. float के रूप में margin value लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1841`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## कब इस्तेमाल करें

**इन स्थितियों में `calculate_required_margin()` इस्तेमाल करें:**

- trading से पहले पर्याप्त margin है या नहीं जाँचना हो
- वहन की जा सकने वाली अधिकतम position size calculate करनी हो
- risk management की calculation करनी हो
- trade से पहले validation करनी हो
- margin level monitor करना हो

**इन स्थितियों में इस्तेमाल न करें:**

- सटीक margin की ज़रूरत न हो (estimate इस्तेमाल करें)
- अनुमानित margin पहले से पता हो
- margin की कोई सीमा न हो
- performance बहुत अहम हो

---

## 🔗 उदाहरण

### उदाहरण 1: trading से पहले margin जाँचें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # ज़रूरी margin calculate करें
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # उपलब्ध margin लें
    free_margin = await sugar.get_free_margin()

    print(f"ज़रूरी margin: ${margin_needed:.2f}")
    print(f"उपलब्ध margin: ${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("margin पर्याप्त है - position खोली जा रही है")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"position खोल दी गई: {ticket}")
    else:
        print("margin पर्याप्त नहीं है")
        shortage = margin_needed - free_margin
        print(f"इतनी कमी है: ${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# margin पर्याप्त है — position खोली जा सकती है
# Order opened: 123456789
```

### उदाहरण 2: अधिकतम वहन योग्य volume calculate करें

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # उपलब्ध margin लें
    free_margin = await sugar.get_free_margin()

    print(f"उपलब्ध margin: ${free_margin:.2f}")

    # अधिकतम volume ढूँढ़ने के लिए binary search करें
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # symbol के step के अनुसार round करें
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"अधिकतम वहन योग्य volume: {best_volume} lots")
    print(f"ज़रूरी margin: ${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# अधिकतम वहन योग्य volume: 4.61 lots
# Margin required: $4998.23
```

### उदाहरण 3: अलग-अलग symbols के margin की तुलना करें

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"के लिए ज़रूरी margin {volume} lot:")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}: ${margin:.2f}")

    # उपलब्ध margin लें
    free_margin = await sugar.get_free_margin()
    print(f"\nउपलब्ध margin: ${free_margin:.2f}")

    # सबसे कम margin वाला symbol ढूँढ़ें
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\ntrade करने के लिए सबसे कम लागत वाला: {cheapest} (${margins[cheapest]:.2f})")

# Output:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## आम गलतियाँ

**गलती 1: मौजूदा positions को ध्यान में न रखना**
```python
# त्रुटि: free margin में खुली positions का असर पहले से शामिल होता है
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# यह सही है - open positions की वजह से free_margin पहले ही कम हो चुका है
if margin_needed <= free_margin:
    # position खोलना सुरक्षित है
```

**गलती 2: पुरानी margin calculation इस्तेमाल करना**
```python
# ERROR: कीमत बदलने पर margin भी बदलता है
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# margin calculation अब पुरानी हो चुकी है
if margin <= free_margin:  # Old margin value
    await sugar.buy_market("EURUSD", volume=1.0)
```

**समाधान:** trade से ठीक पहले calculate करें
```python
# trade भेजने से ठीक पहले नया margin calculate करें
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # तुरंत execute करें
    await sugar.buy_market("EURUSD", volume=1.0)
```

**गलती 3: Ignoring order_type parameter**
```python
# ज़्यादातर मामलों में BUY/SELL का margin समान होता है
# कुछ symbols में direction के अनुसार margin अलग हो सकता है

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# default रूप से BUY इस्तेमाल होता है
```

**समाधान:** Specify order type if needed
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY के लिए
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL के लिए
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## उपयोगी सुझाव

**सुझाव 1: margin जाँचने वाला helper**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """जाँचें कि position के लिए margin पर्याप्त है या नहीं।"""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"margin कम है: ${margin_needed:.2f} चाहिए, "
            f"${free_margin:.2f} उपलब्ध है, ${shortage:.2f} की कमी है"
        )

    return True

# इस्तेमाल का उदाहरण
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"नहीं खोल सकते: {e}")
```

**सुझाव 2: trade के बाद margin level calculate करें**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """दिखाएँ कि trade के बाद margin level में क्या बदलाव होगा।"""
    # मौजूदा स्थिति
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # अतिरिक्त ज़रूरी margin calculate करें
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # trade के बाद की अनुमानित स्थिति
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("मौजूदा स्थिति:")
    print(f"  margin: ${margin:.2f}")
    print(f"  free margin: ${free_margin:.2f}")
    print(f"  margin level: {margin_level:.2f}%")

    print(f"\n{symbol} की {volume} lots खोलने के बाद:")
    print(f"  margin: ${new_margin:.2f} (+${additional_margin:.2f})")
    print(f"  free margin: ${new_free_margin:.2f}")
    print(f"  margin level: {new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\nचेतावनी: margin level 100% से नीचे आ जाएगा!")

# इस्तेमाल का उदाहरण
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**सुझाव 3: लक्ष्य margin level के लिए उपयुक्त volume ढूँढ़ें**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """लक्ष्य margin level बनाए रखने वाला volume निकालें।"""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # अधिकतम अनुमत अतिरिक्त margin calculate करें
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print(f"margin level पहले ही लक्ष्य से नीचे है")
        return 0.0

    # volume ढूँढ़ने के लिए binary search करें
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # symbol के step के अनुसार round करें
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# इस्तेमाल का उदाहरण
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"200% margin level बनाए रखने के लिए सुरक्षित volume: {volume} lots")
```

---

## यह भी देखें

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - उपलब्ध margin प्राप्त करें
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - margin level प्रतिशत प्राप्त करें
- [can_open_position](can_open_position.md) - जाँचें कि position खोली जा सकती है या नहीं
- [calculate_position_size](calculate_position_size.md) - risk के आधार पर position size calculate करें
