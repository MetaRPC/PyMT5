# अधिकतम lot size प्राप्त करें (`get_max_lot_size`)

> **Sugar method:** trading symbol के लिए अधिकतम अनुमत position size लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_max_lot_size(symbol)`
* **रिटर्न:** lots में अधिकतम volume (float)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | प्रकार | आवश्यक | डिफ़ॉल्ट | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | trading symbol (जैसे "EURUSD") |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `float` | lots में अधिकतम volume (ज़्यादातर forex pairs के लिए जैसे 100.0) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- broker द्वारा अनुमत अधिकतम lot size प्राप्त करता है
- यह सीमा symbol के अनुसार अलग होती है
- volume validation के लिए ज़रूरी है
- symbol के trading parameters का हिस्सा

**मुख्य व्यवहार:**

- broker द्वारा तय अधिकतम मान लौटाता है
- प्रमुख forex pairs के लिए आमतौर पर 100.0 lots
- symbol के type के अनुसार बदल सकता है
- यह सीमा पार करने पर order reject हो सकता है
- SymbolInfo.volume_max के बराबर है

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**कॉल का क्रम:**

1. Sugar SYMBOL_VOLUME_MAX property के साथ Service.get_symbol_double() call करता है
2. Service request को Account.symbol_info_double() तक भेजता है
3. Account property enum के साथ gRPC request भेजता है
4. Terminal symbol का अधिकतम volume प्राप्त करता है
5. float value (अधिकतम lots) लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## कब इस्तेमाल करें

**इन स्थितियों में `get_max_lot_size()` इस्तेमाल करें:**

- बड़े position size validate करने हों
- position size validator बनाना हो
- trading limits जाँचनी हों
- calculate किए गए volume को सीमा में रखना हो
- risk management system बनाना हो

**इन स्थितियों में इस्तेमाल न करें:**

- SymbolInfo पहले से हो (`info.volume_max` इस्तेमाल करें)
- छोटी positions पर trade कर रहे हों (सीमा तक पहुँचने की संभावना कम है)
- maximum hardcode किया हुआ है और पता है
- volume validate नहीं कर रहे हों

---

## 🔗 उदाहरण

### उदाहरण 1: अधिकतम lot size जाँचें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("अधिकतम lot sizes:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# Output:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### उदाहरण 2: trading से पहले volume validate करें

```python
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
    desired_volume = 150.0  # Too large

    # अधिकतम मान लें
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"त्रुटि: {desired_volume} lots अधिकतम सीमा {max_volume} से अधिक हैं")
        print(f"अधिकतम सीमा तक घटाया जा रहा है: {max_volume}")
        desired_volume = max_volume

    # अब trade करना सुरक्षित है
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"order भेज दिया गया: {ticket} ({desired_volume} lots)")

# Output:
# त्रुटि: 150.0 lots, 100.0 lots की अधिकतम सीमा से अधिक हैं
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### उदाहरण 3: calculate किए गए volume को सीमा में रखें

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # risk के आधार पर position size calculate करें
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # High risk
        sl_pips=10  # Tight SL
    )

    print(f"गणना की गई volume: {calculated_volume} lots")

    # सीमाएँ लें
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # सीमा के भीतर रखें
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"volume सीमा के अनुसार बदला गया: {final_volume} lots")

    # सुरक्षित volume के साथ trade करें
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"order भेज दिया गया: {ticket}")

# Output:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## आम गलतियाँ

**गलती 1: सभी symbols के लिए एक ही maximum मान लेना**
```python
# ERROR: maximum symbol के अनुसार बदलता है
max_forex = 100.0  # Hardcoded for forex

# crypto का अधिकतम मान अलग हो सकता है
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # May fail
```

**समाधान:** Always fetch dynamically
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**गलती 2: न्यूनतम सीमा भी न जाँचना**
```python
# केवल अधिकतम सीमा जाँची जा रही है
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# लेकिन न्यूनतम 0.01 हो सकता है
await sugar.buy_market("EURUSD", volume=volume)  # Fails
```

**समाधान:** न्यूनतम और अधिकतम, दोनों जाँचें
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**गलती 3: rounding की छोटी-सी गलती से सीमा पार करना**
```python
# floating point के कारण calculation थोड़ी सीमा पार कर सकती है
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# सख्त तुलना विफल हो सकती है
if calculated > max_vol:
    # ज़रूरत से ज़्यादा नीचे round हो जाता है
```

**समाधान:** Round to volume step first
```python
info = await sugar.get_symbol_info("EURUSD")

# step के अनुसार round करें
volume = round(calculated / info.volume_step) * info.volume_step

# फिर सीमा में रखें
volume = min(volume, info.volume_max)
```

---

## उपयोगी सुझाव

**सुझाव 1: volume validate करने वाला helper**
```python
async def validate_volume(sugar, symbol, volume):
    """सीमाओं के अनुसार volume की जाँच और समायोजन करें।"""
    info = await sugar.get_symbol_info(symbol)

    # step के अनुसार round करें
    volume = round(volume / info.volume_step) * info.volume_step

    # सीमा के भीतर रखें
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# इस्तेमाल का उदाहरण
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"volume को {desired} से बदलकर {safe_volume} किया गया")
```

**सुझाव 2: volume की सभी सीमाएँ प्राप्त करें**
```python
async def get_volume_constraints(sugar, symbol):
    """volume से जुड़ी सभी सीमाएँ प्राप्त करें।"""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# इस्तेमाल का उदाहरण
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"volume की सीमा: {constraints['range']}")
print(f"step: {constraints['step']}")
print(f"संभव मान: {constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**सुझाव 3: सुरक्षित volume calculator**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """सभी सीमाओं का पालन करने वाला volume निकालें।"""
    info = await sugar.get_symbol_info(symbol)

    # step के अनुसार round करें
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # सीमा के भीतर रखें
    if volume < info.volume_min:
        print(f"volume {desired_volume}, न्यूनतम {info.volume_min} से कम है; न्यूनतम इस्तेमाल होगा")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"volume {desired_volume}, अधिकतम {info.volume_max} से ज़्यादा है; अधिकतम इस्तेमाल होगा")
        volume = info.volume_max

    # अंतिम validation करें
    if volume != desired_volume:
        print(f"volume समायोजित की गई: {desired_volume} → {volume}")

    return volume

# इस्तेमाल का उदाहरण
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: Adjusted volume: 150.0 → 100.0
```

---

## यह भी देखें

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - symbol की पूरी जानकारी प्राप्त करें (volume_max सहित)
- [calculate_position_size](calculate_position_size.md) - risk के साथ position size calculate करें
- [can_open_position](can_open_position.md) - जाँचें कि position खोली जा सकती है या नहीं
