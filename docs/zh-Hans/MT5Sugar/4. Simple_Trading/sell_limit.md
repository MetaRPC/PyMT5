# 下达 SELL LIMIT 订单（`sell_limit`）

> **Sugar 方法：** 在当前价格上方下达 SELL LIMIT 挂单。

**API 信息：**

* **方法：** `sugar.sell_limit(symbol, volume, price, comment, magic)`
* **返回值：** 订单 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def sell_limit(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    comment: str = "",
    magic: int = 0
) -> int
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | 交易 symbol（未指定时使用默认值） |
| `volume` | `float` | 否 | `0.01` | 订单手数 |
| `price` | `float` | 是 | `0.0` | 限价（必须高于当前 BID） |
| `comment` | `str` | 否 | `""` | 订单备注（可在终端中查看） |
| `magic` | `int` | 否 | `0` | 用于识别订单的 Magic Number |

---

## 返回值

| 类型 | 说明 |
|------|-------------|
| `int` | 订单 ticket 编号（唯一标识符） |

**可能抛出的异常：**

- 未指定 symbol 且没有默认值时抛出 `ValueError`
- 下单失败（returned_code != 10009）时抛出 `RuntimeError`

---

## 🏛️ 基本说明

**功能：**

- 创建 SELL LIMIT 挂单
- BID 价格上涨至指定水平时触发
- 触发后自动转为 SELL 持仓
- 订单会保持挂单状态，直到触发或取消

**主要行为：**

- SELL LIMIT 价格必须高于当前 BID
- 订单会按指定价格或更优价格成交
- 用于在更高价位卖出（逢高卖出）
- 不使用滑点（限价单按指定价格成交）

---

## ⚡ 内部实现

```
MT5Sugar.sell_limit()
    ↓ 创建 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 使用 TMT5_ORDER_TYPE_SELL_LIMIT 创建 OrderSendRequest
2. Sugar 将请求传给 Service.place_order()
3. Service 转发给 Account.order_send()
4. Account 向终端发送 gRPC 请求
5. Sugar 校验 returned_code 是否为 10009（TRADE_RETCODE_DONE）
6. 返回结果中的 result.order 作为订单 ticket
7. 在价格到达限价前，订单会继续保持挂单状态

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:698`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `sell_limit()`：**

- 想以更高价格卖出，等待价格反弹
- 希望在价格到达指定水平前提前安排入场
- 预期价格先上涨再下跌，想在高位卖出
- 实施逢高卖出策略

**以下情况不要使用：**

- 需要立即开仓（使用 `sell_market()`）
- 想在当前价格下方卖出（使用 `sell_stop()`）
- 价格可能永远不会到达限价（可考虑市价单）

---

## 🔗 示例

### 示例 1：基本 SELL LIMIT 订单

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_the_rally():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 BID：1.0850
    # 在 1.0860 下达 SELL LIMIT（高于当前价格）
    ticket = await sugar.sell_limit(
        price=1.0860,
        volume=0.1,
        comment="Sell rally at 1.0860"
    )

    print(f"SELL LIMIT 订单已下达：#{ticket}")

# 输出：
# SELL LIMIT order placed: #123456792
```

### 示例 2：设置止盈目标

```python
async def profit_targets():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 先开立 BUY 持仓
    buy_ticket = await sugar.buy_market(volume=0.3)
    print(f"BUY 持仓：#{buy_ticket}")

    # 设置 SELL LIMIT 订单作为止盈目标
    # 当前价格：1.0850
    bid = await sugar.get_bid()

    targets = [
        (0.1, bid + 0.0030),  # 止盈 30 pips：0.1 lot
        (0.1, bid + 0.0050),  # 止盈 50 pips：0.1 lot
        (0.1, bid + 0.0100)   # 止盈 100 pips：0.1 lot
    ]

    for volume, price in targets:
        ticket = await sugar.sell_limit(
            price=price,
            volume=volume,
            comment=f"TP at {price}"
        )
        print(f"止盈目标 #{ticket}，价格 {price}")
