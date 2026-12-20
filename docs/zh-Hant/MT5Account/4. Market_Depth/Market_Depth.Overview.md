# MT5Account - 市場深度 - 總覽

> 訂閱、擷取並管理市場深度 (DOM) 資料：監控訂單簿、分析流動性、追蹤 bid/ask 層級。

## 📁 這裡有什麼

### DOM 操作

* **[market_book_add](./market_book_add.md)** - 訂閱某商品的 DOM 更新。
* **[market_book_get](./market_book_get.md)** - 擷取目前的 DOM 資料。
* **[market_book_release](./market_book_release.md)** - 取消訂閱 DOM 更新。

---

## 📚 逐步教學

**注意：** 所有 DOM 操作都是 async 方法。詳細範例請查看各別方法頁面。

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - 訂閱範例
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - DOM 分析模式
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - 資源清理範例

---

## 🧭 白話說明

* **market_book_add** -> **訂閱** Level 2 市場資料（訂單簿）。
* **market_book_get** -> **擷取** 目前含 bid/ask 層級的 DOM 快照。
* **market_book_release** -> 完成後 **取消訂閱** 並釋放資源。

> 經驗法則：以 `market_book_add` **訂閱一次**，以 `market_book_get` **反覆輪詢**，以 `market_book_release` **清理**。

---

## Quick choose

| 當你需要...                                       | 使用                   | 回傳                        | 主要輸入                             |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| 訂閱 DOM 更新                                     | `market_book_add`     | MarketBookAddData          | symbol                              |
| 取得目前的訂單簿快照                             | `market_book_get`     | MarketBookGetData          | symbol                              |
| 取消訂閱 DOM                                     | `market_book_release` | MarketBookReleaseData      | symbol                              |
| 分析 bid/ask 流動性                              | `market_book_get`     | MarketBookGetData          | symbol                              |
| 監控訂單流                                       | `market_book_get`     | MarketBookGetData          | symbol（迴圈中）                    |
| 尋找支撐/阻力層級                                | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ 交叉參照與注意事項

* **券商支援：** 並非所有券商都提供 DOM 資料 - 請向你的券商確認。
* **需要訂閱：** 在 `market_book_get` 之前必須先呼叫 `market_book_add`。
* **商品必須已選取：** 訂閱前請確保商品已在 Market Watch 中。
* **務必釋放：** 完成後呼叫 `market_book_release` 以釋放資源。
* **空資料：** 若無可用的 DOM 資料或未訂閱，則回傳空清單。
* **Async 方法：** 所有 DOM 操作都是 async - 請使用 `await`。
* **自動重新連線：** 所有方法都透過 `execute_with_reconnect` 內建重新連線。
* **逐商品處理：** 每個商品分別訂閱/取消訂閱。
* **Type enum：** 在 `MrpcMqlBookInfo` 中，type 0 與 2 = SELL 訂單，type 1 與 3 = BUY 訂單。
* **Volume 欄位：** 使用 `volume_real`（double）而非 `volume`（int64）。
* **即時資料：** DOM 會即時更新，進行監控時請反覆呼叫 `market_book_get`。

---

## 🟢 最小程式片段

```python
import asyncio
from MetaRpcMT5 import MT5Account

# 訂閱 DOM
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
        # 訂閱 EURUSD DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[成功] 已訂閱 EURUSD DOM")
        else:
            print(f"[失敗] 無法訂閱")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# 取得 DOM 資料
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
        # 先訂閱
        await account.market_book_add("EURUSD")

        # 取得 DOM 快照
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD 有 {len(dom_data.mql_book_infos)} 個層級")

        for entry in dom_data.mql_book_infos[:5]:  # 顯示前 5 個
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# 取消訂閱 DOM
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
        # 訂閱
        await account.market_book_add("EURUSD")

        # 進行分析...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[分析] {len(dom_data.mql_book_infos)} 個層級")

        # 完成後取消訂閱
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[成功] 已釋放 DOM")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# 完整的 DOM 工作流程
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
        # 1. 訂閱 DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[錯誤] 無法訂閱 {symbol}")
            return

        print(f"[1] 已訂閱 {symbol} DOM")

        # 2. 監控 DOM 10 秒
        print(f"[2] 監控 DOM 中...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # 計算流動性
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] 層級: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. 取消訂閱
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM 已成功釋放")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# 分析 bid/ask 價差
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

        # 訂閱並取得 DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # 分開買單與賣單
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[價差] {symbol}")
            print(f"  最佳 Bid: {best_bid.price:.5f}")
            print(f"  最佳 Ask: {best_ask.price:.5f}")
            print(f"  價差: {spread_pips:.1f} pips")

        # 清理
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# 監控多個商品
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
        # 訂閱所有商品
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[已訂閱] {symbol}")

        # 監控所有商品
        print("\n[監控中] 所有商品的 DOM:")

        for _ in range(5):  # 監控 5 次迭代
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} 層級: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # 取消訂閱所有商品
        print("\n[釋放中] 所有訂閱...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# 用於自動清理的 context manager
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """用於自動清理 DOM 訂閱的 context manager"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"無法訂閱 {symbol} DOM")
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
        # DOM 會在離開時自動釋放
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} 個層級")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# 尋找關鍵流動性層級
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

        # 找出成交量最高的前 5 個層級
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[關鍵層級] {symbol} - 成交量最高的前 5 個層級:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # 清理
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 另請參閱

* **商品：** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - 訂閱前將商品加入 Market Watch
* **價格：** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 取得目前的 tick 價格
* **串流：** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - 即時 tick 串流
