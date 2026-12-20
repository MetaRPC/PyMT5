# 平掉所有持仓（`close_all_positions`）

> **Sugar 方法：** 平掉所有未平仓持仓，也可以按 symbol 筛选。

**API 信息：**

* **方法：** `sugar.close_all_positions(symbol: Optional[str] = None)`
* **返回值：** 成功平仓的持仓数量（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def close_all_positions(self, symbol: Optional[str] = None) -> int
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 指定后，只平掉该 symbol 的持仓 |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `int` | 成功平仓的持仓数量 |

---

## 🏛️ 基本说明

**功能：**

- 从终端获取所有未平仓持仓
- 逐个平仓
- 可按 symbol 筛选
- 即使部分持仓平仓失败，也会继续处理其余持仓

**主要行为：**

- 返回成功平仓的数量
- 提供 symbol 时按 symbol 筛选
- 单笔平仓失败时会继续处理（并记录错误）
- 持仓列表为空时也可以安全调用，返回 0

---

## ⚡ 内部实现

```
MT5Sugar.close_all_positions()
    ↓ 获取全部持仓
MT5Service.get_opened_orders()
    ↓ 遍历并逐个平仓
MT5Sugar.close_position()（对每个持仓）
    ↓ 调用
MT5Service.close_order()
    ↓ gRPC protobuf
TradingHelperService.OrderClose()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 调用 Service.get_opened_orders() 获取全部持仓
2. Sugar 遍历 position_infos 列表
3. 指定了 symbol 时，跳过其他 symbol 的持仓
4. 对每个持仓在内部调用 close_position()
5. 统计成功平仓的数量（close_position 返回 True）
6. 即使单笔平仓失败也会继续处理（并记录错误）
7. 返回成功平仓的总数

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1165`
- Service：`src/pymt5/mt5_service.py:742`
- 内部平仓方法：`src/pymt5/mt5_sugar.py:1141`

---

## 适用场景

**以下情况使用 `close_all_positions()`：**

- 交易日/交易时段结束时清理持仓
- 紧急退出所有持仓
- 重置或重启策略
- 管理整个账户的风险

**以下情况不要使用：**

- 只想平掉指定持仓（使用 `close_position()`）
- 需要部分平仓（使用 `close_position_partial()`）
- 需要保留部分持仓

---

## 🔗 示例

### 示例 1：不筛选 symbol，平掉全部持仓

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def close_everything():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立几个持仓
    ticket1 = await sugar.buy_market("EURUSD", volume=0.1)
    ticket2 = await sugar.sell_market("GBPUSD", volume=0.1)
    ticket3 = await sugar.buy_market("USDJPY", volume=0.1)

    print(f"已开立持仓：#{ticket1}、#{ticket2}、#{ticket3}")

    # 平掉所有持仓
    closed_count = await sugar.close_all_positions()

    print(f"已平掉 {closed_count} 个持仓")

# 输出：
# Opened positions: #123456, #123457, #123458
# Closed 3 positions
```

### 示例 2：只平掉指定 symbol 的持仓

```python
async def close_symbol_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 在不同 symbol 上开立持仓
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.buy_market("EURUSD", volume=0.1)
    await sugar.sell_market("GBPUSD", volume=0.1)

    # 只平掉 EURUSD 持仓
    eurusd_closed = await sugar.close_all_positions(symbol="EURUSD")

    print(f"已平掉 {eurusd_closed} 个 EURUSD 持仓")
    print("GBPUSD 持仓仍然开着")

# 输出：
# Closed 2 EURUSD positions
# GBPUSD position still open
```

### 示例 3：交易日结束时清理持仓

```python
import asyncio
from datetime import datetime, time

