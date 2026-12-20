# 部分平仓（`close_position_partial`）

> **Sugar 方法：** 按指定手数平掉持仓的一部分。

**API 信息：**

* **方法：** `sugar.close_position_partial(ticket, volume)`
* **返回值：** 部分平仓成功时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def close_position_partial(self, ticket: int, volume: float) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 持仓 ticket 编号 |
| `volume` | `float` | 是 | - | 要平掉的手数（必须小于持仓手数） |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `bool` | 部分平仓成功（return_code == 10009）时为 `True`，否则为 `False` |

**可能抛出的异常：**

- 找不到持仓时抛出 `ValueError`
- volume >= 持仓手数时抛出 `ValueError`

---

## 🏛️ 基本说明

**功能：**

- 平掉未平仓持仓中指定手数
- 剩余手数仍保留为原持仓
- 针对指定手数创建方向相反的市价单
- 原持仓 ticket 保持不变，但手数减少

**主要行为：**

- volume 必须小于持仓手数
- BUY 持仓按 BID 价格通过 SELL 平仓
- SELL 持仓按 ASK 价格通过 BUY 平仓
- 剩余持仓保留相同的 ticket 编号
- 默认滑点为 10 点

---

## ⚡ 内部实现

```
MT5Sugar.close_position_partial()
    ↓ 获取持仓
MT5Service.get_opened_orders()
    ↓ 校验 volume < position.volume
    ↓ 确定相反的订单类型
    ↓ 获取当前价格
MT5Service.get_symbol_tick()
    ↓ 创建反向 OrderSendRequest
MT5Service.place_order()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 获取所有持仓，查找匹配的 ticket
2. 找不到持仓时抛出 ValueError
3. 校验 volume < position.volume（大于或等于时抛出异常）
4. 确定相反的订单类型（BUY→SELL，SELL→BUY）
5. 获取当前 tick 价格（SELL 使用 BID，BUY 使用 ASK）
6. 创建包含反向操作类型和部分手数的 OrderSendRequest
7. 通过 Service.place_order() 发送订单
8. returned_code == 10009 时返回 True

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1241`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `close_position_partial()`：**

- 达到目标时分批止盈
- 逐步减仓
- 降低风险敞口，同时保留部分持仓
- 实施分阶段退出策略

**以下情况不要使用：**

- 想平掉整个持仓（使用 `close_position()`）
- volume 等于或大于持仓手数
- 持仓已经平仓

---

## 🔗 示例

### 示例 1：止盈一半

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def take_half_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立 0.1 lot 持仓
    ticket = await sugar.buy_market(volume=0.10)
    print(f"持仓已开立：#{ticket}，0.10 lots")

    # 等待达到利润目标（简化处理）
    profit = await sugar.get_floating_profit()
    while profit < 50:
        await asyncio.sleep(5)
        profit = await sugar.get_floating_profit()

    # 平掉一半持仓
    success = await sugar.close_position_partial(ticket, volume=0.05)

    if success:
        print("已平掉 0.05 lots，剩余 0.05 lots")
    else:
        print("部分平仓失败")

```

### 示例 2：分阶段退出策略

```python
async def tiered_exit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立 0.3 lot 持仓
    ticket = await sugar.buy_market(volume=0.30)
    entry_price = await sugar.get_ask()

    print(f"持仓：#{ticket}，0.30 lots，入场价 {entry_price}")

    # 分 3 个阶段退出
    targets = [
        (entry_price + 0.0030, 0.10, "目标 1：+30 pips"),
        (entry_price + 0.0060, 0.10, "目标 2：+60 pips"),
        (entry_price + 0.0100, 0.10, "目标 3：+100 pips")
    ]

    for target_price, close_volume, label in targets:
        # 等待价格达到目标
        while True:
            current = await sugar.get_bid()

            if current >= target_price:
                success = await sugar.close_position_partial(
                    ticket,
                    volume=close_volume
                )

                if success:
                    print(f"{label} - 已平掉 {close_volume} lots")
                    break

            await asyncio.sleep(5)

    print("所有目标均已达到，持仓已全部平仓")

