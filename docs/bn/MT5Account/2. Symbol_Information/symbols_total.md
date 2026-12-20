# মোট symbol-এর সংখ্যা জানুন

> **Request:** trading platform-এ মোট কতগুলো symbol আছে তা জানুন।

**API information:**

* **low-level API:** `MT5Account.symbols_total(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolsTotal` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **method:** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** platform-এ মোট কতগুলো symbol পাওয়া যায় তা জানায়।
* **কেন দরকার।** সব symbol-এর সংখ্যা, অথবা শুধু Market Watch-এ থাকা symbol-এর সংখ্যা জানতে।
* **কখন ব্যবহার করবেন।** দ্রুত symbol-এর সংখ্যা জানার জন্য এই method ব্যবহার করুন। symbol-এর তালিকা iterate করতে একাধিক `symbol_name()` call-এর বদলে একবার `symbol_params_many()` call করাই ভালো।

---

## 🎯 কী কাজে লাগে

symbol-এর সংখ্যা জানতে এই method ব্যবহার করুন। যেমন:

* platform-এ মোট symbol-এর সংখ্যা জানা
* Market Watch-এ থাকা symbol-এর সংখ্যা গণনা করা
* কোনো symbol আছে কি না যাচাই করা
* symbol iterate করার আগে মোট সংখ্যা জেনে নেওয়া
* symbol তালিকার পরিবর্তন লক্ষ্য করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbols_total - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Method signature

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Request message:**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Reply message:**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Parameter mapping:**

- Python-এর `selected_only` parameter protobuf-এর `mode` field-এ map হয়।

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (required) | `True` হলে শুধু Market Watch-এর symbol গণনা হবে; `False` হলে সব symbol গণনা হবে |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

**Usage:**

```python
from datetime import datetime, timedelta

# সব symbol গণনা করুন
data = await account.symbols_total(selected_only=False)

# শুধু Market Watch-এর symbol গণনা করুন
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ আউটপুট — `SymbolsTotalData`

| Field | Type | Python type | বিবরণ |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int` | symbol-এর মোট সংখ্যা |

**Return value:** method-টি `total` field-সহ `SymbolsTotalData` object ফেরত দেয়।

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

