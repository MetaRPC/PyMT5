# न्यूनतम stop level लें (`get_min_stop_level`)

> **Sugar method:** Stop Loss और Take Profit के लिए points में न्यूनतम दूरी लौटाता है।

**API जानकारी:**

* **विधि:** `sugar.get_min_stop_level(symbol)`
* **रिटर्न:** points में न्यूनतम stop level (integer)
* **परत:** HIGH (MT5Sugar)

---

## Method का signature

```python
async def get_min_stop_level(self, symbol: str) -> int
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
| `int` | points में न्यूनतम stop level (0 का अर्थ है कोई पाबंदी नहीं) |

---

## 🏛️ मुख्य बातें

**यह क्या करता है:**

- कीमत और SL/TP के बीच की न्यूनतम अनुमत दूरी देता है
- मान points में लौटाता है (pips में नहीं)
- SL/TP की जगह सही है या नहीं, यह जाँचने में काम आता है
- यह सीमा broker तय करता है

**मुख्य व्यवहार:**

- न्यूनतम दूरी की कोई पाबंदी न हो तो 0 लौटाता है
- मान points में होता है (EURUSD में: 1 point = 0.00001)
- SL और TP, दोनों के लिए एक ही न्यूनतम दूरी लागू होती है
- दूरी मौजूदा कीमत से मापी जाती है, open price से नहीं
- इस सीमा का उल्लंघन करने पर trade अस्वीकार हो जाता है

---

## ⚡ अंदरूनी प्रक्रिया

```
MT5Sugar.get_min_stop_level()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_TRADE_STOPS_LEVEL)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_TRADE_STOPS_LEVEL)
    ↓ MT5 Terminal
    ↓ returns minimum stop level
```

**कॉल का क्रम:**

1. Sugar, SYMBOL_TRADE_STOPS_LEVEL property के साथ Service.get_symbol_integer() call करता है
2. Service request को Account.symbol_info_integer() तक भेजता है
3. Account property enum के साथ gRPC request भेजता है
4. Terminal symbol का न्यूनतम stop level प्राप्त करता है
5. points में integer मान लौटाता है

**संबंधित files:**

- Sugar: `src/pymt5/mt5_sugar.py:1677`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## कब इस्तेमाल करें

**`get_min_stop_level()` का उपयोग करें, जब:**

- order भेजने से पहले SL/TP की जाँच करनी हो
- सुरक्षित SL/TP दूरी निकालनी हो
- order validation logic बनाना हो
- automated trading में errors रोकने हों
- SL/TP को broker की शर्तों के अनुसार बदलना हो

**इन स्थितियों में इसका उपयोग न करें:**

- broker की कोई पाबंदी न हो (तब भी यह 0 लौटाएगा)
- न्यूनतम दूरी पहले से मालूम हो
- orders में SL/TP का उपयोग न कर रहे हों
- केवल SL/TP के बिना market orders भेज रहे हों

---

## 🔗 उदाहरण

### उदाहरण 1: न्यूनतम stop level जाँचें

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_min_level():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # न्यूनतम stop level लें
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        print(f"{symbol}: न्यूनतम stop level की कोई पाबंदी नहीं")
    else:
        print(f"{symbol}: न्यूनतम stop level = {min_level} points")

        # points को price में बदलने के लिए symbol की जानकारी लें
        info = await sugar.get_symbol_info(symbol)
        min_distance = min_level * info.point

        print(f"SL/TP की न्यूनतम दूरी: {min_distance:.{info.digits}f}")

# Output:
# EURUSD: Minimum stop level = 20 points
# Minimum SL/TP distance: 0.00020
```

### उदाहरण 2: order भेजने से पहले SL/TP जाँचें

```python
async def validate_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # मौजूदा कीमत और न्यूनतम दूरी लें
    bid = await sugar.get_bid(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # कीमत से 10 points दूर SL रखने का लक्ष्य
    desired_sl_points = 10
    desired_sl = bid - (desired_sl_points * info.point)

    # जाँचें
    if min_level > 0 and desired_sl_points < min_level:
        print(f"त्रुटि: SL कीमत के बहुत पास है")
        print(f"तय दूरी: {desired_sl_points} points")
        print(f"न्यूनतम दूरी: {min_level} points")

        # न्यूनतम दूरी के अनुसार समायोजित करें
        adjusted_sl = bid - (min_level * info.point)
        print(f"समायोजित SL: {adjusted_sl:.{info.digits}f}")
    else:
        print(f"SL की जाँच सफल रही")

        # अब order रखना सुरक्षित है
        ticket = await sugar.sell_market_with_sltp(
            symbol,
            volume=0.1,
            sl=desired_sl
        )

# Output:
# ERROR: SL too close to price
# Desired: 10 points
# Minimum: 20 points
# Adjusted SL: 1.08412
```

### उदाहरण 3: सुरक्षित SL/TP calculator

```python
async def calculate_safe_sltp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # ज़रूरी मान प्राप्त करें
    ask = await sugar.get_ask(symbol)
    min_level = await sugar.get_min_stop_level(symbol)
    info = await sugar.get_symbol_info(symbol)

    # user 50 pips का SL/TP चाहता है
    desired_pips = 50
    desired_points = desired_pips * 10  # 500 points

    # न्यूनतम दूरी से तुलना करें
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"दूरी {desired_pips} से बदलकर {actual_points/10} pips की गई (broker की न्यूनतम सीमा)")

    # BUY order के लिए SL/TP निकालें
    sl_price = ask - (actual_points * info.point)
    tp_price = ask + (actual_points * info.point)

    print(f"entry price: {ask:.{info.digits}f}")
    print(f"SL: {sl_price:.{info.digits}f} ({actual_points} points)")
    print(f"TP: {tp_price:.{info.digits}f} ({actual_points} points)")

    # order भेजें
    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=0.1,
        sl=sl_price,
        tp=tp_price
    )
    print(f"Order भेजा गया: {ticket}")
```

