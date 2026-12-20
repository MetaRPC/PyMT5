# Market Watch-এ symbol যোগ করুন বা সরান

> **Request:** trading ও data subscription-এর জন্য symbol-কে Market Watch-এ যোগ করুন বা সেখান থেকে সরান।

**API information:**

* **low-level API:** `MT5Account.symbol_select(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC service:** `mt5_term_api.MarketInfo`
* **Proto সংজ্ঞা:** `SymbolSelect` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)

### RPC

* **service:** `mt5_term_api.MarketInfo`
* **method:** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **জেনারেট করা low-level client:** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 সংক্ষেপে

* **কাজ কী।** Market Watch-এ symbol যোগ করে বা সরায়; এতে trading ও data subscription-এর জন্য symbol-টি উপলব্ধ হয় বা আর উপলব্ধ থাকে না।
* **কেন দরকার।** MT5-এ trading বা symbol data-তে subscribe করার আগে symbol-টি Market Watch-এ থাকতে হয়।
* **কখন ব্যবহার করবেন।** symbol-এ trading শুরু বা data-তে subscribe করার আগে, এবং অব্যবহৃত symbol সরাতে।

---

## 🎯 কী কাজে লাগে

Market Watch পরিচালনার জন্য এই method ব্যবহার করুন। যেমন:

* trading শুরুর আগে symbol Market Watch-এ যোগ করা
* quote subscription-এর জন্য symbol সক্রিয় করা
* resource ব্যবহার কমাতে অব্যবহৃত symbol সরানো
* program থেকে trading environment প্রস্তুত করা
* trading session শেষে Market Watch পরিষ্কার করা
* operation-এর জন্য symbol উপলব্ধ কি না যাচাই করা

---

## 📚 টিউটোরিয়াল

উদাহরণসহ ধাপে ধাপে ব্যাখ্যা দেখুন:

**-> [symbol_select - এটি কীভাবে কাজ করে](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Method signature

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Request message:**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Reply message:**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 ইনপুট

| Parameter | Type | বিবরণ |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol` | `str` (required) | symbol-এর নাম (যেমন `EURUSD`, `BTCUSD`) |
| `select` | `bool` (required) | `True` = Market Watch-এ যোগ, `False` = Market Watch থেকে সরানো |
| `deadline` | `datetime` (optional) | gRPC call-এর সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (optional) | operation বাতিল করার event |

---

## ⬆️ আউটপুট

| Field | Type | Python type | বিবরণ |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool` | operation সফল হলে `True`, না হলে `False` |

**Return value:** method-টি operation-এর সফলতার statusসহ `SymbolSelectData` object ফেরত দেয়।

---

## 🧱 সংশ্লিষ্ট enum

এই method-ে কোনো enum ব্যবহৃত হয় না।

---

## 🧩 নোট ও পরামর্শ

* **trading-এর আগে:** symbol-এ trade করা বা তার data-তে subscribe করার আগে সেটি Market Watch-এ যোগ করুন।
* **Idempotent operation:** আগে থেকেই যোগ করা symbol আবার যোগ করলে, বা আগে থেকেই সরানো symbol আবার সরালে, method সফলতার status ফেরত দেয়।
* **অজানা symbol:** অস্তিত্বহীন symbol select করলে `success=False` ফেরত আসে।
* **Market Watch পরিচালনা:** MT5-এ কোন symbol দেখা যাবে, তা program থেকে নিয়ন্ত্রণ করতে এই method ব্যবহার করুন।
* **Performance:** অব্যবহৃত symbol সরালে performance বাড়তে পারে এবং network traffic কমতে পারে।
* **Symbol group:** কিছু broker symbol-কে group-এ সাজায়; suffix-সহ পুরো symbol name সঠিক কি না নিশ্চিত করুন।
* **Case-sensitive:** symbol-এর নাম case-sensitive (সাধারণত বড় হাতের অক্ষরে লেখা হয়)।
* **Success যাচাই:** operation সফল হয়েছে কি না জানতে সব সময় `data.success` পরীক্ষা করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) Market Watch-এ symbol যোগ করুন (সুপারিশকৃত)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """trading-এর আগে Market Watch-এ symbol যোগ করুন"""

    # symbol যোগ করুন
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} Market Watch-এ যোগ করা হয়েছে")
        return True
    else:
        print(f"{symbol} Market Watch-এ যোগ করা যায়নি")
        return False

# ব্যবহার
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Market Watch থেকে symbol সরান

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """পরিষ্কার করার জন্য Market Watch থেকে symbol সরান"""

    # symbol সরান
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} Market Watch থেকে সরানো হয়েছে")
        return True
    else:
        print(f"{symbol} সরানো যায়নি")
        return False

# ব্যবহার
await remove_from_market_watch(account, "GBPJPY")
```

