## on_symbol_tick — 點樣運作

---

## 📌 總覽

`on_symbol_tick()` 係底層 streaming 方法，用嚟為一個或多個品種接收**即時原始 tick 資料**。

方法提供每個市場 tick（bid / ask），但**唔做任何計算、唔維護狀態**。所有衍生指標、分析同交易邏輯都只在用戶端實現。

呢個範例用 tick stream **收集固定時段內嘅買賣價差統計**。

---

## 方法簽章

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

主要特性：

* 非同步 streaming（`async for`）
* 回傳 tick 更新 stream
* 內建冇停止機制
* 生命週期完全由你控制

---

## 🧩 程式碼範例 — 追蹤買賣價差統計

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread Statistics ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks received: {len(values)}")
            print(f"  Average spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min(values) * 10000:.1f} pips")
            print(f"  Max spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 詳細說明

---

### 1️⃣ 準備資料儲存

```python
spreads = defaultdict(list)
```

建立累積用戶資料嘅結構：

* key — 交易品種名
* value — 記錄落嚟嘅價差 list

`on_symbol_tick()` **唔聚合、唔儲歷史**，統計要自己收。

---

### 2️⃣ 管理 stream 生命週期

```python
cancel_event = asyncio.Event()
```

stream 內建冇終止機制。

生命週期完全靠你透過 `cancellation_event` 控制。

---

### 3️⃣ 用非同步計時器結束

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

helper coroutine：

* 同 tick 處理並行跑
* 等指定時間
* 唔靠例外正確結束 stream

---

### 4️⃣ 訂閱 tick stream

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

呢個階段：

* 為指定品種建立訂閱
* 伺服器開始送 tick 更新
* 每次迴圈對應一個市場 tick

方法回傳嘅係**事件 stream**，唔係市場狀態。

---

### 5️⃣ 用戶端處理 tick

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

業務邏輯喺呢度：

* 計衍生值
* 聚合資料
* 準備分析

API 喺過程入面純粹做資料來源。

---

### 6️⃣ stream 結束同後處理

`cancel_event` set 咗之後：

* 資料 stream 正確結束
* 你程式去做分析
* 做需要嘅計算

---

### 7️⃣ 後處理同輸出統計

```python
print("\n=== Spread Statistics ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks received: {len(values)}")
    print(f"  Average spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min spread: {min(values) * 10000:.1f} pips")
    print(f"  Max spread: {max(values) * 10000:.1f} pips")
```

呢個階段 stream 已經完，程式**只處理累積資料**。

會做：

* 遍歷收到 tick 嘅品種
* 分析收集嘅價差
* 計聚合指標

---

#### 收到 tick 數量

```python
len(values)
```

表示：

* 收到幾多市場事件
* stream 實際密度
* 間接評估所選時段品種流動性

---

#### 平均價差

```python
avg_spread = sum(values) / len(values)
```

stream 結束**之後**先計平均：

* API 唔提供現成聚合
* 計算喺用戶端
* 公式可按需要改

換算做 pips：

```python
avg_spread * 10000
```

— 係你嘅慣例，唔係 API 一部分。

---

#### 最小同最大價差

```python
min(values)
max(values)
```

可以：

* 評估價差波動範圍
* 搵極端值
* 比較唔同品種行為

---

## 最終責任模型

**`on_symbol_tick()`**：

* 傳遞原始市場事件
* 唔解讀資料
* 唔管理生命週期
* 唔儲歷史

**你嘅程式碼**：

* 管理訂閱
* 定處理時長
* 計指標
* 砌分析或策略

---

## 摘要

呢個範例說明原始資料 streaming 模式：

**訂閱 → 收原始 tick → 累積資料 → 計統計**

重點：

* `on_symbol_tick()` 傳原始市場 tick（bid/ask），唔係衍生指標
* 每個 tick 係原子市場事件
* 你負責：
  * 儲 tick 歷史
  * 計衍生值（價差、平均、最小／最大）
  * 定 stream 幾時停
  * 後處理累積資料

API 純粹做資料來源，所有分析、聚合同解讀都喺用戶端。