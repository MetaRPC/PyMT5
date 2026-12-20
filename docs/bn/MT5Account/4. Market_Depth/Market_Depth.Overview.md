# MT5Account - Market Depth - সংক্ষিপ্ত বিবরণ

> Depth of Market (DOM)-এর আপডেটে সাবস্ক্রাইব করুন, DOM ডেটা সংগ্রহ ও পরিচালনা করুন। order book পর্যবেক্ষণ, liquidity বিশ্লেষণ এবং Bid/Ask লেভেল ট্র্যাক করার কাজে এই method-গুলো ব্যবহার করুন।

## 📁 এখানে যা রয়েছে

### DOM-সংক্রান্ত কাজ

* **[market_book_add](./market_book_add.md)** - কোনো symbol-এর DOM আপডেটে সাবস্ক্রাইব করুন।
* **[market_book_get](./market_book_get.md)** - বর্তমান DOM ডেটা পান।
* **[market_book_release](./market_book_release.md)** - DOM আপডেটের সাবস্ক্রিপশন বাতিল করুন।

---

## 📚 ধাপে ধাপে টিউটোরিয়াল

**নোট:** DOM-সংক্রান্ত সব অপারেশন async method। বিস্তারিত উদাহরণের জন্য প্রতিটি method-এর পৃষ্ঠা দেখুন।

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - সাবস্ক্রিপশনের উদাহরণ
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM বিশ্লেষণের pattern
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Resource cleanup-এর উদাহরণ

---

## 🧭 সহজ ভাষায়

* **market_book_add** -> Level 2 মার্কেট ডেটায় (order book) **সাবস্ক্রাইব করুন**।
* **market_book_get** -> Bid/Ask লেভেলসহ বর্তমান DOM snapshot **পান**।
* **market_book_release** -> কাজ শেষ হলে **সাবস্ক্রিপশন বাতিল করুন** এবং resource মুক্ত করুন।

> সাধারণ নিয়ম: `market_book_add` দিয়ে **একবার সাবস্ক্রাইব করুন**, `market_book_get` দিয়ে **বারবার ডেটা পান**, `market_book_release` দিয়ে **cleanup করুন**।

---

## দ্রুত method নির্বাচন

| আপনার যা প্রয়োজন... | ব্যবহার করুন | যা ফেরত দেয় | প্রধান ইনপুট |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM আপডেটে সাবস্ক্রাইব করা | `market_book_add` | MarketBookAddData | symbol |
| বর্তমান order book snapshot পাওয়া | `market_book_get` | MarketBookGetData | symbol |
| DOM-এর সাবস্ক্রিপশন বাতিল করা | `market_book_release` | MarketBookReleaseData | symbol |
| Bid/Ask liquidity বিশ্লেষণ করা | `market_book_get` | MarketBookGetData | symbol |
| order flow পর্যবেক্ষণ করা | `market_book_get` | MarketBookGetData | symbol (loop-এর মধ্যে) |
| support/resistance লেভেল খুঁজে পাওয়া | `market_book_get` | MarketBookGetData | symbol |

---

## ℹ️ সংশ্লিষ্ট রেফারেন্স ও সতর্কতা

* **ব্রোকারের সাপোর্ট:** সব ব্রোকার DOM ডেটা প্রদান করে না - আপনার ব্রোকারের সঙ্গে যাচাই করুন।
* **সাবস্ক্রিপশন আবশ্যক:** `market_book_get` কল করার আগে অবশ্যই `market_book_add` কল করতে হবে।
* **সিম্বল অবশ্যই নির্বাচিত থাকতে হবে:** সাবস্ক্রাইব করার আগে নিশ্চিত করুন যে সিম্বলটি Market Watch-এ রয়েছে।
* **সবসময় সাবস্ক্রিপশন বাতিল করুন:** কাজ শেষ হলে resource মুক্ত করতে `market_book_release` কল করুন।
* **খালি ডেটা:** DOM ডেটা উপলব্ধ না থাকলে অথবা সাবস্ক্রাইব করা না থাকলে খালি তালিকা ফেরত দেয়।
* **Async মেথড:** সব DOM অপারেশন async - `await` ব্যবহার করুন।
* **স্বয়ংক্রিয় পুনঃসংযোগ:** সব মেথডে `execute_with_reconnect`-এর মাধ্যমে বিল্ট-ইন পুনঃসংযোগের ব্যবস্থা রয়েছে।
* **প্রতিটি সিম্বলের জন্য আলাদাভাবে:** প্রতিটি সিম্বলের সাবস্ক্রিপশন আলাদাভাবে সক্রিয়/বাতিল করুন।
* **Type enum:** `MrpcMqlBookInfo`-তে টাইপ 0 এবং 2 = SELL অর্ডার, টাইপ 1 এবং 3 = BUY অর্ডার।
* **ভলিউমের ফিল্ড:** `volume` (int64)-এর পরিবর্তে `volume_real` (double) ব্যবহার করুন।
* **Real-time ডেটা:** DOM real-time-এ আপডেট হয়, পর্যবেক্ষণের জন্য বারবার `market_book_get` কল করুন।

