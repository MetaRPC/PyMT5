# 统计未平仓持仓数（`count_open_positions`）

> **Sugar 方法：** 返回未平仓持仓数量，也可以按 symbol 筛选。

**API 信息：**

* **方法：** `sugar.count_open_positions(symbol: Optional[str] = None)`
* **返回值：** 持仓数量（整数）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def count_open_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 按 symbol 筛选（None 表示统计全部） |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `int` | 未平仓持仓数量（没有持仓时为 0） |

---

## 🏛️ 基本说明

**功能：**

- 统计未平仓持仓数
- 可按 symbol 筛选
- 返回整数数量
- 没有持仓时返回 0

**主要行为：**

- 不传 symbol：统计全部持仓
- 传入 symbol：只统计该 symbol 的持仓
- symbol 区分大小写
- 始终返回整数（不会返回 None）

---

## ⚡ 内部实现

```
MT5Sugar.count_open_positions()
    ↓ 调用
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 统计 len(position_infos)
    ↓ 或 sum(1 for pos if pos.symbol == symbol)
    ↓ 返回数量
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders()
2. 没有指定 symbol 时返回 len(position_infos)
3. 指定 symbol 时统计匹配的持仓数量
4. 返回整数数量

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1368`
- Service：`src/pymt5/mt5_service.py:742`

---

## 适用场景

**以下情况使用 `count_open_positions()`：**

- 需要知道持仓数量
- 限制最大持仓数
- 监控持仓数量
- 统计和生成报告

**以下情况不要使用：**

- 只需要判断是否有持仓（使用 `has_open_position()`）
- 需要持仓详情（使用 `get_open_positions()`）
- 需要某个指定持仓（使用 `get_position_by_ticket()`）

---

## 🔗 示例

### 示例 1：基本持仓计数

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_count():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 统计全部持仓
    total = await sugar.count_open_positions()
    print(f"未平仓持仓总数：{total}")

    # 按 symbol 统计
    eurusd_count = await sugar.count_open_positions("EURUSD")
    gbpusd_count = await sugar.count_open_positions("GBPUSD")

    print(f"EURUSD：{eurusd_count}")
    print(f"GBPUSD：{gbpusd_count}")
```

### 示例 2：限制最大持仓数

```python
async def limit_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    max_positions = 5

    # 开仓前先检查
    current_count = await sugar.count_open_positions()

    if current_count < max_positions:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"已开立持仓 #{ticket}（{current_count + 1}/{max_positions}）")
    else:
        print(f"已达到最大持仓数（{max_positions}）")
```

### 示例 3：按 symbol 限制持仓数

```python
async def symbol_limits():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    max_per_symbol = 3

    # 统计 EURUSD 持仓数
    eurusd_count = await sugar.count_open_positions(symbol)

    if eurusd_count < max_per_symbol:
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"已开立 {symbol} 持仓（{eurusd_count + 1}/{max_per_symbol}）")
    else:
        print(f"{symbol} 持仓数已达上限")
```

---

## 常见问题

**问题 1：symbol 区分大小写**
```python
# 错误：symbol 大小写有影响
count = await sugar.count_open_positions("eurusd")
# 如果持仓中的 symbol 是 "EURUSD"，这里会返回 0
```

**解决方法：** 使用大写 symbol
```python
count = await sugar.count_open_positions("EURUSD")
```

**问题 2：以为没有持仓时会返回 None**
```python
# count_open_positions 没有持仓时返回 0，而不是 None
count = await sugar.count_open_positions()

if count:  # 可以这样判断（0 会视为 False）
    print("有持仓")
```

**解决方法：** 明确比较数值，或使用真假值判断
```python
# 两种写法都可以
if count > 0:
    print("有持仓")

if count:
    print("有持仓")
```

**问题 3：没有缓存统计结果**
```python
# 低效：在循环中反复统计
for _ in range(100):
    if await sugar.count_open_positions() < 5:
        # 每次循环都会获取全部持仓
        pass
```

**解决方法：** 多次检查时缓存统计结果
```python
count = await sugar.count_open_positions()

for _ in range(100):
    if count < 5:
        # 使用缓存的数量
        pass
```

---

## 实用技巧

**技巧 1：检查剩余持仓容量**

```python
async def get_remaining_capacity(sugar, max_positions=10):
    """计算还可以开立多少个持仓。"""
    current = await sugar.count_open_positions()
    remaining = max(0, max_positions - current)
    return remaining

# 用法
remaining = await get_remaining_capacity(sugar)
print(f"还可以开立 {remaining} 个持仓")
```

**技巧 2：分析各 symbol 的持仓分布**
```python
# 分析各 symbol 的持仓分布
all_positions = await sugar.get_open_positions()
symbols = set(p.symbol for p in all_positions)

for symbol in symbols:
    count = await sugar.count_open_positions(symbol)
    print(f"{symbol}：{count} 个持仓")
```

**技巧 3：等待持仓数达到目标**
```python
import asyncio

async def wait_for_fills(sugar, expected_count):
    """等待持仓数达到预期数量。"""
    while True:
        current = await sugar.count_open_positions()

        if current >= expected_count:
            print(f"持仓数已达到 {current}")
            break

        print(f"继续等待……{current}/{expected_count}")
        await asyncio.sleep(2)
```

---

## 📚 另请参阅

- [has_open_position](has_open_position.md) - 检查是否有持仓
- [get_open_positions](get_open_positions.md) - 获取所有持仓
- [get_positions_by_symbol](get_positions_by_symbol.md) - 获取指定 symbol 的持仓
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 平掉所有持仓

