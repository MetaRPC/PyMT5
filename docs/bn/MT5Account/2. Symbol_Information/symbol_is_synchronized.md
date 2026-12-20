# Symbol synchronized হয়েছে কি না যাচাই করুন

> **Request:** symbol-এর data server-এর সঙ্গে synchronized হয়েছে কি না যাচাই করুন।

**API information:**

* **low-level API:** `MT5Account.symbol_is_synchronized(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolIsSynchronized` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **method:** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** কোনো symbol-এর market data broker server-এর সঙ্গে synchronized হয়েছে কি না জানায়।
* **কেন দরকার।** price পড়া বা order পাঠানোর আগে symbol-এর data সঠিক ও হালনাগাদ কি না নিশ্চিত করতে।
* **কখন ব্যবহার করবেন।** symbol select করার পর tick data পড়ার আগে, অথবা symbol-এর data পাওয়া যাচ্ছে কি না যাচাই করতে।

---

## 🎯 কী কাজে লাগে

symbol-এর data ব্যবহারযোগ্য কি না যাচাই করতে এই method ব্যবহার করুন। যেমন:

* trading শুরুর আগে symbol-এর synchronization status দেখা
* `symbol_select()` call করার পর symbol-এর data যাচাই করা
* tick data হালনাগাদ ও বৈধ কি না নিশ্চিত করা
* market data না পাওয়া বা পুরোনো হওয়ার সমস্যা খুঁজে বের করা
* symbol select করার জন্য retry logic যোগ করা
* operation চালানোর আগে symbol-এর সংযোগ যাচাই করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_is_synchronized - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Method signature

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Request message:**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Reply message:**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (required) | যে symbol-এর status যাচাই করতে হবে |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool` | symbol-এর data synchronized হলে `True` |

**Return value:** method-টি `synchronized` boolean field-সহ `SymbolIsSynchronizedData` object ফেরত দেয়।

---

## 🧩 নোট ও পরামর্শ

* **Automatic reconnection:** সাময়িক gRPC error হলে `execute_with_reconnect` স্বয়ংক্রিয়ভাবে আবার সংযোগ স্থাপন করে।
* **Default timeout:** `deadline`-এর মান `None` হলে method-টি অনির্দিষ্টকাল অপেক্ষা করবে, অথবা server timeout হওয়া পর্যন্ত।
* **Value access:** ফেরত আসা object-এ `.synchronized` field থাকে (`.is_synchronized` নয়)।
* **Symbol select করা:** `synchronized`-এর মান `False` হলে Market Watch-এ যোগ করতে `symbol_select(symbol, True)` call করুন।
* **Synchronization-এ দেরি:** symbol select করার পর synchronize হতে 1–2 সেকেন্ড লাগতে পারে।
* **Retry logic:** synchronization-এর জন্য অপেক্ষা করার সময় নির্দিষ্ট বিরতিতে polling করুন।
* **Tick data-র নির্ভরতা:** symbol synchronized না হলে `symbol_info_tick()` শূন্য বা পুরোনো value দিতে পারে।
* **এটি error নয়:** `False` একটি স্বাভাবিক state; এর মানে কোনো error ঘটেছে এমন নয়।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) symbol synchronized হয়েছে কি না যাচাই করুন

```python

# synchronization status যাচাই করুন
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("symbol synchronized হয়েছে")
else:
    print("symbol synchronized নয়")
```

### 2) tick নেওয়ার আগে symbol synchronized কি না নিশ্চিত করুন

```python

async def get_synchronized_tick(account, symbol: str):
    """symbol synchronized থাকলে tick data ফেরত দেয়"""

    # synchronization পরীক্ষা করুন
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"symbol {symbol} synchronized নয়, select করা হচ্ছে...")

        # symbol select করুন
        await account.symbol_select(symbol, True)

        # synchronization হওয়ার জন্য কিছুক্ষণ অপেক্ষা করুন
        import asyncio
        await asyncio.sleep(1)

        # পুনরায় পরীক্ষা করুন
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"{symbol} synchronize করা যায়নি")

    # এবার নিরাপদে tick নেওয়া যাবে
    tick = await account.symbol_info_tick(symbol)
    return tick

