## order_check — 工作原理

---

## 📌 概述

本示例展示如何使用低级方法 `order_check()` 在将交易 request 实际发送到服务器前，**验证其是否可执行**。

此方法用于*交易前校验*阶段，回答一个关键问题：

> “在当前条件下，服务器现在会接受这笔交易吗？”

注意：`order_check()` **不会开仓**，也**不会更改账户状态**。它仅用于校验。

---

## 方法签名

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

要点：

* 此方法是异步的
* 接收一份几乎完整的交易 request
* 在服务器端进行校验
* 不会创建订单，也不会冻结资金

---

## 🧩 代码示例 — 检查多个交易量

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("检查 EURUSD BUY 的交易量：")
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
                f"[OK] {volume:>6.2f} 手 — "
                f"保证金： ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"可用保证金： ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} 手 — "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 详细说明

---

### 1️⃣ 遍历可能的交易量

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

此处由用户代码：

* 定义可能的仓位大小
* 事先并不知道哪些仓位大小可接受
* 使用 `order_check()` 进行校验

---

### 2️⃣ 构造交易 request

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

注意：

* request 结构与真实订单一致
* 设置所有关键参数
* 这是*计划中的*交易，并非实际交易

---

### 3️⃣ 在服务器端校验订单

```python
result = await account.order_check(request)
```

在此阶段，服务器会检查：

* 参数是否正确
* 资金是否充足
* 经纪商的交易限制
* 当前市场状况
* 订单是否可执行（成交方式、偏差）

账户状态不会发生变化。

---

### 4️⃣ 分析校验结果

```python
result.mql_trade_check_result.returned_code
```

解释结果：

* `0` — 订单可以执行
* 非零值 — 订单会被拒绝

此外还会返回：

* 计算出的保证金
* 交易后的可用保证金
* 说明拒绝原因的文本备注

---

### 5️⃣ 确定可接受的交易量范围

用户代码通过遍历不同交易量：

* 找到可接受的最大交易量
* 确定从哪个交易量开始被拒绝
* 获取限制的具体原因

这是实际交易前的最后一个阶段。

---

## 低级方法的职责

职责边界如下：

**`order_check()`**:

* 在服务器端校验交易 request
* 返回技术校验结果
* 不作出交易决策

**用户代码**：

* 构造交易参数
* 遍历不同交易量
* 解释结果
* 决定是否发送订单

---

## 总结

本示例展示了交易前最后一个安全步骤：

> **检查是否可执行 → 分析结果 → 作出决策**

`order_check()` 专为严格的交易前校验设计，应在 **`order_send()` 之前**调用，尤其适用于动态选择交易量和自动交易。
