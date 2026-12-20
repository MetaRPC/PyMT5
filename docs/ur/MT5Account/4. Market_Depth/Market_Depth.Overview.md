# MT5Account - مارکیٹ کی گہرائی - جائزہ

> ڈیپتھ آف مارکیٹ (DOM) ڈیٹا کو سبسکرائب کریں، بازیافت کریں اور ان کا نظم کریں: آرڈر بک مانیٹر کریں، لیکویڈیٹی کا تجزیہ کریں، بولی/پوچھنے کی سطح کو ٹریک کریں۔

## 📁 یہاں کیا رہتا ہے۔

### DOM آپریشنز

* **[market_book_add](./market_book_add.md)** - سمبل کے لیے DOM اپ ڈیٹس کو سبسکرائب کریں۔
* **[market_book_get](./market_book_get.md)** - موجودہ DOM ڈیٹا بازیافت کریں۔
* **[market_book_release](./market_book_release.md)** - DOM اپ ڈیٹس سے ان سبسکرائب کریں۔

---

## 📚 مرحلہ وار سبق

**نوٹ:** تمام DOM آپریشنز async طریقے ہیں۔ تفصیلی مثالوں کے لیے انفرادی میتھڈ کار کے صفحات کو چیک کریں۔

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - سبسکرپشن کی مثالیں
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM تجزیہ کے نمونے
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - وسائل کی صفائی کی مثالیں

---

## 🧭 سادہ انگریزی

* **market_book_add** → **سبسکرائب کریں** لیول 2 مارکیٹ ڈیٹا (آرڈر بک)۔
* **market_book_get** → **بازیافت کریں** موجودہ DOM سنیپ شاٹ بولی/پوچھنے کی سطح کے ساتھ۔
* **market_book_release** → **ان سبسکرائب** اور مکمل ہونے پر مفت وسائل۔

> انگوٹھے کا اصول: **ایک بار سبسکرائب کریں**`market_book_add` کے ساتھ،**بار بار پول کریں**`market_book_get` کے ساتھ،**کلین اپ** `market_book_release` کے ساتھ۔

---

## فوری انتخاب کریں۔

| اگر آپ کو ضرورت ہے ... | استعمال کریں | واپسی | کلیدی معلومات |
| ------------------------------------------------ | --------------------- | --------------------------- | ----------------------------------- |
| DOM اپ ڈیٹس کو سبسکرائب کریں | `market_book_add` | MarketBookAddData | سمبل |
| موجودہ آرڈر بک سنیپ شاٹ حاصل کریں | `market_book_get` | MarketBookGetData | سمبل |
| DOM سے ان سبسکرائب کریں | `market_book_release` | MarketBookReleaseData | سمبل |
| بولی کا تجزیہ کریں / لیکویڈیٹی پوچھیں | `market_book_get` | MarketBookGetData | سمبل |
| آرڈر کے بہاؤ کی نگرانی کریں | `market_book_get` | MarketBookGetData | سمبل (لوپ میں) |
| سپورٹ/مزاحمت کی سطح تلاش کریں | `market_book_get` | MarketBookGetData | سمبل |

---

## ℹ️ کراس ریف اور گٹچز

* **بروکر سپورٹ:** تمام بروکرز DOM ڈیٹا فراہم نہیں کرتے ہیں - اپنے بروکر سے چیک کریں۔
* **سبسکرپشن درکار ہے:** `market_book_get` سے پہلے `market_book_add` کال کرنا ضروری ہے۔
* **سمبل کا انتخاب کرنا ضروری ہے:** سبسکرائب کرنے سے پہلے یقینی بنائیں کہ سمبل مارکیٹ واچ میں ہے۔
* **ہمیشہ ریلیز کریں:** جب مفت وسائل حاصل کرلیں تو `market_book_release` کو کال کریں۔
* **خالی ڈیٹا:** اگر کوئی DOM ڈیٹا دستیاب نہیں ہے یا سبسکرائب نہیں کیا گیا ہے تو خالی فہرست لوٹاتا ہے۔
* **Async طریقے:** تمام DOM آپریشنز async ہیں - `await` استعمال کریں۔
* **خودکار دوبارہ کنکشن:** تمام طریقوں میں `execute_with_reconnect` کے ذریعے دوبارہ کنکشن ہوتا ہے۔
* **فی سمبل کی بنیاد:** ہر سمبل کو الگ سے سبسکرائب/ان سبسکرائب کریں۔
* **ٹائپ کریں enum:** `MrpcMqlBookInfo` میں، 0 اور 2 = SELL آرڈرز، اقسام 1 اور 3 = BUY آرڈرز۔
* ** والیوم فیلڈز:** والیوم (int64) کی بجائے `volume_real` (ڈبل) استعمال کریں۔
* **ریئل ٹائم ڈیٹا:** DOM کو ریئل ٹائم میں اپ ڈیٹ کیا جاتا ہے، نگرانی کے لیے بار بار `market_book_get` کال کریں۔

---

## 🟢 کم سے کم ٹکڑے

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Subscribe to DOM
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
        # Subscribe to EURUSD DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Subscribed to EURUSD DOM")
        else:
            print(f"[FAILED] Could not subscribe")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())

```

```python
# Get DOM data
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
        # Subscribe first
        await account.market_book_add("EURUSD")

        # Get DOM snapshot
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD has {len(dom_data.mql_book_infos)} levels")

        for entry in dom_data.mql_book_infos[:5]:  # Show first 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())

```

```python
# Unsubscribe from DOM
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
        # Subscribe
        await account.market_book_add("EURUSD")

        # Do analysis...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} levels")

        # Unsubscribe when done
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM released")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())

```

```python
# Complete DOM workflow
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
        # 1. Subscribe to DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Could not subscribe to {symbol}")
            return

        print(f"[1] Subscribed to {symbol} DOM")

        # 2. Monitor DOM for 10 seconds
        print(f"[2] Monitoring DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Calculate liquidity
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Levels: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Unsubscribe
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM released successfully")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())

```

```python
# Analyze bid/ask spread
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

        # Subscribe and get DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Separate buy and sell orders
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Best Bid: {best_bid.price:.5f}")
            print(f"  Best Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Cleanup
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())

```

```python
# Monitor multiple symbols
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
        # Subscribe to all symbols
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Monitor all symbols
        print("\n[MONITORING] DOM for all symbols:")

        for _ in range(5):  # Monitor for 5 iterations
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Levels: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Unsubscribe from all symbols
        print("\n[RELEASING] All subscriptions...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())

```

```python
# Context manager for automatic cleanup
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager for automatic DOM subscription cleanup"""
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
        # DOM is automatically released on exit
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} levels")

    finally:
        await account.channel.close()

asyncio.run(main())

```

```python
# Find key liquidity levels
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

        # Find top 5 volume levels
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} - Top 5 volume levels:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Cleanup
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())

```

---

## 📚 یہ بھی دیکھیں

* **سمبلیں:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - سبسکرائب کرنے سے پہلے مارکیٹ واچ میں سمبل شامل کریں۔
* **قیمتیں:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - موجودہ ٹک قیمتیں حاصل کریں
* **سٹریمنگ:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - ریئل ٹائم ٹک اسٹریم