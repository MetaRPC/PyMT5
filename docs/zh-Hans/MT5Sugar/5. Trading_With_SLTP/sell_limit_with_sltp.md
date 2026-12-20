# 下达带 SL/TP 的 SELL LIMIT 订单（`sell_limit_with_sltp`）

> **Sugar 方法：** 下达包含 Stop Loss 和 Take Profit 的 SELL LIMIT 挂单。

**API 信息：**

* **方法：** `sugar.sell_limit_with_sltp(symbol, volume, price, sl, tp, sl_pips, tp_pips, comment, magic)`
* **返回值：** 订单 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def sell_limit_with_sltp(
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
| `price` | `float` | 是 | `0.0` | 限价（必须高于当前 BID） |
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

- 在当前价格上方下达 SELL LIMIT 订单
- 为挂单设置 SL/TP
- 订单成交后，SL/TP 会自动生效
- 支持绝对价格和相对于入场价的 pips 两种写法

**主要行为：**

- SELL LIMIT 价格必须高于当前 BID
- 根据入场价格（而不是当前价格）计算 SL/TP
- SELL：SL 在入场价上方，TP 在入场价下方
- 使用入场价作为 pips 计算的基准
- 订单会保持挂单状态，直到价格到达指定水平

---

## ⚡ 内部实现

```
MT5Sugar.sell_limit_with_sltp()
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
3. 根据入场价格计算 SL/TP：SL = price + (pips × point × 10)，TP = price - (pips × point × 10)
4. 使用 TMT5_ORDER_TYPE_SELL_LIMIT 创建带 SL/TP 的 OrderSendRequest
5. 通过 Service → Account → gRPC 发送订单
6. 返回订单 ticket；订单继续保持挂单状态

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1059`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `sell_limit_with_sltp()`：**

- 想在更高价位卖出，并自动进行风险管理
- 提前设置入场价、SL 和 TP
- 实施带保护设置的逢高卖出策略
- 在市场价格变动前预先设置订单

**以下情况不要使用：**

- 需要立即入场（使用 `sell_market_with_sltp()`）
- 想在订单成交后修改 SL/TP
- 价格可能永远不会到达限价

---

## 🔗 示例

### 示例 1：用 pips 设置保护并逢高卖出

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_rally_protected():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 当前 BID：1.0850
    # 在 1.0870 下达带 SL/TP 的 SELL LIMIT
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0870,
        volume=0.1,
        sl_pips=50,   # SL 设在入场价 1.0870 上方 50 pips
        tp_pips=100,  # TP 设在入场价 1.0870 下方 100 pips
        comment="Sell rally protected"
    )

    print(f"SELL LIMIT 订单：#{ticket}，价格 1.0870")
    print("成交后：SL=1.0920，TP=1.0770")
```

### 示例 2：在阻力位入场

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

    # 阻力位在 1.0900
    resistance = 1.0900

    # 在阻力位下达 SELL LIMIT，并设置绝对价格 SL/TP
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.1,
        sl=resistance + 0.0030,  # SL 在阻力位上方 30 pips
        tp=resistance - 0.0100,  # TP 在下方 100 pips
        comment="Resistance rejection"
    )

    print(f"阻力位 {resistance} 的订单：#{ticket}")
```

### 示例 3：阶梯式止盈目标

```python
async def profit_ladder():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 先开立 SELL 持仓
    sell_ticket = await sugar.sell_market(volume=0.3)

    # 然后下达 SELL LIMIT 订单作为止盈目标
    bid = await sugar.get_bid()  # 1.0850

    targets = [
        (0.1, bid + 0.0030, 50),   # +30 pips：平 0.1 lot，SL 50
        (0.1, bid + 0.0050, 30),   # +50 pips：平 0.1 lot，SL 30
        (0.1, bid + 0.0100, 20)    # +100 pips：平 0.1 lot，SL 20
    ]

    tickets = []
    for volume, entry, sl_pips in targets:
        ticket = await sugar.sell_limit_with_sltp(
            price=entry,
            volume=volume,
            sl_pips=sl_pips,
            tp_pips=50,
            comment=f"Target at {entry}"
        )
        tickets.append(ticket)
        print(f"止盈目标 #{ticket}，价格 {entry}")
```

---

## 常见问题

