# symbol के margin rates प्राप्त करें

> **Request:** symbol और order type के लिए margin rates प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_info_margin_rate(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolInfoMarginRate` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** किसी खास symbol और order type के लिए initial तथा maintenance margin rates देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** order देने से पहले margin की ज़रूरत का हिसाब लगाने और leverage की शर्तें समझने के लिए।
* **कब इस्तेमाल करें।** trading से पहले margin की ज़रूरत का अनुमान लगाने के लिए, खासकर अलग-अलग order types (BUY/SELL) के लिए।

---

## 🎯 उद्देश्य

margin की आवश्यकताएँ जानने के लिए इसका उपयोग करें:

* position खोलने से पहले ज़रूरी margin की गणना करें
* BUY और SELL orders के margin की तुलना करें
* margin पर leverage के असर का अनुमान लगाएँ
* trading से पहले उपलब्ध margin की पुष्टि करें
* अलग-अलग symbols की margin requirements की तुलना करें
* उपलब्ध margin के आधार पर position का size तय करें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_info_margin_rate - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Method signature

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Request का message:**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Reply का message:**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 इनपुट

| पैरामीटर    | प्रकार                     | विवरण                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (required)         | symbol का नाम                           |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | order का type (BUY, SELL आदि)          |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event |

---

## ⬆️ आउटपुट

| फ़ील्ड                     | प्रकार     | Python Type | विवरण                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | शुरुआती margin rate             |
| `maintenance_margin_rate` | `double` | `float`     | position बनाए रखने के लिए ज़रूरी maintenance margin rate |

**Return value:** method margin rate fields वाला `SymbolInfoMarginRateData` object लौटाता है।

---

## 🧱 संबंधित enum (proto से)

> **Note:** Python code में market_info module से enum का पूरा path इस्तेमाल करें।

### `ENUM_ORDER_TYPE`

`mt5-term-api-market-info.proto`.

| Constant | Value | विवरण |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | BUY market order |
| `ORDER_TYPE_SELL` | 1 | SELL market order |
| `ORDER_TYPE_BUY_LIMIT` | 2 | BUY Limit pending order |
| `ORDER_TYPE_SELL_LIMIT` | 3 | SELL Limit pending order |
| `ORDER_TYPE_BUY_STOP` | 4 | BUY Stop pending order |
| `ORDER_TYPE_SELL_STOP` | 5 | SELL Stop pending order |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY Stop Limit pending order |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL Stop Limit pending order |
| `ORDER_TYPE_CLOSE_BY` | 8 | विपरीत order से बंद करें |

**Python में इस्तेमाल:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: margin rates for BUY orders
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"शुरुआती margin rate: {rates.initial_margin_rate}")
print(f"बनाए रखने के लिए ज़रूरी margin rate: {rates.maintenance_margin_rate}")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC errors से बचाव के लिए `execute_with_reconnect` के ज़रिए automatic reconnection की built-in सुविधा।
* **Default timeout:** अगर `deadline` की value `None` है, तो method अनिश्चित समय तक (या server timeout होने तक) प्रतीक्षा करेगा।
* **Margin rates का अर्थ:**
  - **Initial margin rate:** position खोलते समय लागू दर (contract value से गुणा की जाती है)
  - **Maintenance margin rate:** खुली position को बनाए रखने के लिए लागू दर
* **Rate differences:** एक ही symbol के लिए BUY और SELL orders की margin rates अलग हो सकती हैं।
* **Hedge accounts:** hedge accounts में BUY और SELL की margin rates आमतौर पर समान होती हैं।
* **Netting accounts:** netting accounts में position की दिशा के आधार पर margin calculation अलग हो सकती है।
* **Calculation:** आवश्यक margin = (Contract Size × Volume × Price) × Margin Rate
* **UUID handling:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। 
  स्पष्ट नियंत्रण के लिए (जैसे streaming में), constructor को `id_=uuid4()` दें।
  
---

## 🔗 इस्तेमाल के उदाहरण

### 1) BUY order के margin rates प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: margin rates for BUY order
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY order के margin rates:")
print(f"  शुरुआती: {rates.initial_margin_rate}")
print(f"  maintenance: {rates.maintenance_margin_rate}")
```

### 2) BUY और SELL के margin rates की तुलना करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# प्राप्त करें: BUY margin rates
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# प्राप्त करें: SELL margin rates
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD के margin rates:")
print(f"  BUY  - Initial: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  दोनों दिशाओं के margin rates समान हैं (hedge account)")
else:
    print("  margin rates अलग हैं (account type जाँचें)")
```

### 3) trading से पहले ज़रूरी margin की गणना करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """position खोलने के लिए ज़रूरी margin की गणना करें।"""

    # प्राप्त करें: margin rates
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # प्राप्त करें: contract size
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # प्राप्त करें: current price (ASK for BUY, BID for SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # गणना करें: margin
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# इस्तेमाल:
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"EURUSD पर 1.0 lot BUY के लिए ज़रूरी margin: ${margin:.2f}")
```

### 4) जाँचें कि पर्याप्त margin उपलब्ध है या नहीं

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """जाँचें कि account में position खोलने के लिए पर्याप्त margin है या नहीं।"""

    # गणना करें: required margin (from previous example)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # प्राप्त करें: free margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # जाँचें: if sufficient
    if free_margin >= required_margin:
        print(f"[OK] पर्याप्त margin:")
        print(f"  ज़रूरी: ${required_margin:.2f}")
        print(f"  उपलब्ध: ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] पर्याप्त margin नहीं है:")
        print(f"  ज़रूरी: ${required_margin:.2f}")
        print(f"  उपलब्ध: ${free_margin:.2f}")
        print(f"  कमी: ${required_margin - free_margin:.2f}")
        return False

# इस्तेमाल:
if await can_open_position(account, "EURUSD", 2.0):
    print("इस अनुमान के मुताबिक, 2.0 lot की position खोलने के लिए खाते में पर्याप्त free margin है")
```

### 5) timeout के साथ margin rates प्राप्त करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline तय करें
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Margin rates प्राप्त हुए: {rates.initial_margin_rate}")
except Exception as e:
    print(f"timeout या error: {e}")
```

### 6) अलग-अलग symbols की margin आवश्यकताओं की तुलना करें

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """कई symbols की margin requirements की तुलना करें।"""

    print(f"{'Symbol':<10} {'Initial Rate':<15} {'Maintenance Rate':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} त्रुटि: {e}")

# इस्तेमाल:
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 यह भी देखें

* [symbol_info_double](./symbol_info_double.md) - symbol की double properties प्राप्त करें (contract size, prices)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - खास order parameters के लिए margin की गणना करें
* [account_info_double](../1. Account_Information/account_info_double.md) - खाते के margin की जानकारी प्राप्त करें
