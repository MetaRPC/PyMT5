# MT5Account - Market Depth - परिचय

> इस समूह में Depth of Market (DOM) data की सदस्यता लेने, उसे प्राप्त करने और प्रबंधित करने के तरीके हैं। आप order book की स्थिति देख सकते हैं, liquidity का विश्लेषण कर सकते हैं और Bid/Ask levels पर नज़र रख सकते हैं।

## 📁 इस समूह में क्या है

### DOM operations

* **[market_book_add](./market_book_add.md)** - किसी symbol के DOM updates की सदस्यता लें।
* **[market_book_get](./market_book_get.md)** - मौजूदा DOM data प्राप्त करें।
* **[market_book_release](./market_book_release.md)** - DOM updates की सदस्यता समाप्त करें।

---

## 📚 चरण-दर-चरण ट्यूटोरियल

**ध्यान दें:** सभी DOM operations async methods हैं। विस्तृत उदाहरणों के लिए हर method का page देखें।

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - subscription के उदाहरण
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM analysis के तरीके
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - resources साफ़ करने के उदाहरण

---

## 🧭 संक्षेप में

* **market_book_add** -> Level 2 market data (order book) की **सदस्यता लेता है**।
* **market_book_get** -> Bid/Ask levels वाला मौजूदा DOM snapshot **प्राप्त करता है**।
* **market_book_release** -> काम पूरा होने पर **सदस्यता समाप्त करता है** और resources खाली करता है।

> याद रखें: `market_book_add` से **एक बार subscribe करें**, `market_book_get` से **बार-बार data लें**, और `market_book_release` से **cleanup करें**।

---

## जल्दी चुनें

| ज़रूरत                                   | उपयोग                 | लौटने वाला data          | मुख्य input                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| DOM updates की सदस्यता लेना                       | `market_book_add`     | MarketBookAddData          | symbol                              |
| मौजूदा order book snapshot पाना                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| DOM की सदस्यता समाप्त करना                       | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Bid/Ask liquidity का विश्लेषण                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| order flow की निगरानी                               | `market_book_get`     | MarketBookGetData          | loop में symbol                    |
| support/resistance levels ढूँढ़ना                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ संबंधित लिंक और सावधानियाँ

* **Broker support:** हर broker DOM data उपलब्ध नहीं कराता; अपने broker से इसकी पुष्टि करें।
* **सदस्यता ज़रूरी है:** `market_book_get` से पहले `market_book_add` call करें।
* **Symbol चुना होना चाहिए:** subscribe करने से पहले सुनिश्चित करें कि symbol Market Watch में चुना गया है।
* **काम पूरा होने पर unsubscribe करें:** resources खाली करने के लिए `market_book_release` call करें।
* **खाली data:** DOM data उपलब्ध न होने या subscribe न किए जाने पर खाली list लौटती है।
* **Async methods:** DOM के सभी operations async हैं; `await` का उपयोग करें।
* **Automatic reconnection:** सभी methods में `execute_with_reconnect` के ज़रिए automatic reconnection की सुविधा है।
* **हर symbol अलग:** हर symbol को अलग से subscribe या unsubscribe करें।
* **Type enum:** `MrpcMqlBookInfo` में type 0 और 2 = SELL orders, type 1 और 3 = BUY orders।
* **Volume fields:** `volume` (int64) की जगह `volume_real` (double) का उपयोग करें।
* **Real-time data:** DOM real time में update होता है; निगरानी के लिए `market_book_get` बार-बार call करें।

---

## 🟢 छोटे उदाहरण

```python
import asyncio
from MetaRpcMT5 import MT5Account

# DOM subscribe करें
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
        # EURUSD DOM subscribe करें
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] EURUSD के DOM की सदस्यता ली गई")
        else:
            print(f"[FAILED] DOM की सदस्यता नहीं ली जा सकी")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# DOM data प्राप्त करें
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
        # पहले subscribe करें
        await account.market_book_add("EURUSD")

        # DOM snapshot प्राप्त करें
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD में {len(dom_data.mql_book_infos)} levels हैं")

        for entry in dom_data.mql_book_infos[:5]:  # Show first 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} volume: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# DOM unsubscribe करें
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
        # subscribe करें
        await account.market_book_add("EURUSD")

        # analysis करें...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] DOM में {len(dom_data.mql_book_infos)} levels")

        # काम पूरा होने पर unsubscribe करें
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM की सदस्यता समाप्त हुई")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# DOM का पूरा workflow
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
        # 1. subscribe करें to DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[त्रुटि] {symbol} की सदस्यता नहीं ली जा सकी")
            return

        print(f"[1] {symbol} के DOM की सदस्यता ली गई")

        # 2. 10 सेकंड तक DOM की निगरानी करें
        print(f"[2] DOM की निगरानी जारी...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # liquidity की गणना करें
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] स्तर: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. unsubscribe करें
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM की सदस्यता सफलतापूर्वक समाप्त हुई")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Bid/Ask spread का विश्लेषण करें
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

        # DOM subscribe करें और data लें
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # BUY और SELL orders अलग करें
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  सबसे अच्छा Bid: {best_bid.price:.5f}")
            print(f"  सबसे अच्छा Ask: {best_ask.price:.5f}")
            print(f"  spread: {spread_pips:.1f} pips")

        # सफ़ाई करें
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# कई symbols की निगरानी करें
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
        # सभी symbols subscribe करें
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol} के DOM updates की सदस्यता ली गई")

        # सभी symbols की निगरानी करें
        print("\n[MONITORING] सभी symbols के DOM पर नज़र:")

        for _ in range(5):  # Monitor for 5 iterations
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} स्तर: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # सभी symbols से unsubscribe करें
        print("\n[RELEASING] सभी subscriptions...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# automatic cleanup के लिए context manager
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """DOM subscription को अपने-आप साफ़ करने वाला context manager।"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"सदस्यता लेने में विफल: {symbol} DOM")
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
        # exit होने पर DOM subscription अपने-आप समाप्त हो जाती है
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] कुल स्तर: {len(dom_data.mql_book_infos)}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# प्रमुख liquidity levels ढूँढ़ें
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

        # सबसे अधिक volume वाले 5 levels ढूँढ़ें
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KEY LEVELS] {symbol} के 5 सबसे बड़े volume वाले स्तर:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # सफ़ाई करें
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 यह भी देखें

* **Symbols:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - subscribe करने से पहले symbol को Market Watch में जोड़ें
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - मौजूदा tick prices प्राप्त करें
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) — real-time tick stream
