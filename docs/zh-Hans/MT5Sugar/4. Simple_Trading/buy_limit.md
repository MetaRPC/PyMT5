# 下达 BUY LIMIT 订单（`buy_limit`）

> **Sugar 方法：** 下达 BUY LIMIT 挂单，在当前价格下方买入。

**API 信息：**

* **方法：** `sugar.buy_limit(symbol, volume, price, comment, magic)`
* **返回值：** 订单 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def buy_limit(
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
| `price` | `float` | 是 | `0.0` | 限价（必须低于当前 ASK） |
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

- 创建 BUY LIMIT 挂单
- ASK 价格跌至指定水平时触发
- 触发后自动转为 BUY 持仓
- 订单会保持挂单状态，直到触发或取消

**主要行为：**

- BUY LIMIT 价格必须低于当前 ASK
- 订单会按指定价格或更优价格成交
- 用于以较低价格买入（逢低买入）
- 不使用滑点（限价单按指定价格成交）

---

## ⚡ 内部实现

```
MT5Sugar.buy_limit()
    ↓ 创建 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 使用 TMT5_ORDER_TYPE_BUY_LIMIT 创建 OrderSendRequest
2. Sugar 将请求传给 Service.place_order()
3. Service 转发给 Account.order_send()
4. Account 向终端发送 gRPC 请求
5. Sugar 校验 returned_code 是否为 10009（TRADE_RETCODE_DONE）
6. 返回结果中的 result.order 作为订单 ticket
7. 在价格到达限价前，订单会继续保持挂单状态

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:658`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `buy_limit()`：**

- 想以更低价格买入，等待价格回调
- 希望在价格到达指定水平前提前安排入场
- 避免立即成交时支付更高价格
- 实施逢低买入策略

**以下情况不要使用：**

- 需要立即开仓（使用 `buy_market()`）
- 想在当前价格上方买入（使用 `buy_stop()`）
- 价格可能永远不会到达限价（可考虑市价单）

---

## 🔗 示例

### 示例 1：基本 BUY LIMIT 订单

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_the_dip():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 ASK：1.0850
    # 在 1.0840 下达 BUY LIMIT（低于当前价格）
    ticket = await sugar.buy_limit(
        price=1.0840,
        volume=0.1,
        comment="Buy dip at 1.0840"
    )

    print(f"BUY LIMIT 订单已下达：#{ticket}")

# 输出：
# BUY LIMIT order placed: #123456791
```

### 示例 2：多个限价单（网格交易）

```python
async def buy_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前价格：1.0850
    # 在多个价位下达 BUY LIMIT 订单
    levels = [1.0840, 1.0830, 1.0820, 1.0810]

    tickets = []
    for price in levels:
        ticket = await sugar.buy_limit(
            price=price,
            volume=0.01,
            comment=f"Grid buy at {price}"
        )
        tickets.append(ticket)
        print(f"订单 #{ticket}，价格 {price}")

    print(f"已下达订单总数：{len(tickets)}")
```

### 示例 3：有条件的限价单

```python
async def smart_limit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 获取当前价格
    ask = await sugar.get_ask()

    # 在当前价格下方 20 pips 下达限价单
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    limit_price = ask - (20 * point * 10)  # 低于当前价格 20 pips

    # 确认价格有效
    if limit_price > 0:
        ticket = await sugar.buy_limit(
            price=limit_price,
            volume=0.1,
            comment=f"Limit 20 pips below"
        )
        print(f"BUY LIMIT 价格已设为 {limit_price}")
    else:
        print("计算出的限价无效")
```

---

## 常见问题

**问题 1：价格高于当前 ASK**
```python
# 错误：BUY LIMIT 必须低于当前价格
# 当前 ASK：1.0850
try:
    ticket = await sugar.buy_limit(price=1.0860)  # 高于当前价格
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY LIMIT"
```

**解决方法：** 确保限价低于当前 ASK
```python
ask = await sugar.get_ask()  # 1.0850
limit_price = ask - 0.0010   # 1.0840（低于当前价格）
ticket = await sugar.buy_limit(price=limit_price)
```

**问题 2：价格格式错误**
```python
# 错误：把 pips 当作价格传入
ticket = await sugar.buy_limit(price=20)  # 错误：20 不是价格
```

**解决方法：** 使用实际价格，不要传入 pips
```python
# 先获取当前价格
ask = await sugar.get_ask()  # 1.0850

# 计算目标价
target = ask - 0.0020  # EURUSD 下方 20 pips

ticket = await sugar.buy_limit(price=target)  # 1.0830
```

---

## 实用技巧

**技巧 1：使用 symbol 的小数位数控制价格精度**
```python
# 确保价格的小数位数正确
symbol_info = await sugar.get_symbol_info()
digits = symbol_info.digits

# 按 symbol 的小数位数舍入限价
ask = await sugar.get_ask()
limit_price = round(ask - 0.0020, digits)

ticket = await sugar.buy_limit(price=limit_price)
```

**技巧 2：监控挂单状态**
```python
# 下达限价单
ticket = await sugar.buy_limit(price=1.0840)

# 检查订单仍在挂单，还是已经成交
orders = await sugar._service.get_opened_orders()

for order in orders.order_infos:
    if order.ticket == ticket:
        print(f"订单 {ticket} 仍在挂单")
        break
else:
    print(f"订单 {ticket} 已成交（已转为持仓）")
```

**技巧 3：成交后再设置 Stop Loss**
```python
# 先下达限价单，成交后再修改并添加 SL
ticket = await sugar.buy_limit(price=1.0840, volume=0.1)

# 等待订单成交（转为持仓）
# 然后添加止损
try:
    await sugar.modify_position_sltp(
        ticket=ticket,
        sl=1.0820  # 20 pips 止损
    )
except ValueError:
    print("订单尚未成交")
```

---

## 📚 另请参阅

- [sell_limit](sell_limit.md) - 下达 SELL LIMIT 挂单
- [buy_stop](buy_stop.md) - 下达 BUY STOP 挂单
- [buy_market](buy_market.md) - 立即开立 BUY 持仓
- [buy_limit_with_sltp](../5.%20Trading_With_SLTP/buy_limit_with_sltp.md) - 下达带 SL/TP 的 BUY LIMIT

