# 检查是否有未平仓持仓（`has_open_position`）

> **Sugar 方法：** 快速检查是否存在未平仓持仓，也可以按 symbol 筛选。

**API 信息：**

* **方法：** `sugar.has_open_position(symbol: Optional[str] = None)`
* **返回值：** 存在持仓时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def has_open_position(self, symbol: Optional[str] = None) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 按 symbol 筛选（None 表示检查任意 symbol） |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `bool` | 存在符合筛选条件的持仓时为 `True`，否则为 `False` |

---

## 🏛️ 基本说明

**功能：**

- 检查是否存在未平仓持仓
- 可按 symbol 筛选
- 返回布尔值（True/False）
- 没有持仓时返回 False

**主要行为：**

- 不传 symbol：检查是否有任何未平仓持仓
- 传入 symbol：只检查该 symbol 的持仓
- symbol 区分大小写
- 没有持仓时返回 False

---

## ⚡ 内部实现

```
MT5Sugar.has_open_position()
    ↓ 调用
MT5Service.get_opened_orders(sort_mode=0)
    ↓ 检查 len(position_infos) > 0
    ↓ 或 any(pos.symbol == symbol)
    ↓ 返回布尔值
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders()
2. 没有指定 symbol 时，检查 position_infos 长度是否大于 0
3. 指定 symbol 时，检查是否有匹配的持仓
4. 找到时返回 True，否则返回 False

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1359`
- Service：`src/pymt5/mt5_service.py:742`

---

## 适用场景

**以下情况使用 `has_open_position()`：**

- 操作前快速检查是否有持仓
- 执行操作前确认没有持仓
- 根据是否有持仓决定后续操作
- 执行预检查

**以下情况不要使用：**

- 需要持仓数量（使用 `count_open_positions()`）
- 需要持仓详情（使用 `get_open_positions()`）
- 需要指定持仓（使用 `get_position_by_ticket()`）

---

## 🔗 示例

### 示例 1：开仓前检查

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 只有当前没有持仓时才开仓
    if not await sugar.has_open_position():
        ticket = await sugar.buy_market(volume=0.1)
        print(f"已开立持仓 #{ticket}")
    else:
        print("已有未平仓持仓，跳过本次操作")
```

### 示例 2：检查指定 symbol

```python
async def symbol_check():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 检查指定 symbol
    has_eurusd = await sugar.has_open_position("EURUSD")
    has_gbpusd = await sugar.has_open_position("GBPUSD")

    print(f"EURUSD 持仓：{'有' if has_eurusd else '无'}")
    print(f"GBPUSD 持仓：{'有' if has_gbpusd else '无'}")

    # 没有 EURUSD 持仓时才开仓
    if not has_eurusd:
        await sugar.buy_market("EURUSD", volume=0.1)
```

### 示例 3：等待全部持仓平仓

```python
import asyncio

async def wait_until_flat():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 平掉全部持仓
    await sugar.close_all_positions()

    print("正在等待所有持仓平仓……")

    # 等到没有剩余持仓
    while await sugar.has_open_position():
        print("仍有持仓未平……")
        await asyncio.sleep(2)

    print("所有持仓均已平仓")
```

---

## 常见问题

**问题 1：symbol 区分大小写**
```python
# 错误：symbol 大小写有影响
has_pos = await sugar.has_open_position("eurusd")
# 如果持仓中的 symbol 是 "EURUSD"，这里会返回 False
```

**解决方法：** 使用大写 symbol
```python
has_pos = await sugar.has_open_position("EURUSD")
```

**问题 2：与持仓数量混淆**
```python
# has_open_position 返回 bool，不是持仓数量
if await sugar.has_open_position():
    # 这里不知道有多少个持仓
    pass
```

**解决方法：** 需要数量时使用 count
```python
count = await sugar.count_open_positions()
print(f"共有 {count} 个持仓")
```

**问题 3：忘记 await（这是异步方法）**
```python
# 错误：忘了 await
if sugar.has_open_position():  # 少了 await
    pass
```

**解决方法：** 调用异步方法时始终使用 await
```python
if await sugar.has_open_position():
    pass
```

---

## 实用技巧

**技巧 1：操作前快速检查**
```python
# 常见模式：先检查，再操作
if await sugar.has_open_position("EURUSD"):
    print("EURUSD 已有持仓")
else:
    # 可以安全地开立新持仓
    await sugar.buy_market("EURUSD", volume=0.1)
```

**技巧 2：检查多个 symbol**
```python
# 检查多个 symbol
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

for symbol in symbols:
    if await sugar.has_open_position(symbol):
        print(f"{symbol}：有持仓")
    else:
        print(f"{symbol}：空仓")
```

**技巧 3：将检查结果用于断言**
```python
# 确保测试开始前没有持仓
assert not await sugar.has_open_position(), "测试开始时必须没有持仓"

# 执行测试逻辑
ticket = await sugar.buy_market(volume=0.01)

# 验证持仓已开立
assert await sugar.has_open_position(), "应该已经有未平仓持仓"
```

---

## 📚 另请参阅

- [count_open_positions](count_open_positions.md) - 统计持仓数量
- [get_open_positions](get_open_positions.md) - 获取全部持仓
- [get_positions_by_symbol](get_positions_by_symbol.md) - 获取指定 symbol 的持仓
- [close_all_positions](../6.%20Position_Management/close_all_positions.md) - 平掉全部持仓

