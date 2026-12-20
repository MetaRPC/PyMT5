# 只修改持仓的 Stop Loss（`modify_position_sl`）

> **Sugar 方法：** 便捷地只修改持仓的 Stop Loss。

**API 信息：**

* **方法：** `sugar.modify_position_sl(ticket, sl)`
* **返回值：** 修改成功时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def modify_position_sl(self, ticket: int, sl: float) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 持仓 ticket 编号 |
| `sl` | `float` | 是 | - | 新的 Stop Loss 价格 |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `bool` | 修改成功（return_code == 10009）时为 `True`，否则为 `False` |

**可能抛出的异常：**
- 找不到指定 ticket 的持仓时抛出 `ValueError`

---

## 🏛️ 基本说明

**功能：**

- 只修改 Stop Loss 价格
- Take Profit 保持不变
- 对 `modify_position_sltp()` 的便捷封装
- 只修改 SL 时写法更清楚

**主要行为：**

- Take Profit 不会改变
- 必须遵守经纪商规定的最小止损距离
- SL 价格必须符合持仓方向
- 内部调用 `modify_position_sltp(ticket, sl=sl, tp=None)`

---

## ⚡ 内部实现

```
MT5Sugar.modify_position_sl()
    ↓ 调用
MT5Sugar.modify_position_sltp(ticket, sl=sl, tp=None)
    ↓ 获取持仓
MT5Service.get_opened_orders()
    ↓ 创建 OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 调用 modify_position_sltp()，传入 sl 参数和 tp=None
2. 完整调用链请参阅 [modify_position_sltp](modify_position_sltp.md)
3. 当前持仓的 Take Profit 值会保留

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1299`
- 内部调用：`src/pymt5/mt5_sugar.py:1196`

---

## 适用场景

**以下情况使用 `modify_position_sl()`：**

- 只需要修改 Stop Loss
- 实施追踪止损
- 将 SL 移至盈亏平衡价
- 保持 Take Profit 不变

**以下情况不要使用：**

- 需要同时修改 SL 和 TP（使用 `modify_position_sltp()`）
- 只想修改 TP（使用 `modify_position_tp()`）

---

## 🔗 示例

### 示例 1：将 SL 移至盈亏平衡价

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakeven_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 在 1.0850 开立持仓
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 等待盈利达到 30 pips
    while True:
        current = await sugar.get_bid()

        if current >= entry_price + 0.0030:
            # 将 SL 移至盈亏平衡价（TP 保持原目标）
            success = await sugar.modify_position_sl(ticket, sl=entry_price)

            if success:
                print(f"SL 已移至盈亏平衡价：{entry_price}")
                break

        await asyncio.sleep(5)

```

### 示例 2：收紧 Stop Loss

```python
async def tighten_sl():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开仓时设置 50 pip 的 SL
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100
    )

    entry = await sugar.get_ask()
    initial_sl = entry - 0.0050  # 50 pips

    print(f"初始 SL：{initial_sl}")

    # 一段时间后，将 SL 收紧到 30 pips
    await asyncio.sleep(300)

    new_sl = entry - 0.0030  # 30 pips
    success = await sugar.modify_position_sl(ticket, sl=new_sl)

    if success:
        print(f"SL 已收紧至：{new_sl}")

```

### 示例 3：简单追踪止损

```python
async def simple_trailing():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立持仓
    ticket = await sugar.buy_market(volume=0.1)

    entry = await sugar.get_ask()
    trail_distance = 0.0030  # 30 pips

    current_sl = entry - 0.0050  # 初始 SL
    await sugar.modify_position_sl(ticket, sl=current_sl)

    # 跟踪止损
    highest = entry

    while True:
        price = await sugar.get_bid()

        if price > highest:
            highest = price
            new_sl = highest - trail_distance

            # SL 只上移
            if new_sl > current_sl:
                success = await sugar.modify_position_sl(ticket, sl=new_sl)

                if success:
                    current_sl = new_sl
                    print(f"SL 已跟踪至：{new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## 常见问题

**问题 1：忘记 TP 会保持不变**
```python
# 如果持仓的 TP 是 1.0950，它仍然保持为 1.0950
await sugar.modify_position_sl(ticket, sl=1.0800)

# TP 仍是 1.0950，并没有被移除
```

**解决方法：** 需要同时修改 TP 时使用 modify_position_sltp()
```python
# 同时修改二者
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.1000)
```

**问题 2：SL 方向错误**
```python
# BUY 持仓的入场价为 1.0850
ticket = await sugar.buy_market()

# 错误：SL 高于入场价
await sugar.modify_position_sl(ticket, sl=1.0900)  # 方向错误
```

**解决方法：** 记住 BUY 的 SL 应低于入场价
```python
await sugar.modify_position_sl(ticket, sl=1.0800)  # 正确
```

**问题 3：没有检查返回值**
```python
# 修改可能失败（例如，经纪商的限制）
await sugar.modify_position_sl(ticket, sl=1.0800)
# 如果失败，SL 可能并未修改
```

**解决方法：** 检查返回值
```python
success = await sugar.modify_position_sl(ticket, sl=1.0800)

if not success:
    print("修改 SL 失败")
```

---

## 实用技巧

**技巧 1：将 SL 设为 0 以移除**
```python
# 移除 Stop Loss（保留 TP）
await sugar.modify_position_sl(ticket, sl=0.0)
```

**技巧 2：批量修改所有持仓的 SL**
```python
# 将所有盈利持仓的 SL 移至盈亏平衡价
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.profit > 0:
        # 将 SL 移至入场价
        await sugar.modify_position_sl(pos.ticket, sl=pos.price_open)
        print(f"持仓 #{pos.ticket} 的 SL 已移至盈亏平衡价")
```

**技巧 3：逐步收紧 SL**
```python
# 随价格变化逐步收紧 SL
entry = 1.0850
stops = [1.0830, 1.0840, 1.0845, 1.0850]  # 逐步收紧

for new_sl in stops:
    # 等价格走势允许收紧 SL 后再修改
    while await sugar.get_bid() < new_sl + 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_sl(ticket, sl=new_sl)
    print(f"SL 已收紧至 {new_sl}")
```

---

## 📚 另请参阅

- [modify_position_tp](modify_position_tp.md) - 只修改 Take Profit
- [modify_position_sltp](modify_position_sltp.md) - 同时修改 SL 和 TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 开仓时设置 SL/TP
- [close_position](close_position.md) - 平仓

