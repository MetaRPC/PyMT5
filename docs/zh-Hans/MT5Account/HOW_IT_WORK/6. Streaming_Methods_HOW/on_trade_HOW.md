## on_trade — 工作原理

---

## 📌 概述

`on_trade()` 是一种低级流式方法，用于实时订阅**账户中的所有交易事件**。

它会以统一的数据流提供以下变化：

* 持仓
* 订单
* 成交

此方法不会将事件拆分到不同的数据流，也不会执行业务逻辑。它只**记录交易状态发生变化**，具体解释和响应完全由用户代码负责。

本示例将 `on_trade()` 用作**通用交易日志记录器**，跟踪并显示各种交易事件。

---

## 方法签名

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

主要特征：

* 异步流式方法（使用 `async for`）
* 返回账户交易事件数据流
* 合并持仓、订单和成交事件
* 没有内置超时机制
* 可以通过 `cancellation_event` 或外部中断停止

---

## 🧩 代码示例 — 交易事件日志记录器

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | 索引： {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | 索引： {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | 索引： {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | 索引： {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | 索引： {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | 索引： {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 已记录事件总数：{event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\n正在停止日志记录器。事件总数：{event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 详细说明

---

### 1️⃣ 订阅交易事件

```python
async for trade_data in account.on_trade():
```

创建交易变化数据流的订阅：

* 发生任何交易事件时，服务器都会发送更新
* 数据流会持续运行
* 每次迭代收到的是一**批变化**，而不是单个事件

---

### 2️⃣ 事件容器 `event_data`

```python
event = trade_data.event_data
```

`event_data` 包含按类型分组的变化列表：

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

每个列表都可能为空，也可能包含多个元素。

---

### 3️⃣ 以列表形式处理事件

```python
for pos in event.new_positions:
```

一次交易更新中可能包含**多个同类型事件**。

因此：

* 始终通过循环进行处理
* 不能假设每次更新只有一个对象
* 代码能够应对高频交易活动

---

### 4️⃣ 记录事件信息

对于检测到的每个事件：

* 记录本地时间
* 事件计数器递增
* 显示事件类型及其索引

日志示例：

```
[2026-02-05 12:01:22] NEW_POSITION | 索引： 123456
```

---

### 5️⃣ 事件计数器

```python
event_count += 1
```

计数器用于：

* 监控数据流活动
* 调试统计数据
* 定期输出日志记录器状态

```python
if event_count % 10 == 0:
```

每发生 10 个事件，就会显示一次阶段性摘要。

---

### 6️⃣ 终止数据流

本示例中的数据流被视为持续运行的数据流：

* 手动终止（`Ctrl+C`）
* 显式捕获 `KeyboardInterrupt`
* 正确关闭连接

---

## 最终职责划分

**`on_trade()`**:

* 提供交易事件
* 合并持仓、订单和成交事件
* 不解释变化
* 不作出交易决策

**用户代码**：

* 选择要处理的事件
* 实现响应或日志记录逻辑
* 管理数据流生命周期

---

## 总结

本示例展示了统一交易事件 流式处理模式：

**订阅 → 接收交易事件 → 按类型分类 → 处理各类别**

要点：

* `on_trade()` 提供包含所有交易活动（持仓、订单、成交）的统一数据流
* 每次更新可能同时包含多种事件类型
* 用户代码负责：
  * 遍历事件列表（`new_positions`、`disappeared_positions` 等）
  * 对事件类型进行分类
  * 针对每种事件类型实现业务逻辑
  * 记录或响应变化

API 是全面的交易事件数据源，会将持仓、订单和成交合并到一个数据流中；所有事件处理和业务逻辑均由用户代码实现。
