## order_calc_margin — 點樣運作

---

## 📌 總覽

呢個範例示範點用底層方法 `order_calc_margin()` **按指定風險估可接受嘅倉位大小**。

重要：呢個範例**冇做交易操作**。方法只用嚟計數 — 好似計算機，唔係交易動作。

範例主要任務：

> 搞清楚喺唔超出指定帳戶風險下，可以開幾大手數。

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

* 非同步方法
* 唔開倉
* 唔預留資金
* 唔改帳戶狀態
* 只回傳計出嘅保證金數值

---

## 🧩 程式碼範例 — 按風險定倉位大小

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """按風險百分比計倉位大小"""

    # 攞帳戶摘要
    summary = await account.account_summary()

    # 可接受最大風險（金額）
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Risk-based position sizing for {symbol}:")
    print(f"  Account balance: ${summary.account_balance:,.2f}")
    print(f"  Risk: {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # 試幾個可能手數
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% of Balance':<15}")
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

### 1️⃣ 攞帳戶餘額

```python
summary = await account.account_summary()
```

呢步：

* 攞目前帳戶餘額
* 做風險計算嘅基礎

係來源資料，同交易無直接關係。

---

### 2️⃣ 將風險由百分比換成金額

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

例子：

* 餘額 = $10,000
* 風險 = 2%
* 可接受風險 = $200

呢個係**你嘅業務邏輯**，唔係 API 一部分。

---

### 3️⃣ 組假設交易

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

要明白：

* **冇開倉**
* 參數只用嚟計數
* `open_price` 可以係假設值

請求描述*計劃中*操作，唔係真交易。

---

### 4️⃣ 計所需保證金

```python
result = await account.order_calc_margin(request)
```

呢步：

* 伺服器計保證金
* 會計帳戶設定、品種、訂單類型
* 回傳一個數 — `result.margin`

帳戶狀態唔會變。

---

### 5️⃣ 同可接受風險比較

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

你嘅程式：

* 將計出保證金同可接受風險比
* 決定呢個手數 acceptable 唔 acceptable

API 唔參與呢步。

---

## 底層方法嘅角色

職責界線要清晰：

**`order_calc_margin()`**：

* 喺伺服器計保證金
* 唔開倉
* 唔影響帳戶

**你嘅程式碼**：

* 定風險
* 揀手數
* 解讀結果
* 做交易決定

---

## 摘要

呢個範例說明安全又正確嘅模式：

> **規劃交易 → 計保證金 → 評估風險 → 做決定**

`order_calc_margin()` 就係規劃階段用，應該喺**開倉之前**用，唔係之後。

可以唔冒帳戶狀態就做知情決定。