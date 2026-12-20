## positions_total — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `positions_total()` 获取账户**当前持仓数量**，并与指定的目标值进行比较。

这种场景常用于风险管理和交易状态控制：

* 限制最大持仓数量
* 维持指定的交易数量
* 控制账户负载

此方法仅用于获取实际状态。

---

## 方法签名

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* 不接受筛选条件或参数
* **只返回持仓数量**
* 不执行检查或比较

---

## 🧩 代码示例 — 将持仓数量与目标值比较

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] 持仓数正好达到目标值：{current}")
    elif difference > 0:
        print(f"[INFO] 超出目标 {abs(difference)} 个（{current}/{target_positions}）")
    else:
        print(f"[INFO] 未达到目标 {abs(difference)} 个（{current}/{target_positions}）")

    return result
```

本示例演示如何将交易状态与指定限制值进行实际比较。

---

## 🟢 详细说明

---

### 1️⃣ 获取当前持仓数量

```python
data = await account.positions_total()
current = data.total_positions
```

在此步骤中：

* 执行一次异步 request
* 服务器返回的只是**当前持仓数量**
* 不返回其他信息

此方法返回当前状态，而非历史数据。

---

### 2️⃣ 与目标值比较

```python
difference = current - target_positions
```

从这里开始执行用户逻辑：

* 计算与目标值之间的偏差
* 正值表示超过限制
* 负值表示持仓数量不足

---

### 3️⃣ 生成状态

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

状态完全由用户定义：

* `exact` — 当前数量与目标值相同
* `above` — 持仓数量超过目标
* `below` — 持仓数量低于目标

API 不会解释结果。

---

### 4️⃣ 根据结果采取操作

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

在此步骤中：

* 作出判断
* 写入日志
* 必要时可在此处加入交易逻辑（平仓/开仓）

---

### 5️⃣ 返回汇总结果

```python
return result
```

函数返回一个已完成解释的状态结构。

---

## 低级方法的职责

职责边界如下：

**`positions_total()`**:

* 只返回持仓数量
* 不知道“目标”或“限制”的含义
* 不作出决策

**用户代码**：

* 设置目标值
* 将当前状态与目标值比较
* 解释结果
* 采取后续操作

---

## 总结

本示例展示了一个简单但重要的状态控制流程：

> **获取当前值 → 与目标值比较 → 作出决策**

`positions_total()` 提供账户的实际状态；所有控制和管理逻辑均由用户代码实现。
