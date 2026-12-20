# 串流即時商品 Tick

> **請求：** 訂閱指定商品的即時 tick 資料。

**API 資訊：**

* **Python API：** `MT5Account.on_symbol_tick(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.SubscriptionService`
* **Proto 定義：** `OnSymbolTick`（定義於 `mt5-term-api-subscriptions.proto`）

### RPC

* **Service：** `mt5_term_api.SubscriptionService`
* **Method：** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **低階 client（自動產生）：** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 只講重點

* **它是什麼。** 指定商品的即時價格 tick 串流。
* **為什麼需要它。** 監控即時價格、實作以 tick 為基礎的策略、追蹤市場波動。
* **高頻率。** 在活躍交易期間每秒可能產生許多次更新。

---

## 🎯 用途

用它來：

* 監控商品的即時價格變化
* 實作以 tick 為基礎的交易策略
* 即時追蹤 bid/ask 價差
* 建置即時價格儀表板
* 立即偵測價格波動
* 收集 tick 資料以供分析


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        訂閱指定商品的即時 tick 資料。

        Yields:
            OnSymbolTickData: tick 資料回應的 async stream。
        """
```

**Request message：**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 輸入

| 參數                  | 型別                           | 說明                                          |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | 要訂閱的商品名稱（例如 ["EURUSD", "GBPUSD"]） |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用來取消串流的事件（選填）                      |

---

## ⬆️ 輸出 - Async Generator

回傳一個 async generator，產生 `OnSymbolTickData` 物件。

**OnSymbolTickData 欄位：**

| 欄位                           | 型別                      | 說明                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | tick 資料（見下方）                  |
| `terminal_instance_guid_id`   | `str`                     | 終端機實例識別碼                     |

**MrpcSubscriptionMqlTick 欄位：**

| 欄位          | 型別                          | 說明                                     |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | 商品名稱                                 |
| `time`        | `google.protobuf.Timestamp`   | 最近一次價格更新的時間                   |
| `time_msc`    | `int64`                       | 最近一次價格更新的時間（毫秒）           |
| `bid`         | `float64`| 目前 Bid 價                              |
| `ask`         | `float64`| 目前 Ask 價                              |
| `last`        | `float64`| 最近一筆成交的價格（Last）               |
| `volume`      | `uint64` | 目前 Last 價的成交量                     |
| `volume_real` | `float64`| 目前 Last 價的成交量（real）             |
| `flags`       | `uint32` | tick 旗標（buy/sell 標示）               |


---

## 📚 教學

如需逐行說明與範例，請參閱：
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 注意事項與訣竅

* **自動重連：** 所有 `MT5Account` 串流方法皆透過 `execute_stream_with_reconnect` 內建自動重連機制，可防範暫時性的 gRPC error。
* **Async generator：** 本方法回傳 async generator - 使用 `async for` 來消費資料。
* **多個商品：** 你可以在單一串流中訂閱多個商品。
* **取消：** 傳入 `asyncio.Event` 並呼叫 `event.set()` 以優雅地停止串流。
* **高頻率：** tick 串流可能非常高頻 - 請確保你的處理夠有效率。
* **資源管理：** 用完後務必取消串流以釋放資源。
* **error 處理：** error 會以例外的形式拋出 - 以 try/except 包覆來處理 error。
* **UUID 處理：** 若未提供，終端機實例 UUID 會由伺服器自動產生。
  若要明確控制（例如在串流情境中），請於建構子傳入 `id_=uuid4()`。

---

## 🔗 使用範例

### 1) 監控 EURUSD 的即時 tick

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # 訂閱 EURUSD 的 tick
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("停止 tick 串流中...")

    finally:
        await account.channel.close()

# 執行
asyncio.run(monitor_ticks())
```

### 2) 監控多個商品並支援取消

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    # 建立取消事件
    cancel_event = asyncio.Event()

    # 30 秒後停止
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\n停止串流中...")

    try:
        # 啟動自動取消 task
        cancel_task = asyncio.create_task(auto_cancel())

        # 訂閱多個商品
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # 適用於 4 位數報價的商品

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) 追蹤 bid-ask 價差統計

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 統計資料儲存
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # 60 秒後停止
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # 印出統計資料
        print("\n=== 價差統計 ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  收到的 tick 數: {len(spread_list)}")
            print(f"  平均價差: {avg_spread * 10000:.1f} pips")
            print(f"  最小價差: {min_spread * 10000:.1f} pips")
            print(f"  最大價差: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) 價格警示系統

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 設定價格警示
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # 檢查是否突破上方門檻
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"已高於 {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # 檢查是否跌破下方門檻
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"已低於 {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # 若所有警示都已觸發則停止
            if len(triggered) == len(alerts) * 2:
                print("\n所有警示皆已觸發。停止中...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) 將即時 tick 記錄到 CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # 5 分鐘後停止
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # 開啟 CSV 檔
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # 寫入 CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"已記錄 {tick_count} 筆 tick...")
                    csvfile.flush()  # 寫入磁碟

        await stop_task
        print(f"\n總共記錄的 tick 數: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) 以 task 同時監控多個 tick

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """處理 EURUSD 的 tick"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 節流輸出

async def process_gbpusd_ticks(account):
    """處理 GBPUSD 的 tick"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # 節流輸出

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
        # 同時執行多個串流
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\n停止串流中...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另請參閱

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 取得目前 tick 快照（單次）
* [OnTrade](./on_trade.md) - 串流交易事件
* [OnPositionProfit](./on_position_profit.md) - 串流部位獲利更新
