# ជាវជម្រៅទីផ្សារ (DOM)

> **ស្នើ៖** ជាវបច្ចុប្បន្នភាពជម្រៅទីផ្សារ (order book) សម្រាប់ symbol។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.market_book_add(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `MarketBookAdd` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)
* **enum ក្នុងវិធីនេះ៖** 0 enum (លទ្ធផល `bool` សាមញ្ញ)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Opens the Depth of Market (DOM) for a symbol and subscribes to updates.

        Returns:
            MarketBookAddData: Subscription result.
        """
```

**សារស្នើ៖**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 បញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | ឈ្មោះ symbol (ឧ. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | deadline សម្រាប់ប្រតិបត្តិការ (ស្រេចចិត្ត)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | event សម្រាប់បោះបង់សំណើ (ស្រេចចិត្ត)        |

---

## ⬆️ លទ្ធផល

ត្រឡប់ object `MarketBookAddData`។

**វាល `MarketBookAddData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | `True` បើការជាវជោគជ័យ  |

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** ជាវទិន្នន័យទីផ្សារ Level 2 (order book) សម្រាប់ symbol។
* **ហេតុអ្វីត្រូវការ។** ត្រូវការមុនពេលហៅ `market_book_get` ដើម្បីយកទិន្នន័យ DOM។
* **ជាវម្ដង។** ហៅម្ដងក្នុងមួយ symbol រួចប្រើ `market_book_get` ដើម្បីទាញទិន្នន័យ។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* ជាវបច្ចុប្បន្នភាពជម្រៅទីផ្សារ (DOM)
* បើកសិទ្ធិទិន្នន័យ Level 2 សម្រាប់ symbol
* ត្រៀមវិភាគ order book
* តាមដានកម្រិតបរិមាណជួញដូរ bid/ask
* វិភាគ microstructure ទីផ្សារ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[market_book_add - របៀបដំណើរការ](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_add_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **ត្រូវជាវមុន៖** ត្រូវហៅវិធីនេះមុន `market_book_get`។
* **symbol ត្រូវបានជ្រើស៖** symbol ត្រូវនៅក្នុង Market Watch មុនជាវ។
* **DOM ពី broker៖** broker មិនមែនទាំងអស់ផ្តល់ទិន្នន័យ DOM។
* **សម្អាតធនធាន៖** ហៅ `market_book_release` ពេលរួច ដើម្បីឈប់ជាវ។
* **ជាវម្ដង៖** ជាវម្ដងគឺគ្រប់ក្នុងមួយ symbol។
* **ពិនិត្យជោគជ័យ៖** ផ្ទៀង `opened_successfully == True` ជានិច្ច។

---

## 🔗 ឧទាហរណ៍

### 1) ជាវ DOM សម្រាប់ EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Subscribe to DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to EURUSD DOM")
        else:
            print(f"[FAILED] Could not subscribe to DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) ជាវ រួចផ្ទៀង

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # First, ensure symbol is selected in Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} selected in Market Watch")

        # Now subscribe to DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Successfully subscribed to {symbol} DOM")

            # Verify by getting DOM data
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM has {len(dom_data.mql_book_infos)} levels")
        else:
            print(f"[2] Failed to subscribe to DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) ជាវ symbol ច្រើន

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM subscribed")
            else:
                print(f"[FAIL] {symbol} - Could not subscribe")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) ជាវ ព្រមដោះស្រាយកំហុស

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # Subscribe to DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to {symbol} DOM")
            return True
        else:
            print(f"[WARNING] Subscription returned false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) ពិនិត្យថា broker មាន DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Checking DOM support for symbols:\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Try to get DOM data
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # Clean up
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) ជាវ រួចតាមដាន DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Subscribe to DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Could not subscribe to {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Monitoring {symbol} DOM for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Get current DOM state
            dom_data = await account.market_book_get(symbol)

            # Clear screen
            print("\033[2J\033[H")

            print(f"=== {symbol} Market Depth ===")
            print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Show first 10 levels
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Update every second

        # Unsubscribe when done
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stopped monitoring {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 មើលផងដែរ

* [MarketBookGet](./market_book_get.md) - យកទិន្នន័យ DOM ពេលនេះ
* [MarketBookRelease](./market_book_release.md) - ឈប់ជាវ DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - បន្ថែម symbol ទៅ Market Watch
