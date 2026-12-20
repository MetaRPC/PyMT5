# 开立带 SL/TP 的 BUY 持仓（`buy_market_with_sltp`）

> **Sugar 方法：** 一次调用即可按市价开立 BUY 持仓并设置 Stop Loss 和 Take Profit。

**API 信息：**

* **方法：** `sugar.buy_market_with_sltp(symbol, volume, sl, tp, sl_pips, tp_pips, comment, magic)`
* **返回值：** 持仓 ticket 编号（`int`）
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def buy_market_with_sltp(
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

- 按当前 ASK 价格开立 BUY 持仓
- 自动设置 Stop Loss 和 Take Profit
- 支持绝对价格和 pips 两种写法
- 使用 symbol 的 point 值根据 pips 计算 SL/TP

**主要行为：**

- BUY：SL 设在入场价下方，TP 设在入场价上方
- 可以使用绝对价格（sl、tp）或 pips（sl_pips、tp_pips）
- pips 计算方式：`price ± (pips × point × 10)`
- 使用 pips 时会获取 symbol 信息
- 默认滑点：10 点

---

## ⚡ 内部实现

```
MT5Sugar.buy_market_with_sltp()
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

1. Sugar 获取当前 tick（ASK 价格）
2. 提供 sl_pips 或 tp_pips 时，获取 symbol 信息中的 point 值
3. 计算 SL/TP 价格：SL = ask - (pips × point × 10)，TP = ask + (pips × point × 10)
4. 创建包含 stop_loss 和 take_profit 字段的 OrderSendRequest
5. 通过 Service → Account → gRPC 发送订单
6. 成功时返回 ticket 编号

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:824`
- Service：`src/pymt5/mt5_service.py:929`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1713`

---

## 适用场景

**以下情况使用 `buy_market_with_sltp()`：**

- 入场时就需要风险控制（必须设置 SL/TP）
- 想用 pips 设置 SL/TP，避免自己计算价格
- 使用固定风险/回报参数的自动化策略
- 需要开仓后立即获得保护

**以下情况不要使用：**

- 想稍后再加 SL/TP（先使用 `buy_market()`，之后调用 `modify_position_sltp()`）
- 需要复杂的订单修改逻辑
- 暂时不需要设置 SL/TP

---

## 🔗 示例

### 示例 1：使用 pips（推荐）

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def buy_with_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 开立 BUY，SL 为 50 pips，TP 为 100 pips
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl_pips=50,   # SL 设在入场价下方 50 pips
        tp_pips=100,  # TP 设在入场价上方 100 pips
        comment="1:2 risk/reward"
    )

    print(f"BUY 持仓已开立：#{ticket}")
    print("SL：50 pips，TP：100 pips（风险/回报比 1:2）")

# 输出：
# BUY position opened: #123456795
# SL: 50 pips, TP: 100 pips (1:2 R/R)
```

### 示例 2：使用绝对价格

```python
async def buy_with_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 获取当前价格
    ask = await sugar.get_ask()  # 1.0850

    # 按指定 SL/TP 价格开立 BUY
    ticket = await sugar.buy_market_with_sltp(
        volume=0.1,
        sl=1.0800,  # Stop Loss 设为 1.0800
        tp=1.0950,  # Take Profit 设为 1.0950
        comment="Support/Resistance levels"
    )

    print(f"BUY 入场价：{ask}")
    print("SL：1.0800，TP：1.0950")
```

### 示例 3：风险管理策略

```python
async def fixed_risk_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 固定风险：账户余额的 1%
    balance = await sugar.get_balance()
    risk_amount = balance * 0.01  # 风险为 1%

    # 根据 50 pip 的 SL 计算交易量
    # 对 EURUSD：0.1 lot 每变动 1 pip 约为 $1
    sl_pips = 50
    volume = risk_amount / (sl_pips * 10)  # 简化计算

    # 按 1:2 风险/回报比开仓
    ticket = await sugar.buy_market_with_sltp(
        volume=round(volume, 2),
        sl_pips=50,
        tp_pips=100,  # 回报为风险的 2 倍
        comment=f"1% risk = ${risk_amount:.2f}"
    )

    print(f"持仓：#{ticket}")
    print(f"风险：${risk_amount:.2f}（余额 ${balance} 的 1%）")
    print(f"手数：{volume:.2f} lots")
```

---

## 常见问题

**问题 1：混用 pips 和绝对价格**
```python
# 错误：不要同时混用 sl/tp 与 sl_pips/tp_pips
ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,      # 绝对价格
    tp_pips=100     # pips
)
# 两个参数都会被使用，tp_pips 会覆盖 tp
```

**解决方法：** 只用绝对价格或只用 pips，不要混用
```python
# 方式 1：全部使用 pips
ticket = await sugar.buy_market_with_sltp(sl_pips=50, tp_pips=100)

# 方式 2：全部使用绝对价格
ticket = await sugar.buy_market_with_sltp(sl=1.0800, tp=1.0950)
```

**问题 2：BUY 的 SL/TP 方向错误**
```python
# 错误：SL 高于入场价、TP 低于入场价，方向反了！
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0900,  # 错误：SL 高于入场价
    tp=1.0800   # 错误：TP 低于入场价
)
# 订单很可能失败，或立即触发止损/止盈
```

**解决方法：** 记住 BUY：SL 在下方，TP 在上方
```python
ask = await sugar.get_ask()  # 1.0850

ticket = await sugar.buy_market_with_sltp(
    sl=1.0800,  # 正确：SL 低于入场价（50 pips）
    tp=1.0950   # 正确：TP 高于入场价（100 pips）
)
```

**问题 3：SL/TP 离入场价太近**
```python
# 错误：没有满足经纪商规定的最小止损距离
try:
    ticket = await sugar.buy_market_with_sltp(
        sl_pips=1,   # 太近（经纪商最低要求为 10 pips）
        tp_pips=2
    )
except RuntimeError as e:
    print(e)  # "Order failed: Invalid stops"
```

**解决方法：** 查看经纪商要求的最小止损距离
```python
# 设置合理的 SL/TP 距离
ticket = await sugar.buy_market_with_sltp(
    sl_pips=20,   # 高于经纪商最低要求
    tp_pips=40
)
```

---

## 实用技巧

**技巧 1：快速设置 1:2 风险/回报比**
```python
# TP 设为 SL 的 2 倍，即风险/回报比为 1:2
sl_pips = 50
tp_pips = sl_pips * 2  # 100 pips

ticket = await sugar.buy_market_with_sltp(
    volume=0.1,
    sl_pips=sl_pips,
    tp_pips=tp_pips,
    comment="1:2 R/R"
)
```

**技巧 2：用 pips 在不同 symbol 上保持一致的风险距离**
```python
# 同一组 pip 数值可用于不同 symbol
for symbol in ["EURUSD", "GBPUSD", "USDJPY"]:
    ticket = await sugar.buy_market_with_sltp(
        symbol=symbol,
        volume=0.01,
        sl_pips=50,
        tp_pips=100
    )
    print(f"{symbol} 持仓：#{ticket}")
```

**技巧 3：计算实际风险金额**
```python
# 交易前检查实际金额风险
sl_pips = 50
volume = 0.1

# 对 EURUSD：0.1 lot 每 1 pip 约为 $1
risk_dollars = sl_pips * (volume / 0.1) * 1

print(f"{volume} lots、SL 为 {sl_pips} pips 时的风险：${risk_dollars}")

if risk_dollars <= 100:  # 检查风险上限
    ticket = await sugar.buy_market_with_sltp(
        volume=volume,
        sl_pips=sl_pips,
        tp_pips=sl_pips * 2
    )
```

---

## 📚 另请参阅

- [sell_market_with_sltp](sell_market_with_sltp.md) - 开立带 SL/TP 的 SELL 持仓
- [buy_limit_with_sltp](buy_limit_with_sltp.md) - 下达带 SL/TP 的 BUY LIMIT
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 开立不带 SL/TP 的 BUY 持仓
- [modify_position_sltp](../6.%20Position_Management/modify_position_sltp.md) - 开仓后修改 SL/TP

