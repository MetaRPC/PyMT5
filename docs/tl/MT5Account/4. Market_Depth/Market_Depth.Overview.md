# MT5Account - Market Depth - Pangkalahatang-ideya

> Mag-subscribe, kumuha, at pamahalaan ang data ng Depth of Market (DOM): subaybayan ang order book, suriin ang liquidity, at alamin ang mga antas ng bid/ask.

## 📁 Ano ang matatagpuan dito

### Mga operasyon sa DOM

* **[market_book_add](./market_book_add.md)** - mag-subscribe sa mga update ng DOM para sa isang simbolo.
* **[market_book_get](./market_book_get.md)** - kunin ang kasalukuyang data ng DOM.
* **[market_book_release](./market_book_release.md)** - mag-unsubscribe sa mga update ng DOM.

---

## 📚 Mga tutorial hakbang-hakbang

**Tandaan:** Lahat ng operasyon sa DOM ay async method. Tingnan ang bawat pahina ng method para sa detalyadong halimbawa.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Subscription examples
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM analysis patterns
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Resource cleanup examples

---

## 🧭 Sa madaling salita

* **market_book_add** → **mag-subscribe** sa Level 2 market data (order book).
* **market_book_get** → **kunin** ang kasalukuyang DOM snapshot na may antas ng bid/ask.
* **market_book_release** → **mag-unsubscribe** at palayain ang resource kapag tapos na.

> Praktikal na tuntunin: **mag-subscribe nang isang beses** gamit ang `market_book_add`, **i-poll nang paulit-ulit** gamit ang `market_book_get`, **maglinis** gamit ang `market_book_release`.

---

## Mabilisang pagpili

| Kung kailangan mo ng...                                   | Gamitin ang                   | Nagbabalik                    | Pangunahing input                          |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Mag-subscribe sa mga update ng DOM                         | `market_book_add`     | MarketBookAddData          | symbol                              |
| Kunin ang kasalukuyang snapshot ng order book                  | `market_book_get`     | MarketBookGetData          | symbol                              |
| Mag-unsubscribe sa DOM                             | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Suriin ang liquidity ng bid/ask                        | `market_book_get`     | MarketBookGetData          | symbol                              |
| Subaybayan ang daloy ng order                               | `market_book_get`     | MarketBookGetData          | simbolo (sa loop)                    |
| Hanapin ang antas ng support/resistance                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Mga cross-reference at abiso

* **Suporta ng broker:** Hindi lahat ng broker ay may data ng DOM — kumpirmahin sa broker mo.
* **Kailangan mag-subscribe:** Tawagin muna ang `market_book_add` bago ang `market_book_get`.
* **Dapat naka-select ang simbolo:** Siguraduhing nasa Market Watch ang simbolo bago mag-subscribe.
* **Laging mag-release:** Tawagin ang `market_book_release` kapag tapos na para palayain ang resource.
* **Walang laman na data:** Walang laman na list kung walang DOM data o hindi naka-subscribe.
* **Async method:** Lahat ng operasyon sa DOM ay async — gamitin ang `await`.
* **Awtomatikong reconnect:** Lahat ng method ay may built-in na reconnect sa pamamagitan ng `execute_with_reconnect`.
* **Per simbolo:** Mag-subscribe/mag-unsubscribe nang hiwalay bawat simbolo.
* **Type enum:** Sa `MrpcMqlBookInfo`, types 0 at 2 = SELL order, types 1 at 3 = BUY order.
* **Volume field:** Gamitin ang `volume_real` (double) sa halip na `volume` (int64).
* **Real-time na data:** Na-update nang real-time ang DOM — tawagin nang paulit-ulit ang `market_book_get` para sa monitoring.

---

## 🟢 Maikling snippet ng code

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

## 📚 Tingnan din

* **Symbols:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - add symbol to Market Watch before subscribing
* **Prices:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - kunin ang kasalukuyang presyo ng tick
* **Streaming:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - real-time na tick stream
