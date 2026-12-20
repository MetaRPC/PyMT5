## on_symbol_tick — 運作方式

---

## 📌 總覽

`on_symbol_tick()` 是一個底層串流方法，設計用於為一個或多個商品**即時接收原始 tick 資料**。

此方法提供對每一個市場 tick（bid / ask）的存取，但**不執行任何計算，也不維護狀態**。所有衍生的指標、分析與交易邏輯都完全在使用者端實作。

在此範例中，tick 串流被用來在固定的時間週期內**收集 bid-ask spread 統計資料**。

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

* 非同步串流方法（`async for`）
* 回傳 tick 更新的串流
* 沒有內建的停止機制
* 生命週期完全由使用者控制

---

## 🧩 程式碼範例 — 追蹤 bid-ask spread 統計資料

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

        print("\n=== Spread 統計資料 ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}：")
            print(f"  收到的 tick 數：{len(values)}")
            print(f"  平均 spread：{avg_spread * 10000:.1f} pips")
            print(f"  最小 spread：{min(values) * 10000:.1f} pips")
            print(f"  最大 spread：{max(values) * 10000:.1f} pips")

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

建立一個結構來累積使用者資料：

* 鍵 — 交易商品名稱
* 值 — 已記錄的 spread 數值清單

`on_symbol_tick()` 方法**不彙整或儲存歷史**，因此所有統計資料都是手動收集的。

---

### 2️⃣ 串流生命週期管理

```python
cancel_event = asyncio.Event()
```

此串流沒有內建的終止機制。

串流的生命週期完全透過 `cancellation_event` 由使用者控制。

---

### 3️⃣ 以非同步計時器為基礎的終止

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

輔助協程：

* 與 tick 處理並行執行
* 等待指定的時間間隔
* 在不發生例外的情況下正確地終止串流

---

### 4️⃣ 訂閱 tick 串流

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

在此階段：

* 為指定的商品建立訂閱
* 伺服器開始送出 tick 更新
* 每一次迴圈迭代對應一個市場 tick

此方法回傳的是**事件串流**，而非市場狀態。

---

### 5️⃣ 使用者端的 tick 處理

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

這正是所有業務邏輯執行之處：

* 衍生數值的計算
* 資料彙整
* 分析準備

在此程序中，API 純粹作為資料來源。

---

### 6️⃣ 串流終止與後處理

在 `cancel_event` 被設定之後：

* 資料串流正確地終止
* 使用者程式碼進入分析階段
* 執行任何必要的計算

---

### 7️⃣ 後處理與統計輸出

```python
print("\n=== Spread 統計資料 ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}：")
    print(f"  收到的 tick 數：{len(values)}")
    print(f"  平均 spread：{avg_spread * 10000:.1f} pips")
    print(f"  最小 spread：{min(values) * 10000:.1f} pips")
    print(f"  最大 spread：{max(values) * 10000:.1f} pips")
```

在此階段，串流已經結束，程式碼**完全只處理累積的資料**。

此處執行以下事項：

* 迭代所有收到過 tick 的商品
* 分析所收集的 spread 數值
* 計算彙整的指標

---

#### 收到的 tick 數

```python
len(values)
```

顯示：

* 收到了多少個市場事件
* 實際的串流密度
* 對所選期間商品流動性的間接評估

---

#### 平均 spread

```python
avg_spread = sum(values) / len(values)
```

平均值在**串流結束後**計算：

* API 不提供現成的彙整值
* 計算在使用者端執行
* 公式可依任何需求修改

換算為 pips：

```python
avg_spread * 10000
```

— 這是一種使用者慣例，不屬於 API 的一部分。

---

#### 最小與最大 spread

```python
min(values)
max(values)
```

讓你能夠：

* 評估 spread 波動的範圍
* 找出極端值
* 比較不同商品的行為

---

## 最終職責模型

**`on_symbol_tick()`**：

* 提供原始的市場事件
* 不解讀資料
* 不管理生命週期
* 不儲存歷史

**使用者程式碼**：

* 管理訂閱
* 決定處理時長
* 計算指標
* 建構分析或策略

---

## 摘要

此範例說明了原始資料串流模式：

**訂閱 → 接收原始 tick → 累積資料 → 計算統計**

重點：

* `on_symbol_tick()` 提供原始的市場 tick（bid/ask），而非衍生指標
* 每個 tick 都是一個原子性的市場事件
* 使用者程式碼負責：
  * 儲存 tick 歷史
  * 計算衍生數值（spread、平均值、最小/最大值）
  * 決定串流的生命週期
  * 後處理累積的資料

API 純粹作為資料來源，而所有分析、彙整與解讀都完全保留在使用者端。
