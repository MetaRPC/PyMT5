# سمبل string پراپرٹی (`symbol_info_string`)

> **درخواست:** سمبل کی ایک string پراپرٹی۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.symbol_info_string(...)` (`package/MetaRpcMT5/mt5_account.py` میں)
* **gRPC سروس:** `mt5_term_api.MarketInfo`
* **Proto تعریف:** `SymbolInfoString` (`mt5-term-api-market-info.proto` میں)

### RPC

* **سروس:** `mt5_term_api.MarketInfo`
* **میتھڈ:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** DESCRIPTION، CURRENCY_BASE، PATH وغیرہ۔
* **آپ کو کیوں چاہیے۔** ڈسپلے/میٹا ڈیٹا۔
* **کب استعمال کریں۔** ایک string؛ مجموعی ڈیٹا کے لیے symbol_params_many()۔

---

## 🎯 مقصد

* تفصیل اور کرنسی
* symbol path
* base/profit currency

---

## 📚 ٹیوٹوریل

قطار بہ قطار تفصیل اور مثالوں کے لیے دیکھیں:
**-> [symbol_info_string — یہ کیسے کام کرتا ہے](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## میتھڈ کا دستخط

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**درخواست کا پیغام:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**جواب کا پیغام:**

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

## 🔽 ان پُٹ

| Parameter   | Type                             | وضاحت                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (required)                 | Symbol name                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | Property to retrieve (DESCRIPTION, PATH, etc.) |
| `deadline`    | `datetime` (optional)             | gRPC کال کی آخری تاریخ (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | آپریشن منسوخ کرنے کا event |

---

## ⬆️ آؤٹ پُٹ

| فیلڈ   | Type     | Python Type | وضاحت                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | پراپرٹی کی string ویلیو            |

**واپسی کی قدر:** `SymbolInfoStringData`؛ `value` میں درخواست کردہ پراپرٹی۔

---

## 🧱 متعلقہ enums (proto سے)

> **نوٹ:** Python میں market_info ماڈیول سے مکمل enum path استعمال کریں۔

### `SymbolInfoStringProperty`

بیان کردہ: `mt5-term-api-market-info.proto`.

| Constant | Value | وضاحت |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Symbol basis |
| `SYMBOL_CATEGORY` | 1 | Symbol category |
| `SYMBOL_COUNTRY` | 2 | Symbol country |
| `SYMBOL_SECTOR_NAME` | 3 | Sector name |
| `SYMBOL_INDUSTRY_NAME` | 4 | Industry name |
| `SYMBOL_CURRENCY_BASE` | 5 | Base currency |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Profit currency |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Margin currency |
| `SYMBOL_BANK` | 8 | Feeder bank |
| `SYMBOL_DESCRIPTION` | 9 | Symbol description |
| `SYMBOL_EXCHANGE` | 10 | Exchange name |
| `SYMBOL_FORMULA` | 11 | Formula for custom symbols |
| `SYMBOL_ISIN` | 12 | ISIN code |
| `SYMBOL_PAGE` | 13 | Web page URL |
| `SYMBOL_PATH` | 14 | Symbol path in symbol tree |

**Python میں استعمال:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol description
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Description: {desc.value}")

# Get currency pair
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Pair: {base.value}/{profit.value}")
```

---

## 🧩 نوٹس اور تجاویز

* **خودکار دوبارہ کنکشن:** `execute_with_reconnect` کے ذریعے عارضی gRPC غلطیوں پر تحفظ۔
* **ڈیفالٹ timeout:** اگر `deadline` `None` ہو تو میتھڈ لامحدود انتظار کرے گی (یا سرور timeout تک)۔
* **ویلیو تک رسائی:** واپس `SymbolInfoStringData` میں `.value` فیلڈ string رکھتی ہے۔
* **Currency پراپرٹیز:** margin/profit حساب کے لیے `CURRENCY_BASE`، `CURRENCY_PROFIT`، `CURRENCY_MARGIN` ضروری۔
* **Path فارمیٹ:** `SYMBOL_PATH` backslash سے (مثلاً `"Forex\\Majors\\EURUSD"`)۔
* **خالی ویلیوز:** بروکر نے سیٹ نہ کی ہوں تو خالی string آ سکتی ہے۔
* **ISIN:** صرف stocks/bonds جیسی سیکیورٹیز پر۔

---

## 🔗 استعمال کی مثالیں

### 1) Get symbol description

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get symbol description
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Description: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) Get currency triplet (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Get all three currency codes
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

print(f"XAUUSD Currencies:")
print(f"  Base: {base.value}")      # XAU (Gold)
print(f"  Profit: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) Get symbol path and parse hierarchy

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Parse path hierarchy
path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) Get ISIN code for stocks

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN not available")
```

### 5) Get exchange name

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Exchange: {result.value}")
```

### 6) Display symbol metadata

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Display comprehensive string metadata for a symbol"""

    # Get description
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Get path
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Get currencies
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Symbol Metadata: {symbol}")
    print(f"  Description: {desc.value}")
    print(f"  Path: {path.value}")
    print(f"  Base Currency: {base_curr.value}")
    print(f"  Profit Currency: {profit_curr.value}")

# Usage
await display_symbol_metadata(account, "EURUSD")
```

### 7) Get symbol with timeout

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
    print(f"Description: {result.value}")
except Exception as e:
    print(f"Timeout or error: {e}")
```

---

## 📚 مزید دیکھیں

* [symbol_info_double](./symbol_info_double.md) - Get double properties
* [symbol_info_integer](./symbol_info_integer.md) - Get integer properties
* [symbol_params_many](./symbol_params_many.md) - Get all symbol parameters at once