# ব্যবহার
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid: {tick.bid}, Ask: {tick.ask}")
```

### 3) timeout দিয়ে synchronization-এর জন্য অপেক্ষা করুন

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """timeout পর্যন্ত symbol synchronized হওয়ার জন্য অপেক্ষা করে"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # বর্তমান status পরীক্ষা করুন
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronized হয়েছে")
            return True

        # timeout পরীক্ষা করুন
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"{symbol} synchronize হওয়ার অপেক্ষায় timeout হয়েছে")
            return False

        # পরবর্তী পরীক্ষার আগে অপেক্ষা করুন
        await asyncio.sleep(check_interval)

# ব্যবহার
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("trading-এর জন্য প্রস্তুত")
else:
    print("symbol উপলব্ধ নয়")
```

### 4) একসঙ্গে একাধিক symbol যাচাই করুন

```python

async def check_symbols_sync(account, symbols: list[str]):
    """একাধিক symbol-এর synchronization status যাচাই করে"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"{symbol} যাচাই করতে error হয়েছে: {e}")
            results[symbol] = False

    # ফলাফল দেখান
    print(f"{'Symbol':<10} {'অবস্থা':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronized" if is_synced else "Not synchronized"
        print(f"{symbol:<10} {status:<15}")

    return results

# ব্যবহার
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) symbol select করে synchronization-এর জন্য অপেক্ষা করুন

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """symbol select করে synchronization-এর জন্য অপেক্ষা করে"""

    # আগে যাচাই করুন symbol ইতিমধ্যে synchronized কি না
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} ইতিমধ্যে synchronized হয়েছে")
        return True

    # symbol select করুন
    print(f"{symbol} select করা হচ্ছে...")
    await account.symbol_select(symbol, True)

    # exponential backoff সহ পুনরায় চেষ্টা করুন
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{attempt + 1} বার চেষ্টার পর {symbol} synchronized হয়েছে")
            return True

        print(f"চেষ্টা {attempt + 1}/{max_retries}: synchronization-এর জন্য অপেক্ষা চলছে...")

    print(f"{max_retries} বার চেষ্টা করেও {symbol} synchronize করা যায়নি")
    return False

# ব্যবহার
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"tick: {tick.bid}/{tick.ask}")
```

### 6) deadline দিয়ে synchronization যাচাই করুন

```python
from datetime import datetime, timedelta, timezone

# call-এর deadline নির্ধারণ করুন
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("symbol synchronized হয়েছে")
    else:
        print("symbol-টি synchronized করতে হবে")
except Exception as e:
    print(f"Timeout বা error: {e}")
```

### 7) trading operation-এর আগে যাচাই করুন

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    symbol trading-এর জন্য প্রস্তুত কি না তা বিস্তারিতভাবে পরীক্ষা করুন।
    symbol বিদ্যমান, নির্বাচিত এবং synchronize করা থাকলেই True ফেরত দেয়।
    """

    # ধাপ 1: symbol বিদ্যমান কি না পরীক্ষা করুন
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"symbol {symbol} বিদ্যমান নয়")
        return False
    print(f"symbol বিদ্যমান")

    # ধাপ 2: symbol নির্বাচিত কি না পরীক্ষা করুন
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"symbol নির্বাচিত নয়, Market Watch-এ যোগ করা হচ্ছে...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # ধাপ 3: synchronization পরীক্ষা করুন
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"synchronization-এর জন্য অপেক্ষা করা হচ্ছে...")

        # সর্বোচ্চ 5 সেকেন্ড অপেক্ষা করুন
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"symbol {symbol} synchronize করতে ব্যর্থ হয়েছে")
            return False

    print(f"symbol {symbol} trading-এর জন্য প্রস্তুত")
    return True

# ব্যবহার
if await validate_symbol_ready(account, "EURUSD"):
    # নিরাপদে order দেওয়া যাবে
    print("trading শুরু করা হচ্ছে...")
else:
    print("ট্রেড করা যাবে না - symbol প্রস্তুত নয়")
```

---

## 📚 আরও দেখুন

* [symbol_select](./symbol_select.md) - Market Watch-এ symbol নির্বাচন করুন অথবা নির্বাচন বাতিল করুন
* [symbol_exist](./symbol_exist.md) - symbol বিদ্যমান কি না পরীক্ষা করুন
* [symbol_info_tick](./symbol_info_tick.md) - বর্তমান tick data পান (synchronize করা symbol প্রয়োজন)
* [symbol_info_integer](./symbol_info_integer.md) - symbol-এর integer type-ের property পান