**问题 1：入场价低于当前 BID**
```python
# 错误：SELL LIMIT 必须高于当前价格
bid = await sugar.get_bid()  # 1.0850

try:
    ticket = await sugar.sell_limit_with_sltp(
        price=1.0840,  # 低于当前 BID
        sl_pips=50,
        tp_pips=100
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid price"
```

**解决方法：** 确保限价高于当前 BID
```python
bid = await sugar.get_bid()  # 1.0850
entry_price = bid + 0.0020   # 1.0870（高于当前价格）

ticket = await sugar.sell_limit_with_sltp(
    price=entry_price,
    sl_pips=50,
    tp_pips=100
)
```

**问题 2：SELL 的 SL/TP 方向错误**
```python
# 错误：SL 低于入场价，TP 高于入场价，方向反了！
ticket = await sugar.sell_limit_with_sltp(
    price=1.0870,
    sl=1.0850,  # 错误：低于入场价
    tp=1.0900   # 错误：高于入场价
)
```

**解决方法：** SELL = SL 在上方，TP 在下方
```python
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # 高于入场价（1.0920）
    tp=entry - 0.0100   # 低于入场价（1.0770）
)
```

**问题 3：使用当前价格而不是入场价计算**
```python
# 错误：SL/TP 是相对于当前价格，而不是入场价
bid = await sugar.get_bid()  # 1.0850
entry = 1.0870

ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=bid + 0.0050,  # 错误：根据当前价格计算（1.0900）
    tp=bid - 0.0100   # 错误：根据当前价格计算（1.0750）
)
# 订单在 1.0870 成交时，SL 距离入场价只有 30 pips！
```

**解决方法：** 使用 pips，或根据入场价计算
```python
entry = 1.0870

# 方式 1：使用 pips（自动计算）
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl_pips=50,   # 从入场价起算 50 pips
    tp_pips=100   # 从入场价起算 100 pips
)

# 方式 2：根据入场价计算
ticket = await sugar.sell_limit_with_sltp(
    price=entry,
    sl=entry + 0.0050,  # 根据入场价计算
    tp=entry - 0.0100   # 根据入场价计算
)
```

---

## 实用技巧

**技巧 1：提前在关键价位设置订单**
```python
# 在市场价格到达阻力位前下单
resistances = [1.0900, 1.0950, 1.1000]

tickets = []
for resistance in resistances:
    ticket = await sugar.sell_limit_with_sltp(
        price=resistance,
        volume=0.01,
        sl_pips=50,
        tp_pips=100,
        comment=f"R at {resistance}"
    )
    tickets.append(ticket)

print(f"已在 {len(tickets)} 个阻力位下单")
```

**技巧 2：根据入场距离调整 SL**
```python
# 目标越近，SL 也设得越紧
bid = await sugar.get_bid()  # 1.0850

targets = [
    (1.0860, 30),  # 目标近，SL 较紧
    (1.0880, 40),  # 目标中等，SL 也适中
    (1.0900, 50)   # 目标较远，SL 留得更宽
]

for entry, sl_pips in targets:
    ticket = await sugar.sell_limit_with_sltp(
        price=entry,
        volume=0.01,
        sl_pips=sl_pips,
        tp_pips=100,
        comment=f"Entry {entry}, SL {sl_pips}"
    )
```

**技巧 3：配合分批建仓使用**
```python
# 先开立小额持仓，之后通过限价单增加仓位
initial = await sugar.sell_market_with_sltp(
    volume=0.05,
    sl_pips=50,
    tp_pips=150
)

# 价格反弹至阻力位时再加仓
bid = await sugar.get_bid()
add_on = await sugar.sell_limit_with_sltp(
    price=bid + 0.0020,  # 上方 20 pips
    volume=0.05,
    sl_pips=50,
    tp_pips=150,
    comment="Add-on position"
)

print(f"初始持仓：#{initial}，加仓：#{add_on}")
```

---

## 📚 另请参阅

- [buy_limit_with_sltp](buy_limit_with_sltp.md) - 下达带 SL/TP 的 BUY LIMIT
- [sell_market_with_sltp](sell_market_with_sltp.md) - 按市价开立带 SL/TP 的 SELL
- [sell_limit](../4.%20Simple_Trading/sell_limit.md) - 下达不带 SL/TP 的 SELL LIMIT
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 成交后修改 SL/TP

