## order_send — 工作原理

---

## 📌 概述

本示例展示如何使用低级方法 `order_send()` 向服务器**实际发送交易订单**，并处理结果和重试逻辑。

`order_send()` 是整个交易流程中的关键一步：

* 计算和检查都在调用它之前完成
* 调用后账户状态可能发生变化

交易决策在此转化为实际操作。

---

## 方法签名

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

要点：

* 此方法是异步的
* 执行实际交易操作
* 向服务器发送订单
* 返回执行结果

---

## 🧩 代码示例 — 带重试逻辑的订单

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
        print(f"[SUCCESS] 订单在第 {attempt} 次尝试时执行成功")
        print(f"成交：#{result.deal}，价格：{result.price}")
        break
    else:
        print(f"[FAILED] 代码：{result.returned_code}")
        print(f"原因：{result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 详细说明

---

### 1️⃣ 构造交易 request

```python
request = OrderSendRequest(...)
```

在此阶段：

* 构造完整的交易订单
* 指定所有必要参数
* request 完整描述了计划执行的交易

实际交易时也会使用同一个对象。

---

### 2️⃣ 向服务器发送订单

```python
result = await account.order_send(request)
```

每次调用时：

* 将 request 发送到交易服务器
* 服务器尝试执行订单
* 返回执行结果

注意：没有异常**并不代表操作成功**。

---

### 3️⃣ 检查执行结果

```python
result.returned_code
```

返回码决定操作结果：

* `10009` — 订单执行成功
* 其他任何值 — 操作被拒绝

此外，服务器还会返回：

* 成交编号（`deal`）
* 成交价格（`price`）
* 描述拒绝原因的文本

---

### 4️⃣ 重试逻辑

```python
for attempt in range(...)
```

重试逻辑**完全由用户代码实现**：

* API 不会自动重试
* 由用户决定尝试次数
* 每次尝试之间会暂停一段时间

这样可以适应不断变化的市场状况。

---

### 5️⃣ 循环结束

出现以下情况时循环结束：

* 订单成功执行时
* 或达到最大尝试次数后

无论哪种情况，用户代码都能明确获知操作结果。

---

## 低级方法的职责

职责边界如下：

**`order_send()`**:

* 发送交易订单
* 尝试在服务器端执行
* 返回技术结果
* 不保证执行成功
* 不会自动重试

**用户代码**：

* 形成交易决策
* 定义重试策略
* 分析结果
* 管理重复提交带来的风险

---

## 总结

`order_send()` 是交易流程的最后一步：

> **计算 → 校验 → 发送 → 结果**

正确使用时，始终需要：

* 检查 `returned_code`
* 处理被拒绝的情况
* 谨慎管理重试次数

这种做法能让交易系统在真实市场环境中更加稳健、可预测。