async def end_of_day_close():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 白天执行交易逻辑……
    #（开仓、监控等）

    # 下午 5 点平掉所有持仓
    while True:
        now = datetime.now().time()
        close_time = time(17, 0)  # 下午 5:00

        if now >= close_time:
            print("交易日结束，正在平掉所有持仓")

            closed_count = await sugar.close_all_positions()
            print(f"已平掉 {closed_count} 个持仓")

            # 显示最终余额
            balance = await sugar.get_balance()
            print(f"最终余额：${balance}")

            break

        await asyncio.sleep(60)  # 每分钟检查一次
```

---

## 常见问题

**问题 1：以为所有持仓都会成功平仓**
```python
# 部分持仓可能无法平仓
closed = await sugar.close_all_positions()

# 如果原来有 5 个持仓，closed 可能是 4 或 3
# 例如，市场状况可能导致部分平仓失败
```

**解决方法：** 检查返回值并核对平仓结果
```python
# 平仓前统计持仓数量
positions_data = await sugar._service.get_opened_orders()
initial_count = len(positions_data.position_infos)

# 平掉所有持仓
closed_count = await sugar.close_all_positions()

if closed_count < initial_count:
    print(f"警告：只平掉了 {closed_count}/{initial_count} 个持仓")
    # 重试或调查失败原因
```

**问题 2：挂单也会被一起取消**
```python
# close_all_positions() 只平持仓，不处理挂单
await sugar.buy_limit(price=1.0840)  # 挂单
await sugar.buy_market()              # 开立持仓

closed = await sugar.close_all_positions()  # 只平掉持仓
# 挂单仍然有效！
```

**解决方法：** 单独取消挂单
```python
# 平掉持仓
await sugar.close_all_positions()

# 注意：close_all_positions() 只平掉未平仓持仓；
# 挂单不受影响，必须通过 service/account 层取消。
```

**问题 3：没有处理部分失败**
```python
# 如果 5 个持仓中有 1 个失败，可能不容易发现
closed = await sugar.close_all_positions()
# 方法会继续处理并返回 4，而不是 5
```

**解决方法：** 记录并检查结果
```python
positions_before = await sugar._service.get_opened_orders()
initial = len(positions_before.position_infos)

closed = await sugar.close_all_positions()

if closed < initial:
    print(f"有 {initial - closed} 个持仓未能平仓")

    # 查看哪些持仓仍未平仓
    positions_after = await sugar._service.get_opened_orders()
    for pos in positions_after.position_infos:
        print(f"持仓 #{pos.ticket} 仍未平仓")
```

---

## 实用技巧

**技巧 1：平仓前查看总利润**
```python
# 平掉全部持仓前查看总利润/亏损
total_profit = await sugar.get_floating_profit()

print(f"P/L 总额：${total_profit:.2f}")

# 平掉全部持仓
closed = await sugar.close_all_positions()

print(f"已平掉 {closed} 个持仓，平仓前 P/L 为 ${total_profit:.2f}")
```

**技巧 2：按 symbol 依次平仓**
```python
# 逐个 symbol 平仓，以便更好地控制
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

total_closed = 0
for symbol in symbols:
    count = await sugar.close_all_positions(symbol=symbol)
    print(f"{symbol}：已平掉 {count} 个持仓")
    total_closed += count

print(f"总共平掉：{total_closed}")
```

**技巧 3：部分失败时重试**
```python
# 重试平掉剩余持仓
max_retries = 3

for attempt in range(max_retries):
    positions_data = await sugar._service.get_opened_orders()
    remaining = len(positions_data.position_infos)

    if remaining == 0:
        print("所有持仓均已平仓")
        break

    print(f"第 {attempt + 1} 次尝试：正在平掉 {remaining} 个持仓")
    closed = await sugar.close_all_positions()

    if closed == remaining:
        print("所有持仓均已平仓")
        break

    await asyncio.sleep(2)  # 重试前稍作等待
```

---

## 📚 另请参阅

- [close_position](close_position.md) - 根据 ticket 平掉指定持仓
- [close_position_partial](close_position_partial.md) - 部分平仓
- [get_floating_profit](../2.%20Account_Properties/get_floating_profit.md) - 获取未实现利润总额

