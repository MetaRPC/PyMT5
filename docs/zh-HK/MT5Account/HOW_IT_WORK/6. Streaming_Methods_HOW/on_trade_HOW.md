## on_trade — 點樣運作

---

## 📌 總覽

`on_trade()` 係底層 streaming 方法，訂閱**帳戶所有交易事件**嘅即時 stream。

佢提供統一嘅變更 stream，涵蓋：

* 倉位
* 訂單
* 成交

方法唔會拆做唔同 stream，亦唔做業務邏輯，只**記錄交易狀態變咗**，解讀同反應完全留畀你。

呢個範例用 `on_trade()` 做**通用交易記錄器**，追蹤同顯示所有類型交易事件。

---

## 方法簽章

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

主要特性：

* 非同步 streaming（`async for`）
* 回傳帳戶交易事件 stream
* 倉位、訂單、成交合一
* 內建冇 timeout
* 可用 `cancellation_event` 或外部中斷停止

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
                print(f"\n--- Total events logged: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopping logger. Total events: {event_count}")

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

建立交易變更 stream 訂閱：

* 有任何交易事件伺服器就送更新
* stream 持續運作
* 每次迭代係**一批變更**，唔係單一事件

---

### 2️⃣ 事件容器 `event_data`

```python
event = trade_data.event_data
```

`event_data` 有按類型分組嘅變更清單：

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

每個 list 可以空或者有多個元素。

---

### 3️⃣ 按 list 處理事件

```python
for pos in event.new_positions:
```

一次交易更新可以包**多個同類型事件**。

所以要：

* 一律用迴圈處理
* 唔可以假設每次只得一個物件
* 高頻交易時程式先頂得順

---

### 4️⃣ 記錄事件事實

每個偵測到嘅事件：

* 記本地時間
* 計數器 +1
* 顯示事件類型同 index

記錄例子：

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ 事件計數器

```python
event_count += 1
```

計數器用嚟：

* 監控 stream 活躍度
* 除錯統計
* 定期輸出記錄器狀態

```python
if event_count % 10 == 0:
```

每 10 個事件出一次中間摘要。

---

### 6️⃣ 結束 stream

呢個範例當 stream 無限：

* 人手終止（`Ctrl+C`）
* 明確捕捉 `KeyboardInterrupt`
* 正確關閉連線

---

## 最終責任模型

**`on_trade()`**：

* 傳遞交易事件
* 倉位、訂單、成交合一
* 唔解讀變更
* 唔做交易決定

**你嘅程式碼**：

* 揀處理邊啲事件
* 做反應或記錄邏輯
* 管理 stream 生命週期

---

## 摘要

呢個範例說明統一交易事件 streaming 模式：

**訂閱 → 收交易事件 → 按類型分類 → 逐類處理**

重點：

* `on_trade()` 傳所有交易活動嘅統一 stream（倉位、訂單、成交）
* 每次更新可能同時有多種事件類型
* 你負責：
  * 遍歷事件 list（`new_positions`、`disappeared_positions` 等）
  * 分類事件類型
  * 按類型做業務邏輯
  * 記錄或對變更做反應

API 係全面嘅交易事件來源，所有處理同業務邏輯都喺用戶端。