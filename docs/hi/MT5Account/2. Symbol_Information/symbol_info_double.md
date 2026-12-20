# symbol की double property प्राप्त करें

> **अनुरोध:** symbol की किसी double property का मान प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_info_double(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolInfoDouble` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** symbol की कोई एक double property (BID, ASK, VOLUME आदि) प्राप्त करता है।
* **इसकी ज़रूरत क्यों पड़ती है।** symbol की पूरी जानकारी लिए बिना कोई खास numeric property प्राप्त करें।
* **कब इस्तेमाल करें।** कई properties चाहिए हों तो `symbol_params_many()` इस्तेमाल करें; सिर्फ एक चाहिए तो यह method चुनें।

---

## 🎯 उद्देश्य

symbol की कोई खास double property पाने के लिए इसका इस्तेमाल करें:

* मौजूदा BID/ASK prices प्राप्त करें
* trading volume जाँचें
* margin की ज़रूरत जानें
* swap rates प्राप्त करें
* tick value और contract size देखें
* session की prices और limits पर नज़र रखें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_info_double - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Method signature

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**अनुरोध का message:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**उत्तर का message:**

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

## 🔽 इनपुट

| पैरामीटर   | प्रकार                            | विवरण                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (required)                | symbol का नाम                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | प्राप्त की जाने वाली प्रॉपर्टी (BID, ASK आदि) |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

---

## ⬆️ आउटपुट - `SymbolInfoDoubleData`

| फ़ील्ड   | प्रकार     | Python प्रकार | विवरण                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | अनुरोधित प्रॉपर्टी का मान  |

**लौटाया गया मान:** method `SymbolInfoDoubleData` object लौटाता है। संख्यात्मक मान `.value` attribute से लें।

## 🧱 संबंधित enum (proto से)

> **ध्यान दें:** Python code में market_info module से enum का पूरा path इस्तेमाल करें।

### `SymbolInfoDoubleProperty`

`mt5-term-api-market-info.proto` में परिभाषित।

### कीमत संबंधी प्रॉपर्टी

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | मौजूदा Bid price |
| `SYMBOL_BIDHIGH` | 1 | दिन का अधिकतम Bid |
| `SYMBOL_BIDLOW` | 2 | दिन का न्यूनतम Bid |
| `SYMBOL_ASK` | 3 | मौजूदा Ask price |
| `SYMBOL_ASKHIGH` | 4 | दिन का अधिकतम Ask |
| `SYMBOL_ASKLOW` | 5 | दिन का न्यूनतम Ask |
| `SYMBOL_LAST` | 6 | आखिरी deal price |
| `SYMBOL_LASTHIGH` | 7 | दिन का अधिकतम Last |
| `SYMBOL_LASTLOW` | 8 | दिन का न्यूनतम Last |

### Volume से जुड़ी properties

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | दिन का वास्तविक volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | दिन का अधिकतम वास्तविक volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | दिन का न्यूनतम वास्तविक volume |
| `SYMBOL_VOLUME_MIN` | 22 | एक deal का न्यूनतम volume |
| `SYMBOL_VOLUME_MAX` | 23 | एक deal का अधिकतम volume |
| `SYMBOL_VOLUME_STEP` | 24 | volume बदलने का न्यूनतम step |
| `SYMBOL_VOLUME_LIMIT` | 25 | अधिकतम अनुमत कुल volume |

### Trading से जुड़ी properties

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | symbol के point का मान |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | position के लिए गणना की गई tick value |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | profit के लिए गणना की गई tick value |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | loss के लिए गणना की गई tick value |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | कीमत में न्यूनतम बदलाव |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | trading contract का size |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | जमा हुआ ब्याज |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | अंकित मूल्य (face value) |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | तरलता दर (liquidity rate) |

### Swap rates

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | long swap का मान |
| `SYMBOL_SWAP_SHORT` | 27 | short swap का मान |
| `SYMBOL_SWAP_SUNDAY` | 28 | रविवार का swap मान |
| `SYMBOL_SWAP_MONDAY` | 29 | सोमवार का swap मान |
| `SYMBOL_SWAP_TUESDAY` | 30 | मंगलवार का swap मान |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | बुधवार का swap मान |
| `SYMBOL_SWAP_THURSDAY` | 32 | गुरुवार का swap मान |
| `SYMBOL_SWAP_FRIDAY` | 33 | शुक्रवार का swap मान |
| `SYMBOL_SWAP_SATURDAY` | 34 | शनिवार का swap मान |

### Margin की आवश्यकताएँ

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | initial margin |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | maintenance margin |
| `SYMBOL_MARGIN_HEDGED` | 48 | hedged margin |

### Session से जुड़ी properties

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | मौजूदा session का कुल volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | मौजूदा session का कुल turnover |
| `SYMBOL_SESSION_INTEREST` | 39 | कुल open interest |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | buy orders का मौजूदा volume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | sell orders का मौजूदा volume |
| `SYMBOL_SESSION_OPEN` | 42 | मौजूदा session की open price |
| `SYMBOL_SESSION_CLOSE` | 43 | मौजूदा session की close price |
| `SYMBOL_SESSION_AW` | 44 | औसत weighted price |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | मौजूदा session की settlement price |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | मौजूदा session की न्यूनतम price |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | मौजूदा session की अधिकतम price |

### कीमत और options का विश्लेषण

| Constant | Value | विवरण |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | option का strike price |
| `SYMBOL_PRICE_CHANGE` | 49 | कीमत में बदलाव, प्रतिशत में |
| `SYMBOL_PRICE_VOLATILITY` | 50 | कीमत की volatility, प्रतिशत में |
| `SYMBOL_PRICE_THEORETICAL` | 51 | option की सैद्धांतिक कीमत |
| `SYMBOL_PRICE_DELTA` | 52 | option/warrant का delta |
| `SYMBOL_PRICE_THETA` | 53 | option/warrant का theta |
| `SYMBOL_PRICE_GAMMA` | 54 | option/warrant का gamma |
| `SYMBOL_PRICE_VEGA` | 55 | option/warrant का vega |
| `SYMBOL_PRICE_RHO` | 56 | option/warrant का rho |
| `SYMBOL_PRICE_OMEGA` | 57 | option/warrant का omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | option/warrant की sensitivity |
| `SYMBOL_COUNT` | 59 | properties की कुल संख्या |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# price constants का उपयोग करें
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# method call में इस्तेमाल करें
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC error आने पर method `execute_with_reconnect` के ज़रिए अपने आप फिर से connect करने की कोशिश करता है।
* **Default timeout:** अगर `deadline` की value `None` है, तो method response आने तक या server timeout होने तक प्रतीक्षा करेगा।
* **Property availability:** सभी प्रॉपर्टी हर symbol के लिए उपलब्ध नहीं होतीं। किसी खास symbol की प्रॉपर्टी के लिए broker का documentation देखें।
* **Tick values:** profit/loss की सटीक गणना के लिए `SYMBOL_TRADE_TICK_VALUE` प्रॉपर्टी इस्तेमाल करें।
* **Volume limits:** order देने से पहले हमेशा `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` और `SYMBOL_VOLUME_STEP` जाँचें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) BID और ASK कीमतें प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# BID price प्राप्त करें (संक्षिप्त format अनुशंसित है)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# ASK price प्राप्त करें
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# spread की गणना करें
spread = ask_data.value - bid_data.value
print(f"spread: {spread:.5f}")
```

### 2) trading volume की सीमाएँ प्राप्त करें

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """किसी symbol के लिए volume की सीमाएँ प्राप्त करें।"""

    # न्यूनतम volume प्राप्त करें
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # अधिकतम volume प्राप्त करें
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # volume step प्राप्त करें
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol} के लिए volume की सीमाएँ:")
    print(f"  न्यूनतम: {min_vol_data.value:.2f} lots")
    print(f"  अधिकतम: {max_vol_data.value:.2f} lots")
    print(f"  step: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# इस्तेमाल:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) swap rates प्राप्त करें

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Long और short swap rates प्राप्त करें।"""

    # long swap प्राप्त करें
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # short swap प्राप्त करें
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} के swap rates:")
    print(f"  long: {long_swap_data.value:.2f}")
    print(f"  short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# इस्तेमाल:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) tick size और contract size प्राप्त करें

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """सटीक गणना के लिए tick size और contract size प्राप्त करें।"""

    # tick size प्राप्त करें (कीमत में न्यूनतम बदलाव)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # contract size प्राप्त करें
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # point value प्राप्त करें
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol} की trading जानकारी:")
    print(f"  tick size: {tick_size_data.value}")
    print(f"  contract size: {contract_size_data.value}")
    print(f"  point value: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# इस्तेमाल:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) जाँचें कि कीमत session की सीमा के भीतर है या नहीं

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """जाँचें कि कीमत मौजूदा session की सीमाओं के भीतर है या नहीं।"""

    # session की price limits प्राप्त करें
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
        print(f"[OK] कीमत {price} दी गई सीमा के भीतर है [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] कीमत {price} दी गई सीमा से बाहर है [{min_price}, {max_price}]")
        return False

# इस्तेमाल:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## सामान्य उपयोग के तरीके

### order भेजने से पहले volume जाँचें

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """जाँचें कि volume, symbol की आवश्यकताओं के अनुरूप है या नहीं।"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # range जाँचें
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] volume {volume} दी गई सीमा से बाहर है [{min_vol}, {max_vol}]")
        return False

    # step जाँचें
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] volume {volume} step से मेल नहीं खाता {step}")
        return False

    return True
```

### मौजूदा market price प्राप्त करें

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """BUY या SELL के लिए मौजूदा market price प्राप्त करें।"""

    if side.upper() == "BUY":
        # BUY order के लिए ASK price इस्तेमाल करें
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # SELL order के लिए BID price का उपयोग करें
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 यह भी देखें

* [symbol_info_integer](./symbol_info_integer.md) - integer properties प्राप्त करें
* [symbol_info_string](./symbol_info_string.md) - string properties प्राप्त करें
* [symbol_params_many](./symbol_params_many.md) - symbol के सभी parameters एक साथ प्राप्त करें
