# MT5Account - 持仓与订单 - 概览

> 管理未平仓持仓、挂单和历史交易数据。查询 tick 值并分析交易表现。

## 📁 本组内容

* **[positions_total](./positions_total.md)** - **仅统计数量** 未平仓持仓数量（轻量检查）。
* **[opened_orders](./opened_orders.md)** - **完整详情** 全部挂单和未平仓持仓。
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **仅 ticket ID**：获取未平仓订单和持仓的 ticket ID（比完整详情更轻量）。
* **[order_history](./order_history.md)** - **历史订单和成交** 指定时间范围内的数据，支持分页。
* **[positions_history](./positions_history.md)** - **历史已平仓持仓** 按开仓时间筛选。
* **[tick_value_with_size](./tick_value_with_size.md)** - **tick 值和合约大小** 可批量查询多个交易品种（用于计算 P/L）。

---

## 📚 分步教程

如需查看详细说明和逐行代码解析，请参阅以下指南：

* **[positions_total - 工作原理](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - 工作原理](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - 工作原理](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - 工作原理](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - 工作原理](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - 工作原理](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 简要说明

* **positions_total** - 快速统计未平仓持仓**数量**（不含详情）。
* **opened_orders** - 获取全部挂单和未平仓持仓的**完整数据快照**。
* **opened_orders_tickets** - 仅获取 **ticket ID**（比完整详情更高效）。
* **order_history** - 获取指定日期范围内的**历史订单/成交**。
* **positions_history** - 获取包含盈亏信息的**已平仓持仓**。
* **tick_value_with_size** - 获取用于计算每 pip 盈利的 **tick 值**。

> 简单判断：只需**数量**时调用 `positions_total()`；只需 **ticket ID** 时调用 `opened_orders_tickets()`；需要**完整详情**时调用 `opened_orders()`；需要**历史记录**时调用 `order_history()` 或 `positions_history()`。

---

## 快速选择

| 需求 | 使用方法 | 返回值 | 主要输入参数 |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| 未平仓持仓数量                              | `positions_total`         | PositionsTotalData（数量） | *(无)*                            |
| 未平仓订单/持仓的完整详情                | `opened_orders`           | OpenedOrdersData（列表）   | 排序模式（可选）                |
| 未平仓项目的 ticket ID                      | `opened_orders_tickets`   | ticket ID 列表             | *(无)*                            |
| 指定时间范围内的历史订单                  | `order_history`           | OrdersHistoryData          | from_dt、to_dt、排序模式、页码     |
| 历史已平仓持仓                          | `positions_history`       | PositionsHistoryData       | sort_type、开仓时间范围、页码    |
| tick 值和合约大小                       | `tick_value_with_size`    | TickValueWithSizeData      | 交易品种名称列表                |

---

## ℹ️ 交叉参考与注意事项

* **positions_total** - 最快速的持仓存在性检查方式（只统计数量，不获取详情）。
* **opened_orders vs opened_orders_tickets** - 只需要 ID 时，使用 tickets 版本可减少返回数据量。
* **order_history vs positions_history** - order_history 用于获取订单/成交；positions_history 用于获取已平仓持仓。
* **分页** - `order_history` 和 `positions_history` 支持对大型数据集分页（使用 `page` 和 `size` 参数）。
* **时间筛选** - `order_history` 按平仓时间筛选；`positions_history` 按开仓时间筛选。
* **tick 值** - 用于计算每 pip/tick 的 P/L；将其乘以 pip 变动值和手数。
* **合约大小** - 主要外汇货币对通常为 100,000，金属通常为 100（具体取决于交易品种）。

---

## 🟢 简要示例

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# 获取未平仓持仓数量
data = await account.positions_total()
print(f"未平仓持仓数量：{data.total_positions}")
```

```python
# 获取所有未平仓订单和持仓
data = await account.opened_orders()

print(f"挂单数量：{len(data.opened_orders)}")
print(f"未平仓持仓数量：{len(data.position_infos)}")

# 显示持仓
for pos in data.position_infos:
print(f"持仓 #{pos.ticket} {pos.symbol}：${pos.profit:+.2f}")
```

```python
# 仅获取 ticket ID（轻量查询）
data = await account.opened_orders_tickets()

print(f"订单 ticket：{data.opened_orders_tickets}")
print(f"持仓 ticket：{data.opened_position_tickets}")
```

```python
# 获取最近 7 天的订单历史
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"订单总数：{data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
print(f"成交盈亏：${item.history_deal.profit:.2f}")
```

```python
# 获取最近 30 天内已平仓的持仓
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"已平仓持仓数：{len(data.history_positions)}")
print(f"总盈亏：${total_profit:+.2f}")
```

```python
# 获取交易品种的 tick 值
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}：tick 值=${info.TradeTickValue:.2f}，"
          f"合约大小={info.TradeContractSize:.0f}")
```

```python
# 检查是否可以开立新持仓（持仓数量限制）
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] 已达到持仓数量上限！")
else:
    print(f"[OK] 还可以开立 {max_positions - data.total_positions} 个持仓")
```

```python
# 计算总浮动 P/L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"总浮动 P/L： ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] 账户正处于回撤状态")
```

```python
# 监控新持仓
async def monitor_positions(interval: float = 5.0):
    """监控持仓变化"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] 新持仓：#{ticket}")
        for ticket in closed:
            print(f"[-] 已平仓：#{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# 分析交易表现
async def analyze_performance(days: int = 30):
    """分析最近 N 天的交易表现"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\n交易表现（最近 {days} 天）：")
    print(f"  交易总数： {total}")
    print(f"  盈利笔数：{wins}（{win_rate:.1f}%）")
    print(f"  亏损笔数： {losses}")
    print(f"  净盈亏： ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# 计算仓位规模所需的每 pip 盈利
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """根据风险金额计算仓位大小"""
    # 获取 tick 值
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"交易品种 {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # 假设交易量为 1 手
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks per pip

    # 计算手数
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"{symbol} 的仓位计算：")
    print(f"  风险金额： ${risk_amount:.2f}")
    print(f"  SL： {sl_pips} pips")
    print(f"  手数： {lots:.2f}")

    return lots

# 用法：
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 另请参阅

* **Account Information:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - 获取账户余额、净值和杠杆
* **交易品种信息：** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - 获取交易品种价格和参数
* **Trading Operations:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - 下单和管理交易
