# symbol உள்ளதா எனச் சரிபார்த்தல்

> கொடுத்த பெயரில் ஒரு வர்த்தகக் குறியீடு தளத்தில் உள்ளதா என்று சரிபார்க்கலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_exist(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolExist` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** symbol உள்ளதா, மேலும் அது standard அல்லது custom வகையா எனச் சரிபார்க்கவும்.
* **எதற்குப் பயன்படும்?** trading செய்வதற்கு அல்லது data கேட்பதற்கு முன் symbol பெயர்களைச் சரிபார்க்கவும்.
* **எப்போது பயன்படுத்த வேண்டும்?** வர்த்தகம் செய்யவோ தரவுக்குச் சந்தா அமைக்கவோ முன் குறியீடு உள்ளதா என்று சரிபார்க்க இதைப் பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

symbol பெயர்களைச் சரிபார்க்க இதைப் பயன்படுத்துங்கள்:

* platform-இல் symbol உள்ளதா எனச் சரிபார்க்க
* standard மற்றும் custom symbol-களை அடையாளம் காண
* பயனர் உள்ளீட்டைச் சரிபார்க்க
* இல்லாத symbol-களை query செய்யும்போது error ஏற்படுவதைத் தவிர்க்க
* trading-க்கு முந்தைய சரிபார்ப்பு

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_exist - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Request message:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**Reply message:**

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

## 🔽 உள்ளீடு

| அளவுரு     | வகை                    | விளக்கம்                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (required)        | சரிபார்க்க வேண்டிய symbol பெயர்                        |
| `deadline`    | `datetime` (optional)   | gRPC call-க்கான deadline (UTC datetime)              |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் event             |

---

## ⬆️ வெளியீடு - `SymbolExistData`

| புலம்       | வகை   | Python Type | விளக்கம்                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | symbol இருந்தால் True                            |
| `is_custom` | `bool` | `bool`      | symbol custom வகையாக இருந்தால் True (standard அல்ல) |

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாப்பு உள்ளமைக்கப்பட்டுள்ளது.
* **எழுத்து வேறுபாடு:** symbol பெயர்களில் பெரிய/சிறிய எழுத்து வேறுபாடு முக்கியம்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) symbol உள்ளதா எனச் சரிபார்த்தல்

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD உள்ளது ({symbol_type})")
    else:
        print("[பிழை] EURUSD இல்லை")
```

### 2) trading-க்கு முன் symbol-ஐச் சரிபார்த்தல்

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """trading-க்கு முன் symbol உள்ளதா எனச் சரிபார்க்கவும்"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[பிழை] {symbol} symbol இல்லை")
        return False

    print(f"[OK] {symbol} symbol சரிபார்க்கப்பட்டது")
    return True

# பயன்பாடு:
if await validate_symbol(account, "EURUSD"):
    # trading order இடுதல்
    pass
```

### 3) பல symbol-களைச் சரிபார்த்தல்

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """எந்த symbol-கள் உள்ளன எனச் சரிபார்க்கவும்"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # முடிவுகளைக் காட்டுதல்
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results

# பயன்பாடு:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) செல்லுபடியாகும் symbol-களை வடிகட்டுதல்

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """இல்லாத symbol-களை வடிகட்டவும்"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)}-இல் {len(valid_symbols)} symbol-கள் சரியானவை")
    return valid_symbols

# பயன்பாடு:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) custom symbol-களை அடையாளம் காணுதல்

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """symbol வகையைப் பெறுதல் (standard/custom/கிடைக்கவில்லை)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# பயன்பாடு:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD வகை: {symbol_type}")
```

---

## பொதுவான நடைமுறைகள்

### விரைவான இருப்புச் சரிபார்ப்பு

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """symbol உள்ளதா என விரைவாகச் சரிபார்க்கவும்"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 மேலும் பார்க்க

* [symbols_total](./symbols_total.md) - symbol-களின் மொத்த எண்ணிக்கையைப் பெற
* [symbol_name](./symbol_name.md) - index மூலம் symbol பெயரைப் பெற
* [symbol_select](./symbol_select.md) - Market Watch-இல் symbol-ஐச் சேர்க்க/நீக்க
