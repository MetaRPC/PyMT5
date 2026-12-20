# Symbol-এর string property-এর মান নিন

> **Request:** নির্দিষ্ট symbol-এর string property-এর মান সংগ্রহ করুন।

**API information:**

* **low-level API:** `MT5Account.symbol_info_string(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolInfoString` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **Service:** `mt5_term_api.MarketInfo`
* **Method:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** symbol-এর একটি string property-এর মান দেয়, যেমন DESCRIPTION, CURRENCY_BASE বা PATH।
* **কেন দরকার।** currency code, description ও metadata-র মতো text property পড়তে কাজে লাগে।
* **কখন ব্যবহার করবেন।** একাধিক property একসঙ্গে পেতে `symbol_params_many()` ব্যবহার করুন; একটি property-এর জন্য এই method ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

নির্দিষ্ট string property পড়তে এই method ব্যবহার করুন। যেমন:

* symbol-এর description ও display name নেওয়া
* currency code জানা (base, profit, margin)
* symbol-এর path ও category দেখা
* exchange ও ISIN-এর তথ্য নেওয়া
* symbol formula ও metadata পড়া
* bank ও country-সংক্রান্ত তথ্য দেখা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_info_string - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Method signature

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

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol` | `str` (required) | symbol-এর নাম |
| `property` | `SymbolInfoStringProperty` (enum) | যে property-এর মান নিতে হবে (DESCRIPTION, PATH ইত্যাদি) |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str` | property-এর string value |

**Return value:** method-টি `SymbolInfoStringData` object ফেরত দেয়। এর `value` field-এ request-এ চাওয়া property-এর মান থাকে।

---

## 🧱 সংশ্লিষ্ট enum-সমূহ (proto থেকে)

> **Note:** Python code-এ `market_info` module থেকে enum-এর সম্পূর্ণ path ব্যবহার করুন।

### `SymbolInfoStringProperty`

`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | symbol-এর basis |
| `SYMBOL_CATEGORY` | 1 | symbol-এর category |
| `SYMBOL_COUNTRY` | 2 | symbol-এর country |
| `SYMBOL_SECTOR_NAME` | 3 | অর্থনৈতিক খাতের নাম |
| `SYMBOL_INDUSTRY_NAME` | 4 | শিল্পখাতের নাম |
| `SYMBOL_CURRENCY_BASE` | 5 | base currency |
| `SYMBOL_CURRENCY_PROFIT` | 6 | profit currency |
| `SYMBOL_CURRENCY_MARGIN` | 7 | margin currency |
| `SYMBOL_BANK` | 8 | quote সরবরাহকারী bank |
| `SYMBOL_DESCRIPTION` | 9 | symbol-এর description |
| `SYMBOL_EXCHANGE` | 10 | exchange-এর নাম |
| `SYMBOL_FORMULA` | 11 | custom symbol-এর formula |
| `SYMBOL_ISIN` | 12 | ISIN কোড |
| `SYMBOL_PAGE` | 13 | ওয়েব পেজের URL |
| `SYMBOL_PATH` | 14 | symbol tree-তে symbol-এর path |

**Python-এ ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol-এর description নিন
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"বিবরণ: {desc.value}")

# currency pair-এর তথ্য নিন
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Currency pair: {base.value}/{profit.value}")
```

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **মান পড়া:** ফেরত আসা `SymbolInfoStringData` object-এর `.value` field-এ string value থাকে।
* **Currency property:** margin ও profit হিসাবের জন্য CURRENCY_BASE, CURRENCY_PROFIT এবং CURRENCY_MARGIN দরকার।
* **Path format:** SYMBOL_PATH-এ separator হিসেবে backslash (`\`) থাকে (যেমন, `Forex\Majors\EURUSD`)।
* **খালি value:** broker কোনো property-এর মান না দিলে সেটি খালি string ফেরত দিতে পারে।
* **ISIN:** এই তথ্য শুধু stock ও bond-এর মতো security-র ক্ষেত্রে পাওয়া যায়।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) symbol-এর description নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# symbol-এর description নিন
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"বিবরণ: {result.value}")  # Output: Description: Euro vs US Dollar
```

### 2) তিনটি currency code নিন (base, profit, margin)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# তিনটি currency code নিন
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

print(f"XAUUSD-এর currency code:")
print(f"  Base: {base.value}")      # XAU (স্বর্ণ)
print(f"  Profit: {profit.value}")  # USD
print(f"  Margin: {margin.value}")  # USD
```

### 3) symbol-এর path নিয়ে hierarchy দেখুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# path-কে hierarchy-তে ভাগ করুন
path = result.value
folders = path.split("\\")

print(f"symbol-এর path: {path}")
print(f"স্তরবিন্যাস: {' > '.join(folders)}")
# Output: Hierarchy: Forex > Majors > EURUSD
```

### 4) stock-এর ISIN code নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL-এর ISIN: {result.value}")
else:
    print("ISIN পাওয়া যায়নি")
```

### 5) exchange-এর নাম নিন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"এক্সচেঞ্জ: {result.value}")
```

### 6) symbol-এর metadata দেখান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """symbol-এর বিস্তারিত string metadata দেখায়"""

    # description নিন
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # path নিন
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # currency-র তথ্য নিন
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"symbol-এর metadata: {symbol}")
    print(f"  বিবরণ: {desc.value}")
    print(f"  path: {path.value}")
    print(f"  Base currency: {base_curr.value}")
    print(f"  Profit currency: {profit_curr.value}")

# ব্যবহার
await display_symbol_metadata(account, "EURUSD")
```

### 7) timeout দিয়ে string property নিন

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
    print(f"বিবরণ: {result.value}")
except Exception as e:
    print(f"Timeout বা error: {e}")
```

---

## 📚 আরও দেখুন

* [symbol_info_double](./symbol_info_double.md) — double property নিন
* [symbol_info_integer](./symbol_info_integer.md) — integer property নিন
* [symbol_params_many](./symbol_params_many.md) — একবারে symbol-এর সব parameter নিন
