# Index দিয়ে symbol-এর নাম নিন

> **Request:** নির্দিষ্ট index-এ থাকা symbol-এর নাম সংগ্রহ করুন।

**API information:**

* **low-level API:** `MT5Account.symbol_name(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolName` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **method:** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** symbol তালিকার নির্দিষ্ট index থেকে নামটি দেয়।
* **কেন দরকার।** program থেকে symbol-গুলোর তালিকা তৈরি বা iterate করতে কাজে লাগে।
* **কখন ব্যবহার করবেন।** সব symbol অথবা Market Watch-এর symbol iterate করতে `symbols_total()`-এর সঙ্গে ব্যবহার করুন।

---

## 🎯 কী কাজে লাগে

symbol-এর তালিকা নিয়ে কাজ করতে এই method ব্যবহার করুন। যেমন:

* উপলব্ধ সব symbol iterate করা
* index অনুযায়ী Market Watch-এর symbol নেওয়া
* program থেকে symbol-এর তালিকা তৈরি করা
* symbol বেছে নেওয়ার UI তৈরি করা
* উপলব্ধ trading instrument খুঁজে বের করা
* index-এর সঙ্গে symbol-এর নাম মেলানো

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_name - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Method signature

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Request message:**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Reply message:**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index` | `int` (required) | symbol-এর index (zero-based, 0 থেকে শুরু) |
| `selected` | `bool` (required) | `True` = শুধু Market Watch-এর symbol, `False` = সব উপলব্ধ symbol |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str` | নির্দিষ্ট index-এ থাকা symbol-এর নাম |

**Return value:** method-টি `SymbolNameData` object ফেরত দেয়। এর `name` field-এ symbol-এর নাম থাকে।

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **Value access:** ফেরত আসা object-এর `.name` field-এ symbol-এর নাম string হিসেবে থাকে।
* **Index-এর সীমা:** বৈধ index হলো 0 থেকে `symbols_total() - 1` পর্যন্ত। এর বাইরের index দিলে error হবে।
* **নির্বাচিত ও সব symbol:** Market Watch-এর symbol পেতে `selected=True`, আর broker-এর সব symbol পেতে `selected=False` দিন।
* **ক্রম স্থির নয়:** Market Watch বদলালে একাধিক call-এর মধ্যে symbol-এর ক্রম বদলে যেতে পারে।
* **Zero-based indexing:** প্রথম symbol-টি index 0-তে থাকে, 1-এ নয়।
* **`symbols_total()`-এর সঙ্গে ব্যবহার:** বৈধ index-এর সীমা জানতে আগে `symbols_total()` call করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) Market Watch-এর সব symbol পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Market Watch-এর সব symbol-এর তালিকা পান"""

    # Market Watch-এর মোট symbol-এর সংখ্যা পান
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"Market Watch-এ {total}টি symbol পাওয়া গেছে")

    # Iterate করুন এবং সব symbol-এর নাম সংগ্রহ করুন
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# ব্যবহার
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Market Watch-এর symbol-সমূহ: {mw_symbols}")
```

### 2) broker-এর উপলব্ধ সব symbol পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """broker-এর উপলব্ধ সব symbol-এর তালিকা পান"""

    # সব symbol-এর মোট সংখ্যা পান
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"broker-এর কাছ থেকে মোট {total}টি symbol পাওয়া গেছে")

    # Iterate করুন এবং সব symbol-এর নাম সংগ্রহ করুন
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# ব্যবহার
all_symbols = await get_all_broker_symbols(account)
print(f"উপলব্ধ মোট symbol: {len(all_symbols)}")
```

### 3) Market Watch-এর প্রথম 10টি symbol প্রদর্শন করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Market Watch-এর প্রথম N-টি symbol প্রদর্শন করুন"""

    print(f"Market Watch-এর প্রথম {count}টি symbol:")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] সূচক {i}: {e}")
            break

# ব্যবহার
await print_first_symbols(account, count=10)
```

### 4) নির্দিষ্ট pattern-এর সঙ্গে মিলে যাওয়া symbol খুঁজুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """নির্দিষ্ট টেক্সট pattern-এর সঙ্গে মিলে যাওয়া symbol খুঁজুন"""

    # মোট সংখ্যা পান
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # মিলে যাওয়া symbol-গুলো অনুসন্ধান করুন
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# ব্যবহার
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"{len(usd_symbols)}টি symbol পাওয়া গেছে যেগুলোতে 'USD' রয়েছে: {usd_symbols}")
```

### 5) Market Watch-এর সঙ্গে উপলব্ধ সব symbol-এর তুলনা করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Market Watch-এর symbol-গুলোর সঙ্গে উপলব্ধ সব symbol-এর তুলনা করুন"""

    # Market Watch-এর symbol-গুলো পান
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # broker-এর সব symbol পান
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"symbol-এর পরিসংখ্যান:")
    print(f"  Market Watch: {mw_total}টি symbol")
    print(f"  broker-এর কাছে উপলব্ধ: {all_total}টি symbol")
    print(f"  Market Watch-এ নেই: {all_total - mw_total}টি symbol")

# ব্যবহার
await compare_symbol_lists(account)
```

### 6) error-handling সহ symbol পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """নির্ভরযোগ্য error-handling সহ symbol পান"""

    symbols = []

    try:
        # মোট সংখ্যা পান
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # error-handling সহ iterate করুন
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Index {i}-এ symbol পাওয়ার সময় error: {e}")
                # পরবর্তী symbol দিয়ে চালিয়ে যান
                continue

        print(f"সফলভাবে {len(symbols)}টি symbol পাওয়া গেছে, মোট symbol {total}টি")

    except Exception as e:
        print(f"symbol-এর সংখ্যা পাওয়ার সময় error: {e}")

    return symbols

# ব্যবহার
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) timeout সহ symbol-এর নাম পান

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# deadline নির্ধারণ করুন
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"প্রথম symbol: {symbol_data.name}")
except Exception as e:
    print(f"Timeout অথবা error: {e}")
```

### 8) metadata সহ symbol-এর dictionary তৈরি করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Index-এর সঙ্গে symbol-এর তথ্য mapping করে dictionary তৈরি করুন"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # অতিরিক্ত তথ্য পান
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# ব্যবহার
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx}: {info['name']} (দশমিক ঘরের সংখ্যা={info['digits']})")
```

---

## 📚 আরও দেখুন

* [symbols_total](./symbols_total.md) - symbol-এর মোট সংখ্যা পান (symbol_name কল করার আগে ব্যবহার করুন)
* [symbol_exist](./symbol_exist.md) - নির্দিষ্ট symbol বিদ্যমান কি না পরীক্ষা করুন
* [symbol_select](./symbol_select.md) - Market Watch-এ symbol যোগ করুন অথবা সরান
