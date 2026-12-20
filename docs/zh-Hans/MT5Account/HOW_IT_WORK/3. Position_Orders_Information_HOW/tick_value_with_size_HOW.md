## tick_value_with_size — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `tick_value_with_size()` 获取**交易品种的 tick value 和 tick size**，并根据最大可承受亏损额**计算合适的止损距离**。

此方法用于获取交易品种的市场参数；所有风险计算均由用户代码执行。

---

## 方法签名

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* 接收品种列表（即使只需要一个品种）
* 返回 tick value 和 tick size 参数
* 不执行风险或 SL 计算

---

## 🧩 代码示例 — 计算 止损 距离

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """根据最大亏损额计算最大 SL 距离"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"未找到品种 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 计算允许的 pips 数量
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} 的 止损 计算：")
    print(f"  交易量：{lots} 手")
    print(f"  最大亏损： ${max_loss:.2f}")
    print(f"  每 pip 的盈利： ${profit_per_pip:.2f}")
    print(f"  最大 SL 距离：{max_pips:.1f} pips")

    return max_pips
```

本示例演示如何在用户侧基于市场数据完整计算 止损 参数。

---

## 🟢 详细说明

---

### 1️⃣ 获取交易品种的 tick 参数

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

在此步骤中：

* 执行一次异步 request
* 服务器返回交易品种参数
* 数据以 `symbol_tick_size_infos` 列表的形式返回

此方法不知道这些值将如何使用。

---

### 2️⃣ 检查品种数据是否可用

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"未找到品种 {symbol}")
```

这是用户侧的保护逻辑：

* 检查服务器是否返回数据
* 如果没有数据，则停止计算

---

### 3️⃣ 提取品种数据

```python
info = data.symbol_tick_size_infos[0]
```

每个元素包含：

* `TradeTickValue` — 一个 tick 的价值
* tick size 和合约参数

由用户决定使用哪些字段。

---

### 4️⃣ 计算 pip value

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

从这里开始执行业务逻辑：

* 对 tick value 进行换算
* 将持仓手数纳入计算
* 使用对 pip 大小的假设

API 不执行此项计算。

---

### 5️⃣ 计算可接受的 止损 距离

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

在此步骤中：

* 将最大可接受亏损换算为 pips
* 加入防止除以零的保护

这完全由用户侧逻辑决定。

---

### 6️⃣ 输出并返回结果

```python
return max_pips
```

函数返回一个已经解释好的值，可直接用于交易决策。

---

## 低级方法的职责

职责边界如下：

**`tick_value_with_size()`**:

* 返回 tick value 和 tick size 参数
* 不知道持仓交易量
* 不知道可接受的风险水平
* 不计算 止损

**用户代码**：

* 设置交易量和风险水平
* 执行所有计算
* 作出交易决策

---

## 总结

本示例说明了一个基本的风险管理流程：

> **获取市场参数 → 计算风险 → 确定交易水平**

`tick_value_with_size()` 提供基础数据；所有风险管理逻辑均由用户代码实现。
