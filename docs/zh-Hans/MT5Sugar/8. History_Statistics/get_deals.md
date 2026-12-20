# 获取历史成交记录（`get_deals`）

> **Sugar 方法：**获取指定时间段内的已平仓头寸（成交记录）。

**API 信息：**

* **方法：**`sugar.get_deals(period, from_date, to_date)`
* **返回值：**已平仓头寸对象列表
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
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
| `List` | 已平仓头寸对象列表（没有成交记录时为空列表） |

---

## 🏛️ 核心要点

**功能：**

- 从历史记录中获取已平仓头寸
- 通过 Period enum 支持预设时间段
- 返回完整的头寸详情（ticket、symbol、profit、commission、swap 等）
- 每次请求最多获取 10,000 个头寸

**主要行为：**

- 使用 positions_history（包含 profit、commission 和 swap）
- 按开仓时间升序排列
- 没有成交记录时返回空列表
- 使用 CUSTOM 时间段时必须提供 from_date 和 to_date

---

## ⚡ 内部调用流程

```
MT5Sugar.get_deals()
    ↓ converts period to datetime range
MT5Sugar._get_period_range()
    ↓ calls
MT5Service.get_positions_history()
    ↓ calls
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 将 Period enum 转换为 datetime 时间范围
2. Sugar 将日期范围传给 Service.get_positions_history()
3. Service 将请求转发给 Account.positions_history()
4. Account 向终端发送 gRPC 请求
5. 返回 history_positions 列表（最多 10,000 个）

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1437`
- Service：`src/pymt5/mt5_service.py:810`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## 便捷方法

以下方法内部都会调用 `get_deals()`，只是传入的时间段不同：

```python
# 获取今天的成交记录
deals = await sugar.get_deals_today()
# 等同于：await sugar.get_deals(Period.TODAY)

# 获取昨天的成交记录
deals = await sugar.get_deals_yesterday()
# 等同于：await sugar.get_deals(Period.YESTERDAY)

# 获取本周的成交记录（周一至今天）
deals = await sugar.get_deals_this_week()
# 等同于：await sugar.get_deals(Period.THIS_WEEK)

# 获取本月的成交记录
deals = await sugar.get_deals_this_month()
# 等同于：await sugar.get_deals(Period.THIS_MONTH)

# 获取自定义日期范围内的成交记录
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# 等同于：await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## 适用场景

**在以下情况使用 `get_deals()`：**

- 分析交易历史
- 计算统计数据（胜率、平均盈利等）
- 回顾过往交易
- 构建交易日志

**以下情况不建议使用：**

- 只需要盈利总额时（使用 `get_profit()`）
- 需要查看当前未平仓头寸时（使用 `get_open_positions()`）
- 需要实时数据时（此方法返回历史记录）

---

## 🔗 示例

### 示例 1：获取今天的成交记录

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取今天的成交记录
    deals = await sugar.get_deals(Period.TODAY)
    # 或：deals = await sugar.get_deals_today()

    print(f"今天的成交记录：{len(deals)} 笔")

    for deal in deals:
        print(f"#{deal.ticket}: {deal.symbol} {deal.volume} lots，"
              f"Profit：${deal.profit:.2f}")

# Output:
# Today's deals: 5
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$3.20
```

### 示例 2：查看本周的交易表现

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取本周的成交记录
    deals = await sugar.get_deals_this_week()

    if deals:
        # 计算统计数据
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print("本周表现：")
        print(f"  交易总数：{total_trades}")
        print(f"  胜率：{win_rate:.1f}%")
        print(f"  P&L 总额：${total_profit:.2f}")
```

### 示例 3：分析自定义日期范围

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取 2024 年 1 月的成交记录
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # 或：deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # 按 symbol 分析
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("2024 年 1 月各 symbol 的统计：")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol}：{len(symbol_deals)} 笔交易，${profit:.2f}")
```

---

## 常见问题

**问题 1：CUSTOM 时间段未提供 from_date/to_date**
```python
# 错误：CUSTOM 必须提供日期
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**解决方法：**使用 CUSTOM 时始终提供日期
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**问题 2：假设列表永远不为空**
```python
# 错误：没有成交记录时会引发异常
deals = await sugar.get_deals_today()
first_deal = deals[0]  # 列表为空时会引发 IndexError
```

**解决方法：**检查列表是否为空
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("今天没有成交记录")
```

**问题 3：超过 10,000 个头寸的上限**
```python
# 获取整年的成交记录
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# 最多返回 10,000 个头寸
```

**解决方法：**将较大的日期范围拆分
```python
# 日期范围较大时，按月获取成交记录
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## 实用技巧

**技巧 1：计算胜率**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"胜率：{win_rate:.1f}%")
```

**技巧 2：找出盈利最高和亏损最大的交易**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"最佳交易：#{best.ticket}，${best.profit:.2f}")
    print(f"最差交易：#{worst.ticket}，${worst.profit:.2f}")
```

**技巧 3：计算每笔交易的平均盈利**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"每笔交易的平均盈利：${avg_profit:.2f}")
```

---

## 📚 另请参阅

- [get_profit](get_profit.md) - 获取指定时间段的盈利总额
- [get_daily_stats](get_daily_stats.md) - 获取每日完整统计数据
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - 查看当前头寸
