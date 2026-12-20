# 按市价开立 BUY 持仓（`buy_market`）

> **Sugar 方法：** 一次调用即可按当前市场价格开立 BUY 持仓。

**API 信息：**

* **方法：** `sugar.buy_market(symbol, volume, comment, magic)`
* **返回值：** 持仓 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def buy_market(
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

- 从终端获取当前 ASK 价格
- 创建 BUY 市价单请求
- 以 10 点的滑点容差执行订单
- 成功时返回 ticket 编号

**主要行为：**

- BUY = 价格上涨时盈利
- 使用 ASK 价格（较高的价格）
- 默认滑点：10 点
- 订单失败时抛出异常
- 持仓会立即按市价开立

---

## ⚡ 内部实现

```
MT5Sugar.buy_market()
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
2. Sugar 使用 TMT5_ORDER_TYPE_BUY 创建 OrderSendRequest
3. Sugar 将请求传给 Service.place_order()
4. Service 转发给 Account.order_send()
5. Account 向终端发送 gRPC 请求
6. Sugar 校验 returned_code 是否为 10009（TRADE_RETCODE_DONE）
7. 返回结果中的 result.order 作为 ticket 编号

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:568`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `buy_market()`：**

- 预期价格会上涨
- 需要立即开仓
- 不需要在入场时设置 Stop Loss 或 Take Profit（简单入场）
- 构建基础交易策略

**以下情况不要使用：**

- 需要在入场时设置 SL/TP（使用 `buy_market_with_sltp()`）
- 想按指定价格入场（使用 `buy_limit()` 或 `buy_stop()`）
- 市场已收盘或流动性不足
- 价格波动过快（可考虑使用挂单）

---

## 🔗 示例

### 示例 1：基本 BUY 持仓

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def simple_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 使用默认手数（0.01 lot）开立 BUY 持仓
    ticket = await sugar.buy_market()
    print(f"持仓已开立：#{ticket}")

# 输出：
# Position opened: #123456789
```

### 示例 2：使用自定义参数开 BUY 持仓

```python
async def buy_with_params():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 在 GBPUSD 上开立 0.1 lot BUY 持仓
    ticket = await sugar.buy_market(
        symbol="GBPUSD",
        volume=0.1,
        comment="Bull trend entry",
        magic=12345
    )

    print(f"GBPUSD BUY：ticket #{ticket}")
```

### 示例 3：错误处理

```python
async def safe_buy():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        ticket = await sugar.buy_market(volume=0.1)
        print(f"成功！Ticket：{ticket}")

        # 交易后获取当前余额
        balance = await sugar.get_balance()
        print(f"最新余额：${balance}")

    except RuntimeError as e:
        print(f"订单执行失败：{e}")
        # 处理失败情况（例如，保证金不足、市场已收盘）
```

---

## 常见问题

**问题 1：没有指定 symbol**
```python
# 错误：没有设置默认 symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
ticket = await sugar.buy_market()  # 抛出 ValueError
```

**解决方法：** 始终设置默认值或明确传入 symbol
```python
# 方式 1：设置默认值
sugar = MT5Sugar(..., default_symbol="EURUSD")
ticket = await sugar.buy_market()

# 方式 2：明确传入
ticket = await sugar.buy_market(symbol="EURUSD")
```

**问题 2：保证金不足**
```python
# 错误：尝试开立的持仓规模超过账户保证金承受能力
try:
    ticket = await sugar.buy_market(volume=10.0)  # 手数过大
except RuntimeError as e:
    print(e)  # "Order failed: code=10019, comment=Insufficient margin"
```

**解决方法：** 交易前检查可用保证金
```python
free_margin = await sugar.get_free_margin()
# 根据可用保证金计算安全手数
safe_volume = min(requested_volume, free_margin / margin_per_lot)
```

**问题 3：市场已收盘**
```python
# 错误：周末或节假日期间尝试交易
try:
    ticket = await sugar.buy_market()  # 市场已收盘
except RuntimeError as e:
    print(e)  # "Order failed: code=10018, comment=Market is closed"
```

**解决方法：** 检查市场交易时间，或妥善处理异常
```python
try:
    ticket = await sugar.buy_market()
except RuntimeError as e:
    if "Market is closed" in str(e):
        print("市场已收盘，稍后再试")
    else:
        raise
```

---

## 实用技巧

**技巧 1：保存 ticket，以便后续操作**
```python
# 开立持仓并保存 ticket
ticket = await sugar.buy_market(volume=0.1)

# 之后平掉这个指定持仓
await sugar.close_position(ticket)
```

**技巧 2：用 Magic Number 对交易分组**
```python
# 策略 1 的交易使用 Magic Number 1000
ticket1 = await sugar.buy_market(magic=1000)

# 策略 2 的交易使用 Magic Number 2000
ticket2 = await sugar.buy_market(magic=2000)

# 按 Magic Number 筛选，只平掉策略 1 的交易
```

**技巧 3：开仓前检查价格**
```python
# 确认入场价格合适
bid = await sugar.get_bid()
ask = await sugar.get_ask()
spread = ask - bid

# 只在 Spread 合理时交易
if spread < 0.0005:  # EURUSD 的 5 pips
    ticket = await sugar.buy_market()
else:
    print(f"Spread 太大：{spread}")
```

---

## 📚 另请参阅

- [sell_market](sell_market.md) - 按市价开立 SELL 持仓
- [buy_limit](buy_limit.md) - 下达 BUY LIMIT 挂单
- [buy_stop](buy_stop.md) - 下达 BUY STOP 挂单
- [buy_market_with_sltp](../5.%20Trading_With_SLTP/buy_market_with_sltp.md) - 开立带 SL/TP 的 BUY 持仓
- [close_position](../6.%20Position_Management/close_position.md) - 按 ticket 平仓

