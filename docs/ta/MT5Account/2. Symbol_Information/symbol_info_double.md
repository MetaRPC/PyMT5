# symbol-இன் Double வகை property-ஐப் பெறுதல்

> ஒரு வர்த்தகக் குறியீட்டின் `double` வகைப் பண்பின் மதிப்பைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_double(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoDouble` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** ஒரு symbol-இன் double வகை property மதிப்பை (BID, ASK, VOLUME போன்றவை) பெறவும்.
* **எதற்குப் பயன்படும்?** முழுத் தரவையும் கேட்காமல் தேவையான எண் மதிப்புகளை மட்டும் பெறலாம்.
* **எப்போது பயன்படுத்த வேண்டும்?** ஒரே பண்பைப் பெற இந்தச் செயல்முறையைப் பயன்படுத்துங்கள். பல பண்புகள் தேவைப்பட்டால் `symbol_params_many()` பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

குறிப்பிட்ட double symbol property-களைப் பெற இதைப் பயன்படுத்துங்கள்:

* தற்போதைய BID/ASK விலைகளைப் பெற
* trading volume-களைச் சரிபார்க்க
* margin தேவைகளைப் பெற
* swap rate-களைப் பெற
* tick மதிப்புகள் மற்றும் contract அளவுகளைப் பெற
* session விலைகள் மற்றும் வரம்புகளைக் கண்காணிக்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_double - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Reply message:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 உள்ளீடு

| அளவுரு   | வகை                            | விளக்கம்                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | symbol பெயர்                         |
| `property`  | `SymbolInfoDoubleProperty` (enum) | பெற வேண்டிய property (BID, ASK போன்றவை) |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                    |

---

## ⬆️ வெளியீடு - `SymbolInfoDoubleData`

| புலம்   | வகை     | Python Type | விளக்கம்                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | கோரப்பட்ட property-யின் மதிப்பு      |

**திரும்பும் மதிப்பு:** இந்த method `SymbolInfoDoubleData` object-ஐத் தரும். எண் மதிப்பை `.value` பண்பின் மூலம் பெறலாம்.

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** Python code-இல் market_info module-இன் முழு enum path-ஐப் பயன்படுத்துங்கள்.

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

### விலை property-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | தற்போதைய Bid விலை |
| `SYMBOL_BIDHIGH` | 1 | அன்றைய அதிகபட்ச Bid விலை |
| `SYMBOL_BIDLOW` | 2 | அன்றைய குறைந்தபட்ச Bid விலை |
| `SYMBOL_ASK` | 3 | தற்போதைய Ask விலை |
| `SYMBOL_ASKHIGH` | 4 | அன்றைய அதிகபட்ச Ask விலை |
| `SYMBOL_ASKLOW` | 5 | அன்றைய குறைந்தபட்ச Ask விலை |
| `SYMBOL_LAST` | 6 | கடைசி deal விலை |
| `SYMBOL_LASTHIGH` | 7 | அன்றைய அதிகபட்ச கடைசி விலை |
| `SYMBOL_LASTLOW` | 8 | அன்றைய குறைந்தபட்ச கடைசி விலை |

### Volume property-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | அன்றைய உண்மையான volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | அன்றைய அதிகபட்ச உண்மையான volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | அன்றைய குறைந்தபட்ச உண்மையான volume |
| `SYMBOL_VOLUME_MIN` | 22 | ஒரு deal-க்கான குறைந்தபட்ச volume |
| `SYMBOL_VOLUME_MAX` | 23 | ஒரு deal-க்கான அதிகபட்ச volume |
| `SYMBOL_VOLUME_STEP` | 24 | volume மாற்றத்தின் குறைந்தபட்ச படி |
| `SYMBOL_VOLUME_LIMIT` | 25 | அனுமதிக்கப்பட்ட மொத்த volume-இன் உச்சவரம்பு |

### Trading property-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | symbol-இன் point மதிப்பு |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | position-க்கான கணக்கிடப்பட்ட tick மதிப்பு |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | லாபத்துக்கான கணக்கிடப்பட்ட tick மதிப்பு |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | நஷ்டத்துக்கான கணக்கிடப்பட்ட tick மதிப்பு |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | குறைந்தபட்ச விலை மாற்றம் |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | trade contract-இன் அளவு |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | திரண்ட வட்டி |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | முகமதிப்பு |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | liquidity விகிதம் |

### Swap rate-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | long swap மதிப்பு |
| `SYMBOL_SWAP_SHORT` | 27 | short swap மதிப்பு |
| `SYMBOL_SWAP_SUNDAY` | 28 | ஞாயிற்றுக்கிழமைக்கான swap மதிப்பு |
| `SYMBOL_SWAP_MONDAY` | 29 | திங்கட்கிழமைக்கான swap மதிப்பு |
| `SYMBOL_SWAP_TUESDAY` | 30 | செவ்வாய்க்கிழமைக்கான swap மதிப்பு |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | புதன்கிழமைக்கான swap மதிப்பு |
| `SYMBOL_SWAP_THURSDAY` | 32 | வியாழக்கிழமைக்கான swap மதிப்பு |
| `SYMBOL_SWAP_FRIDAY` | 33 | வெள்ளிக்கிழமைக்கான swap மதிப்பு |
| `SYMBOL_SWAP_SATURDAY` | 34 | சனிக்கிழமைக்கான swap மதிப்பு |

### Margin தேவைகள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | ஆரம்ப margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | position-ஐத் தொடர்ந்து வைத்திருக்க வேண்டிய margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | hedged position-க்கான margin |

### Session property-கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | நடப்பு session-இன் மொத்த volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | நடப்பு session-இன் மொத்த turnover |
| `SYMBOL_SESSION_INTEREST` | 39 | மொத்த open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | தற்போதைய BUY order-களின் volume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | தற்போதைய SELL order-களின் volume |
| `SYMBOL_SESSION_OPEN` | 42 | நடப்பு session-இன் தொடக்க விலை |
| `SYMBOL_SESSION_CLOSE` | 43 | நடப்பு session-இன் நிறைவு விலை |
| `SYMBOL_SESSION_AW` | 44 | சராசரி weighted விலை |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | நடப்பு session-இன் settlement விலை |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | நடப்பு session-இன் குறைந்தபட்ச விலை |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | நடப்பு session-இன் அதிகபட்ச விலை |

### விலை பகுப்பாய்வு மற்றும் விருப்பங்கள்

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | option-இன் strike விலை |
| `SYMBOL_PRICE_CHANGE` | 49 | விலை மாற்றம் (%) |
| `SYMBOL_PRICE_VOLATILITY` | 50 | விலை volatility (%) |
| `SYMBOL_PRICE_THEORETICAL` | 51 | option-இன் கோட்பாட்டு விலை |
| `SYMBOL_PRICE_DELTA` | 52 | option/warrant-இன் delta |
| `SYMBOL_PRICE_THETA` | 53 | option/warrant-இன் theta |
| `SYMBOL_PRICE_GAMMA` | 54 | option/warrant-இன் gamma |
| `SYMBOL_PRICE_VEGA` | 55 | option/warrant-இன் vega |
| `SYMBOL_PRICE_RHO` | 56 | option/warrant-இன் rho |
| `SYMBOL_PRICE_OMEGA` | 57 | option/warrant-இன் omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | option/warrant-இன் sensitivity |
| `SYMBOL_COUNT` | 59 | மொத்த property-களின் எண்ணிக்கை |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# விலை constant-களை அணுகுதல்
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# பயன்படுத்தவும் in method call
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"விற்பனை விலை (BID): {bid_data.value}")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **Property availability:** எல்லா symbol-களிலும் எல்லா property-களும் கிடைக்காது. குறிப்பிட்ட symbol-க்கான விவரங்களை broker ஆவணத்தில் சரிபார்க்கவும்.
* **Tick மதிப்புகள்:** லாபம்/நஷ்டத்தைத் துல்லியமாகக் கணக்கிட `SYMBOL_TRADE_TICK_VALUE` property-களைப் பயன்படுத்தவும்.
* **Volume limits:** order இடுவதற்கு முன் `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX`, `SYMBOL_VOLUME_STEP` ஆகியவற்றைச் சரிபார்க்கவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) BID மற்றும் ASK விலைகளைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID விலையைப் பெறுதல் (சுருக்கமான, பரிந்துரைக்கப்படும் முறை)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"விற்பனை விலை (BID): {bid_data.value}")

# ASK விலையைப் பெறுதல்
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"வாங்கும் விலை (ASK): {ask_data.value}")

# Spread-ஐக் கணக்கிடுதல்
spread = ask_data.value - bid_data.value
print(f"விலை இடைவெளி: {spread:.5f}")
```

### 2) trading-க்கான volume வரம்புகளைப் பெறுதல்

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """symbol-க்கான volume வரம்புகளைப் பெறுதல்"""

    # குறைந்தபட்ச volume-ஐப் பெறுதல்
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # அதிகபட்ச volume-ஐப் பெறுதல்
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # volume படி அளவைப் பெறுதல்
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol}-க்கான volume வரம்புகள்:")
    print(f"  குறைந்தபட்சம்: {min_vol_data.value:.2f} lot-கள்")
    print(f"  அதிகபட்சம்: {max_vol_data.value:.2f} lot-கள்")
    print(f"  படி அளவு: {step_data.value:.2f} lot-கள்")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# பயன்பாடு:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) swap rate-களைப் பெறுதல்

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """long மற்றும் short swap விகிதங்களைப் பெறுதல்"""

    # long swap-ஐப் பெறுதல்
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # short swap-ஐப் பெறுதல்
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol}-க்கான swap:")
    print(f"  long: {long_swap_data.value:.2f}")
    print(f"  short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# பயன்பாடு:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) tick அளவு மற்றும் contract அளவைப் பெறுதல்

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """துல்லியமான கணக்கீடுகளுக்கான tick அளவு மற்றும் contract அளவைப் பெறுதல்"""

    # tick அளவைப் பெறுதல் (குறைந்தபட்ச விலை மாற்றம்)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # contract அளவைப் பெறுதல்
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # point மதிப்பைப் பெறுதல்
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol}-க்கான trading விவரங்கள்:")
    print(f"  tick அளவு: {tick_size_data.value}")
    print(f"  contract அளவு: {contract_size_data.value}")
    print(f"  point மதிப்பு: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# பயன்பாடு:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) விலை session வரம்புக்குள் உள்ளதா எனச் சரிபார்த்தல்

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """விலை நடப்பு session வரம்புக்குள் உள்ளதா எனச் சரிபார்த்தல்"""

    # session-ஐப் பெறுதல் price limits
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] {price} விலை [{min_price}, {max_price}] வரம்புக்குள் உள்ளது")
        return True
    else:
        print(f"[பிழை] {price} விலை [{min_price}, {max_price}] வரம்புக்கு வெளியே உள்ளது")
        return False

