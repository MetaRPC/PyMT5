## order_calc_margin — 工作原理

---

## 📌 概述

本示例展示如何使用低级方法 `order_calc_margin()` 根据指定风险**估算可接受的仓位大小**。

注意：本示例**不会执行任何交易操作**。此方法仅用于计算，相当于计算器，而不是执行操作。

本示例的主要目标：

> 了解在不超过指定账户风险的情况下可以开多大的仓位。

---

## 方法签名

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

要点：

* 此方法是异步的
* 不会开仓
* 不会冻结资金
* 不会更改账户状态
* 只返回计算出的保证金数值

---

## 🧩 代码示例 — 根据风险确定仓位大小

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """根据风险百分比计算仓位大小"""

    # 获取账户摘要信息
    summary = await account.account_summary()

    # 以金额表示的最大可接受风险
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"{symbol} 的风险仓位计算：")
    print(f"  账户余额： ${summary.account_balance:,.2f}")
    print(f"  风险：{risk_percent}% = ${max_risk_amount:,.2f}\n")

    # 检查几种可能的仓位大小
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'交易量':<10} {'保证金':<15} {'占余额比例':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # 计算得到的价格
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[OVER]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 详细说明

---

### 1️⃣ 获取账户余额

```python
summary = await account.account_summary()
```

在此步骤中：

* 获取当前账户余额
* 将其作为风险计算的基准

这是基础数据，与交易操作无关。

---

### 2️⃣ 将风险百分比换算为金额

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

例如：

* 余额 = $10,000
* 风险 = 2%
* 可接受风险 = $200

这完全属于**用户业务逻辑**，与 API 无关。

---

### 3️⃣ 构造假设交易

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

需要理解以下几点：

* **不会开立交易**
* 这些参数仅用于计算
* `open_price` 可以是一个假设值

此 request 描述的是一项的是一项*计划中的*操作，而不是实际操作。

---

### 4️⃣ 计算所需保证金

```python
result = await account.order_calc_margin(request)
```

在此步骤中：

* 服务器计算保证金
* 计算时会考虑账户设置、品种和订单类型
* 返回一个数值 — `result.margin`

此过程中不会更改账户状态。

---

### 5️⃣ 与可接受风险比较

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

此处由用户代码：

* 将计算出的保证金与可接受风险进行比较
* 判断该仓位大小是否可接受

API 不参与这一步。

---

## 低级方法的职责

职责边界如下：

**`order_calc_margin()`**:

* 在服务器端计算保证金
* 不会执行开仓
* 不会影响账户

**用户代码**：

* 定义风险
* 选择仓位大小
* 解释结果
* 作出交易决策

---

## 总结

本示例展示了一种安全且正确的流程：

> **规划交易 → 计算保证金 → 评估风险 → 作出决策**

`order_calc_margin()` 正是用于规划阶段，应在**开仓之前**使用，而不是事后使用。

它可以帮助你在不影响账户状态的情况下作出有依据的决策。
