# 获取历史盈利（`get_profit`）

> **Sugar 方法：**计算指定时间段内已实现的 profit/loss 总额。

**API 信息：**

* **方法：**`sugar.get_profit(period, from_date, to_date)`
* **返回值：**盈利总额，类型为 float
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | 否 | `Period.TODAY` | 时间段枚举（TODAY、YESTERDAY、THIS_WEEK、THIS_MONTH、CUSTOM） |
| `from_date` | `Optional[date]` | 否 | `None` | 起始日期（period=CUSTOM 时必填） |
| `to_date` | `Optional[date]` | 否 | `None` | 结束日期（period=CUSTOM 时必填） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `float` | 以账户货币计价的已实现 profit/loss 总额（正数表示盈利，负数表示亏损） |

---

## 🏛️ 核心要点

**功能：**

- 获取指定时间段内的已平仓头寸
- 汇总所有成交记录的 profit 字段
- 返回已实现 P&L 总额
- 没有成交记录时返回 0.0

**主要行为：**

- 只统计已平仓头寸（已实现盈亏）
- 同时包含盈利和亏损
- 不会扣除 commission 和 swap（需要净额时使用 `get_daily_stats`）
- 没有成交记录时返回 0.0（而不是 None）

---

## ⚡ 内部调用流程

```
MT5Sugar.get_profit()
    ↓ calls
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ sums order.profit for all deals
    ↓ returns total
```

**调用链：**

1. Sugar 调用 get_deals() 获取头寸
2. Sugar 汇总所有头寸的 order.profit 字段
3. 返回总和

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1473`
- 调用 get_deals 的位置：`src/pymt5/mt5_sugar.py:1437`

---

## 便捷方法

以下方法内部都会调用 `get_profit()`，只是传入的时间段不同：

```python
# 获取今天的盈利
profit = await sugar.get_profit_today()
# 等同于：await sugar.get_profit(Period.TODAY)

# 获取本周的盈利（周一至今天）
profit = await sugar.get_profit_this_week()
# 等同于：await sugar.get_profit(Period.THIS_WEEK)

# 获取本月的盈利
profit = await sugar.get_profit_this_month()
# 等同于：await sugar.get_profit(Period.THIS_MONTH)

# 自定义日期范围
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 适用场景

**在以下情况使用 `get_profit()`：**

- 快速查看某个时间段的盈利
- 跟踪每日、每周或每月的表现
- 比较不同时间段的盈利情况
- 生成表现报告

**以下情况不建议使用：**

- 需要成交详情时（使用 `get_deals()`）
- 需要查看 commission 和 swap 明细时（使用 `get_daily_stats()`）
- 需要浮动盈利时（使用 `get_total_profit()`）

---

## 🔗 示例

### 示例 1：查看今天的表现

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取今天的盈利
    profit = await sugar.get_profit(Period.TODAY)
    # 或：profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"今日盈利：${profit:.2f}")
    elif profit < 0:
        print(f"今日亏损：${abs(profit):.2f}")
    else:
        print("今日盈亏平衡或没有交易")

# Output:
# Today's profit: $125.50
```

### 示例 2：跟踪每周表现

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取本周的盈利
    weekly = await sugar.get_profit_this_week()

    # 获取余额并计算收益百分比
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print("本周表现：")
    print(f"  盈利：${weekly:.2f}")
    print(f"  收益率：{weekly_pct:+.2f}%")
```

### 示例 3：比较各月表现

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 比较最近 3 个月
    months = [
        ("January", date(2024, 1, 1), date(2024, 1, 31)),
        ("February", date(2024, 2, 1), date(2024, 2, 29)),
        ("March", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("每月表现：")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name}：${profit:+.2f}")

# Output:
# Monthly Performance:
#   January: $+250.30
#   February: $-45.20
#   March: $+180.50
```

---

## 常见问题

**问题 1：与浮动盈利混淆**
```python
# get_profit() = 已实现盈利（已平仓头寸）
realized = await sugar.get_profit_today()

# get_total_profit() = 浮动盈利（未平仓头寸）
floating = await sugar.get_total_profit()

# 两者含义不同！
print(f"已实现：${realized:.2f}")
print(f"浮动：${floating:.2f}")
```

**问题 2：预期返回 None，而不是 0**
```python
# 没有交易时返回 0.0，而不是 None
profit = await sugar.get_profit_today()

if profit:  # 0.0 会被视为 False，但它是有效返回值
    print("有盈利或亏损")
```

**解决方法：**显式比较数值
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"盈利：${profit:.2f}")
elif profit < 0:
    print(f"亏损：${abs(profit):.2f}")
else:
    print("没有交易或盈亏平衡")
```

**问题 3：没有考虑 commission 和 swap**
```python
# get_profit() 只汇总 order.profit 字段
# 不会另外扣除 commission 和 swap
profit = await sugar.get_profit_today()
# 这是毛盈利，不是净盈利
```

**解决方法：**使用 get_daily_stats 查看明细
```python
stats = await sugar.get_daily_stats()
print(f"毛盈利：${stats.total_profit:.2f}")
print(f"手续费：${stats.total_commission:.2f}")
print(f"Swap：${stats.total_swap:.2f}")
print(f"净盈利：${stats.net_profit:.2f}")
```

---

## 实用技巧

**技巧 1：设置每日盈利目标**
```python
# 设置每日盈利目标
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"已达到目标：${profit:.2f}")

    # 当天停止交易
    await sugar.close_all_positions()
```

**技巧 2：比较今天和昨天**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"今天：${today:.2f}")
print(f"昨天：${yesterday:.2f}")
print(f"变化：${change:+.2f}")
```

**技巧 3：按星期几统计平均盈利**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """计算每个星期几的平均盈利。"""
    from collections import defaultdict

    # 获取上个月的数据
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=周一，6=周日
        by_weekday[weekday].append(deal.profit)

    days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day}：平均 ${avg:.2f}")
```

---

## 📚 另请参阅

- [get_deals](get_deals.md) - 获取历史成交记录（头寸）
- [get_daily_stats](get_daily_stats.md) - 获取每日统计数据及 commission/swap 明细
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - 获取未平仓头寸的浮动盈利
