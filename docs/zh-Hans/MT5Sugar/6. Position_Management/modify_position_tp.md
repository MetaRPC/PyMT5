# 只修改持仓的 Take Profit（`modify_position_tp`）

> **Sugar 方法：** 便捷地只修改持仓的 Take Profit。

**API 信息：**

* **方法：** `sugar.modify_position_tp(ticket, tp)`
* **返回值：** 修改成功时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def modify_position_tp(self, ticket: int, tp: float) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 持仓 ticket 编号 |
| `tp` | `float` | 是 | - | 新的 Take Profit 价格 |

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

- 只修改 Take Profit 价格
- Stop Loss 保持不变
- 对 `modify_position_sltp()` 的便捷封装
- 只修改 TP 时写法更清楚

**主要行为：**

- Stop Loss 不会改变
- 必须遵守经纪商规定的最小止损距离
- TP 价格必须符合持仓方向
- 内部调用 `modify_position_sltp(ticket, sl=None, tp=tp)`

---

## ⚡ 内部实现

```
MT5Sugar.modify_position_tp()
    ↓ 调用
MT5Sugar.modify_position_sltp(ticket, sl=None, tp=tp)
    ↓ 获取持仓
MT5Service.get_opened_orders()
    ↓ 创建 OrderModifyRequest
MT5Service.modify_order()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 调用 modify_position_sltp()，传入 tp 参数和 sl=None
2. 完整调用链请参阅 [modify_position_sltp](modify_position_sltp.md)
3. 当前持仓的 Stop Loss 值会保留

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1315`
- 内部调用：`src/pymt5/mt5_sugar.py:1196`

---

## 适用场景

**以下情况使用 `modify_position_tp()`：**

- 只需要修改 Take Profit
- 延长止盈目标
- 为没有 TP 的持仓添加 TP
- 保持 Stop Loss 不变

**以下情况不要使用：**

- 需要同时修改 SL 和 TP（使用 `modify_position_sltp()`）
- 只想修改 SL（使用 `modify_position_sl()`）

---

## 🔗 示例

### 示例 1：为持仓添加 TP

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立不带 TP 的持仓
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None  # 初始时不设置 TP
    )

    print(f"持仓已开立：#{ticket}，只设置了 SL")

    # 之后添加 Take Profit
    entry = 1.0850
    tp_price = entry + 0.0100  # TP 为 100 pips

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"TP 已设为 {tp_price}")

```

### 示例 2：延长止盈目标

```python
async def extend_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开仓时设置较保守的 TP
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=50  # 保守的 1:1 风险/回报比
    )

    entry = await sugar.get_ask()
    initial_tp = entry + 0.0050

    print(f"初始 TP：{initial_tp}（50 pips）")

    # 如果趋势延续，就延长 TP
    await asyncio.sleep(300)

    current = await sugar.get_bid()
    if current > entry + 0.0030:
        # 将 TP 延长到 100 pips
        new_tp = entry + 0.0100

        success = await sugar.modify_position_tp(ticket, tp=new_tp)

        if success:
            print(f"TP 已延长至 {new_tp}（100 pips）")

```

### 示例 3：根据波动率动态设置 TP

```python
async def dynamic_tp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立持仓
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=None
    )

    entry = await sugar.get_ask()

    # 根据近期价格波动计算 TP（简化处理）
    # 实际应用中可以使用 ATR 或其他波动率指标
    spread = await sugar.get_spread()
    volatility_multiplier = 3

    # 将 TP 设为当前 Spread 的 3 倍
    tp_distance = spread * volatility_multiplier
    tp_price = entry + tp_distance

    success = await sugar.modify_position_tp(ticket, tp=tp_price)

    if success:
        print(f"动态 TP 已设为 {tp_price}")
        print(f"TP 距离：{tp_distance:.5f}")

```

---

## 常见问题

**问题 1：忘记 SL 会保持不变**
```python
# 如果持仓的 SL 是 1.0800，它仍然保持为 1.0800
await sugar.modify_position_tp(ticket, tp=1.0950)

# SL 仍是 1.0800，并没有被移除
```

**解决方法：** 需要同时修改 SL 时使用 modify_position_sltp()
```python
# 同时修改二者
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**问题 2：TP 方向错误**
```python
# BUY 持仓的入场价为 1.0850
ticket = await sugar.buy_market()

# 错误：TP 低于入场价
await sugar.modify_position_tp(ticket, tp=1.0800)  # 方向错误
```

**解决方法：** 记住 BUY 的 TP 应高于入场价
```python
await sugar.modify_position_tp(ticket, tp=1.0950)  # 正确
```

**问题 3：TP 距离太近**
```python
# 经纪商要求 TP 至少相距一定距离
bid = await sugar.get_bid()  # 1.0850

# 错误：TP 只相距 2 pips（经纪商最低要求为 10）
await sugar.modify_position_tp(ticket, tp=bid + 0.0002)
# 返回 False
```

**解决方法：** 遵守经纪商的最小止损距离
```python
bid = await sugar.get_bid()

# 至少使用经纪商要求的最小距离（例如 10 pips）
await sugar.modify_position_tp(ticket, tp=bid + 0.0010)
```

---

## 实用技巧

**技巧 1：将 TP 设为 0 以移除**
```python
# 移除 Take Profit（保留 SL）
await sugar.modify_position_tp(ticket, tp=0.0)
```

**技巧 2：根据持仓规模调整 TP**
```python
# 持仓越大，TP 设得越近（降低风险）
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.volume >= 0.5:
        # 大手数持仓：设置保守 TP（50 pips）
        tp = pos.price_open + 0.0050
    else:
        # 小手数持仓：设置更积极的 TP（100 pips）
        tp = pos.price_open + 0.0100

    # 针对 BUY 持仓
    if pos.type == 0:  # BUY
        await sugar.modify_position_tp(pos.ticket, tp=tp)
```

**技巧 3：逐步调整 TP**
```python
# 持仓盈利增加时逐步延长 TP
entry = 1.0850
tps = [1.0900, 1.0950, 1.1000]  # 逐步提高的目标

for new_tp in tps:
    # 等价格接近当前 TP 后再调整
    while await sugar.get_bid() < new_tp - 0.0030:
        await asyncio.sleep(10)

    await sugar.modify_position_tp(ticket, tp=new_tp)
    print(f"TP 已延长至 {new_tp}")
```

---

## 📚 另请参阅

- [modify_position_sl](modify_position_sl.md) - 只修改 Stop Loss
- [modify_position_sltp](modify_position_sltp.md) - 同时修改 SL 和 TP
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 开仓时设置 SL/TP
- [close_position](close_position.md) - 平仓

