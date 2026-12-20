## on_trade — 運作方式

---

## 📌 總覽

`on_trade()` 是一個底層串流方法，用於即時訂閱**所有帳戶交易事件**。

它提供一個統一的變化串流，涵蓋以下相關事項：

* 部位
* 訂單
* 成交

此方法不將事件分成不同的串流，也不執行業務邏輯。它只**記錄交易狀態變化的事實**，將解讀與反應完全保留在使用者端。

在此範例中，`on_trade()` 被用作一個**通用的交易記錄器**，追蹤並顯示所有類型的交易事件。

---

## 方法簽章

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

主要特性：

* 非同步串流方法（`async for`）
* 回傳帳戶交易事件的串流
* 結合部位、訂單與成交
* 沒有內建的逾時
* 可透過 `cancellation_event` 或外部中斷停止

---

## 🧩 程式碼範例 — 交易事件記錄器

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 已記錄的事件總數：{event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\n正在停止記錄器。事件總數：{event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 詳細說明

---

### 1️⃣ 訂閱交易事件

```python
async for trade_data in account.on_trade():
```

建立對交易變化串流的訂閱：

* 伺服器在任何交易事件上送出更新
* 串流持續運作
* 每次迭代是一**批變化**，而非單一事件

---

### 2️⃣ 事件容器 `event_data`

```python
event = trade_data.event_data
```

`event_data` 包含依類型分組的變化清單：

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

每個清單可以是空的，或包含多個元素。

---

### 3️⃣ 將事件當作清單處理

```python
for pos in event.new_positions:
```

單一一次交易更新可以包含**多個同類型的事件**。

因此：

* 處理一律透過迴圈進行
* 不能假設每次更新只有一個物件
* 程式對高度交易活動具有韌性

---

### 4️⃣ 記錄事件的事實

對於每個偵測到的事件：

* 記錄本機時間
* 事件計數器遞增
* 顯示事件類型及其索引

記錄範例：

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ 事件計數器

```python
event_count += 1
```

計數器用於：

* 監控串流活動
* 偵錯統計
* 定期輸出記錄器狀態

```python
if event_count % 10 == 0:
```

每 10 個事件，顯示一次中間摘要。

---

### 6️⃣ 串流終止

在此範例中，串流被視為無限的：

* 以手動方式終止（`Ctrl+C`）
* 明確地捕捉 `KeyboardInterrupt`
* 正確地關閉連線

---

## 最終職責模型

**`on_trade()`**：

* 提供交易事件
* 結合部位、訂單與成交
* 不解讀變化
* 不做出交易決策

**使用者程式碼**：

* 選擇要處理哪些事件
* 實作反應或記錄邏輯
* 管理串流的生命週期

---

## 摘要

此範例說明了統一的交易事件串流模式：

**訂閱 → 接收交易事件 → 依類型分類 → 處理每個類別**

重點：

* `on_trade()` 提供所有交易活動（部位、訂單、成交）的統一串流
* 每次更新可能同時包含多種事件類型
* 使用者程式碼負責：
  * 迭代事件清單（`new_positions`、`disappeared_positions` 等）
  * 分類事件類型
  * 為每種事件類型實作業務邏輯
  * 記錄或對變化做出反應

API 作為一個全面的交易事件來源，將部位、訂單與成交結合成單一串流，而所有事件處理與業務邏輯都完全保留在使用者端。
