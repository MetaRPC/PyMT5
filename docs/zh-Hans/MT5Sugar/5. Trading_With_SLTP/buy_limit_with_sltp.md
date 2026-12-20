# 下达带 SL/TP 的 BUY LIMIT 订单（`buy_limit_with_sltp`）

> **Sugar 方法：** 下达包含 Stop Loss 和 Take Profit 的 BUY LIMIT 挂单。

**API 信息：**

* **方法：** `sugar.buy_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **返回值：** 订单 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def buy_limit_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
    price: float = 0.0,
    sl: Optional[float] = None,
    tp: Optional[float] = None,
    sl_pips: Optional[float] = None,
    tp_pips: Optional[float] = None,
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
| `sl` | `Optional[float]` | 否 | `None` | Stop Loss 价格（绝对价格） |
| `tp` | `Optional[float]` | 否 | `None` | Take Profit 价格（绝对价格） |
| `sl_pips` | `Optional[float]` | 否 | `None` | 从入场价计算的 Stop Loss（pips），可替代 sl |
| `tp_pips` | `Optional[float]` | 否 | `None` | 从入场价计算的 Take Profit（pips），可替代 tp |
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

- 在当前价格下方下达 BUY LIMIT 订单
- 为挂单设置 SL/TP
- 订单成交后，SL/TP 会自动生效
- 支持绝对价格和相对于入场价的 pips 两种写法

**主要行为：**

- BUY LIMIT 价格必须低于当前 ASK
- 根据入场价格（而不是当前价格）计算 SL/TP
- BUY：SL 在入场价下方，TP 在入场价上方
- 使用入场价作为 pips 计算的基准
- 订单会保持挂单状态，直到价格到达指定水平

---

## ⚡ 内部实现

```
MT5Sugar.buy_limit_with_sltp()
    ↓ 如果提供了 pips，则获取
MT5Sugar.get_symbol_info()
    ↓ 根据入场价计算 SL/TP
    ↓ 创建带 SL/TP 的 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 校验入场价格参数
2. 提供 sl_pips 或 tp_pips 时，获取 symbol 信息中的 point 值
3. 根据入场价格计算 SL/TP：SL = price - (pips × point × 10)，TP = price + (pips × point × 10)
4. 使用 TMT5_ORDER_TYPE_BUY_LIMIT 创建带 SL/TP 的 OrderSendRequest
5. 通过 Service → Account → gRPC 发送订单
6. 返回订单 ticket；订单继续保持挂单状态

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:984`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `buy_limit_with_sltp()`：**

- 想在较低价位买入，同时自动进行风险管理
- 提前设置入场价、SL 和 TP
- 实施带保护设置的逢低买入策略
- 在市场价格变动前预先设置订单

**以下情况不要使用：**

- 需要立即入场（使用 `buy_market_with_sltp()`）
- 想在订单成交后修改 SL/TP
- 价格可能永远不会到达限价

---

## 🔗 示例

### 示例 1：用 pips 设置保护并逢低买入

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_dip_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 ASK：1.0850
    # 在 1.0840 下达带 SL/TP 的 BUY LIMIT
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0840,
        volume=0.1,
        sl_pips=50,   # SL 设在入场价 1.0840 下方 50 pips
        tp_pips=100,  # TP 设在入场价 1.0840 上方 100 pips
        comment="Buy dip protected"
    )

    print(f"BUY LIMIT 订单：#{ticket}，价格 1.0840")
    print("成交后：SL=1.0790，TP=1.0940")
```

### 示例 2：在支撑位入场

```python
async def buy_at_support():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 支撑位在 1.0820
    support = 1.0820

    # 在支撑位下 BUY LIMIT，并设置绝对价格 SL/TP
    ticket = await sugar.buy_limit_with_sltp(
        price=support,
        volume=0.1,
        sl=support - 0.0030,  # SL 在支撑位下方 30 pips
        tp=support + 0.0100,  # TP 在上方 100 pips
        comment="Support bounce"
    )

    print(f"支撑位 {support} 的订单：#{ticket}")
```

### 示例 3：带保护的网格交易

