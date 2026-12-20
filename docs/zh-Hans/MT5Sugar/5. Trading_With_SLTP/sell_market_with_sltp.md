# 开立带 SL/TP 的 SELL 持仓（`sell_market_with_sltp`）

> **Sugar 方法：** 一次调用即可按市价开立 SELL 持仓并设置 Stop Loss 和 Take Profit。

**API 信息：**

* **方法：** `sugar.sell_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **返回值：** 持仓 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def sell_market_with_sltp(
    self,
    symbol: Optional[str] = None,
    volume: float = 0.01,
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
| `volume` | `float` | 否 | `0.01` | 持仓手数 |
| `sl` | `Optional[float]` | 否 | `None` | Stop Loss 价格（绝对价格） |
| `tp` | `Optional[float]` | 否 | `None` | Take Profit 价格（绝对价格） |
| `sl_pips` | `Optional[float]` | 否 | `None` | Stop Loss（pips），可替代 sl |
| `tp_pips` | `Optional[float]` | 否 | `None` | Take Profit（pips），可替代 tp |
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

- 按当前 BID 价格开立 SELL 持仓
- 自动设置 Stop Loss 和 Take Profit
- 支持绝对价格和 pips 两种写法
- 使用 symbol 的 point 值根据 pips 计算 SL/TP

**主要行为：**

- SELL：SL 设在入场价上方，TP 设在入场价下方
- 可以使用绝对价格（sl、tp）或 pips（sl_pips、tp_pips）
- pips 计算方式：SL = bid + (pips × point × 10)，TP = bid - (pips × point × 10)
- 使用 pips 时会获取 symbol 信息
- 默认滑点：10 点

---

## ⚡ 内部实现

```
MT5Sugar.sell_market_with_sltp()
    ↓ 获取价格
MT5Service.get_symbol_tick()
    ↓ 如果提供了 pips，则获取
MT5Sugar.get_symbol_info()
    ↓ 计算 SL/TP 价格
    ↓ 创建带 SL/TP 的 OrderSendRequest
MT5Service.place_order()
    ↓ 调用
MT5Account.order_send()
    ↓ gRPC protobuf
TradingHelperService.OrderSend()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 获取当前 tick（BID 价格）
2. 提供 sl_pips 或 tp_pips 时，获取 symbol 信息中的 point 值
3. 计算 SL/TP 价格：SL = bid + (pips × point × 10)，TP = bid - (pips × point × 10)
4. 创建包含 stop_loss 和 take_profit 字段的 OrderSendRequest
5. 通过 Service → Account → gRPC 发送订单
6. 成功时返回 ticket 编号

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:903`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `sell_market_with_sltp()`：**

- 入场时就需要风险控制（必须设置 SL/TP）
- 想用 pips 设置 SL/TP，避免自己计算价格
- 使用固定风险/回报参数的自动化策略
- 预期价格会下跌，并希望预先明确风险

**以下情况不要使用：**

- 想稍后再加 SL/TP（先使用 `sell_market()`，之后调用 `modify_position_sltp()`）
- 需要复杂的订单修改逻辑
- 暂时不需要设置 SL/TP

---

## 🔗 示例

### 示例 1：使用 pips（推荐）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def sell_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立 SELL，SL 为 50 pips，TP 为 100 pips
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL 设在入场价上方 50 pips
        tp_pips=100,  # TP 设在入场价下方 100 pips
        comment="1:2 risk/reward"
    )

    print(f"SELL 持仓已开立：#{ticket}")
    print("SL：50 pips，TP：100 pips（风险/回报比 1:2）")

# 输出：
# SELL position opened: #123456796
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### 示例 2：使用绝对价格

```python
async def sell_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 获取当前价格
    bid = await sugar.get_bid()  # 1.0850

    # 按指定 SL/TP 价格开立 SELL
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=1.0900,  # Stop Loss 设为 1.0900（高于入场价）
        tp=1.0750,  # Take Profit 设为 1.0750（低于入场价）
        comment="Resistance/Support levels"
    )

    print(f"SELL 入场价：{bid}")
    print("SL：1.0900，TP：1.0750")
