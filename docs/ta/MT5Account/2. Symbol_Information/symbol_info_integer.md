# symbol-இன் Integer வகை property-ஐப் பெறுதல்

> ஒரு வர்த்தகக் குறியீட்டின் முழு எண் வகைப் பண்பின் மதிப்பைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_integer(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoInteger` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** ஒரு symbol-இன் integer வகை property மதிப்பை (DIGITS, SPREAD, TRADE_MODE போன்றவை) பெறவும்.
* **எதற்குப் பயன்படும்?** முழுத் தரவையும் கேட்காமல் தேவையான முழு எண் மதிப்புகளை மட்டும் பெறலாம்.
* **எப்போது பயன்படுத்த வேண்டும்?** ஒரே பண்பைப் பெற இந்தச் செயல்முறையைப் பயன்படுத்துங்கள். பல பண்புகள் தேவைப்பட்டால் `symbol_params_many()` பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

குறிப்பிட்ட integer symbol property-களைப் பெற இதைப் பயன்படுத்துங்கள்:

* symbol விலைக்கான தசம இலக்கங்களின் எண்ணிக்கையைப் பெற
* தற்போதைய spread-ஐ point-களில் சரிபார்க்க
* trading mode மற்றும் execution mode-களைப் பெற
* timestamp-களைப் பெற (தொடக்க நேரம், காலாவதி)
* volume parameter-களைச் சரிபார்க்க
* trade stop மற்றும் freeze level-களைப் பெற
* swap rollover அமைப்புகளைப் பெற
* order மற்றும் filling mode-களைக் கண்காணிக்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_integer - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Request message:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Reply message:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 உள்ளீடு

| அளவுரு   | வகை                              | விளக்கம்                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (required)                  | symbol பெயர்                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | பெற வேண்டிய property (DIGITS, SPREAD போன்றவை) |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு |

---

## ⬆️ வெளியீடு

| புலம்   | வகை    | Python Type | விளக்கம்                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | property-இன் integer மதிப்பு  |

**திரும்பும் மதிப்பு:** இந்த method, கோரிய property மதிப்பைக் கொண்ட `value` புலத்துடன் `SymbolInfoIntegerData` object-ஐத் தரும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** Python code-இல் market_info module-இன் முழு enum path-ஐப் பயன்படுத்துங்கள்.

### `SymbolInfoIntegerProperty`

`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

### symbol நிலை மற்றும் காட்சி

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | symbol இருப்பதைக் குறிக்கும் flag |
| `SYMBOL_SELECT` | 7 | MarketWatch-இல் symbol தேர்ந்தெடுக்கப்பட்டுள்ளது |
| `SYMBOL_VISIBLE` | 8 | MarketWatch-இல் symbol காணப்படுகிறது |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | subscription தாமதம் |
| `SYMBOL_CUSTOM` | 3 | custom symbol என்பதைக் குறிக்கும் flag |
| `SYMBOL_BACKGROUND_COLOR` | 4 | பின்னணி நிறம் |
| `SYMBOL_CHART_MODE` | 5 | விலை வரைபட முறை |

### வகைப்பாடு

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | பொருளாதாரத் துறை |
| `SYMBOL_INDUSTRY` | 2 | தொழில் பிரிவு |

### நேரம் மற்றும் துல்லியம்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | கடைசி quote-இன் நேரம் |
| `SYMBOL_TIME_MSC` | 16 | கடைசி quote-இன் நேரம் (மில்லி விநாடிகளில்) |
| `SYMBOL_DIGITS` | 17 | தசமப் புள்ளிக்குப் பிந்தைய இலக்கங்களின் எண்ணிக்கை |
| `SYMBOL_START_TIME` | 23 | symbol தொடங்கும் நேரம் |
| `SYMBOL_EXPIRATION_TIME` | 24 | symbol காலாவதியாகும் நேரம் |

### Spread மற்றும் Volume

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | point-களில் Spread மதிப்பு |
| `SYMBOL_SPREAD_FLOAT` | 18 | மாறும் Spread-ஐக் குறிக்கும் flag |
| `SYMBOL_VOLUME` | 12 | கடைசி deal-இன் volume |
| `SYMBOL_VOLUMEHIGH` | 13 | அன்றைய அதிகபட்ச volume |
| `SYMBOL_VOLUMELOW` | 14 | அன்றைய குறைந்தபட்ச volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM-இல் காட்டப்படும் அதிகபட்ச அளவுப் பதிவுகளின் எண்ணிக்கை |

### Session தரவு

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | நடப்பு session-இல் உள்ள deal-களின் எண்ணிக்கை |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | BUY order-களின் எண்ணிக்கை |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | SELL order-களின் எண்ணிக்கை |

### Trading property-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | contract விலையைக் கணக்கிடும் mode |
| `SYMBOL_TRADE_MODE` | 22 | symbol-க்கான அனுமதிக்கப்பட்ட trading mode |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | stop-களுக்கான குறைந்தபட்ச இடைவெளி |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | trading செயல்பாடுகளை freeze செய்ய வேண்டிய இடைவெளி |
| `SYMBOL_TRADE_EXEMODE` | 27 | பரிவர்த்தனை நிறைவேற்ற முறை |

### Order மற்றும் காலாவதி mode-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | அனுமதிக்கப்பட்ட expiration mode-களுக்கான flag-கள் |
| `SYMBOL_FILLING_MODE` | 32 | அனுமதிக்கப்பட்ட filling mode-களுக்கான flag-கள் |
| `SYMBOL_ORDER_MODE` | 33 | அனுமதிக்கப்பட்ட order வகைகளுக்கான flag-கள் |
| `SYMBOL_ORDER_GTC_MODE` | 34 | GTC mode-இல் pending order-களின் expiration |

### Swap மற்றும் Margin

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | swap கணக்கீட்டு முறை |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | 3 நாள் swap வசூலிக்கப்படும் வாரநாள் |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | பெரிய leg-ஐ வைத்து hedged margin கணக்கிடுதல் |

### விருப்பங்கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | option வகை |
| `SYMBOL_OPTION_RIGHT` | 36 | option உரிமை (Call/Put) |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol-ஐப் பெறுதல் digits
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"தசம இலக்கங்கள்: {digits_data.value}")