এই method-ে কোনো enum ব্যবহৃত হয় না।

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে built-in ব্যবস্থা reconnect করার চেষ্টা করে।
* **Market Watch বনাম সব symbol:** `selected_only=True` শুধু Market Watch-এ থাকা symbol গোনে; `False` সব উপলব্ধ symbol গোনে।
* **Connection প্রয়োজন:** আগে `connect_by_host_port()` বা `connect_by_server_name()` call করুন।
* **Thread safety:** একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।
* **Performance:** call-টি lightweight, তাই operation-এর আগে যাচাই করতে ব্যবহার করতে পারেন।
* **Return type:** method-টি `SymbolsTotalData` protobuf object ফেরত দেয়; Python type-এর সঙ্গে field-এর type মেলে।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) symbol-এর মোট সংখ্যা পান

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # সব symbol গণনা করুন
        data_all = await account.symbols_total(selected_only=False)
        print(f"উপলব্ধ মোট symbol: {data_all.total}")

        # Market Watch-এর symbol গণনা করুন
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Market Watch-এর symbol: {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Market Watch-এর সঙ্গে সব symbol-এর সংখ্যার তুলনা করুন

```python
async def compare_symbol_counts(account: MT5Account):
    """Market Watch-এর symbol-এর সঙ্গে উপলব্ধ সব symbol-এর তুলনা করুন"""
    # symbol-এর সংখ্যা পান
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nsymbol-এর পরিসংখ্যান:")
    print(f"  উপলব্ধ সব symbol: {all_symbols.total}")
    print(f"  Market Watch: {mw_symbols.total}")
    print(f"  Market Watch-এ নেই: {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# ব্যবহার:
stats = await compare_symbol_counts(account)
```

### 3) symbol উপলব্ধ কি না পরীক্ষা করুন

```python
async def has_symbols(account: MT5Account) -> bool:
    """কোনো symbol উপলব্ধ রয়েছে কি না পরীক্ষা করুন"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total}টি symbol উপলব্ধ")
        return True
    else:
        print("[WARNING] কোনো symbol উপলব্ধ নেই")
        return False

# ব্যবহার:
if await has_symbols(account):
    print("trading-এর জন্য প্রস্তুত")
```

### 4) symbol-এর সংখ্যার পরিবর্তন পর্যবেক্ষণ করুন

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """symbol-এর সংখ্যার পরিবর্তন পর্যবেক্ষণ করুন"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Market Watch-এ symbol যোগ করা হয়েছে: মোট {count}টি")
                else:
                    print(f"[-] Market Watch থেকে symbol সরানো হয়েছে: মোট {count}টি")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch: {count}টি symbol")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# ব্যবহার:
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Iteration-এর আগে যাচাই করুন

```python
async def iterate_symbols_safe(account: MT5Account):
    """যাচাইসহ নিরাপদে symbol-গুলো iterate করুন"""
    # প্রথমে symbol-এর সংখ্যা পরীক্ষা করুন
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Market Watch-এ কোনো symbol নেই")
        return []

    print(f"[OK] {data.total}টি symbol পাওয়া গেছে")

    # এখন নিরাপদে iterate করা যাবে
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# ব্যবহার:
symbols = await iterate_symbols_safe(account)
print(f"symbol-সমূহ: {symbols}")
```

### 6) Market Watch-এর ব্যবহারের হার গণনা করুন

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Market Watch-এর ব্যবহারের পরিসংখ্যান গণনা করুন"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nMarket Watch-এর ব্যবহার:")
    print(f"  ব্যবহৃত symbol {used}টি, মোট {total}টির মধ্যে ({usage_pct:.1f}%)")

    return result

# ব্যবহার:
usage = await calculate_mw_usage(account)
```

### 7) symbol লোড হওয়ার জন্য অপেক্ষা করুন

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """ন্যূনতম সংখ্যক symbol উপলব্ধ না হওয়া পর্যন্ত অপেক্ষা করুন"""
    import time
    start_time = time.time()

    print(f"অন্তত {min_symbols}টি symbol-এর জন্য অপেক্ষা করা হচ্ছে...")

    while True:
        # timeout পরীক্ষা করুন
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout: {timeout_seconds} সেকেন্ড পরেও symbol লোড হয়নি")

        # symbol-এর সংখ্যা পরীক্ষা করুন
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count}টি symbol লোড হয়েছে")
            return count

        print(f"[INFO] অপেক্ষা করা হচ্ছে... ({count}টি symbol)")
        await asyncio.sleep(check_interval)

# ব্যবহার:
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) symbol-এর পরিসংখ্যান লগ করুন

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """symbol-এর বিস্তারিত পরিসংখ্যান লগ করুন"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("symbol-এর পরিসংখ্যান")
    logging.info("=" * 60)
    logging.info(f"উপলব্ধ মোট symbol: {all_data.total}")
    logging.info(f"Market Watch-এর symbol: {mw_data.total}")
    logging.info(f"লুকানো symbol: {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# ব্যবহার:
await log_symbol_statistics(account)
```

---

## প্রচলিত pattern

### দ্রুত symbol-এর সংখ্যা পরীক্ষা করা

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Market Watch-এর symbol-এর সংখ্যা পান"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### symbol লোড হয়েছে কি না যাচাই করা

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """symbol লোড হয়েছে কি না পরীক্ষা করুন"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 আরও দেখুন

* [symbol_params_many](./symbol_params_many.md) - সব symbol-এর সম্পূর্ণ parameter পান (iteration-এর জন্য সুপারিশকৃত)
* [symbol_name](./symbol_name.md) - Index অনুযায়ী symbol-এর নাম পান
* [symbol_exist](./symbol_exist.md) - নির্দিষ্ট symbol বিদ্যমান কি না পরীক্ষা করুন
* [symbol_select](./symbol_select.md) - Market Watch-এ symbol যোগ করুন অথবা সরান
