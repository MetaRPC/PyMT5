## on_trade_transaction — 點樣運作

---

## 📌 總覽

`on_trade_transaction()` 係底層 streaming 方法，用嚟即時接收**原子級交易事務**。

每筆事務反映**一次具體交易動作或狀態轉換**，例如：

* 訂單出現
* 訂單狀態改變
* 成交
* 平倉

同聚合式交易 stream 唔同，呢個方法面向**稽核、除錯同修復完整事件歷史**。

呢個範例用 `on_trade_transaction()` **追蹤訂單生命週期**，按 `order_ticket` 記錄所有狀態。

---

## 方法簽章

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

主要特性：

* 非同步 stream（`async for`）
* 回傳原子級交易事務
* 唔聚合事件
* 唔儲歷史
* 用嚟細緻分析交易流程

---

## 🧩 程式碼範例 — 訂單生命週期追蹤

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

    order_states = {}  # order_ticket -> list of states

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

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopping lifecycle tracker...")
        print(f"\nTracked {len(order_states)} orders")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 詳細說明

---

### 1️⃣ 訂閱交易事務 stream

```python
async for tx_data in account.on_trade_transaction():
```

建立底層交易 stream 訂閱：

* 伺服器送每筆交易事務
* 事件隨發生到達
* stream 唔聚合、唔過濾資料

每次迴圈迭代係**一個原子事件**。

---

### 2️⃣ 抽出事務

```python
tx = tx_data.trade_transaction
```

`trade_transaction` 描述單一交易動作，包含：

* 訂單識別（`order_ticket`）
* 目前訂單狀態（`order_state`）
* 操作類型
* 價格同數量

係交易歷史嘅最小單位。

---

### 3️⃣ 過濾訂單相關事務

```python
if tx.order_ticket > 0:
```

唔係每筆交易事務都同訂單有關。

過濾可以：

* 排除服務性、無關事件
* 專注訂單生命週期
* 唔同類型交易實體唔好撈亂

---

### 4️⃣ 初始化訂單歷史

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` 第一次出現：

* 建新記錄
* 開始收集狀態歷史
* 之後事件按序加入

---

### 5️⃣ 記錄訂單狀態

```python
order_states[tx.order_ticket].append({...})
```

每筆事務存成生命週期一步：

* 訂單狀態
* 操作類型
* 成交參數

`on_trade_transaction()` 唔儲歷史 — 呢個係你負責。

---

### 6️⃣ 重建生命週期

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

每次新事件都完整顯示訂單歷史：

* 睇到轉換順序
* 方便分析訂單行為
* 適合診斷同稽核

呢個係診斷技巧，唔係強制模式。

---

### 7️⃣ 結束 stream

呢個範例 stream 無限跑：

* 人手終止（`Ctrl+C`）
* 捕捉 `KeyboardInterrupt`
* 正確關閉連線

---

## 最終責任模型

**`on_trade_transaction()`**：

* 傳遞原子級交易事務
* 反映交易流程每一步
* 唔聚合、唔解讀事件
* 唔儲歷史

**你嘅程式碼**：

* 分組事務
* 重建生命週期
* 做稽核同分析
* 砌診斷工具

---

## 摘要

呢個範例說明事務級事件溯源模式：

**訂閱 → 收原子事件 → 按實體分組 → 重建生命週期**

重點：

* `on_trade_transaction()` 傳原子交易事件，唔係聚合狀態
* 每個事件代表交易流程一步
* 你負責：
  * 按 `order_ticket` 分組
  * 保持次序
  * 砌高層意義（訂單生命週期）

API 純粹提供事實，所有解讀、歷史同修復都喺用戶端。