---

## 🟢 সংক্ষিপ্ত কোড উদাহরণ

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM-এ সাবস্ক্রাইব করুন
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
        # EURUSD DOM-এ সাবস্ক্রাইব করুন
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD DOM-এ সাবস্ক্রাইব করা হয়েছে")
        else:
            print(f"[FAILED] সাবস্ক্রাইব করা যায়নি")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM ডেটা পান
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
        # প্রথমে সাবস্ক্রাইব করুন
        await account.market_book_add("EURUSD")

        # DOM snapshot পান
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD-এ {len(dom_data.mql_book_infos)}টি লেভেল রয়েছে")

        for entry in dom_data.mql_book_infos[:5]:  # প্রথম 5টি দেখান
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} ভলিউম: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM-এর সাবস্ক্রিপশন বাতিল করুন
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
        # সাবস্ক্রাইব করুন
        await account.market_book_add("EURUSD")

        # বিশ্লেষণ করুন...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)}টি লেভেল")

        # কাজ শেষ হলে সাবস্ক্রিপশন বাতিল করুন
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM-এর সাবস্ক্রিপশন বাতিল করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# সম্পূর্ণ DOM workflow
async def dom_workflow():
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
        # 1. DOM-এ সাবস্ক্রাইব করুন
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] সাবস্ক্রাইব করা যায়নি {symbol}-এ")
            return

        print(f"[1] সাবস্ক্রাইব করা হয়েছে {symbol} DOM-এ")

        # 2. 10 সেকেন্ড ধরে DOM পর্যবেক্ষণ করুন
        print(f"[2] DOM পর্যবেক্ষণ করা হচ্ছে...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # liquidity গণনা করুন
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] লেভেল: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. সাবস্ক্রিপশন বাতিল করুন
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM-এর সাবস্ক্রিপশন সফলভাবে বাতিল করা হয়েছে")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Bid/Ask Spread বিশ্লেষণ করুন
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

        # BUY এবং SELL অর্ডার আলাদা করুন
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  সেরা Bid: {best_bid.price:.5f}")
            print(f"  সেরা Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # resource মুক্ত করুন
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# একাধিক সিম্বল পর্যবেক্ষণ করুন
async def monitor_multiple_symbols():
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
        # সব সিম্বলে সাবস্ক্রাইব করুন
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # সব সিম্বল পর্যবেক্ষণ করুন
        print("\n[MONITORING] সব সিম্বলের DOM:")

        for _ in range(5):  # 5টি iteration ধরে পর্যবেক্ষণ করুন
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} লেভেল: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # সব সিম্বলের সাবস্ক্রিপশন বাতিল করুন
        print("\n[RELEASING] সব সাবস্ক্রিপশন বাতিল করা হচ্ছে...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# স্বয়ংক্রিয় cleanup-এর জন্য context manager
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM সাবস্ক্রিপশনের স্বয়ংক্রিয় cleanup-এর জন্য context manager"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # বের হওয়ার সময় DOM-এর সাবস্ক্রিপশন স্বয়ংক্রিয়ভাবে বাতিল হয়
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)}টি লেভেল")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# গুরুত্বপূর্ণ liquidity লেভেল খুঁজুন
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
        sorted_levels = sorted(dom_data.mql_book_infos,
                              key=lambda x: x.volume_real,
                              reverse=True)

        print(f"[KEY LEVELS] {symbol} - সর্বোচ্চ ভলিউমের 5টি লেভেল:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} লট")

        # resource মুক্ত করুন
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 আরও দেখুন

* **সিম্বল:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - সাবস্ক্রাইব করার আগে Market Watch-এ সিম্বল যোগ করুন
* **মূল্য:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - বর্তমান tick-এর মূল্য পান
* **স্ট্রিমিং:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - real-time tick স্ট্রিম
