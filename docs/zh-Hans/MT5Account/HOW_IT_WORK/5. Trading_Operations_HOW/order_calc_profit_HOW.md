## order_calc_profit — 工作原理

---

## 📌 概述

本示例展示如何使用低级方法 `order_calc_profit()` 在执行交易前**计算潜在盈亏**。

注意：本示例**不会执行任何交易操作**。此方法仅用于计算，相当于计算器，而不是执行操作。

本示例的主要目标：

> 计算风险回报比，以便在开仓前评估交易是否可行。

---

## 方法签名

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

要点：

* 此方法是异步的
* 不会开仓
* 不会冻结资金
* 不会更改账户状态
* 只返回计算出的盈亏数值

---

## 🧩 代码示例 — Risk/Reward 计算

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL 为 50 pips
        take_profit = 1.10100  # TP 为 100 pips

        # 计算潜在亏损（触发 SL）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 计算潜在盈利（触发 TP）
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  入场价： {entry}")
        print(f"  SL：{stop_loss}（风险：${risk:.2f}）")
        print(f"  TP：{take_profit}（回报：${reward:.2f}）")
        print(f"  风险回报比：1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 详细说明

---

### 1️⃣ 连接和初始化

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

在此步骤中：

* 使用连接凭据创建 MT5Account 实例
* 通过 gRPC 建立与 MetaTrader 5 终端的连接
* 初始化时指定基础图表品种

这是执行任何操作前都需要进行的标准连接流程。

---

### 2️⃣ 定义交易参数

```python
entry = 1.10000
stop_loss = 1.09950  # SL 为 50 pips
take_profit = 1.10100  # TP 为 100 pips
```

这里：

* 定义入场价格（计划开仓价）
* 将 止损 设在入场价下方 50 pips 处
* 将 止盈 设在入场价上方 100 pips 处

这些是用于规划的**假设值**，此时尚未开仓。

---

### 3️⃣ 计算潜在亏损（风险）

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

需要理解以下几点：

* **不会开立交易**
* 计算触发 止损 时可能发生的结果
* `open_price=entry` 和 `close_price=stop_loss` 用于模拟最坏情形
* 由于亏损结果为负值，因此使用 `abs()`

此 request 描述的是一项的是一项*计划中的*操作，而不是实际操作。

---

### 4️⃣ 计算潜在盈利（回报）

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

在此步骤中：

* 服务器计算触发 止盈 时的盈利
* 交易参数保持相同（品种、交易量、订单类型）
* 只有 `close_price` 不同，此处设置为 止盈 价位
* 结果为正值，表示潜在盈利

此过程中不会更改账户状态。

---

### 5️⃣ 计算风险回报比

```python
rr_ratio = reward / risk
```

此处由用户代码：

* 用潜在回报除以潜在风险
* 得到风险回报比
* 例如，若回报为 $100、风险为 $50，则 R:R = 2.0（或 1:2）

API 不参与这一步，这完全属于业务逻辑。

---

### 6️⃣ 显示结果

```python
print(f"[RISK/REWARD ANALYSIS]")
print(f"  入场价： {entry}")
print(f"  SL：{stop_loss}（风险：${risk:.2f}）")
print(f"  TP：{take_profit}（回报：${reward:.2f}）")
print(f"  风险回报比：1:{rr_ratio:.2f}")
```

输出示例：

```
[RISK/REWARD ANALYSIS]
  入场价： 1.1
  SL: 1.0995 (Risk: $50.00)
  TP: 1.101 (Reward: $100.00)
  R:R Ratio: 1:2.00
```

这表示每承担 $1 风险，可能获得 $2 回报，即较有利的 1:2 风险回报比。

---

## 低级方法的职责

职责边界如下：

**`order_calc_profit()`**:

* 在服务器端计算盈亏
* 考虑品种属性、手数和价格变动
* 不会执行开仓
* 不会影响账户

**用户代码**：

* 定义入场价、止损和止盈 价位
* 分别计算风险和回报
* 解释结果
* 根据风险回报比作出交易决策

---

## 总结

本示例展示了一种专业的交易流程：

> **规划交易 → 计算风险 → 计算回报 → 评估比例 → 作出决策**

`order_calc_profit()` 正是用于规划阶段，应在**开仓之前**使用，而不是事后使用。

它可以帮助你在不影响账户状态的情况下作出有依据的决策。

**常见用途：**

* 入场前计算风险回报比
* 判断交易方案是否符合交易规则（例如最低 1:2 R:R）
* 计算不同手数对应的 点值
* 比较不同品种的盈利能力
* 根据预期盈亏规划退出策略
