# Market Depth ডেটা পাওয়া

> **Request:** সাবস্ক্রাইব করা একটি সিম্বলের বর্তমান Depth of Market (order book) ডেটা পাওয়া।

**API সম্পর্কিত তথ্য:**

* **Python API:** `MT5Account.market_book_get(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.MarketInfo`
* **Proto ডেফিনিশন:** `MarketBookGet` (`mt5-term-api-market-info.proto`-এ সংজ্ঞায়িত)
* **এই মেথডের enum:** 1টি enum এবং 4টি constant (1টি আউটপুট)

### RPC

* **সার্ভিস:** `mt5_term_api.MarketInfo`
* **মেথড:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        একটি সিম্বলের বর্তমান Depth of Market (DOM) ডেটা পায়।

        ফেরত দেয়:
            MarketBookGetData: সিম্বলের DOM-এর order book এন্ট্রির তালিকা।
        """
```

**Request মেসেজ:**

```protobuf
MarketBookGetRequest {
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

`MarketBookGetData` অবজেক্ট ফেরত দেয়।

**MarketBookGetData-এর ফিল্ডসমূহ:**

| ফিল্ড | টাইপ | বিবরণ |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos` | `list[MrpcMqlBookInfo]` | order book এন্ট্রির তালিকা |

**MrpcMqlBookInfo-এর ফিল্ডসমূহ:**

| ফিল্ড | টাইপ | বিবরণ |
| ---------------------- | --------- | ------------------------------------ |
| `type` | `BookType` | অর্ডারের ধরন (enum) |
| `price` | `double` | মূল্যের লেভেল |
| `volume` | `int64` | লটে ভলিউম (legacy) |
| `volume_real` | `double` | লটে প্রকৃত ভলিউম |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `BookType`

order book এন্ট্রির ধরন নির্দেশ করতে `MrpcMqlBookInfo`-তে ব্যবহৃত হয়।

| Constant-এর নাম | মান | বিবরণ |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL` | 0 | SELL অর্ডার |
| `BOOK_TYPE_BUY` | 1 | BUY অর্ডার |
| `BOOK_TYPE_SELL_MARKET` | 2 | মার্কেট মূল্যে SELL অর্ডার |
| `BOOK_TYPE_BUY_MARKET` | 3 | মার্কেট মূল্যে BUY অর্ডার |

**ব্যবহার:**

```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# enum-এর মান অ্যাক্সেস করুন
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** একটি সিম্বলের বর্তমান Level 2 মার্কেট ডেটা (order book) পায়।
* **কেন এটি প্রয়োজন।** Market Depth, Bid/Ask liquidity এবং order flow বিশ্লেষণ করার জন্য।
* **সাবস্ক্রিপশন আবশ্যক।** প্রথমে অবশ্যই `market_book_add` কল করতে হবে।

---

## 🎯 উদ্দেশ্য

এটি ব্যবহার করুন:

* DOM-এর বর্তমান snapshot পেতে
* Bid/Ask liquidity লেভেল বিশ্লেষণ করতে
* order book-এর গভীরতা পর্যবেক্ষণ করতে
* support/resistance জোন শনাক্ত করতে
* বিভিন্ন মূল্যের লেভেলে ভলিউম গণনা করতে
* বড় অর্ডার শনাক্ত করতে (iceberg detection)
* মার্কেটের microstructure বিশ্লেষণ করতে

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**[MarketBookGet - এটি কীভাবে কাজ করে](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 নোট ও পরামর্শ

* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব `MT5Account` মেথডে সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে, যা `execute_with_reconnect`-এর মাধ্যমে স্বয়ংক্রিয়ভাবে পুনঃসংযোগ স্থাপন করে।
* **সাবস্ক্রিপশন আবশ্যক:** এই মেথডের আগে অবশ্যই `market_book_add` কল করতে হবে।
* **খালি ডেটা:** কোনো DOM ডেটা উপলব্ধ না থাকলে খালি তালিকা ফেরত দেয়।
* **ব্রোকারের সাপোর্ট:** সব ব্রোকার DOM ডেটা প্রদান করে না।
* **Real-time snapshot:** request করার সময়কার বর্তমান state ফেরত দেয়।
* **ভলিউমের ফিল্ড:** `volume` (int64)-এর পরিবর্তে `volume_real` (double) ব্যবহার করুন।
* **মূল্যের লেভেল:** মূল্য অনুযায়ী সাজানো থাকে (সেরা Bid/Ask প্রথমে)।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) বর্তমান DOM ডেটা পান

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom():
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
        # প্রথমে DOM-এ সাবস্ক্রাইব করুন
        await account.market_book_add("EURUSD")

        # DOM ডেটা পান
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD-এর Market Depth:")
        print(f"মোট লেভেল: {len(dom_data.mql_book_infos)}\n")

        print(f"{'ধরন':<10} {'দাম':<15} {'পরিমাণ':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # প্রথম 10টি লেভেল দেখান
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Bid/Ask Spread বিশ্লেষণ করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def analyze_spread():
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

        # সাবস্ক্রাইব করুন এবং DOM ডেটা পান
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[WARNING] কোনো DOM ডেটা উপলব্ধ নেই {symbol}-এর জন্য")
            return

        # BUY এবং SELL অর্ডার আলাদা করুন
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD ANALYSIS] {symbol}")
            print(f"  সেরা Bid: {best_bid.price:.5f} (ভলিউম: {best_bid.volume_real:.2f})")
            print(f"  সেরা Ask: {best_ask.price:.5f} (ভলিউম: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) মোট liquidity গণনা করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # প্রতিটি দিকের মোট ভলিউম গণনা করুন
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  মোট DOM লেভেল: {len(dom_data.mql_book_infos)}")
        print(f"  BUY দিকের ভলিউম: {buy_volume:.2f} লট")
        print(f"  SELL দিকের ভলিউম: {sell_volume:.2f} লট")
        print(f"  মোট ভলিউম: {total_volume:.2f} লট")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] BUY দিকে শক্তিশালী liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] SELL দিকে শক্তিশালী liquidity")
            else:
                print("  [SIGNAL] ভারসাম্যপূর্ণ liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Support/Resistance লেভেল খুঁজুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def find_key_levels():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # সর্বোচ্চ ভলিউমের 5টি লেভেল খুঁজুন
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KEY LEVELS] {symbol} - সর্বোচ্চ ভলিউমের লেভেল:\n")
        print(f"{'Rank':<6} {'ধরন':<10} {'দাম':<15} {'পরিমাণ':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] বড় ভলিউমের cluster-গুলো support/resistance হিসেবে কাজ করতে পারে")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) DOM-এর ভারসাম্যহীনতা পর্যবেক্ষণ করুন

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """নির্দিষ্ট সময়ের জন্য DOM-এর ভারসাম্যহীনতা পর্যবেক্ষণ করুন"""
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

        await account.market_book_add(symbol)
        print(f"[MONITORING] {symbol} DOM-এর ভারসাম্যহীনতা {duration} সেকেন্ড ধরে পর্যবেক্ষণ করা হচ্ছে\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # ভারসাম্যহীনতা গণনা করুন
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # স্ক্রিন পরিষ্কার করুন
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM-এর ভারসাম্যহীনতা ===\n")
                print(f"BUY:  {buy_volume:>8.2f} লট")
                print(f"SELL: {sell_volume:>8.2f} লট")
                print(f"\nভারসাম্যহীনতা: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] শক্তিশালী BUY চাপ")
                elif imbalance < -20:
                    print("\n[SIGNAL] শক্তিশালী SELL চাপ")
                else:
                    print("\n[SIGNAL] ভারসাম্যপূর্ণ মার্কেট")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] পর্যবেক্ষণ শেষ হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Volume at Price (VAP) বিশ্লেষণ

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # মূল্যের ব্যবধান অনুযায়ী ভলিউম গ্রুপ করুন (যেমন, 5 pip-এর ব্যবধান)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # মূল্যকে নিকটতম bin-এ round করুন
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # মূল্য অনুযায়ী sort করুন
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME AT PRICE] {symbol} ({pip_range} pip-এর bin)\n")
        print(f"{'Price Range':<20} {'Volume':<15} {'Bar':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # শীর্ষ 15টি bin দেখান
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} লট  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 আরও দেখুন

* [MarketBookAdd](./market_book_add.md) - DOM আপডেটে সাবস্ক্রাইব করুন
* [MarketBookRelease](./market_book_release.md) - DOM-এর সাবস্ক্রিপশন বাতিল করুন
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান Tick মূল্য পান
