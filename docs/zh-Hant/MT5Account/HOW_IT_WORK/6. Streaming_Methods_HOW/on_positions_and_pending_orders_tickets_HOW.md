## on_positions_and_pending_orders_tickets — 運作方式

---

## 📌 總覽

此範例示範串流底層方法 `on_positions_and_pending_orders_tickets()` 的**完整使用情境**，用於追蹤帳戶交易狀態的變化，並將這些變化轉化為使用者定義的事件。

此範例的核心概念：

> 伺服器**不會回報究竟發生了什麼事** — 它只回傳目前的狀態。
> 所有解讀都在用戶端執行。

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

## 🧩 程式碼範例 — 將 ticket 變化記錄到檔案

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

## 🟢 詳細逐步說明

---

### 1️⃣ 使用者狀態初始化

```python
prev_positions = set()
prev_orders = set()
```

使用者程式碼預先建立**本機狀態**，用於比較之用。

此 API 方法**不儲存歷史**，也不知道先前的呼叫。

---

### 2️⃣ 開啟記錄檔

```python
with open('ticket_changes.log', 'w') as logfile:
```

這純粹是使用者的職責：

* 檔案格式
* 儲存方式
* 寫入策略

API 不參與此事。

---

### 3️⃣ 訂閱串流更新

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

在此階段：

* 建立一個長壽命的串流
* 伺服器定期送出**完整快照**
* 迴圈持續直到取消

---

### 4️⃣ 接收目前快照

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

每次更新包含：

* 完整的部位 ticket IDs 清單
* 完整的掛單 ticket IDs 清單

這是**狀態**，而非事件。

---

### 5️⃣ 使用者 diff 邏輯

```python
current_positions - prev_positions
prev_positions - current_positions
```

這正是使用者關鍵工作所在：

* 判斷哪些出現了
* 判斷哪些消失了

API **刻意**不為使用者做這件事。

---

### 6️⃣ 將 diff 解讀為事件

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

在此階段使用者：

* 賦予變化意義
* 引入自訂的事件類型
* 決定哪些被視為重要

---

### 7️⃣ 記錄結果

```python
logfile.write(...)
logfile.flush()
```

處理結果：

* 被保存
* 可以傳遞下去
* 可用於稽核

---

### 8️⃣ 更新基準狀態

```python
prev_positions = current_positions
prev_orders = current_orders
```

這結束了處理迴圈，並讓程式準備好迎接下一個快照。

---

## 底層方法的作用

**`on_positions_and_pending_orders_tickets()`**：

* 回傳 ticket IDs 的目前狀態
* 不分析變化
* 不分類事件

**使用者邏輯**：

* 儲存狀態
* 計算 diff
* 解讀事件
* 決定要如何處理它們

---

## 摘要

此方法是建構**以狀態為基礎的邏輯**的基礎：

* 記錄器
* 稽核
* 告警
* 外部系統同步

它刻意保持為底層，並將所有語意交付給使用者。