```

### 示例 3：盈利时降低风险

```python
async def reduce_risk_on_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立持仓
    ticket = await sugar.buy_market(volume=0.20)
    entry_price = await sugar.get_ask()

    # 盈利达到 50 pips 时平掉 75%，剩余 25% 继续持有
    while True:
        current_price = await sugar.get_bid()
        profit_pips = (current_price - entry_price) / 0.0001

        if profit_pips >= 50:
            # 平掉 0.15 lots（75%），保留 0.05 lots（25%）
            success = await sugar.close_position_partial(
                ticket,
                volume=0.15
            )

            if success:
                print("已平掉 75%，剩余 25% 继续持有，并设置追踪止损")

                # 将剩余 0.05 lots 的止损移至盈亏平衡价
                await sugar.modify_position_sltp(
                    ticket,
                    sl=entry_price,
                    tp=None
                )
                break

        await asyncio.sleep(5)

```

---

## 常见问题

**问题 1：平仓手数过大**
```python
# 当前持仓为 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# 错误：不能平掉 0.10 或更多
try:
    await sugar.close_position_partial(ticket, volume=0.10)
except ValueError as e:
    print(e)  # "Partial volume must be less than position volume"
```

**解决方法：** 平仓手数始终要小于持仓手数
```python
# 只平一部分，不要一次平完
await sugar.close_position_partial(ticket, volume=0.05)  # 可以
await sugar.close_position_partial(ticket, volume=0.09)  # 可以
```

**问题 2：没有跟踪剩余手数**
```python
# 开立 0.10 lots
ticket = await sugar.buy_market(volume=0.10)

# 平掉 0.05 lots
await sugar.close_position_partial(ticket, volume=0.05)

# 错误：只剩 0.05 lots，不能再平 0.06
await sugar.close_position_partial(ticket, volume=0.06)
```

**解决方法：** 跟踪剩余手数，或先查询
```python
# 平仓前检查持仓手数
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        remaining = pos.volume
        print(f"剩余手数：{remaining}")

        # 只平掉当前剩余手数范围内的数量
        close_vol = min(0.05, remaining)
        await sugar.close_position_partial(ticket, close_vol)
```

**问题 3：多次部分平仓后没有检查剩余手数**
```python
# 开立 0.30 lots
ticket = await sugar.buy_market(volume=0.30)

# 分步平仓
await sugar.close_position_partial(ticket, 0.10)  # 剩余 0.20
await sugar.close_position_partial(ticket, 0.10)  # 剩余 0.10
await sugar.close_position_partial(ticket, 0.10)  # 剩余 0.00

# 错误：持仓已经全部平仓，不能再用该 ticket 部分平仓
await sugar.close_position_partial(ticket, 0.05)
```

**解决方法：** 检查持仓是否仍然存在
```python
# 每次部分平仓后，确认持仓是否仍存在
success = await sugar.close_position_partial(ticket, 0.10)

if success:
    # 检查持仓是否仍然存在
    positions_data = await sugar._service.get_opened_orders()
    still_open = any(p.ticket == ticket for p in positions_data.position_infos)

    if not still_open:
        print("持仓已全部平仓")
```

---

## 实用技巧

**技巧 1：按比例减仓**
```python
# 获取当前持仓手数
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    if pos.ticket == ticket:
        # 平掉持仓的 50%
        close_volume = pos.volume * 0.5

        await sugar.close_position_partial(ticket, close_volume)
        print(f"已平掉 50%：{close_volume} lots")
```

**技巧 2：部分平仓后调整 SL**
```python
# 部分平仓，并将剩余持仓的 SL 移至盈亏平衡价
entry_price = 1.0850

# 平掉 50%
await sugar.close_position_partial(ticket, volume=0.05)

# 将剩余持仓的 SL 移至盈亏平衡价
await sugar.modify_position_sltp(ticket, sl=entry_price, tp=None)
```

**技巧 3：金字塔式退出策略**
```python
# 按金字塔方式分批退出（先平较大手数）
total_volume = 0.30

exits = [
    (0.15, "50%"),  # 平掉一半
    (0.10, "33%"),  # 平掉剩余部分的约三分之一
    (0.05, "17%")   # 留下较小部分继续持有
]

for volume, label in exits:
    success = await sugar.close_position_partial(ticket, volume)

    if success:
        print(f"已平掉 {label}：{volume} lots")

    await asyncio.sleep(60)  # 两次退出之间等待
```

---

## 📚 另请参阅

- [close_position](close_position.md) - 平掉整个持仓
- [close_all_positions](close_all_positions.md) - 平掉所有持仓
- [modify_position_sltp](modify_position_sltp.md) - 修改 SL/TP
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 开立 BUY 持仓

