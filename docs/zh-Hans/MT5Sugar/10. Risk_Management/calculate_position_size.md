# 计算头寸规模（`calculate_position_size`）

> **Sugar 方法：**根据账户风险百分比和止损距离计算合适的头寸规模。

**API 信息：**

* **方法：**`sugar.calculate_position_size(symbol, risk_percent, sl_pips)`
* **返回值：**头寸规模，单位为 lots，类型为 float
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def calculate_position_size(
    self,
    symbol: str,
    risk_percent: float,
    sl_pips: float
) -> float
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |
| `risk_percent` | `float` | 是 | - | 占余额的风险百分比（例如 2.0 表示 2%） |
| `sl_pips` | `float` | 是 | - | 止损距离，单位为 pips |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `float` | 按 symbol 交易限制调整后的合适头寸规模，单位为 lots |

---

## 🏛️ 核心要点

**功能：**

- 根据固定风险百分比计算头寸规模
- 使用标准外汇风险管理公式
- 自动根据 symbol 的交易量限制调整结果
- 返回可直接用于下单的交易量

**主要行为：**

- 公式：`volume = (balance × risk% / 100) / (sl_pips × pip_value)`
- pip 值按以下方式计算：`point × 10 × contract_size`
- 将交易量舍入到 symbol 的 volume_step
- 将交易量限制在 volume_min 和 volume_max 之间
- 计算基于账户当前余额

**风险管理计算步骤：**

1. 计算账户货币计价的风险金额
2. 计算 1 lot 的 pip 值
3. 按 `风险金额 / (sl_pips × pip 值)` 计算交易量
4. 将结果舍入并限制在 symbol 的交易量范围内

---

## ⚡ 内部调用流程

```
MT5Sugar.calculate_position_size()
    ↓ calls
MT5Sugar.get_balance()
    ↓ calls
MT5Sugar.get_symbol_info(symbol)
    ↓ calculates:
        risk_amount = balance × (risk_percent / 100)
        pip_value = point × 10 × contract_size
        volume = risk_amount / (sl_pips × pip_value)
    ↓ rounds to volume_step
    ↓ clamps to volume_min/volume_max
    ↓ returns adjusted volume
```

**调用链：**

1. Sugar 调用 get_balance() 获取当前余额
2. Sugar 调用 get_symbol_info() 获取 symbol 参数
3. Sugar 根据余额和 risk_percent 计算 risk_amount
4. Sugar 根据 point 和 contract_size 计算 pip_value
5. Sugar 使用公式计算原始交易量
6. Sugar 将交易量舍入到 volume_step
7. Sugar 将交易量限制在 volume_min 和 volume_max 之间
8. 返回最终交易量

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1724`
- 使用的方法：get_balance（第 386 行）、get_symbol_info（第 1615 行）

---

## 适用场景

**在以下情况使用 `calculate_position_size()`：**

- 实施固定百分比风险管理
- 构建自动交易系统
- 计算风险可控的头寸规模
- 根据风险设置头寸规模
- 遵循资金管理规则

**以下情况不建议使用：**

- 使用固定 lots 时
- 手动决定头寸规模时
- 不使用止损时
- 需要更复杂的风险计算时
- 头寸规模已预先确定时

---

## 🔗 示例

### 示例 1：每笔交易承担 2% 风险

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def risk_based_trading():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0  # 每笔交易承担 2% 风险
    sl_pips = 50  # 止损距离为 50 pips

    # 计算头寸规模
    volume = await sugar.calculate_position_size(
        symbol,
        risk_percent,
        sl_pips
    )

    # 获取账户信息
    balance = await sugar.get_balance()

    print(f"账户余额：${balance:.2f}")
    print(f"每笔交易风险：{risk_percent}% = ${balance * 0.02:.2f}")
    print(f"止损距离：{sl_pips} pips")
    print(f"头寸规模：{volume} lots")

    # 按计算出的规模下单
    current_ask = await sugar.get_ask(symbol)
    sl_price = current_ask - (sl_pips * 0.0001)

    ticket = await sugar.buy_market_with_sltp(
        symbol,
        volume=volume,
        sl=sl_price
    )
    print(f"订单已提交：{ticket}")

# Output:
# Account balance: $10000.00
# Risk per trade: 2.0% = $200.00
# Stop loss: 50 pips
# Position size: 0.4 lots
# Order placed: 123456789
```

### 示例 2：比较不同风险水平

```python
async def compare_risk_levels():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    sl_pips = 30

    # 尝试不同的风险水平
    risk_levels = [0.5, 1.0, 2.0, 5.0]

    print(f"{symbol} 在止损 {sl_pips} pips 时对应的头寸规模：")

    for risk_pct in risk_levels:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_pct,
            sl_pips
        )

        print(f"  风险 {risk_pct}%：{volume} lots")

# Output:
# Position sizes for EURUSD with 30 pip SL:
#   0.5% risk: 0.17 lots
#   1.0% risk: 0.33 lots
#   2.0% risk: 0.67 lots
#   5.0% risk: 1.67 lots
```

### 示例 3：比较窄止损与宽止损

