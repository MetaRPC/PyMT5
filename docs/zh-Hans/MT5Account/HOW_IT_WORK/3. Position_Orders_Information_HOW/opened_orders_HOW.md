## opened_orders — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `opened_orders()` 获取**当前交易账户状态的快照**：

* 挂单列表
* 持仓列表

此方法用于监控账户、显示交易状态并为后续决策提供依据。

---

## 方法签名

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `sort_mode` **只影响挂单的排列顺序**
* 持仓列表未按顺序排序
* 此方法返回一个汇总后的状态对象

---

## 🧩 代码示例 — 获取挂单和持仓

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"挂单： {len(data.opened_orders)}")
print(f"持仓： {len(data.position_infos)}")

# 显示持仓
for pos in data.position_infos:
    print(
        f"持仓 #{pos.ticket} {pos.symbol}： "
        f"{pos.volume} 手，开仓价 {pos.price_open}, P/L：${pos.profit:.2f}"
    )

# 显示订单
for order in data.opened_orders:
    print(
        f"订单 #{order.ticket} {order.symbol}： "
        f"{order.volume_initial} 手，开仓价 {order.price_open}"
    )
```

本示例演示如何使用返回结果，不进行额外筛选或转换。

---

## 🟢 详细说明

---

### 1️⃣ 调用 opened_orders 方法

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

在此步骤中：

* 执行一次异步 request
* 服务器生成账户当前的交易状态
* 数据以一个对象的形式返回

该对象表示**某个特定时刻的状态快照**。

---

### 2️⃣ 结果结构

response 中包含两个独立列表：

```python
data.opened_orders     # pending orders
data.position_infos    # open positions
```

这两类对象有本质区别：

* 持仓 — 已开立的交易
* 订单 — 等待执行的指令

两者一并返回，因为它们反映的是同一账户状态。

---

### 3️⃣ 统计订单和持仓数量

```python
len(data.opened_orders)
len(data.position_infos)
```

这里：

* 列表已由服务器生成
* 客户端只需统计元素数量

此方法不会筛选或隐藏数据。

---

### 4️⃣ 遍历持仓

```python
for pos in data.position_infos:
```

持仓列表中的每个元素都包含一组字段，例如：

* `ticket` — 持仓标识符
* `symbol` — 交易品种
* `volume` — 持仓交易量
* `price_open` — 开仓价格
* `profit` — 当前盈亏

用户代码：

* 选择所需字段
* 格式化输出
* 决定哪些信息重要

---

### 5️⃣ 遍历挂单

```python
for order in data.opened_orders:
```

挂单：

* 没有当前盈亏
* 使用 `volume_initial` 而不是 `volume`
* 与持仓分开存储

这说明了该方法为何返回两个不同的列表。

---

### 6️⃣ sort_mode 参数的作用

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

注意：

* 排序**只适用于挂单**
* 持仓列表未排序
* 排序由服务器执行

客户端收到的是已经排好序的订单列表。

---

## 低级方法的职责

职责边界如下：

**`opened_orders()`**:

* 返回订单和持仓的当前状态
* 在服务器端汇总数据
* 不筛选或分析这些数据
* 不作出交易决策

**用户代码**：

* 决定使用哪些字段
* 决定如何显示数据
* 决定接下来执行哪些操作

---

## 总结

本示例说明了使用低级聚合方法的基本流程：

> **获取状态快照 → 解析数据 → 作出决策**

`opened_orders()` 提供当前交易状态；所有分析逻辑和后续操作均由用户代码负责。
