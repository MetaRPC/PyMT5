# 取得市場深度資料

> **請求：** 擷取某已訂閱商品目前的市場深度（訂單簿）資料。

**API 資訊：**

* **Python API：** `MT5Account.market_book_get(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.MarketInfo`
* **Proto 定義：** `MarketBookGet`（定義於 `mt5-term-api-market-info.proto`）
* **此方法中的 Enum：** 1 個 enum、含 4 個常數（1 個輸出）

### RPC

* **Service：** `mt5_term_api.MarketInfo`
* **Method：** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **低階 client（generated）：** `MarketInfoStub.MarketBookGet(request, metadata)`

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
        取得某商品目前的市場深度 (DOM) 資料。

        Returns:
            MarketBookGetData: 該商品 DOM 的訂單簿項目清單。
        """
```

**Request 訊息：**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 輸入

| 參數                 | 類型                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | 商品名稱（例如 "EURUSD"）                     |
| `deadline`           | `Optional[datetime]`           | 操作的截止時間（選填）                        |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用於取消請求的 event（選填）                  |

---

## ⬆️ 輸出

回傳 `MarketBookGetData` 物件。

**MarketBookGetData 欄位：**

| 欄位                   | 類型                     | 說明                                 |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | 訂單簿項目清單                       |

**MrpcMqlBookInfo 欄位：**

| 欄位                   | 類型      | 說明                                 |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | 訂單類型（enum）                    |
| `price`                | `double`  | 價格層級                             |
| `volume`               | `int64`   | 成交量（以 lots 計，legacy）         |
| `volume_real`          | `double`  | 實際成交量（以 lots 計）             |

---

## 🧱 相關 enum（來自 proto）

### `BookType`

用於 `MrpcMqlBookInfo` 以指出訂單簿項目的類型。

| 常數名稱                | 值    | 說明                                 |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | 賣單                                 |
| `BOOK_TYPE_BUY`         | 1     | 買單                                 |
| `BOOK_TYPE_SELL_MARKET` | 2     | 以市價成交的賣單                     |
| `BOOK_TYPE_BUY_MARKET`  | 3     | 以市價成交的買單                     |

**用法：**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# 存取 enum 值
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 重點精華

* **這是什麼。** 擷取某商品目前的 Level 2 市場資料（訂單簿）。
* **為何需要。** 分析市場深度、bid/ask 流動性與訂單流。
* **需要訂閱。** 必須先呼叫 `market_book_add`。

---

## 🎯 用途

用它來：

* 取得目前的 DOM 快照
* 分析 bid/ask 流動性層級
* 監控訂單簿深度
* 辨識支撐/阻力區
* 計算各價格層級的成交量
* 偵測大額訂單（iceberg 偵測）
* 市場微結構分析

---

## 📚 教學

如需含範例的逐行詳細說明，請見：
**[MarketBookGet - 運作原理](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 注意事項與提示

* **自動重新連線：** 所有 `MT5Account` 方法都內建防護機制，可透過 `execute_with_reconnect` 在遇到短暫的 gRPC error 時自動重新連線。
* **需要訂閱：** 在此方法之前必須先呼叫 `market_book_add`。
* **空資料：** 若無可用的 DOM 資料，則回傳空清單。
* **券商支援：** 並非所有券商都提供 DOM 資料。
* **即時快照：** 回傳請求當下的目前狀態。
* **Volume 欄位：** 使用 `volume_real`（double）而非 `volume`（int64）。
* **價格層級：** 依價格排序（最佳 bid/ask 在前）。

---

## 🔗 使用範例

### 1) 取得目前的 DOM 資料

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
        # 首先，訂閱 DOM
        await account.market_book_add("EURUSD")

        # 取得 DOM 資料
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD 市場深度:")
        print(f"總層級數: {len(dom_data.mql_book_infos)}\n")

        print(f"{'類型':<10} {'價格':<15} {'成交量':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # 顯示前 10 個層級
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) 分析 bid/ask 價差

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

        # 訂閱並取得 DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        if not dom_data.mql_book_infos:
            print(f"[警告] {symbol} 沒有可用的 DOM 資料")
            return

        # 分開買單與賣單
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[價差分析] {symbol}")
            print(f"  最佳 Bid: {best_bid.price:.5f} (成交量: {best_bid.volume_real:.2f})")
            print(f"  最佳 Ask: {best_ask.price:.5f} (成交量: {best_ask.volume_real:.2f})")
            print(f"  價差: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) 計算總流動性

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

        # 依買賣方計算總成交量
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[流動性] {symbol}")
        print(f"  DOM 總層級數: {len(dom_data.mql_book_infos)}")
        print(f"  買方成交量: {buy_volume:.2f} lots")
        print(f"  賣方成交量: {sell_volume:.2f} lots")
        print(f"  總成交量: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [訊號] 買方流動性強勁")
            elif sell_percent > 60:
                print("  [訊號] 賣方流動性強勁")
            else:
                print("  [訊號] 流動性均衡")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) 尋找支撐/阻力層級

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

        # 找出成交量最高的前 5 個層級
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[關鍵層級] {symbol} - 成交量最高的層級:\n")
        print(f"{'排名':<6} {'類型':<10} {'價格':<15} {'成交量':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[注意] 大量成交量叢集可能作為支撐/阻力")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) 監控 DOM 失衡

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """監控 DOM 失衡達指定時長"""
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
        print(f"[監控中] {symbol} DOM 失衡達 {duration} 秒\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # 計算失衡
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # 清除畫面
                print("\033[2J\033[H")

                print(f"=== {symbol} DOM 失衡 ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\n失衡: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[訊號] 強勁的 BUY 壓力")
                elif imbalance < -20:
                    print("\n[訊號] 強勁的 SELL 壓力")
                else:
                    print("\n[訊號] 市場均衡")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[已停止] 監控結束")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) 各價格成交量 (VAP) 分析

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

        # 依價格區間分組成交量（例如 5 pip 範圍）
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # 將價格四捨五入到最近的區間
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # 依價格排序
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[各價格成交量] {symbol} ({pip_range} pip 區間)\n")
        print(f"{'價格範圍':<20} {'成交量':<15} {'長條':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # 顯示前 15 個區間
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 另請參閱

* [MarketBookAdd](./market_book_add.md) - 訂閱 DOM 更新
* [MarketBookRelease](./market_book_release.md) - 取消訂閱 DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 取得目前的 tick 價格
