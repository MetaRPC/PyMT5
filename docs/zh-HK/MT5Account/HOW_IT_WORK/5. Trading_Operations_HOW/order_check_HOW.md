## order_check — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層方法 `order_check()` **喺真正送出之前驗證交易請求可唔可以執行**。

方法用喺*交易前驗證*階段，回答一個關鍵問題：

> 「而家喺目前條件下，伺服器會唔會接受呢筆交易？」

重要：`order_check()` **唔會開倉**，**唔會改帳戶狀態**，只用嚟驗證。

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

* 非同步方法
* 接受幾乎完整嘅交易請求
* 喺伺服器做驗證
* 唔會建單、唔會預留資金

---

## 🧩 程式碼範例 — 檢查多個手數

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Checking volumes for EURUSD BUY:")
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
                f"Margin: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}"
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

### 1️⃣ 遍歷可能手數

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

你嘅程式：

* 定可能嘅倉位大小
* 事先唔知邊個 acceptable
* 用 `order_check()` 做驗證工具

---

### 2️⃣ 組交易請求

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

重要：

* 請求結構同真單一樣
* 關鍵參數都設好
* 呢個係*計劃中*嘅交易，唔係實際交易

---

### 3️⃣ 伺服器端驗證

```python
result = await account.order_check(request)
```

伺服器會檢查：

* 參數啱唔啱
* 資金夠唔夠
* 經紀商交易限制
* 目前市況
* 可唔可以成交（filling、deviation）

帳戶狀態唔會變。

---

### 4️⃣ 分析驗證結果

```python
result.mql_trade_check_result.returned_code
```

解讀：

* `0` — 可以執行
* 非零 — 會被拒

另外會回傳：

* 計出嘅保證金
* 交易後可用保證金
* 解釋拒絕原因嘅註解

---

### 5️⃣ 搵可接受手數範圍

遍歷手數之後，你嘅程式可以：

* 搵最大可接受手數
* 睇幾時開始拒絕
* 攞到限制嘅具體原因

呢個係真正落單前最後一步。

---

## 底層方法嘅角色

職責界線要清晰：

**`order_check()`**：

* 喺伺服器驗證交易請求
* 回傳技術驗證結果
* 唔替你做交易決定

**你嘅程式碼**：

* 組交易參數
* 遍歷手數
* 解讀結果
* 決定要不要 `order_send()`

---

## 摘要

呢個範例說明落單前最後一道安全關：

> **檢查可執行性 → 分析結果 → 做決定**

`order_check()` 專做嚴格嘅交易前驗證，應該喺 **`order_send()` 之前**用，尤其動態揀手數同自動交易嘅時候。