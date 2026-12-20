# जाँचें कि position खोली जा सकती है या नहीं (`can_open_position`)

> **Sugar method:** जाँचता है कि दिए गए parameters के साथ position खोली जा सकती है या नहीं।

**API जानकारी:**

* **विधि:** `sugar.can_open_position(symbol, volume)`
* **रिटर्न:** (can_open: bool, reason: str) का tuple
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 इनपुट पैरामीटर

| पैरामीटर | Type | ज़रूरी | Default | विवरण |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | हाँ | - | trading symbol (जैसे "EURUSD") |
| `volume` | `float` | हाँ | - | lots में position volume |

---

## रिटर्न वैल्यू

| Type | विवरण |
|------|-------------|
| `Tuple[bool, str]` | पहला element: खोल सकें तो True, वरना False। दूसरा element कारण बताने वाली string है ("OK" या error का विवरण)। |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- order भेजने से पहले उसकी जाँच करता है
- margin requirements जाँचता है
- symbol उपलब्ध है या नहीं जाँचता है
- volume की सीमाएँ जाँचता है
- कारण सहित validation का नतीजा लौटाता है

**मुख्य व्यवहार:**

- मौजूदा ASK price पर BUY order का simulation करता है
- वास्तव में order नहीं भेजता
- MT5 का order_check function इस्तेमाल करता है
- (success, message) का tuple लौटाता है
- return code 0 = OK
- non-zero code = validation असफल

---

## ⚡ अंदरूनी कार्यप्रणाली

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**कॉल का क्रम:**

1. Sugar मौजूदा price के लिए Service.get_symbol_tick() call करता है
2. Sugar, BUY order के साथ MrpcMqlTradeRequest बनाता है
3. Sugar wraps request in OrderCheckRequest
4. Sugar, Service.check_order() को call करता है
5. Service request को Account.order_check() तक भेजता है
6. Account, order की जाँच के लिए gRPC request भेजता है
7. Terminal validates order parameters
8. code और comment वाला नतीजा लौटता है
9. Sugar (success: bool, reason: str) tuple लौटाता है

**संबंधित फ़ाइलें:**

- Sugar: `src/pymt5/mt5_sugar.py:1774`
- Service: `src/pymt5/mt5_service.py:1018`

---

## कब इस्तेमाल करें

**इन स्थितियों में `can_open_position()` इस्तेमाल करें:**
- order भेजने से पहले उसे validate करना हो
- margin उपलब्ध है या नहीं जाँचना हो
- trading system में pre-flight check करने हों
- error रोकने हों
- सुरक्षित trading application बनानी हो

**इन स्थितियों में इस्तेमाल न करें:**
- order सफल होगा, इस बात का भरोसा हो
- performance बहुत अहम हो (adds extra call)
- order validation दोहराव होगी
- demo account से test कर रहे हों

---

## 🔗 उदाहरण

### उदाहरण 1: खोलने से पहले validation करें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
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

    # जाँचें कि position खोली जा सकती है या नहीं
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"validation सफल रही: {reason}")

        # position खोलना सुरक्षित है
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"position खोल दी गई: {ticket}")
    else:
        print(f"position नहीं खोल सकते: {reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### उदाहरण 2: trading से पहले margin जाँचें

```python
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

    # बड़ी position खोलनी है
    desired_volume = 10.0

    # जाँचें कि यह संभव है या नहीं
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"{desired_volume} lots की position नहीं खोल सकते: {reason}")

        # छोटा size आज़माएँ
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"{volume} lots की position खोली जा सकती है")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"खोल दिया गया: {ticket}")
                break
    else:
        print(f"पूरी {desired_volume} lots की position खोली जा सकती है")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### उदाहरण 3: कई symbols validate करें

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

    # कई symbols जाँचें
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("जाँच रहे हैं कि किन symbols पर trade कर सकते हैं:")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}: OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}: {reason}")

    print(f"\ntrade के लिए उपलब्ध ({len(tradable)}): {tradable}")
    print(f"trade के लिए अनुपलब्ध ({len(not_tradable)}): {not_tradable}")
```

---

## आम गलतियाँ

**गलती 1: error message में विस्तृत जानकारी की उम्मीद करना**
```python
# ERROR: reason string में पर्याप्त जानकारी न हो सकती है
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # संभव है कि केवल "Check failed: code=1" संदेश मिले
```

**समाधान:** हर शर्त की अलग से जाँच करें
```python
# margin अलग से जाँचें
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"margin पर्याप्त नहीं है: ${margin_needed:.2f} चाहिए, ${free_margin:.2f} उपलब्ध है")
```

**गलती 2: validation को सफलता की गारंटी मान लेना**
```python
# validation सफल होने के बाद भी order fail हो सकता है
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # जाँच और execution के बीच market की स्थिति बदल सकती है
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # फिर भी विफल हो सकता है
```

**समाधान:** order errors को संभालें
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"validation के बावजूद order विफल हुआ: {e}")
```

**गलती 3: केवल BUY orders validate करना**
```python
# can_open_position केवल BUY orders की जाँच करता है
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# लेकिन आप SELL खोलना चाह सकते हैं
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**समाधान:** margin के लिए validation, BUY और SELL दोनों दिशाओं में समान है
```python
# margin के मामले में BUY और SELL की validation समान है
# volume और margin की ज़रूरतें समान हैं
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # दोनों directions में काम करना चाहिए
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## उपयोगी सुझाव

**सुझाव 1: सुरक्षित trading wrapper**
```python
async def safe_buy_market(sugar, symbol, volume):
    """जाँच के बाद BUY position खोलें।"""
    # पहले validation करें
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"Cannot open position: {reason}")

    # position खोलें
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# इस्तेमाल का उदाहरण
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"खोल दिया गया: {ticket}")
except ValueError as e:
    print(f"त्रुटि: {e}")
```

**सुझाव 2: अधिकतम tradable volume ढूँढ़ें**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """खोले जा सकने वाले अधिकतम volume का पता लगाएँ।"""
    volume = start_volume

    # अधिकतम मान ढूँढ़ने के लिए binary search करें
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # आधा size आज़माएँ
        volume = volume / 2

    return 0.01  # न्यूनतम volume

# इस्तेमाल का उदाहरण
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"अधिकतम volume: {max_vol} lots")
```

**सुझाव 3: trade से पहले validation checklist**
```python
async def validate_trade(sugar, symbol, volume):
    """trade की पूरी जाँच करें।"""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # जाँच 1: symbol मौजूद है
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol उपलब्ध नहीं है"

    # जाँच 2: position खोली जा सकती है
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"जाँच विफल रही: {reason}"

    # जाँच 3: margin जाँच
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"margin कम है: ${margin_needed:.2f} चाहिए, ${free_margin:.2f} उपलब्ध है"

    return checks, "सभी जाँचें सफल रहीं"

# इस्तेमाल का उदाहरण
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"जाँच का नतीजा: {message}")
print(f"जाँचें: {checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## यह भी देखें

- [calculate_required_margin](calculate_required_margin.md) - ज़रूरी margin calculate करें
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - उपलब्ध margin जाँचें
- [buy_market](../4.%20Simple_Trading/buy_market.md) - BUY position खोलें
- [calculate_position_size](calculate_position_size.md) - सुरक्षित position size calculate करें
