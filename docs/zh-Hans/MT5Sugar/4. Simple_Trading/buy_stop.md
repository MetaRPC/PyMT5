# 下达 BUY STOP 订单（`buy_stop`）

> **Sugar 方法：** 在当前价格上方下达 BUY STOP 挂单，用于突破入场。

**API 信息：**

* **方法：** `sugar.buy_stop(symbol, volume, price, comment, magic)`
* **返回值：** 订单 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def buy_stop(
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
| `price` | `float` | 是 | `0.0` | Stop 价格（必须高于当前 ASK） |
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

- 创建 BUY STOP 挂单
- ASK 价格上涨至指定水平时触发
- 触发后自动转为 BUY 持仓
- 订单会保持挂单状态，直到触发或取消

**主要行为：**

- BUY STOP 价格必须高于当前 ASK
- 用于突破交易（价格突破阻力位时买入）
- Stop 价格到达后按市价成交（不保证在指定价格成交）
- 适用于趋势跟随策略

---

## ⚡ 内部实现

```
MT5Sugar.buy_stop()
    ↓ 创建 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 使用 TMT5_ORDER_TYPE_BUY_STOP 创建 OrderSendRequest
2. Sugar 将请求传给 Service.place_order()
3. Service 转发给 Account.order_send()
4. Account 向终端发送 gRPC 请求
5. Sugar 校验 returned_code 是否为 10009（TRADE_RETCODE_DONE）
6. 返回结果中的 result.order 作为订单 ticket
7. 订单会一直保持挂单，直到价格到达 Stop 水平

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:738`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `buy_stop()`：**

- 交易向上突破阻力位
- 顺应上升趋势，买入上涨动能
- 只有价格确认方向后才入场
- 实施突破策略

**以下情况不要使用：**

- 需要立即开仓（使用 `buy_market()`）
- 想以更低价格买入（使用 `buy_limit()`）
- 价格可能在到达 Stop 前反转
- 市场处于区间震荡，容易出现假突破

---

## 🔗 示例

### 示例 1：基本突破入场

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def breakout_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 ASK：1.0850
    # 阻力位：1.0870
    # 在阻力位上方下达 BUY STOP
    ticket = await sugar.buy_stop(
        price=1.0875,
        volume=0.1,
        comment="Breakout buy at 1.0875"
    )

    print(f"BUY STOP 订单已下达：#{ticket}")

# 输出：
# BUY STOP order placed: #123456793
```

### 示例 2：设置多个突破价位

```python
async def tiered_breakout():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前价格：1.0850
    # 关键阻力位
    resistances = [1.0870, 1.0900, 1.0930]

    tickets = []
    for resistance in resistances:
        # 在每个阻力位上方稍远处下达 BUY STOP
        stop_price = resistance + 0.0005  # 上方 5 pips

        ticket = await sugar.buy_stop(
            price=stop_price,
            volume=0.01,
            comment=f"Breakout {resistance}"
        )
        tickets.append(ticket)
        print(f"BUY STOP：{stop_price}，ticket #{ticket}")

    print(f"突破订单总数：{len(tickets)}")
```

### 示例 3：使用 BUY STOP 顺势交易

```python
async def trend_following():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 获取当前最高价
    ask = await sugar.get_ask()

    # 在当前价格上方 20 pips 下达 BUY STOP
    # 只有上升趋势延续时才会入场
    symbol_info = await sugar.get_symbol_info()
    point = symbol_info.point

    stop_price = ask + (20 * point * 10)  # 上方 20 pips

    ticket = await sugar.buy_stop(
        price=stop_price,
        volume=0.1,
        comment="Trend confirmation"
    )

    print(f"BUY STOP 价格：{stop_price}（确认上升趋势）")
    print(f"订单：#{ticket}")
```

---

## 常见问题

**问题 1：价格低于当前 ASK**
```python
# 错误：BUY STOP 必须高于当前价格
# 当前 ASK：1.0850
try:
    ticket = await sugar.buy_stop(price=1.0840)  # 低于当前价格
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price for BUY STOP"
```

**解决方法：** 确保 Stop 价格高于当前 ASK
```python
ask = await sugar.get_ask()  # 1.0850
stop_price = ask + 0.0020    # 1.0870（高于当前价格）
ticket = await sugar.buy_stop(price=stop_price)
```

**问题 2：把 BUY STOP 和 BUY LIMIT 混淆**
```python
# BUY LIMIT：在当前价格下方买入（争取更低价格）
# BUY STOP：在当前价格上方买入（突破入场）

# 当前价格：1.0850

# LIMIT：价格跌至 1.0840 时买入
buy_limit = await sugar.buy_limit(price=1.0840)

# STOP：价格涨至 1.0870 时买入
buy_stop = await sugar.buy_stop(price=1.0870)
```

**问题 3：假突破**
```python
# 价格触及 Stop 后反转
# 订单在 1.0870 触发，随后价格跌至 1.0850
# 结果：很快出现亏损

# Stop 订单设在 1.0870
ticket = await sugar.buy_stop(price=1.0870)
# 价格短暂上涨至 1.0871（触发订单）
# 随后回落至 1.0850（产生亏损）
```

**解决方法：** 在重要价位之外留出缓冲
```python
# 在阻力位上方增加缓冲
resistance = 1.0870
buffer = 0.0005  # 5 pips 的缓冲

stop_price = resistance + buffer  # 1.0875
ticket = await sugar.buy_stop(price=stop_price)
```

---

## 实用技巧

**技巧 1：配合 Stop Loss 使用**
```python
# 下达 BUY STOP，并提前规划 SL
stop_price = 1.0870
stop_loss = 1.0850  # 比入场价低 20 pips

# 下单
ticket = await sugar.buy_stop(price=stop_price)

# 订单成交（转为持仓）后添加 SL
# 监控订单，并在持仓建立后修改
```

**技巧 2：参考前一日高点**
```python
# 突破策略：价格高于昨日高点时买入
yesterday_high = 1.0865

# 在上方 5 pips 下达 BUY STOP
stop_price = yesterday_high + 0.0005

ticket = await sugar.buy_stop(
    price=stop_price,
    volume=0.1,
    comment="Above yesterday high"
)
```

---

## 📚 另请参阅

- [sell_stop](sell_stop.md) - 下达 SELL STOP 挂单
- [buy_limit](buy_limit.md) - 下达 BUY LIMIT 挂单
- [buy_market](buy_market.md) - 立即开立 BUY 持仓

