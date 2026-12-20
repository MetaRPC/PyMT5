## order_history — 工作原理

---

## 📌 概述

本示例展示如何使用低级异步方法 `order_history()` 获取**指定时间范围内的历史交易数据**，并在客户端执行**自定义交易分析**。

本例将此方法作为原始数据来源，用于计算：

* 盈利交易数量
* 亏损交易数量
* 胜率
* 总盈亏

所有分析逻辑均由用户代码实现。

---

## 方法签名

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

要点：

* 此方法是异步方法，调用时使用 `await`
* `from_dt` / `to_dt` 用于定义历史数据的获取时间范围
* `items_per_page=0` 表示关闭分页，一次返回所有数据
* 此方法返回历史记录，不进行任何分析

---

## 🧩 代码示例 — 盈利与亏损交易分析

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """分析盈利与亏损交易"""

    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print("交易统计：")
    print(f"  交易总数： {total_trades}")
    print(f"  盈利交易： {wins} ({win_rate:.1f}%)")
    print(f"  亏损交易： {losses}")
    print(f"  盈利交易的盈亏： ${total_win_profit:.2f}")
    print(f"  亏损交易的盈亏： ${total_loss_profit:.2f}")
    print(f"  净 盈亏： ${result['net_profit']:+.2f}")

    return result
```

本示例演示如何基于原始历史数据完成一套用户侧分析流程。

---

## 🟢 详细说明

---

### 1️⃣ 调用 order_history 方法

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

在此步骤中：

* 执行一次异步 request
* 服务器返回指定时间范围内的所有历史记录
* 不进行筛选、汇总或分类

结果是**原始历史交易数据**。

---

### 2️⃣ 初始化计数器和累加器

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

这些变量属于用户逻辑：

* API 不会统计盈亏情况
* 所有计数器都需要手动初始化

---

### 3️⃣ 遍历历史记录

```python
for item in data.history_data:
```

`history_data` 是一个历史记录列表。

每条记录可能对应不同实体（订单、成交等），因此需要由用户代码决定处理哪些记录。

---

### 4️⃣ 仅筛选已执行的成交

```python
if item.history_deal:
```

本示例中：

* 只分析已执行的成交
* 跳过没有成交记录的项目

此筛选规则完全由用户定义。

---

### 5️⃣ 根据盈亏对交易分类

```python
profit = item.history_deal.profit
```

随后根据 profit 值进行分类：

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

API 不会定义什么情况算盈利或亏损。

---

### 6️⃣ 计算最终统计数据

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

所有统计计算（包括边界情况的处理）都由用户代码执行。

---

### 7️⃣ 构建结果对象

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

最终分析结果完全由客户端代码构建。

---

## 低级方法的职责

职责边界如下：

**`order_history()`**:

* 获取历史交易记录
* 按时间范围筛选
* 支持排序和分页
* 不分析或汇总数据

**用户代码**：

* 选择要处理的记录
* 定义盈亏判定逻辑
* 计算统计数据
* 生成分析结果

---

## 总结

本示例说明了处理历史数据的标准流程：

> **获取原始历史数据 → 筛选记录 → 分析结果 → 生成统计数据**

`order_history()` 提供历史数据；所有分析和决策逻辑均由用户代码负责。
