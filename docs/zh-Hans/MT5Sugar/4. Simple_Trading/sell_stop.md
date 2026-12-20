# 下达 SELL STOP 订单（`sell_stop`）

> **Sugar 方法：** 在当前价格下方下达 SELL STOP 挂单，用于跌破入场。

**API 信息：**

* **方法：** `sugar.sell_stop(symbol, volume, price, comment, magic)`
* **返回值：** 订单 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def sell_stop(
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
| `price` | `float` | 是 | `0.0` | Stop 价格（必须低于当前 BID） |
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

- 创建 SELL STOP 挂单
- BID 价格跌至指定水平时触发
- 触发后自动转为 SELL 持仓
- 订单会保持挂单状态，直到触发或取消

**主要行为：**

- SELL STOP 价格必须低于当前 BID
- 用于跌破交易（价格跌破支撑位时卖出）
- Stop 价格到达后按市价成交（不保证在指定价格成交）
- 适用于趋势跟随和跌破支撑位策略

---

## ⚡ 内部实现

```
MT5Sugar.sell_stop()
    ↓ 创建 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 使用 TMT5_ORDER_TYPE_SELL_STOP 创建 OrderSendRequest
2. Sugar 将请求传给 Service.place_order()
3. Service 转发给 Account.order_send()
4. Account 向终端发送 gRPC 请求
5. Sugar 校验 returned_code 是否为 10009（TRADE_RETCODE_DONE）
6. 返回结果中的 result.order 作为订单 ticket
7. 在价格到达 Stop 水平前，订单会继续保持挂单状态

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:778`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `sell_stop()`：**

- 交易价格跌破支撑位
- 顺应下跌趋势，卖出下行动能
- 只有价格确认方向后才入场
- 实施跌破策略

**以下情况不要使用：**

- 需要立即开仓（使用 `sell_market()`）
- 想在更高价位卖出（使用 `sell_limit()`）
- 价格可能在到达 Stop 前反转
- 市场处于区间震荡，容易出现假跌破

---

## 🔗 示例

### 示例 1：基本跌破入场

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakdown_sell():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 BID：1.0850
    # 支撑位：1.0830
    # 在支撑位下方下达 SELL STOP
    ticket = await sugar.sell_stop(
        price=1.0825,
        volume=0.1,
        comment="Breakdown sell at 1.0825"
    )

    print(f"SELL STOP 订单已下达：#{ticket}")

# 输出：
# SELL STOP order placed: #123456794
```

### 示例 2：设置多个支撑位

```python
async def tiered_breakdown():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前价格：1.0850
    # 关键支撑位
    supports = [1.0830, 1.0800, 1.0770]

    tickets = []
    for support in supports:
        # 在每个支撑位下方稍远处下达 SELL STOP
        stop_price = support - 0.0005  # 下方 5 pips

        ticket = await sugar.sell_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakdown {support}"
        )
        tickets.append(ticket)
        print(f"SELL STOP：{stop_price}，ticket #{ticket}")

    print(f"跌破订单总数：{len(tickets)}")
```

### 示例 3：使用 SELL STOP 顺势交易

```python
async def downtrend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 获取当前低点价格
    bid = await sugar.get_bid()

    # 在当前价格下方 20 pips 下达 SELL STOP
    # 只有下跌趋势延续时才会入场
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = bid - (20 * point * 10)  # 下方 20 pips

    ticket = await sugar.sell_stop(
        price=stop_price,
        volume=0.1,
        comment="Downtrend confirmation"
    )

    print(f"SELL STOP 价格：{stop_price}（确认下跌趋势）")
    print(f"订单：#{ticket}")
```

---

## 常见问题

**问题 1：价格高于当前 BID**
```python
# 错误：SELL STOP 必须低于当前价格
# 当前 BID：1.0850
try:
    ticket = await sugar.sell_stop(price=1.0860)  # 高于当前价格
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for SELL STOP"
```

**解决方法：** 确保 Stop 价格低于当前 BID
```python
bid = await sugar.get_bid()  # 1.0850
stop_price = bid - 0.0020    # 1.0830（低于当前价格）
ticket = await sugar.sell_stop(price=stop_price)
```

**问题 2：把 SELL STOP 和 SELL LIMIT 混淆**
```python
# SELL LIMIT：在当前价格上方卖出（争取更高价格）
# SELL STOP：在当前价格下方卖出（跌破入场）

# 当前价格：1.0850

# LIMIT：价格涨至 1.0870 时卖出
sell_limit = await sugar.sell_limit(price=1.0870)

# STOP：价格跌至 1.0830 时卖出
sell_stop = await sugar.sell_stop(price=1.0830)
```

**问题 3：假跌破**
```python
# 价格触及 Stop 后反转
# 订单在 1.0830 触发，随后价格涨至 1.0850
# 结果：很快出现亏损

# Stop 订单设在 1.0830
ticket = await sugar.sell_stop(price=1.0830)
# 价格短暂跌至 1.0829（触发订单）
# 随后反弹至 1.0850（产生亏损）
```

**解决方法：** 在重要价位之外留出缓冲
```python
# 在支撑位下方增加缓冲
support = 1.0830
buffer = 0.0005  # 5 pips 的缓冲

stop_price = support - buffer  # 1.0825
ticket = await sugar.sell_stop(price=stop_price)
```

---

## 实用技巧

**技巧 1：参考前一日低点**
```python
# 跌破策略：价格低于昨日低点时卖出
yesterday_low = 1.0835

# 在下方 5 pips 下达 SELL STOP
stop_price = yesterday_low - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    volume=0.1,
    comment="Below yesterday low"
)
```

**技巧 2：结合多个时间周期**
```python
# 在多个时间周期的支撑位下方设置 SELL STOP
h4_support = 1.0830
h1_support = 1.0840
m15_support = 1.0845

# 选取最强（最低）的支撑位
main_support = min(h4_support, h1_support, m15_support)

# 在最强支撑位下方下单
stop_price = main_support - 0.0005

ticket = await sugar.sell_stop(
    price=stop_price,
    comment="Multi-timeframe breakdown"
)
```

---

## 📚 另请参阅

- [buy_stop](buy_stop.md) - 下达 BUY STOP 挂单
- [sell_limit](sell_limit.md) - 下达 SELL LIMIT 挂单
- [sell_market](sell_market.md) - 立即开立 SELL 持仓

