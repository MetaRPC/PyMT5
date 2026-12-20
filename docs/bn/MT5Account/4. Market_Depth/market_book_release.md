# Market Depth-এর সাবস্ক্রিপশন বাতিল করা

> **Request:** একটি সিম্বলের Depth of Market (order book) আপডেটের সাবস্ক্রিপশন বাতিল করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.market_book_release(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.MarketInfo`
* **Proto ডেফিনিশন:** `MarketBookRelease` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)
* **এই মেথডের enum:** 0টি enum (সাধারণ boolean ফলাফল)

### RPC

* **সার্ভিস:** `mt5_term_api.MarketInfo`
* **মেথড:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `MarketInfoStub.MarketBookRelease(request, metadata)`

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
        একটি সিম্বলের Depth of Market (DOM) বন্ধ করে এবং আপডেটের সাবস্ক্রিপশন বাতিল করে।

        ফেরত দেয়:
            MarketBookReleaseData: সাবস্ক্রিপশন বাতিলের ফলাফল।
        """
```

**Request মেসেজ:**

```protobuf
MarketBookReleaseRequest {
  string symbol = 1;  // সিম্বলের নাম
}
```

---

## 🔽 ইনপুট

| প্যারামিটার | টাইপ | বিবরণ |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol` | `str` | সিম্বলের নাম (যেমন, "EURUSD") |
| `deadline` | `Optional[datetime]` | অপারেশনের সময়সীমা (ঐচ্ছিক) |
| `cancellation_event` | `Optional[asyncio.Event]` | request বাতিল করার জন্য ইভেন্ট (ঐচ্ছিক) |

---

## ⬆️ আউটপুট

`MarketBookReleaseData` অবজেক্ট ফেরত দেয়।

**MarketBookReleaseData-এর ফিল্ডসমূহ:**

| ফিল্ড | টাইপ | বিবরণ |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully` | `bool` | সাবস্ক্রিপশন সফলভাবে বাতিল হলে True |

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** একটি সিম্বলের Level 2 মার্কেট ডেটার (order book) সাবস্ক্রিপশন বাতিল করে।
* **কেন এটি প্রয়োজন।** আর প্রয়োজন না হলে resource মুক্ত করতে এবং DOM আপডেট গ্রহণ বন্ধ করতে।
* **সর্বোত্তম অনুশীলন।** resource মুক্ত করার জন্য DOM পর্যবেক্ষণ শেষ হলে সবসময় এটি কল করুন।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* DOM আপডেটের সাবস্ক্রিপশন বাতিল করতে
* সিস্টেমের resource মুক্ত করতে
* DOM বিশ্লেষণের পরে resource পরিষ্কার করতে
* Market Depth পর্যবেক্ষণ বন্ধ করতে
* সাবস্ক্রিপশনের lifecycle পরিচালনা করতে
* bandwidth-এর ব্যবহার কমাতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[MarketBookRelease - এটি কীভাবে কাজ করে](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **Resource cleanup:** DOM পর্যবেক্ষণ শেষ হলে সবসময় এটি কল করুন।
* **সাবস্ক্রিপশন না থাকলে কোনো error হয় না:** বর্তমানে সাবস্ক্রাইব করা না থাকলেও নিরাপদে কল করা যায়।
* **প্রতিটি সিম্বলের জন্য আলাদাভাবে:** প্রতিটি সিম্বলের সাবস্ক্রিপশন আলাদাভাবে বাতিল করতে হবে।
* **add-এর সঙ্গে জোড়ায় ব্যবহার:** প্রতিটি `market_book_add`-এর জন্য একটি সংশ্লিষ্ট `market_book_release` থাকা উচিত।
* **Session cleanup:** স্পষ্টভাবে বাতিল করা না হলে অথবা সেশন শেষ না হওয়া পর্যন্ত সাবস্ক্রিপশন সক্রিয় থাকে।
* **সফলতা পরীক্ষা করুন:** সবসময় `closed_successfully == True` যাচাই করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) সাধারণ সাবস্ক্রিপশন বাতিল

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

        # DOM-এ সাবস্ক্রাইব করুন
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] {symbol} DOM")

        # কিছু বিশ্লেষণ করুন...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}টি DOM লেভেল")

        # কাজ শেষ হলে সাবস্ক্রিপশন বাতিল করুন
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] {symbol} DOM-এর সাবস্ক্রিপশন বাতিল করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Context manager ব্যবহারের ধরন

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM সাবস্ক্রিপশনের স্বয়ংক্রিয় cleanup-এর জন্য context manager"""
    try:
        # সাবস্ক্রাইব করুন
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        # বের হওয়ার সময় সবসময় সাবস্ক্রিপশন বাতিল করুন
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
            # এখানে DOM সক্রিয় রয়েছে
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}টি DOM লেভেল")
        # এখানে DOM-এর সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে বাতিল হয়

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) একাধিক সিম্বলের সাবস্ক্রিপশন বাতিল করুন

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
        # একাধিক সিম্বলে সাবস্ক্রাইব করুন
        print("[SUBSCRIBING] একাধিক সিম্বলে সাবস্ক্রাইব করা হচ্ছে...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol}-এ সাবস্ক্রাইব করা হয়েছে")

        # বিশ্লেষণ করুন...
        await asyncio.sleep(5)

        # সব সিম্বলের সাবস্ক্রিপশন বাতিল করুন
        print("\n[RELEASING] সব সাবস্ক্রিপশন বাতিল করা হচ্ছে...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol}-এর সাবস্ক্রিপশন বাতিল করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Error handling এবং cleanup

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
        # সাবস্ক্রাইব করুন
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] সাবস্ক্রাইব করা যায়নি {symbol}-এ")
            return

        subscribed = True
        print(f"[SUBSCRIBED] {symbol} DOM")

        # বিশ্লেষণ করুন
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}টি লেভেল")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] অপ্রত্যাশিত error: {e}")

    finally:
        # সাবস্ক্রাইব করা থাকলে সবসময় cleanup করুন
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] {symbol} DOM-এর সাবস্ক্রিপশন সফলভাবে বাতিল করা হয়েছে")
                else:
                    print(f"[WARNING] {symbol} DOM-এর সাবস্ক্রিপশন বাতিল করা যায়নি")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) সাবস্ক্রিপশন ম্যানেজার ক্লাস

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """ট্র্যাকিংসহ DOM-এ সাবস্ক্রাইব করুন"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (মোট: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] সাবস্ক্রাইব করা যায়নি {symbol}-এ")
            return False

    async def unsubscribe(self, symbol: str):
        """DOM-এর সাবস্ক্রিপশন বাতিল করুন"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} সক্রিয় সাবস্ক্রিপশনের তালিকায় নেই")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (অবশিষ্ট: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] {symbol}-এর সাবস্ক্রিপশন বাতিল করা যায়নি")
            return False

    async def release_all(self):
        """সব সক্রিয় সাবস্ক্রিপশন বাতিল করুন"""
        print(f"[RELEASING] সব {len(self.active_subscriptions)}টি সাবস্ক্রিপশন বাতিল করা হচ্ছে...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] সব সাবস্ক্রিপশন বাতিল করা হয়েছে")

    def list_active(self):
        """সব সক্রিয় সাবস্ক্রিপশনের তালিকা পান"""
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
        # একাধিক সিম্বলে সাবস্ক্রাইব করুন
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] সাবস্ক্রিপশন: {manager.list_active()}")

        # বিশ্লেষণ করুন...
        await asyncio.sleep(5)

        # নির্দিষ্ট সিম্বলের সাবস্ক্রিপশন বাতিল করুন
        await manager.unsubscribe("GBPUSD")

        # অবশিষ্ট সব সাবস্ক্রিপশন বাতিল করুন
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) অস্থায়ী DOM snapshot helper

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    স্বয়ংক্রিয় cleanup সহ দ্রুত DOM snapshot পাওয়ার জন্য helper ফাংশন।
    সাবস্ক্রাইব করুন -> ডেটা পান -> সাবস্ক্রিপশন বাতিল করুন
    """
    try:
        # সাবস্ক্রাইব করুন
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] সাবস্ক্রাইব করা যায়নি {symbol}-এ")
            return None

        # DOM ডেটা পান
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # সবসময় সাবস্ক্রিপশন বাতিল করুন
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] cleanup চলাকালে error: {e}")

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
            print(f"\n[SNAPSHOT] {symbol} DOM পাওয়া হচ্ছে...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  লেভেল: {len(dom_data.mql_book_infos)}")
                print(f"  BUY ভলিউম: {buy_volume:.2f} লট")
                print(f"  SELL ভলিউম: {sell_volume:.2f} লট")

            await asyncio.sleep(1)  # snapshot-গুলোর মধ্যে সংক্ষিপ্ত বিরতি

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 আরও দেখুন

* [MarketBookAdd](./market_book_add.md) - DOM আপডেটে সাবস্ক্রাইব করুন
* [MarketBookGet](./market_book_get.md) - DOM ডেটা পান
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch-এর সিম্বল পরিচালনা করুন
