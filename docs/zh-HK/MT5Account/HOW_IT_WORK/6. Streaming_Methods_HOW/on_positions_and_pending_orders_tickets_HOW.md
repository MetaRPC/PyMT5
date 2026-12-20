## on_positions_and_pending_orders_tickets — 點樣運作

---

## 📌 總覽

呢個範例示範 streaming 底層方法 `on_positions_and_pending_orders_tickets()` 嘅**完整使用場景**：追蹤帳戶交易狀態變化，再將變化轉成你自定義嘅事件。

範例核心思想：

> 伺服器**唔會話你知具體發生咗咩** — 只回傳目前狀態。
> 所有解讀都喺客戶端做。

---

## 方法簽章

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 程式碼範例 — ticket 變更寫入記錄檔

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 逐步詳細說明

---

### 1️⃣ 初始化用戶狀態

```python
prev_positions = set()
prev_orders = set()
```

你嘅程式事先建立**本地狀態**做比較。

API **唔儲歷史**，亦唔知上一次係咩。

---

### 2️⃣ 開啟記錄檔

```python
with open('ticket_changes.log', 'w') as logfile:
```

純粹你負責：

* 檔案格式
* 儲存方式
* 寫入策略

API 唔參與。

---

### 3️⃣ 訂閱 streaming 更新

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

呢個階段：

* 建立長期 stream
* 伺服器定期送**完整快照**
* 迴圈跑到取消為止

---

### 4️⃣ 接收目前快照

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

每次更新包含：

* 倉位 ticket 完整 list
* 掛單 ticket 完整 list

呢個係**狀態**，唔係事件。

---

### 5️⃣ 用戶端 diff 邏輯

```python
current_positions - prev_positions
prev_positions - current_positions
```

關鍵工作喺呢度：

* 搵新出現嘅
* 搵消失咗嘅

API **刻意**唔替你做工。

---

### 6️⃣ 將 diff 解讀成事件

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

你呢步：

* 俾變化意思
* 引入自定義事件類型
* 決定咩算重要

---

### 7️⃣ 記錄結果

```python
logfile.write(...)
logfile.flush()
```

處理結果：

* 可以保存
* 可以再傳遞
* 可以做稽核

---

### 8️⃣ 更新基準狀態

```python
prev_positions = current_positions
prev_orders = current_orders
```

收尾處理迴圈，準備下一個快照。

---

## 底層方法嘅角色

**`on_positions_and_pending_orders_tickets()`**：

* 回傳目前 ticket ID 狀態
* 唔分析變化
* 唔分類事件

**你嘅邏輯**：

* 儲狀態
* 計 diff
* 解讀事件
* 決定點處理

---

## 摘要

呢個方法係砌**基於狀態嘅邏輯**嘅基礎：

* 記錄器
* 稽核
* 警示
* 同步外部系統

佢刻意保持低層，把所有語義交畀用戶。