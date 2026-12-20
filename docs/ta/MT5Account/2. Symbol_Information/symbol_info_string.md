# symbol-இன் String வகை property-ஐப் பெறுதல்

> ஒரு வர்த்தகக் குறியீட்டின் உரை வகைப் பண்பின் மதிப்பைப் பெறலாம்.

**API விவரங்கள்:**

* **கீழ்நிலை API:** `MT5Account.symbol_info_string(...)` (இங்கு வரையறுக்கப்பட்டுள்ளது: `package/MetaRpcMT5/mt5_account.py`)
* **gRPC சேவை:** `mt5_term_api.MarketInfo`
* **Proto வரையறை:** `SymbolInfoString` (இங்கு வரையறுக்கப்பட்டுள்ளது: `mt5-term-api-market-info.proto`)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **உருவாக்கப்பட்ட low-level client:** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** ஒரு symbol-இன் string வகை property மதிப்பை (DESCRIPTION, CURRENCY_BASE, PATH போன்றவை) பெறவும்.
* **எதற்குப் பயன்படும்?** நாணயக் குறியீடு, விளக்கம் போன்ற உரைப் பண்புகளைப் பெறலாம்.
* **எப்போது பயன்படுத்த வேண்டும்?** ஒரே பண்பைப் பெற இந்தச் செயல்முறையைப் பயன்படுத்துங்கள். பல பண்புகள் தேவைப்பட்டால் `symbol_params_many()` பயன்படுத்துங்கள்.

---

## 🎯 நோக்கம்

குறிப்பிட்ட string symbol property-களைப் பெற இதைப் பயன்படுத்துங்கள்:

* symbol விளக்கம் மற்றும் காட்சிப் பெயர்களைப் பெற
* நாணயக் குறியீடுகளைப் பெற (base, profit, margin)
* symbol path மற்றும் வகைப்பாட்டைச் சரிபார்க்க
* exchange மற்றும் ISIN தகவல்களைப் பெற
* symbol formula மற்றும் metadata-ஐப் பெற
* bank மற்றும் நாட்டுத் தகவல்களைச் சரிபார்க்க

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [symbol_info_string - செயல்படும் விதம்](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Request message:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Reply message:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 உள்ளீடு

| அளவுரு   | வகை                             | விளக்கம்                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | symbol பெயர்                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | பெற வேண்டிய property (DESCRIPTION, PATH போன்றவை) |
| `deadline`    | `datetime` (optional)             | gRPC call-க்கான deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு |

---

## ⬆️ வெளியீடு

| புலம்   | வகை     | Python Type | விளக்கம்                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | property-யின் string மதிப்பு        |

**திரும்பும் மதிப்பு:** இந்த method, கோரிய property மதிப்பைக் கொண்ட `value` புலத்துடன் `SymbolInfoStringData` object-ஐத் தரும்.

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

> **குறிப்பு:** Python code-இல் market_info module-இன் முழு enum path-ஐப் பயன்படுத்துங்கள்.

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | symbol-இன் அடிப்படை |
| `SYMBOL_CATEGORY` | 1 | symbol வகை |
| `SYMBOL_COUNTRY` | 2 | symbol நாடு |
| `SYMBOL_SECTOR_NAME` | 3 | sector பெயர் |
| `SYMBOL_INDUSTRY_NAME` | 4 | industry பெயர் |
| `SYMBOL_CURRENCY_BASE` | 5 | அடிப்படை நாணயம் |
| `SYMBOL_CURRENCY_PROFIT` | 6 | லாப நாணயம் |
| `SYMBOL_CURRENCY_MARGIN` | 7 | margin நாணயம் |
| `SYMBOL_BANK` | 8 | நிதி வழங்கும் வங்கி |
| `SYMBOL_DESCRIPTION` | 9 | symbol விளக்கம் |
| `SYMBOL_EXCHANGE` | 10 | பரிவர்த்தனை பெயர் |
| `SYMBOL_FORMULA` | 11 | custom symbol-களுக்கான formula |
| `SYMBOL_ISIN` | 12 | ISIN குறியீடு |
| `SYMBOL_PAGE` | 13 | இணையப் பக்க URL |
| `SYMBOL_PATH` | 14 | symbol மரத்தில் உள்ள பாதை |

**Python-இல் பயன்படுத்துவது:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol-ஐப் பெறுதல் description
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"விளக்கம்: {desc.value}")

