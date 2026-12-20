## order_check — 運作方式

---

## 📌 總覽

此範例示範如何使用底層方法 `order_check()`，在實際將交易請求送往伺服器之前，**驗證該交易請求是否可執行**。

此方法用於*交易前驗證*階段，並回答一個關鍵問題：

> 「在目前條件下，伺服器現在會接受這樣的交易嗎？」

重點：`order_check()` **不開倉**，也**不變更帳戶狀態**。它純粹用於驗證。

---

## 方法簽章

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

重點：

* 此方法為非同步
* 接受一個幾乎完整的交易請求
* 在伺服器端執行驗證
* 不建立訂單，也不預留資金

---

## 🧩 程式碼範例 — 檢查多種數量

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("檢查 EURUSD BUY 的各種數量：")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"保證金：${result.mql_trade_check_result.margin:>10,.2f}，"
                f"可用：${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 詳細說明

---

### 1️⃣ 迭代各種潛在數量

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

此處使用者程式碼：

* 定義可能的部位大小
* 事先並不知道哪些是可接受的
* 使用 `order_check()` 作為驗證工具

---

### 2️⃣ 組出交易請求

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

重點：

* 請求結構與真實訂單相符
* 所有關鍵參數都已設定
* 這是*計畫中*的交易，而非實際交易

---

### 3️⃣ 伺服器端的訂單驗證

```python
result = await account.order_check(request)
```

在此階段，伺服器檢查：

* 參數正確性
* 資金是否充足
* broker 的交易限制
* 目前的市場條件
* 執行可能性（filling、deviation）

不會發生任何帳戶狀態變更。

---

### 4️⃣ 分析驗證結果

```python
result.mql_trade_check_result.returned_code
```

解讀：

* `0` — 訂單可執行
* 非零值 — 訂單將被拒絕

另外還會回傳：

* 計算出的保證金
* 交易後的可用保證金
* 說明拒絕原因的文字 comment

---

### 5️⃣ 找出可接受的數量範圍

透過迭代各種數量，使用者程式碼：

* 找出最大的可接受數量
* 看出從何處開始被拒絕
* 取得限制的確切原因

這是實際交易前的最後階段。

---

## 底層方法的作用

明確的職責邊界：

**`order_check()`**：

* 在伺服器上驗證交易請求
* 回傳技術性的驗證結果
* 不做出交易決策

**使用者程式碼**：

* 組出交易參數
* 迭代各種數量
* 解讀結果
* 決定是否送出訂單

---

## 摘要

此範例說明了交易前最後一個安全步驟：

> **檢查可執行性 → 分析結果 → 做出決策**

`order_check()` 方法是為嚴格的交易前驗證所設計，應在 **`order_send()` 之前**使用，尤其是在動態選取數量以及自動化交易時。
