# 按 symbol 获取头寸（`get_positions_by_symbol`）

> **Sugar 方法：**返回指定 symbol 的所有头寸。

**API 信息：**

* **方法：**`sugar.get_positions_by_symbol(symbol)`
* **返回值：**该 symbol 对应的头寸列表（可能为空）
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_positions_by_symbol(self, symbol: str)
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `list[PositionInfo]` | 该 symbol 对应的头寸列表（没有匹配项时为空列表） |

---

## 🏛️ 核心要点

**功能：**

- 按 symbol 筛选所有未平仓头寸
- 返回匹配的头寸列表
- 没有匹配项时返回空列表
- symbol 匹配区分大小写

**主要行为：**

- 返回列表（可能为空）
- 必须完全匹配 symbol
- 同时包含 BUY 和 SELL 头寸
- 支持同一个 symbol 对应多个头寸

---

## ⚡ 内部调用流程

```
MT5Sugar.get_positions_by_symbol()
    ↓ calls
MT5Service.get_opened_orders(sort_mode=0)
    ↓ filters position_infos
    ↓ pos.symbol == symbol
    ↓ returns filtered list
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders()
2. Sugar 按 symbol 筛选 position_infos
3. 返回匹配的头寸列表
4. 没有匹配项时返回空列表

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1353`
- Service：`src/pymt5/mt5_service.py:742`

---

## 适用场景

**在以下情况使用 `get_positions_by_symbol()`：**

- 管理某个 symbol 的头寸
- 计算特定 symbol 的风险敞口
- 平掉某个 symbol 的所有头寸
- 执行围绕特定 symbol 的策略

**以下情况不建议使用：**

- 需要所有头寸时（使用 `get_open_positions()`）
- 只需要数量时（使用 `count_open_positions(symbol)`）
- 只需检查头寸是否存在时（使用 `has_open_position(symbol)`）

---

## 🔗 示例

### 示例 1：获取 EURUSD 头寸

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def eurusd_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取所有 EURUSD 头寸
    eurusd_positions = await sugar.get_positions_by_symbol("EURUSD")

    if not eurusd_positions:
        print("没有 EURUSD 头寸")
    else:
        print(f"EURUSD 头寸数量：{len(eurusd_positions)}")

        for pos in eurusd_positions:
            direction = "BUY" if pos.type == 0 else "SELL"
            print(f"  #{pos.ticket}: {direction} {pos.volume} lots，"
                  f"${pos.profit:.2f}")

# Output:
# EURUSD positions: 2
#   #123456: BUY 0.1 lots, $12.50
#   #123457: SELL 0.05 lots, -$3.20
```

### 示例 2：平掉某个 symbol 的所有头寸

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "GBPUSD"

    # 获取所有 GBPUSD 头寸
    positions = await sugar.get_positions_by_symbol(symbol)

    print(f"正在平掉 {len(positions)} 个 {symbol} 头寸……")

    closed = 0
    for pos in positions:
        success = await sugar.close_position(pos.ticket)

        if success:
            closed += 1
            print(f"已平掉 #{pos.ticket}")

    print(f"已平仓 {closed}/{len(positions)} 个头寸")
```

### 示例 3：分析 symbol 风险敞口

```python
async def symbol_exposure():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    positions = await sugar.get_positions_by_symbol(symbol)

    if positions:
        # 计算净风险敞口
        buy_volume = sum(p.volume for p in positions if p.type == 0)
        sell_volume = sum(p.volume for p in positions if p.type == 1)
        net_volume = buy_volume - sell_volume

        # 计算 P&L
        total_profit = sum(p.profit for p in positions)

        print(f"{symbol} 风险敞口：")
        print(f"  BUY：{buy_volume} lots")
        print(f"  SELL：{sell_volume} lots")
        print(f"  NET：{net_volume:+.2f} lots")
        print(f"  P&L：${total_profit:.2f}")
```

---

## 常见问题

**问题 1：大小写敏感**
```python
# 错误：symbol 的大小写必须一致
positions = await sugar.get_positions_by_symbol("eurusd")
# 如果头寸对应的是 "EURUSD"，这里会返回 []
```

**解决方法：**使用大写的 symbol 名称
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
# 或者
symbol = "eurusd".upper()
positions = await sugar.get_positions_by_symbol(symbol)
```

**问题 2：假设列表永远不为空**
```python
# 错误：没有头寸时会引发异常
positions = await sugar.get_positions_by_symbol("EURUSD")
first = positions[0]  # 列表为空时会引发 IndexError
```

**解决方法：**检查列表是否为空
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    first = positions[0]
else:
    print("没有 EURUSD 头寸")
```

**问题 3：遍历时修改列表**
```python
# 错误：遍历列表时关闭头寸
positions = await sugar.get_positions_by_symbol("EURUSD")

for pos in positions:
    await sugar.close_position(pos.ticket)
    # 遍历期间列表不会更新
```

**解决方法：**先收集 ticket
```python
positions = await sugar.get_positions_by_symbol("EURUSD")
tickets = [p.ticket for p in positions]

for ticket in tickets:
    await sugar.close_position(ticket)
```

---

## 实用技巧

**技巧 1：计算净头寸**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

# 计算净风险敞口（BUY - SELL）
net = sum(
    p.volume if p.type == 0 else -p.volume
    for p in positions
)

if net > 0:
    print(f"净多头：{net} lots")
elif net < 0:
    print(f"净空头：{abs(net)} lots")
else:
    print("净头寸为零（已对冲）")
```

**技巧 2：找出最大头寸**
```python
positions = await sugar.get_positions_by_symbol("EURUSD")

if positions:
    largest = max(positions, key=lambda p: p.volume)
    print(f"最大头寸：#{largest.ticket}（{largest.volume} lots）")
```

**技巧 3：一次检查所有 symbol**
```python
async def analyze_all_symbols(sugar):
    """分析所有已交易 symbol 的风险敞口。"""
    all_positions = await sugar.get_open_positions()

    # 按 symbol 分组
    symbols = set(p.symbol for p in all_positions)

    for symbol in symbols:
        symbol_positions = await sugar.get_positions_by_symbol(symbol)

        total_volume = sum(p.volume for p in symbol_positions)
        total_profit = sum(p.profit for p in symbol_positions)

        print(f"{symbol}: {len(symbol_positions)} 个头寸，"
              f"{total_volume} lots，${total_profit:.2f}")
```

---

## 📚 另请参阅

- [get_open_positions](get_open_positions.md) - 获取所有头寸
- [get_position_by_ticket](get_position_by_ticket.md) - 获取指定头寸
- [count_open_positions](count_open_positions.md) - 按 symbol 统计头寸
- [get_profit_by_symbol](get_profit_by_symbol.md) - 获取 symbol 盈亏
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 平掉该 symbol 的所有头寸