```

### 示例 3：下跌趋势策略

```python
async def downtrend_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 简单检查是否处于下跌趋势
    bid = await sugar.get_bid()

    # 预期下跌趋势延续，开立 SELL
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=40,   # 较紧的止损
        tp_pips=120,  # 回报为风险的 3 倍
        comment="Downtrend continuation"
    )

    print(f"SELL 持仓：#{ticket}")
    print("风险/回报比：1:3")

    # 监控持仓
    floating_profit = await sugar.get_floating_profit()
    print(f"当前 P/L：${floating_profit:.2f}")
```

---

## 常见问题

**问题 1：SELL 的 SL/TP 方向错误**
```python
# 错误：SL 低于入场价，TP 高于入场价，方向反了！
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0800,  # 错误：SL 低于入场价
    tp=1.0900   # 错误：TP 高于入场价
)
# 订单很可能失败，或立即触发止损/止盈
```

**解决方法：** 记住 SELL：SL 在上方，TP 在下方
```python
bid = await sugar.get_bid()  # 1.0850

ticket = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 正确：SL 高于入场价（50 pips）
    tp=1.0750   # 正确：TP 低于入场价（100 pips）
)
```

**问题 2：混淆 BUY 和 SELL 的 SL/TP 方向**
```python
# BUY：SL 在下方，TP 在上方
buy_ticket = await sugar.buy_market_with_sltp(
    sl_pips=50,  # 入场价下方 50 pips
    tp_pips=100  # 入场价上方 100 pips
)

# SELL：SL 在上方，TP 在下方（方向相反！）
sell_ticket = await sugar.sell_market_with_sltp(
    sl_pips=50,  # 入场价上方 50 pips
    tp_pips=100  # 入场价下方 100 pips
)
```

**问题 3：多笔交易重复使用相同绝对价格**
```python
# 错误：市场价格变动后，之前的 SL/TP 可能不再合适
first_bid = await sugar.get_bid()  # 1.0850
ticket1 = await sugar.sell_market_with_sltp(
    sl=1.0900,
    tp=1.0750
)

# 1 小时后，价格来到 1.0800
ticket2 = await sugar.sell_market_with_sltp(
    sl=1.0900,  # 仍然有效，但距离很远（100 pips！）
    tp=1.0750   # 已经触及！订单会失败
)
```

**解决方法：** 使用 pips，保持距离一致
```python
# 无论当前价格是多少，都会按入场价计算
ticket1 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)

# 之后也会按相同距离正确计算
ticket2 = await sugar.sell_market_with_sltp(sl_pips=50, tp_pips=100)
```

---

## 实用技巧

**技巧 1：价格下跌时等待更好的 SELL 入场价**
```python
# 如果价格正在下跌，可以等待更好的入场价
initial_bid = await sugar.get_bid()  # 1.0850

# 等待 60 秒
await asyncio.sleep(60)

new_bid = await sugar.get_bid()  # 1.0840

# 入场价更好（价格已经下跌）
if new_bid < initial_bid:
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl_pips=50,
        tp_pips=100,
        comment="Improved entry"
    )
```

**技巧 2：结合阻力位**
```python
# 在阻力位附近卖出，并把 SL 设在阻力位上方
resistance = 1.0900
bid = await sugar.get_bid()

# 只有接近阻力位时才交易
if abs(bid - resistance) < 0.0010:  # 10 pips 以内
    ticket = await sugar.sell_market_with_sltp(
        volume=0.1,
        sl=resistance + 0.0010,  # SL 在阻力位上方 10 pips
        tp=resistance - 0.0100,  # TP 在下方 100 pips
        comment="Sell at resistance"
    )
```

**技巧 3：分批开立多个持仓**
```python
# 开立多个 SELL 持仓，并分别设置 TP 目标
base_sl_pips = 50

tickets = []
for i in range(3):
    tp_pips = 50 + (i * 25)  # TP 分别为 50、75、100 pips

    ticket = await sugar.sell_market_with_sltp(
        volume=0.01,
        sl_pips=base_sl_pips,
        tp_pips=tp_pips,
        comment=f"Scaled TP {tp_pips}"
    )
    tickets.append(ticket)

print(f"已分批开立 {len(tickets)} 个持仓")
```

---

## 📚 另请参阅

- [buy_market_with_sltp](buy_market_with_sltp.md) - 开立带 SL/TP 的 BUY 持仓
- [sell_limit_with_sltp](sell_limit_with_sltp.md) - 下达带 SL/TP 的 SELL LIMIT
- [sell_market](../4.%20Simple_Trading/sell_market.md) - 开立不带 SL/TP 的 SELL 持仓
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 开仓后修改 SL/TP