### 3) error-handling সহ একাধিক symbol যোগ করুন

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Market Watch-এ একাধিক symbol যোগ করুন"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nযোগ হয়েছে: {len(results['added'])}, ব্যর্থ হয়েছে: {len(results['failed'])}")
    return results

# ব্যবহার
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) trading environment প্রস্তুত করুন

```python
async def setup_trading_symbols(account: MT5Account):
    """trading session-এর আগে প্রয়োজনীয় symbol যোগ করুন"""

    # প্রয়োজনীয় symbol নির্ধারণ করুন
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("trading environment প্রস্তুত করা হচ্ছে...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} প্রস্তুত")
        else:
            print(f"  {symbol} যোগ করা যায়নি — symbol-এর নাম যাচাই করুন")
            return False

    print("সব symbol trading-এর জন্য প্রস্তুত!")
    return True

# ব্যবহার
if await setup_trading_symbols(account):
    print("trading strategy শুরু করা হচ্ছে...")
```

### 5) অব্যবহৃত symbol সরান

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """নির্দিষ্ট symbol-গুলো ছাড়া বাকি সব symbol সরান"""

    # বর্তমানে Market Watch-এ থাকা সব symbol পান

    # symbol-এর মোট সংখ্যা পান
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # প্রথমে সব নাম সংগ্রহ করুন: symbol সরানো হলে index পরিবর্তিত হয়,
    # তাই index অনুযায়ী তালিকা iterate করার সময় symbol সরাবেন না।
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # এরপর আলাদা একটি loop-এ রাখার তালিকায় নেই এমন symbol-গুলো সরান
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"সরানো হয়েছে: {symbol}")

    print(f"\nMarket Watch থেকে {len(removed)}টি symbol সরানো হয়েছে")
    return removed

# ব্যবহার
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) timeout সহ symbol নির্বাচন যাচাই করুন

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """timeout সহ symbol নির্বাচন করুন"""

    # deadline গণনা করুন
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "Market Watch-এ যোগ করা হয়েছে" if select else "Market Watch থেকে সরানো হয়েছে"
        verb = "যোগ করতে" if select else "সরাতে"
        if data.success:
            print(f"{symbol} {action}")
        else:
            print(f"{symbol} {verb} ব্যর্থ হয়েছে")

        return data.success

    except Exception as e:
        print(f"{symbol} select করার সময় Timeout বা error হয়েছে: {e}")
        return False

# ব্যবহার
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) স্ট্র্যাটেজির জন্য symbol প্রস্তুত করুন

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    trading স্ট্র্যাটেজির জন্য Market Watch প্রস্তুত করুন

    Args:
        strategy_symbols: {symbol: should_select}-এর dictionary
    """

    print("স্ট্র্যাটেজির জন্য Market Watch কনফিগার করা হচ্ছে...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "যোগ করা হচ্ছে" if should_select else "সরানো হচ্ছে"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "Market Watch-এ" if should_select else "Market Watch থেকে"
        print(f"{status} {action} {symbol} {action_word}")

    print(f"\nফলাফল: {success_count}টি সফল, {fail_count}টি ব্যর্থ")

    if fail_count > 0:
        print("সতর্কতা: কিছু symbol-এর operation ব্যর্থ হয়েছে — symbol-এর নাম যাচাই করুন")
        return False

    return True

# ব্যবহার
strategy_config = {
    "EURUSD": True,   # যোগ করুন
    "GBPUSD": True,   # যোগ করুন
    "USDJPY": True,   # যোগ করুন
    "XAUUSD": False,  # সরান
    "BTCUSD": False   # সরান
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch প্রস্তুত করা হয়েছে!")
```

---

## 📚 আরও দেখুন

* [symbol_exist](./symbol_exist.md) - server-ে symbol বিদ্যমান কি না পরীক্ষা করুন
* [symbol_name](./symbol_name.md) - Index অনুযায়ী symbol-এর নাম পান
* [symbols_total](./symbols_total.md) - symbol-এর মোট সংখ্যা পান
* [symbol_info_tick](./symbol_info_tick.md) - symbol-এর tick data পান (প্রথমে symbol নির্বাচন করা আবশ্যক)
