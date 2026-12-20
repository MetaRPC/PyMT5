# जाँचें कि symbol मौजूद है या नहीं

> **अनुरोध:** दिए गए नाम का symbol trading platform पर मौजूद है या नहीं, यह जाँचें।

**API जानकारी:**

* **Low-level API:** `MT5Account.symbol_exist(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.MarketInfo`
* **Proto परिभाषा:** `SymbolExist` (`mt5-term-api-market-info.proto` में परिभाषित)

### RPC

* **सेवा:** `mt5_term_api.MarketInfo`
* **विधि:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **जनरेट किया गया Low-level client:** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** जाँचता है कि symbol मौजूद है और standard है या custom।
* **इसकी ज़रूरत क्यों पड़ती है।** trading या data query करने से पहले symbol के नाम की पुष्टि करें।
* **कब इस्तेमाल करें।** trading से पहले या symbol data subscribe करने से पहले इसका उपयोग करें।

---

## 🎯 उद्देश्य

symbol की पुष्टि करने के लिए इसका उपयोग करें:

* जाँचें कि symbol platform पर मौजूद है या नहीं
* standard और custom symbols में अंतर पहचानें
* उपयोगकर्ता के input की पुष्टि करें
* मौजूद न होने वाले symbols query करने पर होने वाले errors से बचें
* trade करने से पहले symbol की जाँच करें

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [symbol_exist - यह कैसे काम करता है](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## मेथड सिग्नेचर

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**अनुरोध का message:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**उत्तर का message:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 इनपुट

| पैरामीटर     | प्रकार                    | विवरण                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | जाँचे जाने वाले symbol का नाम                                    |
| `deadline`    | `datetime` (optional)   | gRPC call की समय-सीमा (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | operation रद्द करने के लिए event                    |

---

## ⬆️ आउटपुट - `SymbolExistData`

| फ़ील्ड       | प्रकार   | Python Type | विवरण                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | symbol मौजूद होने पर True                            |
| `is_custom` | `bool` | `bool`      | symbol custom होने पर True (standard नहीं)          |

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **Automatic reconnection:** अस्थायी gRPC error आने पर method अपने आप फिर से connect करने की कोशिश करता है।
* **Case-sensitive:** symbol के नाम में uppercase और lowercase का फ़र्क मायने रखता है।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) जाँचें कि symbol मौजूद है या नहीं

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD मौजूद है ({symbol_type})")
    else:
        print("[ERROR] EURUSD मौजूद नहीं है")
```

### 2) ट्रेड से पहले symbol की पुष्टि करें

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """trade करने से पहले जाँचें कि symbol मौजूद है या नहीं"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] symbol {symbol} मौजूद नहीं है")
        return False

    print(f"[OK] symbol {symbol} की पुष्टि हो गई")
    return True

# इस्तेमाल:
if await validate_symbol(account, "EURUSD"):
    # trade खोलें
    pass
```

### 3) कई symbols जाँचें

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """जाँचें कि कौन-कौन से symbols मौजूद हैं।"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # नतीजे दिखाएँ
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'मौजूद है' if exists else 'नहीं मिला'}")

    return results

# इस्तेमाल:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) मान्य symbols छाँटें

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """मौजूद न होने वाले symbols को सूची से हटाएँ।"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"{len(symbols)} में से {len(valid_symbols)} symbols मान्य हैं")
    return valid_symbols

# इस्तेमाल:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) custom symbols पहचानें

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """symbol का प्रकार बताएँ (standard, custom या मौजूद नहीं)।"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# इस्तेमाल:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD का प्रकार: {symbol_type}")
```

---

## आम इस्तेमाल के तरीके

### तुरंत जाँचें कि symbol मौजूद है या नहीं

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """जाँचें कि symbol मौजूद है या नहीं"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 यह भी देखें

* [symbols_total](./symbols_total.md) - symbols की कुल संख्या प्राप्त करें
* [symbol_name](./symbol_name.md) - index के ज़रिए symbol name प्राप्त करें
* [symbol_select](./symbol_select.md) - Market Watch में symbol जोड़ें/हटाएँ
