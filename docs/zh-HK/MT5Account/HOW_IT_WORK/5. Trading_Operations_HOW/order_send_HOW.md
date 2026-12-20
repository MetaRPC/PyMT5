## order_send — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層方法 `order_send()` **真正送交易訂單去伺服器**，連同結果處理同重試邏輯。

`order_send()` 係成條交易鏈嘅關鍵：

* 之前會做計算同檢查
* 之後帳戶狀態可能會變

交易決定喺呢度變成實際行動。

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

* 非同步方法
* 執行真實交易操作
* 將訂單送去伺服器
* 回傳執行結果

---

## 🧩 程式碼範例 — 帶重試邏輯嘅訂單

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
        print(f"[SUCCESS] Order executed on attempt {attempt}")
        print(f"Deal: #{result.deal}, Price: {result.price}")
        break
    else:
        print(f"[FAILED] Code: {result.returned_code}")
        print(f"Reason: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 詳細說明

---

### 1️⃣ 組成交易請求

```python
request = OrderSendRequest(...)
```

呢個階段：

* 組成完整交易訂單
* 填晒必填參數
* 請求完整描述將來嘅交易

同實際交易用嘅係同一個物件。

---

### 2️⃣ 送訂單去伺服器

```python
result = await account.order_send(request)
```

每次呼叫：

* 請求送去交易伺服器
* 伺服器嘗試執行訂單
* 回傳執行結果

重要：冇拋例外**唔代表成功**。

---

### 3️⃣ 檢查執行結果

```python
result.returned_code
```

回傳碼決定操作結果：

* `10009` — 訂單成功執行
* 其他 — 拒絕

伺服器仲會回傳：

* 成交編號（`deal`）
* 執行價（`price`）
* 拒絕原因文字說明

---

### 4️⃣ 重試邏輯

```python
for attempt in range(...)
```

重試邏輯**完全喺你嘅程式碼**：

* API 唔會自動重試
* 你決定試幾多次
* 每次嘗試之間留暫停

咁可以適應變緊嘅市況。

---

### 5️⃣ 迴圈結束

迴圈會喺：

* 訂單成功執行，或者
* 用晒所有嘗試

兩種情況你都知道操作結果。

---

## 底層方法嘅角色

職責界線要清晰：

**`order_send()`**：

* 送交易訂單
* 嘗試喺伺服器執行
* 回傳技術結果
* 唔保證成功
* 唔會自動重試

**你嘅程式碼**：

* 組成交易決定
* 定重試策略
* 分析結果
* 管理重複送出嘅風險

---

## 摘要

`order_send()` 係交易鏈最後一步：

> **計算 → 驗證 → 送出 → 結果**

正確用法一定包括：

* 檢查 `returned_code`
* 處理拒絕
* 有意識咁管理重試

咁交易系統喺真實市況先會穩陣又可控。