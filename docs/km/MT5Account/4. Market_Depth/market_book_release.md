# ឈប់ជាវជម្រៅទីផ្សារ

> **ស្នើ៖** ឈប់ជាវបច្ចុប្បន្នភាពជម្រៅទីផ្សារ (order book) សម្រាប់ symbol។

**ព័ត៌មាន API៖**

* **Python API៖** `MT5Account.market_book_release(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.MarketInfo`
* **និយមន័យ proto៖** `MarketBookRelease` (កំណត់ក្នុង `mt5-term-api-market-info.proto`)
* **enum ក្នុងវិធីនេះ៖** 0 enum (លទ្ធផល `bool` សាមញ្ញ)

### RPC

* **សេវា៖** `mt5_term_api.MarketInfo`
* **វិធី៖** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Closes the Depth of Market (DOM) for a symbol and unsubscribes from updates.

        Returns:
            MarketBookReleaseData: Unsubscription result.
        """
```

**សារស្នើ៖**

```protobuf
MarketBookReleaseRequest {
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

ត្រឡប់ object `MarketBookReleaseData`។

**វាល `MarketBookReleaseData`៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | `True` បើឈប់ជាវបានជោគជ័យ|

---

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** ឈប់ជាវទិន្នន័យទីផ្សារ Level 2 (order book) សម្រាប់ symbol។
* **ហេតុអ្វីត្រូវការ។** សម្អាតធនធាន និងឈប់ទទួលបច្ចុប្បន្នភាព DOM ពេលលែងត្រូវការ។
* **របៀបគួរធ្វើ។** ហៅជានិច្ចពេលតាមដាន DOM រួច ដើម្បីដោះធនធាន។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បី៖

* ឈប់ជាវបច្ចុប្បន្នភាព DOM
* ដោះធនធានប្រព័ន្ធ
* សម្អាតក្រោយវិភាគ DOM
* បញ្ឈប់ការតាមដានជម្រៅទីផ្សារ
* គ្រប់គ្រងវដ្តជាវ
* បន្ថយចរាចរណ៍បណ្តាញ

---

## 📚 មេរៀន

សម្រាប់ការពន្យល់លម្អិតម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ សូមមើល៖
**[MarketBookRelease - របៀបដំណើរការ](../HOW_IT_WORK/4.%20Market_Depth%28DOM%29_HOW/market_book_release_HOW.md)**

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិ៖** វិធី `MT5Account` ទាំងអស់មានការការពារកំហុស gRPC បណ្តោះអាសន្ន និងភ្ជាប់ឡើងវិញស្វ័យប្រវត្តិតាម `execute_with_reconnect`។
* **សម្អាតធនធាន៖** ហៅជានិច្ចពេលតាមដាន DOM រួច។
* **មិនកំហុសបើមិនទាន់ជាវ៖** ហៅបានសុវត្ថិភាព ទោះមិនកំពុងជាវ។
* **តាម symbol៖** symbol នីមួយៗត្រូវដោះដាច់ពីគ្នា។
* **គូជាមួយ add៖** `market_book_add` នីមួយៗគួរមាន `market_book_release` ផ្គូផ្គង។
* **សម្អាតវគ្គ៖** ការជាវនៅរហូតដល់អ្នកដោះច្បាស់ ឬវគ្គចប់។
* **ពិនិត្យជោគជ័យ៖** ផ្ទៀង `closed_successfully == True` ជានិច្ច។

---

## 🔗 ឧទាហរណ៍

### 1) ឈប់ជាវធម្មតា

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def unsubscribe_dom():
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

        # Subscribe to DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # Do some analysis...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM levels")

        # Unsubscribe when done
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) លំនាំ context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager for automatic DOM subscription cleanup"""
    try:
        # Subscribe
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # Always release on exit
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")

async def main():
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
        async with dom_subscription(account, "EURUSD"):
            # DOM is active here
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} DOM levels")
        # DOM automatically released here

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) ដោះ symbol ច្រើន

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Subscribe to multiple symbols
        print("[SUBSCRIBING] To multiple symbols...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} subscribed")

        # Do analysis...
        await asyncio.sleep(5)

        # Release all symbols
        print("\n[RELEASING] All subscriptions...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} released")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) ដោះស្រាយកំហុស និងសម្អាត

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Subscribe
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Failed to subscribe to {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # Perform analysis
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Unexpected error: {e}")

    finally:
        # Always clean up if subscribed
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM released successfully")
                else:
                    print(f"[WARNING] Failed to release {symbol} DOM")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) ថ្នាក់គ្រប់គ្រងការជាវ

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Subscribe to DOM with tracking"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Could not subscribe to {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Unsubscribe from DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} not in active subscriptions")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Remaining: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Could not unsubscribe from {symbol}")
            return False

    async def release_all(self):
        """Release all active subscriptions"""
        print(f"[RELEASING] All {len(self.active_subscriptions)} subscriptions...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] All subscriptions released")

    def list_active(self):
        """List all active subscriptions"""
        return list(self.active_subscriptions)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    manager = DOMSubscriptionManager(account)

    try:
        # Subscribe to multiple symbols
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Subscriptions: {manager.list_active()}")

        # Do analysis...
        await asyncio.sleep(5)

        # Release specific symbol
        await manager.unsubscribe("GBPUSD")

        # Release all remaining
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) ជំនួយស្ថានភាពពេលនេះ DOM បណ្តោះអាសន្ន

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Helper function to get a quick DOM snapshot with automatic cleanup.
    Subscribe -> Get data -> Release
    """
    try:
        # Subscribe
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Failed to subscribe to {symbol}")
            return None

        # Get DOM data
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Always release
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Cleanup error: {e}")

async def main():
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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Getting {symbol} DOM...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Levels: {len(dom_data.mql_book_infos)}")
                print(f"  BUY volume: {buy_volume:.2f} lots")
                print(f"  SELL volume: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Brief pause between snapshots

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 មើលផងដែរ

* [MarketBookAdd](./market_book_add.md) - ជាវបច្ចុប្បន្នភាព DOM
* [MarketBookGet](./market_book_get.md) - យកទិន្នន័យ DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - គ្រប់គ្រង symbol ក្នុង Market Watch
