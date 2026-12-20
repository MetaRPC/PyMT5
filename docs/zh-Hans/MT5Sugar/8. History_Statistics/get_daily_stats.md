# 获取每日统计数据（`get_daily_stats`）

> **Sugar 方法：**返回指定日期的完整交易统计数据。

**API 信息：**

* **方法：**`sugar.get_daily_stats(target_date)`
* **返回值：**包含完整统计数据的 `DailyStats` dataclass
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | 否 | `None` | 要查询统计数据的日期（None 表示今天） |

---

## 返回值

包含以下字段的 `DailyStats` dataclass：

| 字段 | 类型 | 描述 |
|-------|------|-------------|
| `date` | `date` | 统计数据对应的日期 |
| `deals_count` | `int` | 已平仓头寸的数量 |
| `profit` | `float` | 毛盈利/亏损总额 |
| `commission` | `float` | 已支付的手续费总额 |
| `swap` | `float` | 隔夜利息（swap）总额 |
| `volume` | `float` | 交易总量，单位为 lots |

**计算字段：**

- `net_profit = profit + commission + swap`（需手动计算）

---

## 🏛️ 核心要点

**功能：**

- 获取指定日期内的所有已平仓头寸
- 计算完整的统计数据
- 返回结构化的 DailyStats 对象
- 包含手续费和 swap 的明细

**主要行为：**

- 未指定日期时默认查询今天
- 最多获取 10,000 个头寸
- commission 通常为负数
- swap 可能为正数或负数
- 即使当天没有成交，也会返回统计对象（各项数值均为零）

---

## ⚡ 内部调用流程

```
MT5Sugar.get_daily_stats()
    ↓ converts date to datetime range
    ↓ calls
MT5Service.get_positions_history()
    ↓ iterates positions
    ↓ sums profit, commission, swap, volume
    ↓ returns DailyStats dataclass
```

**调用链：**

1. Sugar 将日期转换为 datetime 时间范围（00:00:00 到 23:59:59）
2. Sugar 调用 Service.get_positions_history() 获取当天数据
3. Sugar 遍历 history_positions
4. Sugar 汇总 profit、commission、swap 和 volume
5. 返回包含结果的 DailyStats dataclass

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:2061`
- DailyStats：`src/pymt5/mt5_sugar.py:209`
- Service：`src/pymt5/mt5_service.py:810`

---

## 适用场景

**在以下情况使用 `get_daily_stats()`：**

- 需要查看每日完整统计数据
- 跟踪手续费支出
- 分析扣除费用后的净盈利
- 生成每日表现报告
- 分析交易量

**以下情况不建议使用：**

- 只需要毛盈利时（使用 `get_profit()`）
- 需要查看成交明细时（使用 `get_deals()`）
- 需要统计多天数据时（多次调用该方法）

---

## 🔗 示例

### 示例 1：获取今天的完整统计数据

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取今天的统计数据
    stats = await sugar.get_daily_stats()

    # 计算净盈利
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"{stats.date} 每日报告：")
    print(f"  交易笔数：{stats.deals_count}")
    print(f"  交易量：{stats.volume} lots")
    print(f"  毛盈利：${stats.profit:.2f}")
    print(f"  手续费：${stats.commission:.2f}")
    print(f"  Swap：${stats.swap:.2f}")
    print(f"  净盈利：${net_profit:.2f}")

# Output:
# Daily Report for 2026-02-03:
#   Trades: 12
#   Volume: 1.5 lots
#   Gross Profit: $180.50
#   Commission: $-15.30
#   Swap: $-2.10
#   Net Profit: $163.10
```

### 示例 2：比较多天的数据

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取最近 5 天的数据
    print("最近 5 天的表现：")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target}：{stats.deals_count} 笔交易，"
              f"净 P&L：${net:+.2f}")

# Output:
# Last 5 Days Performance:
# 2026-02-03: 12 trades, $+163.10 net P&L
# 2026-02-02: 8 trades, $-45.20 net P&L
# 2026-02-01: 15 trades, $+220.50 net P&L
```

### 示例 3：分析交易成本

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # 计算每笔交易的平均成本
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print("成本分析：")
        print(f"  每笔交易的平均手续费：${avg_commission:.2f}")
        print(f"  交易成本总额：${total_costs:.2f}")
        print(f"  成本占毛盈利的比例：{costs_pct:.1f}%")
```

---

## 常见问题

**问题 1：忘记 commission 通常为负数**
```python
stats = await sugar.get_daily_stats()

# 错误：commission 已经是负数，不要再减一次
net_profit = stats.profit - stats.commission  # 错误！

# 正确：commission 为负数，因此直接相加
net_profit = stats.profit + stats.commission  # 正确
```

**问题 2：没有检查 deals_count**
```python
stats = await sugar.get_daily_stats()

# 未检查数量是否为零就计算平均值
avg_profit = stats.profit / stats.deals_count  # 没有成交时会引发 ZeroDivisionError
```

**解决方法：**先检查 deals_count
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**问题 3：以为一定有历史数据**
```python
# 查询账户尚未开立时的日期
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# 返回的各项数值均为零，不会报错
```

**解决方法：**检查是否有数据
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("这一天没有交易")
```

---

## 实用技巧

**技巧 1：编写计算净盈利的辅助函数**
```python
def calculate_net(stats):
    """根据 DailyStats 计算净盈利。"""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"净盈利：${net:.2f}")
```

**技巧 2：汇总一周的数据**
```python
from datetime import date, timedelta

async def weekly_summary():
    """汇总一周的统计数据。"""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # 获取最近 7 天的数据
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print("每周汇总：")
    print(f"  交易笔数：{total_deals}")
    print(f"  总交易量：{total_volume} lots")
    print(f"  净盈利：${net_profit:.2f}")
```

**技巧 3：计算盈利因子**
```python
async def profit_factor():
    """计算盈利因子（毛盈利 / 毛亏损）。"""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # 获取本月数据
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"盈利因子：{pf:.2f}")
    else:
        print("没有亏损交易")
```

---

## 📚 另请参阅

- [get_deals](get_deals.md) - 获取历史成交记录
- [get_profit](get_profit.md) - 获取指定时间段的毛盈利
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 获取浮动盈利
