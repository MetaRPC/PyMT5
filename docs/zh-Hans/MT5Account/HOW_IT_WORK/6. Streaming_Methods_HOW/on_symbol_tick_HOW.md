## on_symbol_tick — 工作原理

---

## 📌 概述

`on_symbol_tick()` 是一种低级流式方法，用于实时接收一个或多个品种的**原始 tick 数据**。

此方法可提供每个 tick 报价（Bid/Ask），但**不会进行计算或维护状态**。所有衍生指标、分析和交易逻辑都由用户代码实现。

本示例使用 tick 数据流在固定时段内**收集 Bid-Ask Spread 统计数据**。

---

## 方法签名

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

主要特征：

* 异步流式方法（使用 `async for`）
* 返回 tick 更新数据流
* 没有内置停止机制
* 生命周期完全由用户控制

---

## 🧩 代码示例 — 跟踪 Bid-Ask Spread 统计数据

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread 统计 ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  收到的 tick 数： {len(values)}")
            print(f"  平均 Spread： {avg_spread * 10000:.1f} pips")
            print(f"  最小 Spread： {min(values) * 10000:.1f} pips")
            print(f"  最大 Spread： {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 详细说明

---

### 1️⃣ 准备数据存储结构

```python
spreads = defaultdict(list)
```

创建一个结构来累积用户数据：

* 键 — 交易品种名称
* 值 — 已记录的 Spread 值列表

`on_symbol_tick()` **不会汇总数据或保存历史记录**，因此所有统计数据都需要手动收集。

---

### 2️⃣ 管理数据流生命周期

```python
cancel_event = asyncio.Event()
```

数据流没有内置的终止机制。

用户通过 `cancellation_event` 完全控制数据流的生命周期。

---

### 3️⃣ 基于异步计时器终止数据流

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

辅助 coroutine：

* 与 tick 处理并行运行
* 等待指定时长
* 正常终止数据流，不引发异常

---

### 4️⃣ 订阅 tick 数据流

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

在此阶段：

* 为指定品种创建订阅
* 服务器开始发送 tick 更新
* 每次循环迭代对应一个市场 tick

此方法返回**事件数据流**，而不是市场状态。

---

### 5️⃣ 在用户侧处理 tick

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

所有业务逻辑都在此处执行：

* 计算衍生值
* 汇总数据
* 准备分析数据

在此流程中，API 只充当数据源。

---

### 6️⃣ 终止数据流并进行后续处理

设置 `cancel_event` 后：

* 数据流正常终止
* 用户代码继续进行分析
* 执行所需的计算

---

### 7️⃣ 后续处理与统计结果输出

```python
print("\n=== Spread 统计 ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  收到的 tick 数： {len(values)}")
    print(f"  平均 Spread： {avg_spread * 10000:.1f} pips")
    print(f"  最小 Spread： {min(values) * 10000:.1f} pips")
    print(f"  最大 Spread： {max(values) * 10000:.1f} pips")
```

此时数据流已结束，代码**只处理累积的数据**。

此处会执行以下操作：

* 遍历所有收到 tick 的品种
* 分析收集到的 Spread 值
* 计算汇总指标

---

#### 收到的 tick 数量

```python
len(values)
```

它显示：

* 收到了多少个市场事件
* 数据流的实际密度
* 间接评估所选时段内的品种流动性

---

#### 平均 Spread

```python
avg_spread = sum(values) / len(values)
```

平均值会在 **数据流结束后**计算：

* API 不会提供现成的汇总值
* 计算由用户代码执行
* 可以根据需求修改公式

换算为 pips：

```python
avg_spread * 10000
```

— 这是用户约定，并非 API 功能。

---

#### 最小和最大 Spread

```python
min(values)
max(values)
```

可以用于：

* 评估 Spread 的波动范围
* 识别极值
* 比较不同品种的表现

---

## 最终职责划分

**`on_symbol_tick()`**:

* 提供原始市场事件
* 不解释数据
* 不管理生命周期
* 不保存历史记录

**用户代码**：

* 管理订阅
* 确定处理时长
* 计算指标
* 构建分析逻辑或策略

---

## 总结

本示例展示了原始数据流模式：

**订阅 → 接收原始 tick → 累积数据 → 计算统计数据**

要点：

* `on_symbol_tick()` 提供原始市场 tick（Bid/Ask），而非衍生指标
* 每个 tick 都是一个独立的市场事件
* 用户代码负责：
  * 保存 tick 历史记录
  * 计算衍生值（Spread、平均值、最小值/最大值）
  * 确定数据流生命周期
  * 对累积的数据进行后续处理

API 只是数据源；所有分析、汇总和解释都由用户代码完成。