```

### 示例 3：在阻力位卖出

```python
async def sell_at_resistance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 已知阻力位
    resistance = 1.0900

    # 当前价格
    bid = await sugar.get_bid()

    # 只有当前价格低于阻力位时才下单
    if bid < resistance:
        ticket = await sugar.sell_limit(
            price=resistance,
            volume=0.1,
            comment="Sell at resistance"
        )
        print(f"SELL LIMIT 已设在阻力位 {resistance}：#{ticket}")

        # 计算距离阻力位的点数
        pips_away = (resistance - bid) / 0.0001
        print(f"距离阻力位 {pips_away:.1f} pips")
    else:
        print("当前价格已经高于阻力位")
```

---

## 常见问题

**问题 1：价格低于当前 BID**
```python
# 错误：SELL LIMIT 必须高于当前价格
# 当前 BID：1.0850
try:
    ticket = await sugar.sell_limit(price=1.0840)  # 低于当前价格
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL LIMIT"
```

**解决方法：** 确保限价高于当前 BID
```python
bid = await sugar.get_bid()  # 1.0850
limit_price = bid + 0.0010   # 1.0860（高于当前价格）
ticket = await sugar.sell_limit(price=limit_price)
```

**问题 2：误以为该方法会平掉 BUY 持仓**
```python
# 错误：以为 SELL LIMIT 会平掉 BUY 持仓
buy_ticket = await sugar.buy_market()

# 这不会平掉 BUY 持仓
# 而是新建一个 SELL LIMIT 挂单
sell_ticket = await sugar.sell_limit(price=1.0870)

# 平掉 BUY 持仓应使用：
await sugar.close_position(buy_ticket)
```

**问题 3：限价离当前价格太远**
```python
# 价格离得太远时，订单可能永远无法成交
bid = await sugar.get_bid()  # 1.0850

# 高出 500 pips 下单（价格可能永远到不了）
ticket = await sugar.sell_limit(price=bid + 0.0500)  # 1.1350
# 订单会一直处于挂单状态
```

**解决方法：** 设置合理的目标价格
```python
bid = await sugar.get_bid()

# 设置合理的目标：高出 20 到 50 pips
realistic_target = bid + 0.0030  # 30 pips
ticket = await sugar.sell_limit(price=realistic_target)
```

---

## 实用技巧

**技巧 1：网格卖出策略**
```python
# 在当前价格上方设置多个 SELL LIMIT 订单
bid = await sugar.get_bid()

# 每隔 10 pips 创建一个网格
for i in range(1, 6):
    price = bid + (i * 0.0010)  # 高出 10、20、30、40、50 pips
    ticket = await sugar.sell_limit(
        price=price,
        volume=0.01,
        comment=f"Grid sell {i}"
    )
    print(f"网格价位 {i}：{price}")
```

**技巧 2：结合支撑位/阻力位**
```python
# 技术分析：在阻力位下单
resistance_levels = [1.0900, 1.0950, 1.1000]

bid = await sugar.get_bid()

# 在上方最近的阻力位下达 SELL LIMIT
for level in resistance_levels:
    if level > bid:
        ticket = await sugar.sell_limit(
            price=level,
            volume=0.1,
            comment=f"Resistance at {level}"
        )
        print(f"已在阻力位下单：{level}")
        break
```

---

## 📚 另请参阅

- [buy_limit](buy_limit.md) - 下达 BUY LIMIT 挂单
- [sell_stop](sell_stop.md) - 下达 SELL STOP 挂单
- [sell_market](sell_market.md) - 立即开立 SELL 持仓
- [sell_limit_with_sltp](../5.%20Trading_With_SLTP/sell_limit_with_sltp.md) - 下达带 SL/TP 的 SELL LIMIT

