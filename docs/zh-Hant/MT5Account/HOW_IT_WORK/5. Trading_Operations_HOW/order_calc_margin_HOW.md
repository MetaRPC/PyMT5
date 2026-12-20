## order_calc_margin — 運作方式

---

## 📌 總覽

此範例示範如何使用底層方法 `order_calc_margin()` 來**依指定風險估算可接受的部位大小**。

重點：在此範例中**不會執行任何交易操作**。此方法純粹用於計算 — 作為計算器，而非動作。

此範例的主要任務：

> 了解在不超過指定帳戶風險的情況下，可以開啟多大的部位數量。

---

## 方法簽章

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

重點：

* 此方法為非同步
* 不開倉
* 不預留資金
* 不變更帳戶狀態
* 只回傳計算出的保證金數值

---

## 🧩 程式碼範例 — 基於風險的部位大小計算

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """依風險百分比計算部位大小"""

    # 取得帳戶摘要資訊
    summary = await account.account_summary()

    # 以金額計的最大可接受風險
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol} 的基於風險部位大小計算：")
    print(f"  帳戶餘額：${summary.account_balance:,.2f}")
    print(f"  風險：{risk_percent}% = ${max_risk_amount:,.2f}\n")

    # 檢查數種可能的數量
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'數量':<10} {'保證金':<15} {'佔餘額百分比':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # 計算用價格
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 詳細說明

---

### 1️⃣ 取得帳戶餘額

```python
summary = await account.account_summary()
```

在此步驟中：

* 取得目前的帳戶餘額
* 它被用作風險計算的基準

這是來源資料，與交易無關。

---

### 2️⃣ 將風險從百分比換算成金額

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

範例：

* 餘額 = $10,000
* 風險 = 2%
* 可接受風險 = $200

這是**純粹的使用者業務邏輯**，不屬於 API 的一部分。

---

### 3️⃣ 組出假設性交易

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

需要理解的重點：

* 交易**不會被開啟**
* 參數僅用於計算
* `open_price` 可以是一個設定性的數值

此請求描述的是一個*計畫中*的操作，而非真實操作。

---

### 4️⃣ 計算所需保證金

```python
result = await account.order_calc_margin(request)
```

在此步驟中：

* 伺服器計算保證金
* 計入帳戶設定、商品與訂單類型
* 回傳單一一個數字 — `result.margin`

過程中不會變更任何帳戶狀態。

---

### 5️⃣ 與可接受風險比較

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

此處使用者程式碼：

* 將計算出的保證金與可接受風險比較
* 決定此數量是否可接受

API 不參與此步驟。

---

## 底層方法的作用

明確的職責邊界：

**`order_calc_margin()`**：

* 在伺服器端執行保證金計算
* 不開啟任何東西
* 不影響帳戶

**使用者程式碼**：

* 定義風險
* 選取數量
* 解讀結果
* 做出交易決策

---

## 摘要

此範例說明了一個安全且正確的模式：

> **規劃交易 → 計算保證金 → 評估風險 → 做出決策**

`order_calc_margin()` 方法正是為規劃階段所設計，應在**開倉之前**使用，而非之後。

它讓你能在不危及帳戶狀態的情況下做出有依據的決策。
