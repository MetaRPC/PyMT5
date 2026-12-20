# 按 ticket 获取头寸（`get_position_by_ticket`）

> **Sugar 方法：**按 ticket 编号返回指定头寸。

**API 信息：**

* **方法：**`sugar.get_position_by_ticket(ticket)`
* **返回值：**头寸对象；未找到时返回 `None`
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 要查找的头寸 ticket 编号 |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `PositionInfo \| None` | 找到时返回头寸对象，未找到时返回 `None` |

---

## 🏛️ 核心要点

**功能：**

- 按指定 ticket 编号查找头寸
- 找到时返回完整的头寸信息
- 未找到时返回 `None`
- 在所有未平仓头寸中进行查找

**主要行为：**

- 未找到时返回 None，不会引发异常
- 只查找未平仓头寸（不包括已平仓头寸）
- 返回第一个匹配项（ticket 唯一）
- 返回包含所有字段的完整头寸对象

---

## ⚡ 内部调用流程

```
MT5Sugar.get_position_by_ticket()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ iterates position_infos
    ↓ matches ticket
    ↓ returns position or None
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders()
2. Sugar 遍历 position_infos 列表
3. 将每个 pos.ticket 与目标 ticket 进行比较
4. 匹配时返回头寸对象
5. 未匹配到时返回 None

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1343`
- Service：`src/pymt5/mt5_service.py:742`

---

## 适用场景

**在以下情况使用 `get_position_by_ticket()`：**

- 需要查看某个头寸的详情
- 拥有之前操作返回的 ticket 编号
- 需要检查某个头寸是否仍处于未平仓状态
- 需要监控某笔具体交易

**以下情况不建议使用：**

- 需要获取所有头寸时（使用 `get_open_positions()`）
- 只需要检查头寸是否存在时（使用 `has_open_position()`）
- 需要按 symbol 获取头寸时（使用 `get_positions_by_symbol()`）

---

## 🔗 示例

### 示例 1：检查头寸状态

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 开仓
    ticket = await sugar.buy_market(volume=0.1)
    print(f"已开仓，头寸 #{ticket}")

    # 稍后获取头寸详情
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print("已找到头寸：")
        print(f"  symbol：{position.symbol}")
        print(f"  volume：{position.volume}")
        print(f"  Profit：${position.profit:.2f}")
    else:
        print(f"未找到头寸 #{ticket}（可能已平仓）")
```

### 示例 2：监控头寸直到达到目标

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 开仓
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"开始监控头寸 #{ticket}，直到盈利达到 ${target_profit}")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("头寸已平仓（可能触发了 SL/TP，或已手动平仓）")
            break

        print(f"当前盈亏：${position.profit:.2f}")

        if position.profit >= target_profit:
            print("已达到目标，正在平仓")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### 示例 3：核对多个头寸

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 开立多个头寸
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # 稍后核实这些头寸是否仍未平仓
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"仍未平仓：{len(still_open)}")
    print(f"已平仓：{len(closed)}")
```

---

## 常见问题

**问题 1：没有检查是否为 None**
```python
# 错误：头寸已平仓时会引发异常
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # position 为 None 时会引发 AttributeError
```

**解决方法：**始终检查是否为 None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("未找到头寸")
```

**问题 2：使用了错误的 ticket**
```python
# 下单时返回的 ticket（挂单）
order_ticket = await sugar.buy_limit(price=1.0840)

# 错误：挂单 ticket 不等于头寸 ticket
position = await sugar.get_position_by_ticket(order_ticket)
# 订单成交前会返回 None
```

**解决方法：**区分订单 ticket 和头寸 ticket
```python
# 限价订单成交后，会以相同的 ticket 转为头寸
order_ticket = await sugar.buy_limit(price=1.0840)

# 等待订单成交……
# 成交后它会转为头寸
position = await sugar.get_position_by_ticket(order_ticket)
```

**问题 3：在紧密循环中重复调用**
```python
# 效率低：反复获取所有头寸
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # 每次循环都会获取所有头寸
    await asyncio.sleep(0.1)  # 每秒 10 次！
```

**解决方法：**设置合理的轮询间隔
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # 每 5 秒查询一次
```

---

## 实用技巧

**技巧 1：缓存头寸数据**

```python
# 避免重复查找
position = await sugar.get_position_by_ticket(ticket)

if position:
    # 在多项操作中复用已缓存的数据
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**技巧 2：在多项操作中跟踪头寸**
```python
# 开仓并跟踪头寸
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# 一段时间后
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"价格从入场价起变动了 {pips_moved:.1f} pips")
```

**技巧 3：批量核对多个 ticket**

```python
async def check_tickets(sugar, tickets):
    """高效核对多个 ticket。"""
    # 只获取一次所有头寸
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # 在内存中筛选
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# 用法
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"找到 {len(positions)} 个头寸（共 {len(tickets)} 个）")
```

---

## 📚 另请参阅

- [get_open_positions](get_open_positions.md) - 获取所有头寸
- [get_positions_by_symbol](get_positions_by_symbol.md) - 按 symbol 筛选头寸
- [has_open_position](has_open_position.md) - 检查是否存在头寸
- [close_position](../6.%20Position_Management/close_position.md) - 平仓
