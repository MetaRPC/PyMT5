# 修改持仓的 SL/TP（`modify_position_sltp`）

> **Sugar 方法：** 修改未平仓持仓的 Stop Loss 和/或 Take Profit。

**API 信息：**

* **方法：** `sugar.modify_position_sltp(ticket, sl, tp)`
* **返回值：** 修改成功时为 `True`，否则为 `False`
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def modify_position_sltp(
    self,
    ticket: int,
    sl: Optional[float] = None,
    tp: Optional[float] = None
) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | 是 | - | 持仓 ticket 编号 |
| `sl` | `Optional[float]` | 否 | `None` | 新的 Stop Loss 价格（None 表示保持当前值） |
| `tp` | `Optional[float]` | 否 | `None` | 新的 Take Profit 价格（None 表示保持当前值） |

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

- 根据 ticket 获取当前持仓
- 修改 Stop Loss 和/或 Take Profit
- 保留未修改的值
- 通过终端校验修改请求

**主要行为：**

- 传入 `None` 表示保留当前 SL 或 TP
- 设置必须符合经纪商规定的最小止损距离
- SL/TP 必须符合持仓方向
- 修改失败时返回 False

---

## ⚡ 内部实现

```
MT5Sugar.modify_position_sltp()
    ↓ 获取持仓
MT5Service.get_opened_orders()
    ↓ 查找持仓并保留当前 SL/TP
    ↓ 创建 OrderModifyRequest
MT5Service.modify_order()
    ↓ 调用
MT5Account.order_modify()
    ↓ gRPC protobuf
TradingHelperService.OrderModify()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 通过 Service.get_opened_orders() 获取所有持仓
2. Sugar 查找 ticket 匹配的持仓
3. 找不到持仓时抛出 ValueError
4. 新值为 None 时，Sugar 保留当前 SL/TP
5. Sugar 创建包含 ticket 和新 SL/TP 的 OrderModifyRequest
6. Sugar 调用 Service.modify_order()
7. Service 转发给 Account.order_modify()
8. returned_code == 10009 时返回 True，否则返回 False

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1196`
- Service：`src/pymt5/mt5_service.py:963`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1758`

---

## 适用场景

**以下情况使用 `modify_position_sltp()`：**

- 持仓盈利后调整 Stop Loss
- 开仓后设置 Take Profit
- 实施追踪止损策略
- 根据风险状况调整保护设置

**以下情况不要使用：**

- 只想修改 SL（为了明确，可使用 `modify_position_sl()`）
- 只想修改 TP（为了明确，可使用 `modify_position_tp()`）
- 持仓已经平仓

---

## 🔗 示例

### 示例 1：为现有持仓添加 SL/TP

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def add_stops():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立不带 SL/TP 的持仓
    ticket = await sugar.buy_market(volume=0.1)
    print(f"持仓已开立：#{ticket}")

    # 开仓后添加 SL/TP
    success = await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0800,  # Stop Loss 设为 1.0800
        tp=1.0950   # Take Profit 设为 1.0950
    )

    if success:
        print("已成功添加 SL/TP")
    else:
        print("添加 SL/TP 失败")

```

### 示例 2：将 Stop Loss 移至盈亏平衡价

```python
async def breakeven_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 在 1.0850 开立 BUY 持仓
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # 初始 SL 为 50 pips
        tp_pips=100
    )

    entry_price = await sugar.get_ask()  # 1.0850

    # 监控持仓
    while True:
        current_price = await sugar.get_bid()

        # 盈利达到 30 pips 时，将 SL 移至盈亏平衡价
        if current_price >= entry_price + 0.0030:
            success = await sugar.modify_position_sltp(
                ticket=ticket,
                sl=entry_price,  # 将 SL 移至入场价（盈亏平衡）
                tp=None          # 保持 TP 不变
            )

            if success:
                print("Stop Loss 已移至盈亏平衡价")
                break

        await asyncio.sleep(5)

```

### 示例 3：追踪止损

