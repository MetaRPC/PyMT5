## on_position_profit — 運作方式

---

## 📌 總覽

此範例示範如何使用底層串流方法 `on_position_profit()` 來**即時對未平倉部位的獲利變化做出反應**，並在符合指定條件時執行自動的交易動作。

在此情況下，實作了一個邏輯性的 take-profit：

> 若部位獲利達到指定數值 — 則自動關閉該部位。

重點：這**不是伺服器端的 TP**，而是建構於更新串流之上的使用者邏輯。

---

## 方法簽章

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

重點：

* 此方法為非同步串流方法（`async for`）
* 隨時間運作，而非一次性呼叫
* 回傳**更新**，而非完整的狀態快照
* 不做出交易決策

---

## 🧩 程式碼範例 — 達到獲利目標時自動 take-profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] 部位 #{pos.ticket} 已關閉")
            else:
                print(f"[FAILED] 代碼：{result.returned_code}")
                print(f"說明：{result.returned_code_description}")
```

---

## 🟢 詳細說明

---

### 1️⃣ 訂閱獲利更新串流

```python
async for update in account.on_position_profit(...):
```

在此階段：

* 建立對獲利更新的訂閱
* 伺服器定期送出資料
* 迴圈持續執行直到被明確停止

這是一個**串流**，而非一般請求。

---

### 2️⃣ 更新間隔

```python
interval_ms=500
```

此參數設定：

* 伺服器輪詢頻率
* 新鮮度與負載之間的平衡

此方法不是「在市場事件發生時」運作，而是以指定的間隔運作。

---

### 3️⃣ 篩選空白更新

```python
ignore_empty=True
```

啟用時：

* 跳過沒有變化的框架
* 使用者程式碼只接收有意義的事件

這簡化了處理並減少雜訊。

---

### 4️⃣ 只處理有變化的部位

```python
for pos in update.updated_positions:
```

重點：

* 並非每次更新都包含所有部位
* 只有那些獲利有變化的部位
* 這是一種典型的事件驅動模式

---

### 5️⃣ 檢查使用者條件

```python
if pos.profit >= target_profit:
```

此處執行**使用者業務邏輯**：

* API 並不知道目標獲利是什麼
* API 不比較數值
* API 只回報事實

---

### 6️⃣ 啟動交易動作

```python
result = await account.order_close(close_req)
```

當條件符合時：

* 送出一個部位關閉指令
* 帳戶狀態可能改變
* 執行一項真實的交易操作

---

### 7️⃣ 檢查關閉結果

```python
if result.returned_code == 10009:
```

即使是自動關閉：

* 預設也不會被視為成功
* 需要驗證結果（代碼 10009 = 成功執行）
* 可能被伺服器拒絕

---

## 底層方法的作用

明確的職責邊界：

**`on_position_profit()`**：

* 提供獲利更新串流
* 不做出決策
* 不關閉部位

**`order_close()`**：

* 執行交易動作
* 嘗試關閉部位
* 回傳結果

**使用者程式碼**：

* 設定目標獲利
* 做出關閉決策
* 將事件與動作串接起來

---

## 架構模式

此範例說明了一個基本的模式：

> **串流 → 條件 → 動作**

或以交易策略術語來說：

> **觀察 → 觸發 → 執行**

---

## 摘要

`on_position_profit()` 方法是為**反應式的部位狀態控管**所設計。

它讓你能建構自訂的管理策略：

* take-profit
* trailing 邏輯
* 基於風險的出場

同時嚴格地僅作為底層的資料來源，而非決策機制。