```python
async def compare_stop_losses():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    risk_percent = 2.0

    # 比较不同的止损距离
    stop_losses = [20, 50, 100, 200]

    print(f"风险为 {risk_percent}% 时对应的头寸规模：")

    for sl_pips in stop_losses:
        volume = await sugar.calculate_position_size(
            symbol,
            risk_percent,
            sl_pips
        )

        print(f"  止损 {sl_pips} pips：{volume} lots")

# Output:
# Position sizes at 2.0% risk:
#   20 pip SL: 1.0 lots
#   50 pip SL: 0.4 lots
#   100 pip SL: 0.2 lots
#   200 pip SL: 0.1 lots
```

---

## 常见问题

**问题 1：把 points 当成 pips 使用**
```python
# 错误：sl_pips 参数需要 pips，而不是 points
sl_points = 200  # EURUSD 中 200 points = 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_points)
# 这里会按 200 pips 而不是 20 pips 计算，交易量会小 10 倍
```

**解决方法：**将 points 换算为 pips
```python
sl_points = 200
sl_pips = sl_points / 10  # 20 pips

volume = await sugar.calculate_position_size("EURUSD", 2.0, sl_pips)
```

**问题 2：没有检查最小交易量**
```python
# 止损很小或风险比例较低时，计算结果可能低于最小交易量
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)
# 即使计算结果为 0.001，也会返回 volume_min（0.01）
```

**解决方法：**检查返回值
```python
volume = await sugar.calculate_position_size("EURUSD", 0.1, 5)

info = await sugar.get_symbol_info("EURUSD")
if volume == info.volume_min:
    print(f"注意：当前使用最小交易量 {volume}")
    print("可以考虑提高风险比例或扩大止损距离")
```

**问题 3：交易过程中余额发生变化**
```python
# 按起始余额计算交易量
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 多笔交易后，余额发生了变化
# 但仍使用之前算出的交易量
await sugar.buy_market("EURUSD", volume=volume)  # 实际风险可能不再是 2%
```

**解决方法：**每笔交易前重新计算
```python
# 每笔交易前都重新计算
volume = await sugar.calculate_position_size("EURUSD", 2.0, 50)

# 随后立即使用计算结果
ticket = await sugar.buy_market("EURUSD", volume=volume)
```

---

## 实用技巧

**技巧 1：编写带校验的安全头寸规模计算函数**
```python
async def safe_position_size(sugar, symbol, risk_pct, sl_pips):
    """计算头寸规模并进行校验。"""
    # 计算头寸规模
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 获取交易限制
    info = await sugar.get_symbol_info(symbol)

    # 检查是否达到最小值
    if volume == info.volume_min:
        print(f"警告：当前交易量已达到最小值 {volume}")
        print(f"实际风险可能高于 {risk_pct}%")

    # 检查是否达到最大值
    if volume == info.volume_max:
        print(f"警告：当前交易量已达到最大值 {volume}")
        print(f"风险超过 {risk_pct}%——请降低风险或扩大 SL 距离")

    return volume

# 用法
volume = await safe_position_size(sugar, "EURUSD", 2.0, 50)
```

**技巧 2：计算实际金额风险**
```python
async def show_dollar_risk(sugar, symbol, risk_pct, sl_pips):
    """计算并显示金额风险。"""
    balance = await sugar.get_balance()
    volume = await sugar.calculate_position_size(symbol, risk_pct, sl_pips)

    # 获取 symbol 信息
    info = await sugar.get_symbol_info(symbol)

    # 计算 pip 值
    pip_value = info.point * 10 * info.contract_size

    # 计算金额风险
    dollar_risk = sl_pips * pip_value * volume

    print(f"余额：${balance:.2f}")
    print(f"风险：{risk_pct}% = ${balance * (risk_pct/100):.2f}")
    print(f"交易量：{volume} lots")
    print(f"SL：{sl_pips} pips")
    print(f"实际风险：${dollar_risk:.2f}")

# 用法
await show_dollar_risk(sugar, "EURUSD", 2.0, 50)
```

**技巧 3：为多个头寸分配风险**
```python
async def allocate_risk_to_positions(sugar, positions, total_risk_pct):
    """将总风险分配给多个头寸。"""
    # 平均分配风险
    risk_per_position = total_risk_pct / len(positions)

    sizes = {}
    for pos in positions:
        symbol = pos["symbol"]
        sl_pips = pos["sl_pips"]

        volume = await sugar.calculate_position_size(
            symbol,
            risk_per_position,
            sl_pips
        )

        sizes[symbol] = volume

    return sizes

# 用法
positions = [
    {"symbol": "EURUSD", "sl_pips": 50},
    {"symbol": "GBPUSD", "sl_pips": 60},
    {"symbol": "USDJPY", "sl_pips": 40}
]

sizes = await allocate_risk_to_positions(sugar, positions, total_risk_pct=6.0)
# 每个头寸承担 2% 风险（6% / 3 个头寸）

for symbol, volume in sizes.items():
    print(f"{symbol}：{volume} lots")
```

---

## 📚 另请参阅

- [calculate_required_margin](calculate_required_margin.md) - 计算头寸所需保证金
- [can_open_position](can_open_position.md) - 检查是否可以开立头寸
- [get_balance](../2.%20Account_Properties/get_balance.md) - 获取账户余额
- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 获取 symbol 参数
