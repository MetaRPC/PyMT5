# Market Depth (DOM)-এ সাবস্ক্রাইব করা

> **Request:** একটি সিম্বলের Depth of Market (order book) আপডেটে সাবস্ক্রাইব করা।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.market_book_add(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.MarketInfo`
* **Proto ডেফিনিশন:** `MarketBookAdd` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)
* **এই মেথডের enum:** 0টি enum (সাধারণ boolean ফলাফল)

### RPC

* **সার্ভিস:** `mt5_term_api.MarketInfo`
* **মেথড:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `MarketInfoStub.MarketBookAdd(request, metadata)`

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
        একটি সিম্বলের Depth of Market (DOM) খোলে এবং আপডেটে সাবস্ক্রাইব করে।

        ফেরত দেয়:
            MarketBookAddData: সাবস্ক্রিপশনের ফলাফল।
        """
```

**Request মেসেজ:**

```protobuf
MarketBookAddRequest {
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

`MarketBookAddData` অবজেক্ট ফেরত দেয়।

**MarketBookAddData-এর ফিল্ডসমূহ:**

| ফিল্ড | টাইপ | বিবরণ |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully` | `bool` | সাবস্ক্রিপশন সফল হলে True |

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** একটি সিম্বলের Level 2 মার্কেট ডেটায় (order book) সাবস্ক্রাইব করে।
* **কেন এটি প্রয়োজন।** DOM ডেটা পেতে `market_book_get` কল করার আগে এটি আবশ্যক।
* **একবার সাবস্ক্রাইব করা।** প্রতিটি symbol-এর জন্য একবার এই method কল করুন; এরপর ডেটা পেতে `market_book_get` ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* Market Depth (DOM) আপডেটে সাবস্ক্রাইব করতে
* একটি সিম্বলের Level 2 ডেটা অ্যাক্সেস সক্রিয় করতে
* order book বিশ্লেষণের জন্য প্রস্তুতি নিতে
* Bid/Ask liquidity লেভেল পর্যবেক্ষণ করতে
* মার্কেটের microstructure বিশ্লেষণ করতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[market_book_add - এটি কীভাবে কাজ করে](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **সাবস্ক্রিপশন আবশ্যক:** `market_book_get` কল করার আগে অবশ্যই এটি কল করতে হবে।
* **সিম্বল অবশ্যই নির্বাচিত থাকতে হবে:** সাবস্ক্রাইব করার আগে নিশ্চিত করুন যে সিম্বলটি Market Watch-এ রয়েছে।
* **ব্রোকারের সাপোর্ট:** সব ব্রোকার DOM ডেটা প্রদান করে না।
* **Resource cleanup:** কাজ শেষ হলে সাবস্ক্রিপশন বাতিল করতে `market_book_release` কল করুন।
* **একটি সাবস্ক্রিপশন:** প্রতিটি সিম্বলের জন্য শুধু একবার সাবস্ক্রাইব করতে হবে।
* **সফলতা পরীক্ষা করুন:** সবসময় `opened_successfully == True` যাচাই করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) EURUSD-এর DOM-এ সাবস্ক্রাইব করুন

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
        # DOM-এ সাবস্ক্রাইব করুন
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD DOM-এ সাবস্ক্রাইব করা হয়েছে")
        else:
            print(f"[FAILED] DOM-এ সাবস্ক্রাইব করা যায়নি")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) সাবস্ক্রাইব করুন এবং যাচাই করুন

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

        # প্রথমে নিশ্চিত করুন যে সিম্বলটি Market Watch-এ নির্বাচিত রয়েছে
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] সিম্বল {symbol} Market Watch-এ নির্বাচিত হয়েছে")

        # এখন DOM-এ সাবস্ক্রাইব করুন
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] সফলভাবে {symbol} DOM-এ সাবস্ক্রাইব করা হয়েছে")

            # DOM ডেটা নিয়ে যাচাই করুন
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM-এ {len(dom_data.mql_book_infos)}টি লেভেল রয়েছে")
        else:
            print(f"[2] DOM-এ সাবস্ক্রাইব করা যায়নি")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) একাধিক সিম্বলে সাবস্ক্রাইব করুন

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
                print(f"[OK] {symbol} - DOM-এ সাবস্ক্রাইব করা হয়েছে")
            else:
                print(f"[FAIL] {symbol} - সাবস্ক্রাইব করা যায়নি")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Error handling সহ সাবস্ক্রাইব করুন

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
        # DOM-এ সাবস্ক্রাইব করুন
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] {symbol} DOM-এ সাবস্ক্রাইব করা হয়েছে")
            return True
        else:
            print(f"[WARNING] সাবস্ক্রিপশন ব্যর্থ হয়েছে (False ফেরত এসেছে)")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] অপ্রত্যাশিত error: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) ব্রোকার DOM সাপোর্ট করে কি না পরীক্ষা করুন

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
        print("সিম্বলগুলোর DOM সাপোর্ট পরীক্ষা করা হচ্ছে:\n")
        print(f"{'সিম্বল':<10} {'DOM সমর্থন':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # DOM ডেটা পাওয়ার চেষ্টা করুন
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'হ্যাঁ ('+str(len(dom_data.mql_book_infos))+'টি লেভেল)':<15}")
                    else:
                        print(f"{symbol:<10} {'কোনো ডেটা নেই':<15}")

                    # resource মুক্ত করুন
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'সমর্থিত নয়':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ত্রুটি':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) DOM-এ সাবস্ক্রাইব করুন এবং পর্যবেক্ষণ করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """নির্দিষ্ট সময়ের জন্য DOM-এ সাবস্ক্রাইব করুন এবং পর্যবেক্ষণ করুন"""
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
        # DOM-এ সাবস্ক্রাইব করুন
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] {symbol} DOM-এ সাবস্ক্রাইব করা যায়নি")
            return

        print(f"[SUBSCRIBED] {symbol} DOM {duration} সেকেন্ড ধরে পর্যবেক্ষণ করা হচ্ছে\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # DOM-এর বর্তমান state দেখুন
            dom_data = await account.market_book_get(symbol)

            # স্ক্রিন পরিষ্কার করুন
            print("\033[2J\033[H")

            print(f"=== {symbol} বাজারের গভীরতা ===")
            print(f"মোট লেভেল: {len(dom_data.mql_book_infos)}\n")

            print(f"{'ধরন':<10} {'দাম':<15} {'পরিমাণ':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # প্রথম 10টি লেভেল দেখান
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # প্রতি সেকেন্ডে আপডেট করুন

        # কাজ শেষ হলে সাবস্ক্রিপশন বাতিল করুন
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] {symbol} DOM পর্যবেক্ষণ বন্ধ করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 আরও দেখুন

* [MarketBookGet](./market_book_get.md) - বর্তমান DOM ডেটা পান
* [MarketBookRelease](./market_book_release.md) - DOM-এর সাবস্ক্রিপশন বাতিল করুন
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Market Watch-এ সিম্বল যোগ করুন
