## order_modify — 工作原理

---

## 📌 概述

本示例展示如何使用低级方法 `order_modify()` **修改现有订单的参数**，具体来说是**更改挂单的入场价格**。

需要理解以下几点：

* 订单**已经存在**
* 订单有自己的 `ticket`
* 此方法**不会创建新订单**
* 此方法**不会开仓**

当需要根据当前市场状况调整已下达的订单时，可以使用此方法。

---

## 方法签名

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

要点：

* 此方法是异步的
* 执行实际交易操作
* 根据 `ticket` 操作现有订单
* **只修改明确指定的参数**

---

## 🧩 代码示例 — 修改挂单价格

```python
# 获取当前交易品种价格
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# 计算新价格（低于市场价格 15 pips）
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# 构造订单修改 request
request = OrderModifyRequest(
    ticket=789012,      # 现有挂单的 ticket
    stop_loss=0,        # SL 保持不变
    take_profit=0,      # TP 保持不变
    price=new_price     # 新的入场价格
)

result = await account.order_modify(request)
```

---

## 🟢 详细说明

---

### 1️⃣ 获取当前市场价格

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

在此步骤中：

* 请求该品种最近的 tick
* 使用当前 Bid 价格
* API 只返回市场数据，不包含交易逻辑

以此价格为基础计算新的订单价格。

---

### 2️⃣ 计算挂单的新价格

```python
new_price = current_bid - (15 * pip_size)
```

这是用户侧的交易逻辑：

* 将订单价格下移至当前价格下方
* 这是 BUY LIMIT 的典型用法
* 由策略设置下移幅度（15 pips）

API 不参与这一步。

---

### 3️⃣ 构造 OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

要点：

* `ticket` — 要修改的订单标识符
* **只更改 `price` 参数**
* 明确将 SL 和 TP 参数设为不变

`order_modify()` 不会自行作出假设，也不会更改未传入的参数。

---

### 4️⃣ 发送修改指令

```python
result = await account.order_modify(request)
```

在此阶段：

* 向服务器发送交易指令
* 服务器检查新价格是否有效
* 同时考虑经纪商限制和交易规则

订单要么修改成功，要么操作被拒绝。

---

### 5️⃣ 操作结果

response 包含：

* 操作执行码
* 结果描述
* 更新后的订单信息

用户代码**必须检查**结果。

---

## 低级方法的职责

职责边界如下：

**`order_modify()`**:

* 接收订单修改 request
* 尝试在服务器端应用更改
* 返回技术结果
* 不计算交易逻辑

**用户代码**：

* 决定何时以及为何修改订单
* 计算新价格
* 选择要修改的参数
* 分析操作结果

---

## 总结

`order_modify()` 用于**精确修改现有订单参数**。

正确的使用流程：

> **获取市场数据 → 计算新参数 → 发送修改请求 → 检查结果**

这是自动交易策略中动态管理挂单的重要工具。
