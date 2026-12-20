## on_trade_transaction — 運作方式

---

## 📌 總覽

`on_trade_transaction()` 是一個底層串流方法，用於即時接收**原子性的交易 transaction**。

每一筆 transaction 反映**一個特定的交易動作或狀態轉換**，例如：

* 訂單的出現
* 訂單狀態的變更
* 執行
* 關閉

與彙整型的交易串流不同，此方法是為**稽核、偵錯以及還原完整事件歷史**所設計。

在此範例中，`on_trade_transaction()` 被用來**追蹤訂單的生命週期**，依 `order_ticket` 記錄其所有狀態。

---

## 方法簽章

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

主要特性：

* 非同步串流（`async for`）
* 回傳原子性的交易 transaction
* 不彙整事件
* 不儲存歷史
* 為交易程序的詳細分析所設計

---

## 🧩 程式碼範例 — 訂單生命週期追蹤器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> 狀態清單

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] 訂單 #{tx.order_ticket}：")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 狀態：{state['state']}，"
                          f"類型：{state['type']}，"
                          f"價格：{state['price']}")

    except KeyboardInterrupt:
        print("\n正在停止生命週期追蹤器...")
        print(f"\n已追蹤 {len(order_states)} 筆訂單")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 詳細說明

---

### 1️⃣ 訂閱交易 transaction 串流

```python
async for tx_data in account.on_trade_transaction():
```

建立對底層交易串流的訂閱：

* 伺服器送出每一筆交易 transaction
* 事件在發生時送達
* 串流不彙整或篩選資料

每一次迴圈迭代是**一個原子性事件**。

---

### 2️⃣ 擷取 transaction

```python
tx = tx_data.trade_transaction
```

`trade_transaction` 描述單一交易動作，並包含：

* 訂單識別碼（`order_ticket`）
* 目前的訂單狀態（`order_state`）
* 操作類型
* 價格與數量

這是交易歷史的最小單位。

---

### 3️⃣ 篩選訂單 transaction

```python
if tx.order_ticket > 0:
```

並非每一筆交易 transaction 都與訂單相關。

篩選讓你能夠：

* 排除服務性與不相關的事件
* 聚焦於訂單的生命週期
* 不將不同類型的交易實體混在一起

---

### 4️⃣ 初始化訂單歷史

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

在 `order_ticket` 首次出現時：

* 建立一筆新紀錄
* 開始收集狀態歷史
* 後續事件依序加入

---

### 5️⃣ 記錄訂單狀態

```python
order_states[tx.order_ticket].append({...})
```

每一筆 transaction 都被保存為一個生命週期步驟：

* 訂單狀態
* 操作類型
* 成交參數

`on_trade_transaction()` 方法不儲存歷史 — 這是使用者的職責。

---

### 6️⃣ 重建生命週期

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

在每個新事件上，完整地顯示訂單歷史：

* 可看出轉換的順序
* 便於分析訂單行為
* 對診斷與稽核很有用

這是一種診斷技巧，而非強制的模式。

---

### 7️⃣ 串流終止

在此範例中，串流無限期執行：

* 以手動方式終止（`Ctrl+C`）
* 捕捉 `KeyboardInterrupt`
* 正確地關閉連線

---

## 最終職責模型

**`on_trade_transaction()`**：

* 提供原子性的交易 transaction
* 反映交易程序的每一步
* 不彙整或解讀事件
* 不儲存歷史

**使用者程式碼**：

* 將 transaction 分組
* 重建生命週期
* 執行稽核與分析
* 建構診斷工具

---

## 摘要

此範例說明了 transaction 層級的 event sourcing 模式：

**訂閱 → 接收原子性事件 → 依實體分組 → 重建生命週期**

重點：

* `on_trade_transaction()` 提供原子性的交易事件，而非彙整的狀態
* 每個事件代表交易程序中的單一步驟
* 使用者程式碼負責：
  * 將事件分組（依 `order_ticket`）
  * 保持其順序
  * 重建更高層次的意義（訂單生命週期）

API 純粹作為事實的來源，而所有解讀、歷史建構與分析都完全保留在使用者端。
