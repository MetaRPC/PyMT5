## on_position_profit — 工作原理

---

## 📌 概述

本示例展示如何使用低级流式方法 `on_position_profit()` **实时响应持仓的盈亏变化**，并在满足指定条件时自动执行交易操作。

本例实现了逻辑止盈：

> 当持仓盈亏达到指定值时，自动平仓。

注意：这**不是服务器端的 TP**，而是基于更新数据流构建的用户逻辑。

---

## 方法签名

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

要点：

* 此方法是异步流式方法（使用 `async for`）
* 持续运行，而不是只调用一次
* 返回**更新**，而不是完整状态快照
* 不作出交易决策

---

## 🧩 代码示例 — 盈利达到目标时自动止盈

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCESS] 持仓 #{pos.ticket} 已平仓")
            else:
                print(f"[FAILED] 代码：{result.returned_code}")
                print(f"描述：{result.returned_code_description}")
```

---

## 🟢 详细说明

---

### 1️⃣ 订阅盈亏更新数据流

```python
async for update in account.on_position_profit(...):
```

在此阶段：

* 创建盈亏更新订阅
* 服务器定期发送数据
* 循环会持续运行，直到显式停止

这是一个 **数据流**，而不是普通 request。

---

### 2️⃣ 更新间隔

```python
interval_ms=500
```

该参数用于设置：

* 服务器轮询频率
* 数据及时性与系统负载之间的平衡

此方法不是“由市场事件触发”，而是按指定间隔运行。

---

### 3️⃣ 过滤空更新

```python
ignore_empty=True
```

启用后：

* 跳过没有变化的数据帧
* 用户代码只接收有意义的事件

这样可以简化处理并减少无用信息。

---

### 4️⃣ 只处理发生变化的持仓

```python
for pos in update.updated_positions:
```

注意：

* 每次更新都不会包含所有持仓
* 只包含盈亏发生变化的持仓
* 这是典型的事件驱动模式

---

### 5️⃣ 检查用户条件

```python
if pos.profit >= target_profit:
```

此处执行**用户业务逻辑**：

* API 不知道目标盈利是多少
* API 不会比较数值
* API 只报告实际数据

---

### 6️⃣ 启动交易操作

```python
result = await account.order_close(close_req)
```

满足条件时：

* 发送平仓指令
* 账户状态可能发生变化
* 执行实际交易操作

---

### 7️⃣ 检查平仓结果

```python
if result.returned_code == 10009:
```

即使是自动平仓：

* 也不能默认视为成功
* 也必须检查结果（代码 10009 表示执行成功）
* 也可能被服务器拒绝

---

## 低级方法的职责

职责边界如下：

**`on_position_profit()`**:

* 提供盈亏更新数据流
* 不作出决策
* 不会平仓

**`order_close()`**:

* 执行交易操作
* 尝试平仓
* 返回结果

**用户代码**：

* 设置目标盈利
* 决定是否平仓
* 将事件与操作关联起来

---

## 架构模式

本示例说明了一个基本流程：

> **数据流 → 条件 → 操作**

用交易策略的术语来说：

> **观察 → 触发 → 执行**

---

## 总结

`on_position_profit()` 用于**以事件驱动的方式控制持仓状态**。

它可以用于构建自定义管理策略：

* 止盈
* 移动止损逻辑
* 基于风险的退出策略

但它始终只是低级数据源，不负责作出决策。
