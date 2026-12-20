# 按市价开立 SELL 持仓（`sell_market`）

> **Sugar 方法：** 一次调用即可按当前市场价格开立 SELL 持仓。

**API 信息：**

* **方法：** `sugar.sell_market(symbol, volume, comment, magic)`
* **返回值：** 持仓 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def sell_market(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 交易 symbol（未指定时使用默认值） |
| `volume` | `float` | 否 | `0.01` | 持仓手数 |
| `comment` | `str` | 否 | `""` | 订单备注（可在终端中查看） |
| `magic` | `int` | 否 | `0` | 用于识别订单的 Magic Number |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `int` | 持仓 ticket 编号（唯一标识符） |

**可能抛出的异常：**

- 未指定 symbol 且没有默认值时抛出 `ValueError`
- 订单执行失败（returned_code != 10009）时抛出 `RuntimeError`

---

## 🏛️ 基本说明

**功能：**

- 从终端获取当前 BID 价格
- 创建 SELL 市价单请求
- 以 10 点的滑点容差执行订单
- 成功时返回 ticket 编号

**主要行为：**

- SELL = 价格下跌时盈利
- 使用 BID 价格（较低的价格）
- 默认滑点：10 点
- 订单失败时抛出异常
- 持仓会立即按市价开立

---

## ⚡ 内部实现

```
MT5Sugar.sell_market()
    ↓ 获取价格
MT5Service.get_symbol_tick()
    ↓ 创建 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 通过 Service 层获取当前 tick
2. Sugar 使用 TMT5_ORDER_TYPE_SELL 创建 OrderSendRequest
3. Sugar 将请求传给 Service.place_order()
4. Service 转发给 Account.order_send()
5. Account 向终端发送 gRPC 请求
6. Sugar 校验 returned_code 是否为 10009（TRADE_RETCODE_DONE）
7. 返回结果中的 result.order 作为 ticket 编号

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:613`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `sell_market()`：**

- 预期价格会下跌
- 需要立即开仓
- 不需要在入场时设置 Stop Loss 或 Take Profit（简单入场）
- 构建基础交易策略

**以下情况不要使用：**

- 需要在入场时设置 SL/TP（使用 `sell_market_with_sltp()`）
- 想按指定价格入场（使用 `sell_limit()` 或 `sell_stop()`）
- 市场已收盘或流动性不足
- 价格波动过快（可考虑使用挂单）

---

## 🔗 示例

### 示例 1：基本 SELL 持仓

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 使用默认手数（0.01 lot）开立 SELL 持仓
    ticket = await sugar.sell_market()
    print(f"持仓已开立：#{ticket}")

# 输出：
# Position opened: #123456790
```

### 示例 2：使用自定义参数开 SELL 持仓

```python
async def sell_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 在 GBPUSD 上开立 0.1 lot SELL 持仓
    ticket = await sugar.sell_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bear trend entry",
        magic=12345
    )

    print(f"GBPUSD SELL：ticket #{ticket}")
```

### 示例 3：对冲策略（BUY + SELL）

```python
async def hedging_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 开立方向相反的持仓进行对冲
        buy_ticket = await sugar.buy_market(volume=0.1, magic=1000)
        sell_ticket = await sugar.sell_market(volume=0.1, magic=1000)

        print(f"对冲持仓已开立：BUY #{buy_ticket}，SELL #{sell_ticket}")

        # 之后监控并平掉盈利的一侧
        balance = await sugar.get_balance()
        print(f"余额：${balance}")

    except RuntimeError as e:
        print(f"对冲失败：{e}")
```

---

## 常见问题

**问题 1：混淆 BUY 和 SELL**
```python
# 错误：以为 SELL 是“卖出以平仓”
# SELL 会开立新的持仓，价格下跌时盈利
ticket = await sugar.sell_market()  # 开立新的 SELL 持仓

# 平仓请使用 close_position()
await sugar.close_position(ticket)
```

**解决方法：** 记住，SELL = 开立空头持仓
```python
# 开立空头（SELL）持仓
sell_ticket = await sugar.sell_market()  # 价格下跌时盈利

# 平掉该持仓
await sugar.close_position(sell_ticket)
```

**问题 2：对 BID/ASK 价格的理解有误**
```python
# SELL 使用 BID 价格（较低）
# 当前价格：BID=1.08430，ASK=1.08445
# SELL 在 1.08430（BID）开仓
# 价格跌破 1.08430 时盈利
```

**解决方法：** 记住：SELL 使用 BID，BUY 使用 ASK
```python
bid = await sugar.get_bid()    # 1.08430
ask = await sugar.get_ask()    # 1.08445

# SELL 按 BID 开仓
sell_ticket = await sugar.sell_market()  # 在 1.08430 开仓
```

**问题 3：对盈利方向判断错误**
```python
# 错误：以为价格上涨时会盈利
ticket = await sugar.sell_market()
# 价格从 1.0843 涨到 1.0850
# 结果：亏损（不是盈利）

# 正确：价格下跌时盈利
ticket = await sugar.sell_market()
# 价格从 1.0843 跌到 1.0835
# 结果：盈利
```

---

## 实用技巧

**技巧 1：SELL 前检查趋势**
```python
# 使用简单移动平均线判断趋势
current_price = await sugar.get_bid()

# 价格低于移动平均线（下跌趋势）时 SELL
if current_price < moving_average:
    ticket = await sugar.sell_market()
```

**技巧 2：配合持仓监控使用**
```python
import asyncio

# 开立 SELL 并监控利润
ticket = await sugar.sell_market(volume=0.1)

# 轮询持仓利润，直到达到目标
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    if pos is None:
        break  # 持仓已不存在
    print(f"当前利润：${pos.profit:.2f}")

    # 达到利润目标时平仓
    if pos.profit >= 50.0:
        await sugar.close_position(ticket)
        break

    await asyncio.sleep(1)
```

**技巧 3：SELL 前检查 Spread**
```python
# 卖出前确认 Spread 较小
spread = await sugar.get_spread()

if spread < 0.0002:  # EURUSD 的 2 pips
    ticket = await sugar.sell_market()
else:
    print(f"SELL 的 Spread 太大：{spread}")
```

---

## 📚 另请参阅

- [buy_market](buy_market.md) - 按市价开立 BUY 持仓
- [sell_limit](sell_limit.md) - 下达 SELL LIMIT 挂单
- [sell_stop](sell_stop.md) - 下达 SELL STOP 挂单
- [sell_market_with_sltp](../5.%20Trading_With_SLTP/sell_market_with_sltp.md) - 开立带 SL/TP 的 SELL 持仓
- [close_position](../6.%20Position_Management/close_position.md) - 按 ticket 平仓