# Spread-ஐச் சரிபார்த்தல்
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"விலை இடைவெளி: {spread_data.value} point-கள்")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **மதிப்பைப் பெறுதல்:** திரும்ப வரும் `SymbolInfoIntegerData` object-இன் `.value` புலத்தில் integer மதிப்பு இருக்கும்.
* **Trading modes:** mode property-கள் integer flag-களைத் தரும்; அவற்றின் பொருளுக்கு MT5 ஆவணத்தைப் பார்க்கவும்.
* **Timestamps:** TIME மற்றும் TIME_MSC property-கள் Unix timestamp-களை (விநாடி அல்லது மில்லி விநாடி) தரும்.
* **Spread units:** SYMBOL_SPREAD, pips-இல் அல்ல; point-களில் Spread-ஐத் தரும்.
* **ஆம்/இல்லை குறியீடுகள்:** `SYMBOL_EXIST`, `SYMBOL_SELECT`, `SYMBOL_VISIBLE` போன்ற பண்புகள் `0` அல்லது `1` மதிப்பைத் தரும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) symbol-இன் தசம இலக்கங்கள் மற்றும் spread-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# தசம இலக்கங்களின் எண்ணிக்கையைப் பெறுதல்
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"தசம இலக்கங்கள்: {result.value}")  # வெளியீடு: தசம இலக்கங்கள்: 5

# point-களில் Spread-ஐப் பெறுதல்
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"விலை இடைவெளி: {spread_result.value} point-கள்")  # வெளியீடு: Spread: 10 points
```

### 2) MarketWatch-இல் symbol தேர்ந்தெடுக்கப்பட்டுள்ளதா எனச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("symbol MarketWatch-இல் உள்ளது")
else:
    print("symbol MarketWatch-இல் இல்லை")
```

### 3) trade mode-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# trading mode-களின் பெயர்களுடன் பொருத்துதல்
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"trading mode: {mode_name} (மதிப்பு: {result.value})")
```

### 4) கடைசி quote timestamp-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# விநாடிகளில் timestamp-ஐப் பெறுதல்
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# datetime-ஆக மாற்றுதல்
quote_time = datetime.utcfromtimestamp(result.value)
print(f"கடைசி quote நேரம்: {quote_time}")

# அல்லது மில்லி விநாடிகளில் timestamp-ஐப் பெறுதல்
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"கடைசி quote நேரம் (மில்லி விநாடி துல்லியத்தில்): {quote_time_msc}")
```

### 5) order இடுவதற்கு முன் stops level-ஐச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"குறைந்தபட்ச stop level: {stops_level} points")
print(f"SL/TP தற்போதைய விலையிலிருந்து குறைந்தது {stops_level} point தொலைவில் இருக்க வேண்டும்")
```

### 6) freeze level-ஐப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"freeze level: {freeze_level} point-கள்")
    print(f"விலை {freeze_level} point வரம்புக்குள் இருக்கும்போது order-களை மாற்ற முடியாது")
else:
    print("freeze level அமைக்கப்படவில்லை")
```

### 7) அனுமதிக்கப்பட்ட order வகைகளைச் சரிபார்த்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE என்பது bitfield
order_flags = result.value

# குறிப்பிட்ட order வகைகளைச் சரிபார்த்தல் (flag மதிப்புகளுக்கான எடுத்துக்காட்டு)
if order_flags & 1:
    print("Market order-கள் அனுமதிக்கப்படுகின்றன")
if order_flags & 2:
    print("Limit order-கள் அனுமதிக்கப்படுகின்றன")
if order_flags & 4:
    print("Stop order-கள் அனுமதிக்கப்படுகின்றன")
if order_flags & 8:
    print("Stop Limit order-கள் அனுமதிக்கப்படுகின்றன")
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_double](./symbol_info_double.md) - double property-களைப் பெற
* [symbol_info_string](./symbol_info_string.md) - string property-களைப் பெற
* [symbol_params_many](./symbol_params_many.md) - symbol parameter-கள் அனைத்தையும் ஒரே அழைப்பில் பெற