# பயன்பாடு:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## பொதுவான நடைமுறைகள்

### order இடுவதற்கு முன் volume-ஐச் சரிபார்த்தல்

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """volume symbol தேவைகளைப் பூர்த்தி செய்கிறதா எனச் சரிபார்த்தல்"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # வரம்பைச் சரிபார்க்கவும்
    if volume < min_vol or volume > max_vol:
        print(f"[பிழை] {volume} volume [{min_vol}, {max_vol}] வரம்புக்கு வெளியே உள்ளது")
        return False

    # படி அளவைச் சரிபார்க்கவும்
    if (volume - min_vol) % step != 0:
        print(f"[பிழை] Volume {volume}, step {step}-க்கு ஏற்ப இல்லை")
        return False

    return True
```

### தற்போதைய சந்தை விலையைப் பெறுதல்

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """BUY அல்லது SELL-க்கான தற்போதைய சந்தை விலையைப் பெறவும்"""

    if side.upper() == "BUY":
        # BUY orders-க்கு Ask விலையைப் பயன்படுத்தவும்
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # SELL orders-க்கு Bid விலையைப் பயன்படுத்தவும்
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_integer](./symbol_info_integer.md) - integer property-களைப் பெற
* [symbol_info_string](./symbol_info_string.md) - string property-களைப் பெற
* [symbol_params_many](./symbol_params_many.md) - symbol parameter-கள் அனைத்தையும் ஒரே அழைப்பில் பெற
