# 获取所有未平仓头寸（`get_open_positions`）

> **Sugar 方法：**返回当前所有未平仓头寸的列表。

**API 信息：**

* **方法：**`sugar.get_open_positions()`
* **返回值：**头寸对象列表
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_open_positions(self)
```

---

## 🔽 输入参数

无

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `list[PositionInfo]` | 所有未平仓头寸的列表（没有头寸时为空列表） |

---

## 🏛️ 核心要点

**功能：**

- 从终端获取当前所有未平仓头寸
- 以 Python 列表的形式返回
- 每个头寸都包含完整信息（ticket、symbol、volume、profit 等）
- 没有未平仓头寸时返回空列表

**主要行为：**

- 返回实际的头寸对象，而不是汇总信息
- 列表可能为空（没有头寸时）
- 每个头寸包含：ticket、symbol、type、volume、price_open、profit、sl、tp 等
- 默认按排序模式 0 排序

---

## ⚡ 内部调用流程

```
MT5Sugar.get_open_positions()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ calls
MT5Account.opened_orders()
    ↓ gRPC protobuf
TradingHelperService.OpenedOrders()
    ↓ MT5 Terminal
    ↓ returns position_infos list
```

**调用链：**

1. Sugar 使用 sort_mode=0 调用 Service.get_opened_orders()
2. Service 将请求转发给 Account.opened_orders()
3. Account 向终端发送 gRPC 请求
4. 终端返回所有未平仓头寸
5. Sugar 将 position_infos 转换为 Python 列表
6. 返回列表（可能为空）

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1338`
- Service：`src/pymt5/mt5_service.py:742`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1316`

---

## 适用场景

**在以下情况使用 `get_open_positions()`：**

- 需要遍历所有头寸
- 需要检查头寸详情
- 需要自定义头寸筛选条件
- 需要监控所有活跃交易

**以下情况不建议使用：**

- 只需要头寸数量时（使用 `count_open_positions()`）
- 只需检查是否存在头寸时（使用 `has_open_position()`）
- 只需要某个特定头寸时（使用 `get_position_by_ticket()`）

---

## 🔗 示例

### 示例 1：列出所有头寸

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取所有头寸
    positions = await sugar.get_open_positions()

    if not positions:
        print("当前没有未平仓头寸")
    else:
        print(f"未平仓头寸数量：{len(positions)}")

        for pos in positions:
            print(f"#{pos.ticket}: {pos.symbol} {pos.volume} lots, "
                  f"Profit: ${pos.profit:.2f}")

# Output:
# Open positions: 3
# #123456: EURUSD 0.1 lots, Profit: $12.50
# #123457: GBPUSD 0.05 lots, Profit: -$5.30
# #123458: USDJPY 0.2 lots, Profit: $25.80
```

### 示例 2：计算统计数据

```python
async def position_statistics():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    if positions:
        # 计算统计数据
        total_volume = sum(pos.volume for pos in positions)
        total_profit = sum(pos.profit for pos in positions)
        profitable = sum(1 for pos in positions if pos.profit > 0)
        losing = sum(1 for pos in positions if pos.profit < 0)

        print(f"头寸总数：{len(positions)}")
        print(f"总交易量：{total_volume} lots")
        print(f"总盈亏：${total_profit:.2f}")
        print(f"盈利：{profitable}，亏损：{losing}")
```

### 示例 3：平掉所有盈利头寸

```python
async def close_profitable():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    positions = await sugar.get_open_positions()

    closed_count = 0
    for pos in positions:
        if pos.profit > 0:
            success = await sugar.close_position(pos.ticket)

            if success:
                closed_count += 1
                print(f"已平掉 #{pos.ticket}，盈利 ${pos.profit:.2f}")

    print(f"已平掉 {closed_count} 个盈利头寸")
```

---

## 常见问题

**问题 1：假设头寸列表永远不为空**
```python
# 错误：没有头寸时会引发异常
positions = await sugar.get_open_positions()
first_position = positions[0]  # 列表为空时会引发 IndexError
```

**解决方法：**先检查列表是否为空
```python
positions = await sugar.get_open_positions()

if positions:
    first_position = positions[0]
else:
    print("当前没有未平仓头寸")
```

**问题 2：遍历时修改列表**
```python
# 错误：遍历列表时同时修改它
positions = await sugar.get_open_positions()

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 遍历期间列表可能发生变化
```

**解决方法：**遍历副本，或者先收集 ticket
```python
positions = await sugar.get_open_positions()
tickets = [pos.ticket for pos in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

**问题 3：未处理头寸类型**
```python
# 将所有头寸都当作 BUY
for pos in positions:
    # pos.type 也可能是 SELL！
    pass
```

**解决方法：**检查头寸类型
```python
for pos in positions:
    if pos.type == 0:  # BUY
        print(f"BUY 头寸：{pos.symbol}")
    else:  # SELL
        print(f"SELL 头寸：{pos.symbol}")
```

---

## 实用技巧

**技巧 1：按多个条件筛选**
```python
positions = await sugar.get_open_positions()

# 筛选盈利的 EUR 大额头寸
eur_profitable = [
    pos for pos in positions
    if 'EUR' in pos.symbol
    and pos.profit > 0
    and pos.volume >= 0.1
]

print(f"找到 {len(eur_profitable)} 个盈利的 EUR 大额头寸")
```

**技巧 2：按 symbol 分组**
```python
from collections import defaultdict

positions = await sugar.get_open_positions()

# 按 symbol 对头寸分组
by_symbol = defaultdict(list)
for pos in positions:
    by_symbol[pos.symbol].append(pos)

for symbol, symbol_positions in by_symbol.items():
    total_volume = sum(p.volume for p in symbol_positions)
    total_profit = sum(p.profit for p in symbol_positions)
    print(f"{symbol}: {len(symbol_positions)} 个头寸，"
          f"{total_volume} lots，${total_profit:.2f}")
```

**技巧 3：按 profit 排序**

```python
positions = await sugar.get_open_positions()

# 按 profit 降序排序
sorted_positions = sorted(positions, key=lambda p: p.profit, reverse=True)

print("表现最佳的头寸：")
for pos in sorted_positions[:3]:
    print(f"#{pos.ticket}: ${pos.profit:.2f}")
```

---

## 📚 另请参阅

- [get_position_by_ticket](get_position_by_ticket.md) - 获取指定头寸
- [get_positions_by_symbol](get_positions_by_symbol.md) - 按 symbol 筛选头寸
- [count_open_positions](count_open_positions.md) - 获取头寸数量
- [has_open_position](has_open_position.md) - 检查是否存在头寸