# currency pair-ஐப் பெறுதல்
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"pair: {base.value}/{profit.value}")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **தானியங்கி reconnect:** தற்காலிக gRPC error-களிலிருந்து பாதுகாக்க `execute_with_reconnect` மூலம் தானாக reconnect செய்யும் வசதி உள்ளது.
* **இயல்புநிலை timeout:** `deadline` மதிப்பு `None` என்றால் method காலவரையின்றிக் காத்திருக்கும் (அல்லது server timeout ஆகும் வரை).
* **மதிப்பைப் பெறுதல்:** திரும்ப வரும் `SymbolInfoStringData` object-இன் `.value` புலத்தில் string இருக்கும்.
* **நாணயம் properties:** margin மற்றும் லாபத்தைக் கணக்கிட CURRENCY_BASE, CURRENCY_PROFIT, CURRENCY_MARGIN ஆகியவை முக்கியம்.
* **Path வடிவம்:** SYMBOL_PATH-இல் பகுதிகளைப் பிரிக்க backslash பயன்படுத்தப்படுகிறது (e.g., "Forex\\Majors\\EURUSD").
* **Empty values:** broker அமைக்காத சில property-கள் காலியான string-ஐத் தரலாம்.
* **ISIN குறியீடுs:** பங்குகள், பத்திரங்கள் போன்ற securities-க்கு மட்டுமே கிடைக்கும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) symbol விளக்கத்தைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol-ஐப் பெறுதல் description
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"விளக்கம்: {result.value}")  # வெளியீடு: விளக்கம்: Euro vs US Dollar
```

### 2) மூன்று currency-களைப் பெறுதல் (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# மூன்று currency code-களையும் பெறுதல்
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD currency-கள்:")
print(f"  அடிப்படை நாணயம்: {base.value}")      # XAU (தங்கம்)
print(f"  லாப நாணயம்: {profit.value}")  # USD
print(f"  margin நாணயம்: {margin.value}")  # USD
```

### 3) symbol path-ஐப் பெற்று அதன் hierarchy-ஐப் பிரித்தெடுத்தல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# path hierarchy-ஐப் பிரித்தெடுத்தல்
path = result.value
folders = path.split("\\")

print(f"Symbol பாதை: {path}")
print(f"படிநிலை: {' > '.join(folders)}")
# வெளியீடு: படிநிலை: Forex > Majors > EURUSD
```

### 4) பங்குகளின் ISIN குறியீட்டைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN கிடைக்கவில்லை")
```

### 5) பரிவர்த்தனை பெயரைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"பரிவர்த்தனை: {result.value}")
```

### 6) symbol metadata-ஐக் காட்டுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """symbol-க்கான முழுமையான string metadata-ஐக் காட்டுதல்"""

    # விளக்கத்தைப் பெறுதல்
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # பாதையைப் பெறுதல்
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # currency-களைப் பெறுதல்
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol metadata: {symbol}")
    print(f"  விளக்கம்: {desc.value}")
    print(f"  பாதை: {path.value}")
    print(f"  Base நாணயம்: {base_curr.value}")
    print(f"  Profit நாணயம்: {profit_curr.value}")

# பயன்பாடு
await display_symbol_metadata(account, "EURUSD")
```

### 7) timeout வரம்புடன் symbol தகவலைப் பெறுதல்

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"விளக்கம்: {result.value}")
except Exception as e:
    print(f"timeout அல்லது பிழை: {e}")
```

---

## 📚 மேலும் பார்க்க

* [symbol_info_double](./symbol_info_double.md) - double property-களைப் பெற
* [symbol_info_integer](./symbol_info_integer.md) - integer property-களைப் பெற
* [symbol_params_many](./symbol_params_many.md) - symbol parameter-கள் அனைத்தையும் ஒரே அழைப்பில் பெற