```python
async def protected_grid():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 ASK：1.0850
    # 在下方设置 BUY LIMIT 网格
    base_price = 1.0840
    grid_step = 0.0010  # 10 pips

    tickets = []
    for i in range(5):
        entry_price = base_price - (i * grid_step)

        ticket = await sugar.buy_limit_with_sltp(
            price=entry_price,
            volume=0.01,
            sl_pips=50,
            tp_pips=100,
            comment=f"Grid {i+1} at {entry_price}"
        )
        tickets.append(ticket)
        print(f"网格订单 #{ticket}，价格 {entry_price}")

    print(f"网格订单总数：{len(tickets)}")
```

---

## 常见问题

**问题 1：使用当前价格计算 SL/TP**
```python
# 错误：根据当前价格计算 SL/TP
ask = await sugar.get_ask()  # 1.0850
entry_price = 1.0840

# 错误：SL/TP 应以入场价 1.0840 为基准，而不是当前价格 1.0850
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=ask - 0.0050,  # 错误：以当前价格为基准
    tp=ask + 0.0100   # 错误：以当前价格为基准
)
```

**解决方法：** 根据入场价计算 SL/TP，或直接使用 pips
```python
entry_price = 1.0840

# 方式 1：使用 pips（自动根据入场价计算）
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)

# 方式 2：根据入场价计算
ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl=entry_price - 0.0050,  # 根据入场价计算
    tp=entry_price + 0.0100   # 根据入场价计算
)
```

**问题 2：入场价高于当前 ASK**
```python
# 错误：BUY LIMIT 必须低于当前价格
ask = await sugar.get_ask()  # 1.0850

try:
    ticket = await sugar.buy_limit_with_sltp(
        price=1.0860,  # 高于当前 ASK
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**解决方法：** 确保限价低于当前 ASK
```python
ask = await sugar.get_ask()  # 1.0850
entry_price = ask - 0.0010   # 1.0840（低于 ASK）

ticket = await sugar.buy_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**问题 3：忘记 SL/TP 的方向**
```python
# 错误：SL 高于入场价，TP 低于入场价，方向反了！
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl=1.0850,  # 错误：高于入场价
    tp=1.0830   # 错误：低于入场价
)
```

**解决方法：** BUY = SL 在下方，TP 在上方
```python
entry = 1.0840

ticket = await sugar.buy_limit_with_sltp(
    price=entry,
    sl=entry - 0.0050,  # 低于入场价
    tp=entry + 0.0100   # 高于入场价
)
```

---

## 实用技巧

**技巧 1：使用 pips 简化订单设置**
```python
# 使用 pips 自动根据入场价计算正确的 SL/TP
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    volume=0.1,
    sl_pips=50,   # 计算结果为 1.0790
    tp_pips=100,  # 计算结果为 1.0940
    comment="Clean setup"
)
```

**技巧 2：提前在已知价位设置订单**
```python
# 根据经济日历信息：支撑位在 1.0820
# 在市场价格到达该价位前下单
ticket = await sugar.buy_limit_with_sltp(
    price=1.0820,
    volume=0.1,
    sl_pips=30,
    tp_pips=90,
    comment="Pre-placed at support"
)
# 价格跌至 1.0820 前，订单会保持挂单状态
```

**技巧 3：稍后检查订单状态**
```python
# 下单
ticket = await sugar.buy_limit_with_sltp(
    price=1.0840,
    sl_pips=50,
    tp_pips=100
)

# 之后检查订单是否成交
positions = await sugar._service.get_opened_orders()

filled = False
for pos in positions.position_infos:
    if pos.ticket == ticket:
        filled = True
        print(f"订单 #{ticket} 已成交并转为持仓")
        break

if not filled:
    print(f"订单 #{ticket} 仍在挂单")
```

---

## 📚 另请参阅

- [sell_limit_with_sltp](sell_limit_with_sltp.md) - 下达带 SL/TP 的 SELL LIMIT
- [buy_market_with_sltp](buy_market_with_sltp.md) - 按市价开立带 SL/TP 的 BUY
- [buy_limit](../4.%20Simple_Trading/buy_limit.md) - 下达不带 SL/TP 的 BUY LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 成交后修改 SL/TP