```python
async def trailing_stop():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立 BUY 持仓
    ticket = await sugar.buy_market(volume=0.1)

    entry_price = await sugar.get_ask()
    trailing_distance = 0.0030  # 30 pips

    best_price = entry_price
    current_sl = entry_price - 0.0050  # 初始 SL 为 50 pips

    # 设置初始 SL
    await sugar.modify_position_sltp(ticket, sl=current_sl, tp=None)

    # 跟踪止损
    while True:
        current_price = await sugar.get_bid()

        # 更新最高价
        if current_price > best_price:
            best_price = current_price

            # 计算新的 SL
            new_sl = best_price - trailing_distance

            # SL 只上移，不下移
            if new_sl > current_sl:
                success = await sugar.modify_position_sltp(
                    ticket=ticket,
                    sl=new_sl,
                    tp=None
                )

                if success:
                    current_sl = new_sl
                    print(f"SL 已跟踪至 {new_sl:.5f}")

        await asyncio.sleep(5)

```

---

## 常见问题

**问题 1：SL/TP 方向错误**
```python
# BUY 持仓开仓价为 1.0850
ticket = await sugar.buy_market()

# 错误：SL 高于入场价，TP 低于入场价，方向反了！
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0900,  # 错误：SL 高于入场价
    tp=1.0800   # 错误：TP 低于入场价
)
# 修改很可能失败
```

**解决方法：** 记住 BUY：SL 在下方，TP 在上方
```python
# BUY 持仓开仓价为 1.0850
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=1.0800,  # 正确：SL 低于入场价
    tp=1.0950   # 正确：TP 高于入场价
)
```

**问题 2：没有处理找不到持仓的情况**
```python
# 持仓已平仓，或 ticket 无效
try:
    await sugar.modify_position_sltp(ticket=999999, sl=1.0800)
except ValueError as e:
    print(e)  # "Position 999999 not found"
```

**解决方法：** 先确认持仓仍然存在
```python
positions_data = await sugar._service.get_opened_orders()

position_exists = any(pos.ticket == ticket for pos in positions_data.position_infos)

if position_exists:
    await sugar.modify_position_sltp(ticket, sl=1.0800)
else:
    print(f"找不到持仓 {ticket}")
```

**问题 3：SL/TP 距离当前价格太近**
```python
# 经纪商要求最小止损距离为 10 pips
bid = await sugar.get_bid()  # 1.0850

# 错误：SL 距离只有 2 pips（经纪商要求至少 10 pips）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0002  # 太近！
)
# 返回 False
```

**解决方法：** 遵守经纪商的最小止损距离
```python
bid = await sugar.get_bid()

# 至少使用经纪商要求的最小距离（例如 10 pips）
await sugar.modify_position_sltp(
    ticket=ticket,
    sl=bid - 0.0010  # 相距 10 pips
)
```

---

## 实用技巧

**技巧 1：只修改需要调整的值**
```python
# 只修改 SL，保留 TP
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=None)

# 只修改 TP，保留 SL
await sugar.modify_position_sltp(ticket, sl=None, tp=1.0950)

# 同时修改 SL 和 TP
await sugar.modify_position_sltp(ticket, sl=1.0800, tp=1.0950)
```

**技巧 2：将 SL/TP 设为 0 以移除**
```python
# 移除 Stop Loss 和 Take Profit
await sugar.modify_position_sltp(ticket, sl=0.0, tp=0.0)
```

**技巧 3：批量修改多个持仓**
```python
# 修改所有持仓的 SL
positions_data = await sugar._service.get_opened_orders()

for pos in positions_data.position_infos:
    # 将盈利持仓的 SL 移至盈亏平衡价
    if pos.profit > 0:
        await sugar.modify_position_sltp(
            ticket=pos.ticket,
            sl=pos.price_open,  # 入场价
            tp=None
        )
        print(f"持仓 #{pos.ticket} 的 SL 已移至盈亏平衡价")
```

---

## 📚 另请参阅

- [modify_position_sl](modify_position_sl.md) - 只修改 Stop Loss
- [modify_position_tp](modify_position_tp.md) - 只修改 Take Profit
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 开仓时设置 SL/TP
- [close_position](close_position.md) - 完全平掉持仓

