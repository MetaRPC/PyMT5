## on_trade_transaction — 工作原理

---

## 📌 概述

`on_trade_transaction()` 是一种低级流式方法，用于实时接收**原子级交易事务**。

每个事务都反映**一项具体交易操作或状态转换**，例如：

* 订单出现
* 订单状态变化
* 执行
* 平仓

与汇总型交易数据流不同，此方法适用于**审计、调试和还原完整事件历史记录**。

本示例使用 `on_trade_transaction()` **跟踪订单生命周期**，并根据 `order_ticket` 记录订单的所有状态。

---

## 方法签名

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

主要特征：

* 异步数据流（使用 `async for`）
* 返回原子级交易事务
* 不汇总事件
* 不保存历史记录
* 用于详细分析交易流程

---

## 🧩 代码示例 — 订单生命周期跟踪器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> 状态列表

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] 订单 #{tx.order_ticket}：")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 状态：{state['state']}, "
                          f"类型：{state['type']}，"
                          f"价格：{state['price']}")

    except KeyboardInterrupt:
        print("\n正在停止生命周期跟踪器……")
        print(f"\n已跟踪 {len(order_states)} 个订单")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 详细说明

---

### 1️⃣ 订阅交易事务数据流

```python
async for tx_data in account.on_trade_transaction():
```

创建低级交易数据流的订阅：

* 服务器会发送每一笔交易事务
* 事件发生时即会送达
* 数据流不会汇总或筛选数据

每次循环迭代对应**一个原子级事件**。

---

### 2️⃣ 提取事务

```python
tx = tx_data.trade_transaction
```

`trade_transaction` 描述一项交易操作，并包含：

* 订单标识符（`order_ticket`）
* 当前订单状态（`order_state`）
* 操作类型
* 价格和交易量

这是交易历史中的最小单位。

---

### 3️⃣ 筛选订单事务

```python
if tx.order_ticket > 0:
```

并非每笔交易事务都与订单有关。

筛选可以：

* 排除系统事件和无关事件
* 聚焦订单生命周期
* 避免混淆不同类型的交易实体

---

### 4️⃣ 初始化订单历史记录

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

`order_ticket` 首次出现时：

* 创建一条新记录
* 开始收集状态历史记录
* 按顺序添加后续事件

---

### 5️⃣ 记录订单状态

```python
order_states[tx.order_ticket].append({...})
```

将每笔事务作为生命周期中的一个步骤保存：

* 订单状态
* 操作类型
* 成交参数

`on_trade_transaction()` 不会保存历史记录，这项工作由用户负责。

---

### 6️⃣ 还原生命周期

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

每出现一个新事件，就完整显示一次订单历史记录：

* 可以查看状态转换顺序
* 便于分析订单行为
* 有助于诊断和审计

这是一种诊断方法，并非强制流程。

---

### 7️⃣ 终止数据流

本示例中的数据流会无限期运行：

* 手动终止（`Ctrl+C`）
* 捕获 `KeyboardInterrupt`
* 正确关闭连接

---

## 最终职责划分

**`on_trade_transaction()`**:

* 推送原子级交易事务
* 反映交易流程中的每个步骤
* 不汇总或解释事件
* 不保存历史记录

**用户代码**：

* 对事务进行分组
* 还原生命周期
* 执行审计和分析
* 构建诊断工具

---

## 总结

本示例展示了事务级事件溯源模式：

**订阅 → 接收原子事件 → 按实体分组 → 还原生命周期**

要点：

* `on_trade_transaction()` 提供原子级交易事件，而非汇总状态
* 每个事件都代表交易流程中的一个步骤
* 用户代码负责：
  * 对事件分组（按 `order_ticket`）
  * 保持事件顺序
  * 还原更高层的含义（订单生命周期）

API 只提供事实数据；所有解释、历史记录构建和分析都由用户代码负责。
