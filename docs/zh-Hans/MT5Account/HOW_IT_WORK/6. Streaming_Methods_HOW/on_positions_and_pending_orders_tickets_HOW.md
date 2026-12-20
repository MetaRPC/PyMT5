## on_positions_and_pending_orders_tickets — 工作原理

---

## 📌 概述

本示例完整展示了如何使用低级流式方法 `on_positions_and_pending_orders_tickets()` 跟踪账户交易状态的变化，并将这些变化转化为用户定义的事件。

本示例的核心思想：

> 服务器**不会报告具体发生了什么**，只会返回当前状态。
> 所有解释都在客户端完成。

---

## 方法签名

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 代码示例 — 将 ticket 变化记录到文件

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 分步详细说明

---

### 1️⃣ 初始化用户状态

```python
prev_positions = set()
prev_orders = set()
```

用户代码预先创建用于比较的**本地状态**。

API 方法**不保存历史记录**，也不知道之前调用的情况。

---

### 2️⃣ 打开日志文件

```python
with open('ticket_changes.log', 'w') as logfile:
```

这些都完全由用户负责：

* 文件格式
* 存储方式
* 写入策略

API 不参与这些工作。

---

### 3️⃣ 订阅流式更新

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

在此阶段：

* 创建一个长期运行的数据流
* 服务器定期发送**完整快照**
* 循环会持续运行，直到取消

---

### 4️⃣ 接收当前快照

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

每次更新都包含：

* 完整的持仓 ticket ID 列表
* 完整的挂单 ticket ID 列表

这是**状态**，不是事件。

---

### 5️⃣ 用户侧 diff 逻辑

```python
current_positions - prev_positions
prev_positions - current_positions
```

用户侧的关键处理从这里开始：

* 判断新增了什么
* 判断什么已经消失

API **有意**将这部分工作留给用户处理。

---

### 6️⃣ 将 diff 解释为事件

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

在此阶段，用户会：

* 解释这些变化的含义
* 定义自定义事件类型
* 决定哪些变化值得关注

---

### 7️⃣ 记录结果

```python
logfile.write(...)
logfile.flush()
```

处理结果会：

* 被保存
* 可以传递给后续流程
* 可以用于审计

---

### 8️⃣ 更新基准状态

```python
prev_positions = current_positions
prev_orders = current_orders
```

这一步结束当前处理循环，并为下一次快照做好准备。

---

## 低级方法的职责

**`on_positions_and_pending_orders_tickets()`**:

* 返回 ticket ID 的当前状态
* 不分析变化
* 不对事件分类

**用户逻辑**：

* 保存状态
* 计算 diff
* 解释事件
* 决定如何处理这些事件

---

## 总结

此方法是构建**基于状态的逻辑**的基础：

* 日志记录器
* 审计
* 提醒
* 与外部系统同步

此方法有意保持低级接口的定位，将所有语义解释交由用户完成。
