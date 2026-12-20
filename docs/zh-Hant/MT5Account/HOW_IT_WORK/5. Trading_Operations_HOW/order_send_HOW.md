## order_send — 運作方式

---

## 📌 總覽

此範例示範如何使用底層方法 `order_send()` 來**實際送出交易訂單**至伺服器，並處理結果與重試邏輯。

`order_send()` 方法是整個交易鏈的關鍵點：

* 在它之前執行計算與檢查
* 在它之後帳戶狀態可能改變

交易決策正是在此處轉化為行動。

---

## 方法簽章

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

重點：

* 此方法為非同步
* 執行一項真實的交易操作
* 將訂單送往伺服器
* 回傳執行結果

---

## 🧩 程式碼範例 — 帶重試邏輯的訂單

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Order with retry",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] 訂單在第 {attempt} 次嘗試時執行成功")
        print(f"成交：#{result.deal}，價格：{result.price}")
        break
    else:
        print(f"[FAILED] 代碼：{result.returned_code}")
        print(f"原因：{result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 詳細說明

---

### 1️⃣ 組出交易請求

```python
request = OrderSendRequest(...)
```

在此階段：

* 組出一個完整的交易訂單
* 指定所有必要的參數
* 此請求完整地描述了即將進行的交易

這與實際交易中所使用的物件相同。

---

### 2️⃣ 將訂單送往伺服器

```python
result = await account.order_send(request)
```

在每次呼叫時：

* 請求被送往交易伺服器
* 伺服器嘗試執行訂單
* 回傳執行結果

重點：沒有例外**並不代表成功**。

---

### 3️⃣ 檢查執行結果

```python
result.returned_code
```

回傳代碼決定操作的結果：

* `10009` — 訂單執行成功
* 任何其他值 — 遭到拒絕

另外，伺服器回傳：

* 成交編號（`deal`）
* 執行價格（`price`）
* 拒絕原因的文字說明

---

### 4️⃣ 重試邏輯

```python
for attempt in range(...)
```

重試邏輯**完全在使用者程式碼中**實作：

* API 不會自動重試
* 由使用者決定要嘗試幾次
* 在各次嘗試之間維持一個暫停

這讓程式能適應不斷變化的市場條件。

---

### 5️⃣ 迴圈結束

此迴圈在下列情況終止：

* 訂單執行成功時
* 或在用盡所有嘗試之後

無論哪種情況，使用者程式碼都能確切知道操作的結果。

---

## 底層方法的作用

明確的職責邊界：

**`order_send()`**：

* 送出交易訂單
* 嘗試在伺服器上執行
* 回傳技術性結果
* 不保證成功
* 不重試嘗試

**使用者程式碼**：

* 組出交易決策
* 定義重試策略
* 分析結果
* 管理重複送出的風險

---

## 摘要

`order_send()` 方法是交易鏈的最後一步：

> **計算 → 驗證 → 送出 → 結果**

正確的使用一律意味著：

* 檢查 `returned_code`
* 處理拒絕
* 有意識地管理重試嘗試

此做法讓交易系統在真實市場條件下穩健且可預測。