---

## आम गलतियाँ

**गलती 1: points और pips में भ्रमित होना**
```python
# त्रुटि: min_level points में है, pips में नहीं
min_level = await sugar.get_min_stop_level("EURUSD")
# यह 2 pips नहीं, 20 points लौटाता है

# 20 points के बजाय SL को 20 pips दूर रखना
info = await sugar.get_symbol_info("EURUSD")
sl = bid - (min_level * info.point * 10)  # WRONG! Too far
```

**समाधान:** सीधे points का उपयोग करें
```python
min_level = await sugar.get_min_stop_level("EURUSD")
info = await sugar.get_symbol_info("EURUSD")

# सही: min_level पहले से points में है
sl = bid - (min_level * info.point)
```

**गलती 2: zero की जाँच न करना**
```python
# यह मान लेना कि न्यूनतम दूरी हमेशा तय होती है
min_level = await sugar.get_min_stop_level("EURUSD")

# अगर 0 लौटे, तो न्यूनतम दूरी की कोई पाबंदी नहीं है
# ऐसा न जाँचने पर validation logic गलत हो सकता है
if desired_points < min_level:  # Always False if min_level=0
    print("बहुत पास है")
```

**समाधान:** zero की स्पष्ट रूप से जाँच करें
```python
min_level = await sugar.get_min_stop_level("EURUSD")

if min_level > 0 and desired_points < min_level:
    print(f"बहुत पास है; न्यूनतम दूरी {min_level} points है")
```

**गलती 3: मौजूदा कीमत के बजाय open price का उपयोग करना**
```python
# त्रुटि: न्यूनतम दूरी मौजूदा कीमत से मापी जाती है, open price से नहीं
open_price = 1.08500
sl = open_price - (min_level * info.point)

# मौजूदा कीमत बदल गई हो तो यह SL न्यूनतम दूरी का उल्लंघन कर सकता है
```

**समाधान:** हमेशा मौजूदा market price का उपयोग करें
```python
# BUY position के लिए (BID से तुलना करें)
current_bid = await sugar.get_bid(symbol)
sl = current_bid - (min_level * info.point)

# SELL position के लिए (ASK से तुलना करें)
current_ask = await sugar.get_ask(symbol)
sl = current_ask + (min_level * info.point)
```

---

## उपयोगी सुझाव

**सुझाव 1: SL/TP जाँचने वाला helper बनाएँ**
```python
async def validate_sltp_distance(sugar, symbol, order_type, price, sl, tp):
    """जाँचें कि SL/TP न्यूनतम दूरी की शर्त पूरी करते हैं।"""
    min_level = await sugar.get_min_stop_level(symbol)

    if min_level == 0:
        return True  # No restriction

    info = await sugar.get_symbol_info(symbol)
    min_distance = min_level * info.point

    # SL जाँचें
    if sl is not None:
        sl_distance = abs(price - sl)
        if sl_distance < min_distance:
            print(f"SL बहुत पास है: {sl_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    # TP जाँचें
    if tp is not None:
        tp_distance = abs(price - tp)
        if tp_distance < min_distance:
            print(f"TP बहुत पास है: {tp_distance:.{info.digits}f} < {min_distance:.{info.digits}f}")
            return False

    return True

# उपयोग
ask = await sugar.get_ask("EURUSD")
sl = ask - 0.00010  # 10 points

is_valid = await validate_sltp_distance(sugar, "EURUSD", "BUY", ask, sl, None)
```

**सुझाव 2: न्यूनतम दूरी के अनुसार अपने-आप समायोजित करें**
```python
async def adjust_sltp_to_minimum(sugar, symbol, desired_points):
    """सुनिश्चित करें कि SL/TP न्यूनतम शर्त पूरी करते हैं।"""
    min_level = await sugar.get_min_stop_level(symbol)

    # तय की गई और न्यूनतम दूरी में से बड़ी दूरी लें
    actual_points = max(desired_points, min_level)

    if actual_points > desired_points:
        print(f"दूरी {desired_points} से बदलकर {actual_points} points की गई (broker की न्यूनतम सीमा)")

    return actual_points

# उपयोग
actual_points = await adjust_sltp_to_minimum(sugar, "EURUSD", desired_points=10)
```

**सुझाव 3: points को price में बदलने वाला helper बनाएँ**
```python
async def calculate_sltp_prices(sugar, symbol, order_type, distance_points):
    """न्यूनतम दूरी बनाए रखते हुए SL/TP prices निकालें।"""
    # न्यूनतम दूरी लें और उसी के अनुसार समायोजित करें
    min_level = await sugar.get_min_stop_level(symbol)
    actual_points = max(distance_points, min_level)

    info = await sugar.get_symbol_info(symbol)
    distance = actual_points * info.point

    if order_type == "BUY":
        price = info.ask
        sl = price - distance
        tp = price + distance
    else:  # SELL
        price = info.bid
        sl = price + distance
        tp = price - distance

    return {
        "entry": price,
        "sl": sl,
        "tp": tp,
        "distance_points": actual_points
    }

# उपयोग
prices = await calculate_sltp_prices(sugar, "EURUSD", "BUY", distance_points=50)
print(f"entry: {prices['entry']}, SL: {prices['sl']}, TP: {prices['tp']}")
```

---

## 📚 यह भी देखें

- [get_symbol_info](get_symbol_info.md) — point value सहित symbol parameters देखें
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) — SL/TP के साथ BUY order खोलें
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) — position का SL/TP बदलें
