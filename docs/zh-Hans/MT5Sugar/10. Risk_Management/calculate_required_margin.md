# 计算所需保证金（`calculate_required_margin`）

> **Sugar 方法：**根据指定参数计算开立头寸所需的保证金。

**API 信息：**

* **方法：**`sugar.calculate_required_margin(symbol, volume, order_type)`
* **返回值：**账户货币计价的所需保证金，类型为 float
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def calculate_required_margin(
    self,
    symbol: str,
    volume: float,
    order_type: Optional[int] = None
) -> float
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |
| `volume` | `float` | 是 | - | 头寸交易量，单位为 lots |
| `order_type` | `Optional[int]` | 否 | `None` | 订单类型 enum（默认 BUY） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `float` | 账户货币计价的所需保证金（例如 USD） |

---

## 🏛️ 核心要点

**功能：**

- 计算开立头寸所需的保证金
- 使用 MT5 内置的保证金计算
- 根据杠杆和 symbol 参数进行计算
- 以账户货币返回金额

**主要行为：**

- 未指定订单类型时默认使用 BUY
- 使用当前市场价格（BUY 使用 ASK，SELL 使用 BID）
- 计算公式：`margin = (volume × contract_size × price) / leverage`
- 绕过 Service 层，直接调用 Account
- 返回 MT5 实际计算出的保证金要求

**公式：**

```
margin = (volume × contract_size × price) / leverage
```

---

## ⚡ 内部调用流程

```
MT5Sugar.calculate_required_margin()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates OrderCalcMarginRequest
    ↓ calls
MT5Account.order_calc_margin(request)
    ↓ gRPC protobuf
TradingService.OrderCalcMargin()
    ↓ MT5 Terminal calculates margin
    ↓ returns result.margin
```

**调用链：**

1. Sugar 调用 Service.get_symbol_tick() 获取当前价格
2. Sugar 根据 order_type 确定价格（BUY 使用 ASK，SELL 使用 BID）
3. Sugar 使用 symbol、type、volume 和 price 创建 OrderCalcMarginRequest
4. Sugar 从 Service 获取 Account 实例
5. Sugar 直接调用 Account.order_calc_margin()
6. Account 发送 gRPC 保证金计算请求
7. 终端计算精确的保证金要求
8. 以 float 形式返回保证金金额

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1841`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1892`

---

## 适用场景

**在以下情况使用 `calculate_required_margin()`：**

- 交易前检查保证金是否充足
- 计算可承担的最大头寸规模
- 进行风险管理计算
- 下单前进行校验
- 监控保证金水平

**以下情况不建议使用：**

- 不需要精确保证金时（可以使用估算值）
- 已经知道大致的保证金金额时
- 不受保证金限制时
- 对性能要求极高时

---

## 🔗 示例

### 示例 1：下单前检查保证金

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_margin():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    volume = 1.0

    # 计算所需保证金
    margin_needed = await sugar.calculate_required_margin(symbol, volume)

    # 获取可用保证金
    free_margin = await sugar.get_free_margin()

    print(f"所需保证金：${margin_needed:.2f}")
    print(f"可用保证金：${free_margin:.2f}")

    if margin_needed <= free_margin:
        print("保证金充足，正在开仓")
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"订单已开立：{ticket}")
    else:
        print("保证金不足")
        shortage = margin_needed - free_margin
        print(f"缺少：${shortage:.2f}")

# Output:
# Required margin: $1084.32
# Available margin: $5000.00
# Sufficient margin - opening position
# Order opened: 123456789
```

### 示例 2：计算可承担的最大交易量

```python
async def max_affordable_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 获取可用保证金
    free_margin = await sugar.get_free_margin()

    print(f"可用保证金：${free_margin:.2f}")

    # 使用二分查找计算最大交易量
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= free_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # 按 symbol 的步长舍入
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    margin_for_best = await sugar.calculate_required_margin(symbol, best_volume)

    print(f"可承担的最大交易量：{best_volume} lots")
    print(f"所需保证金：${margin_for_best:.2f}")

# Output:
# Available margin: $5000.00
# Maximum affordable volume: 4.61 lots
# Margin required: $4998.23
```

### 示例 3：比较不同 symbol 的保证金要求

```python
async def compare_margin_requirements():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 1.0

    print(f"{volume} lot 所需保证金：")

    for symbol in symbols:
        margin = await sugar.calculate_required_margin(symbol, volume)
        print(f"  {symbol}：${margin:.2f}")

    # 获取可用保证金
    free_margin = await sugar.get_free_margin()
    print(f"\n可用保证金：${free_margin:.2f}")

    # 找出保证金要求最低的 symbol
    margins = {}
    for symbol in symbols:
        margins[symbol] = await sugar.calculate_required_margin(symbol, volume)

    cheapest = min(margins, key=margins.get)
    print(f"\n交易成本最低：{cheapest}（${margins[cheapest]:.2f}）")

# Output:
# Margin required for 1.0 lot:
#   EURUSD: $1084.32
#   GBPUSD: $1267.89
#   USDJPY: $1493.85
#   XAUUSD: $20435.00
#
# Available margin: $5000.00
#
# Cheapest to trade: EURUSD ($1084.32)
```

---

## 常见问题

**问题 1：没有考虑现有头寸**
```python
# 注意：可用保证金已经考虑了未平仓头寸
margin_needed = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

# 这样比较是正确的——未平仓头寸已经降低了 free_margin
if margin_needed <= free_margin:
    # 可以安全开仓
```

**问题 2：使用过时的保证金计算结果**
```python
# 价格会变化，保证金也会随之变化
margin = await sugar.calculate_required_margin("EURUSD", 1.0)

await asyncio.sleep(60)

# 此时保证金计算结果已经过时
if margin <= free_margin:  # 使用了旧的保证金数值
    await sugar.buy_market("EURUSD", volume=1.0)
```

**解决方法：**下单前立即重新计算
```python
# 临近下单时重新计算保证金
margin = await sugar.calculate_required_margin("EURUSD", 1.0)
free_margin = await sugar.get_free_margin()

if margin <= free_margin:
    # 立即执行下单
    await sugar.buy_market("EURUSD", volume=1.0)
```

**问题 3：忽略 order_type 参数**
```python
# 大多数情况下，BUY 和 SELL 的保证金相同
# 但某些 symbol 可能会因方向不同而采用不同的保证金要求

margin_buy = await sugar.calculate_required_margin("XAUUSD", 1.0)
# 默认使用 BUY
```

**解决方法：**需要时明确指定订单类型
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# BUY 订单
margin_buy = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_BUY
)

# SELL 订单
margin_sell = await sugar.calculate_required_margin(
    "XAUUSD",
    1.0,
    order_type=trade_pb2.ORDER_TYPE_TF_SELL
)
```

---

## 实用技巧

**技巧 1：编写保证金充足性检查辅助函数**
```python
async def check_sufficient_margin(sugar, symbol, volume):
    """检查开立头寸所需的保证金是否充足。"""
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()

    if margin_needed > free_margin:
        shortage = margin_needed - free_margin
        raise ValueError(
            f"保证金不足：需要 ${margin_needed:.2f}，"
            f"可用 ${free_margin:.2f}，还差 ${shortage:.2f}"
        )

    return True

# 用法
try:
    await check_sufficient_margin(sugar, "EURUSD", 10.0)
    ticket = await sugar.buy_market("EURUSD", volume=10.0)
except ValueError as e:
    print(f"无法开仓：{e}")
```

**技巧 2：模拟交易后的保证金水平**
```python
async def simulate_trade_impact(sugar, symbol, volume):
    """展示开仓后保证金水平可能发生的变化。"""
    # 当前账户状态
    equity = await sugar.get_equity()
    margin = await sugar.get_margin()
    free_margin = await sugar.get_free_margin()
    margin_level = await sugar.get_margin_level()

    # 计算所需的额外保证金
    additional_margin = await sugar.calculate_required_margin(symbol, volume)

    # 模拟交易后的账户状态
    new_margin = margin + additional_margin
    new_free_margin = free_margin - additional_margin
    new_margin_level = (equity / new_margin) * 100 if new_margin > 0 else 0

    print("当前状态：")
    print(f"  保证金：${margin:.2f}")
    print(f"  可用保证金：${free_margin:.2f}")
    print(f"  保证金水平：{margin_level:.2f}%")

    print(f"\n开立 {volume} lots {symbol} 头寸后：")
    print(f"  保证金：${new_margin:.2f}（增加 ${additional_margin:.2f}）")
    print(f"  可用保证金：${new_free_margin:.2f}")
    print(f"  保证金水平：{new_margin_level:.2f}%")

    if new_margin_level < 100:
        print("\n警告：保证金水平将低于 100%！")

# 用法
await simulate_trade_impact(sugar, "EURUSD", 5.0)
```

**技巧 3：计算满足目标保证金水平的交易量**
```python
async def calculate_volume_for_margin_level(sugar, symbol, target_margin_level=200.0):
    """计算能维持目标保证金水平的交易量。"""
    equity = await sugar.get_equity()
    current_margin = await sugar.get_margin()

    # 计算允许增加的最大保证金
    max_total_margin = equity / (target_margin_level / 100)
    max_additional_margin = max_total_margin - current_margin

    if max_additional_margin <= 0:
        print("当前保证金水平已低于目标值")
        return 0.0

    # 使用二分查找交易量
    min_vol = 0.01
    max_vol = 100.0
    best_volume = 0.01

    while max_vol - min_vol > 0.01:
        test_vol = (min_vol + max_vol) / 2

        margin_needed = await sugar.calculate_required_margin(symbol, test_vol)

        if margin_needed <= max_additional_margin:
            best_volume = test_vol
            min_vol = test_vol
        else:
            max_vol = test_vol

    # 按 symbol 的步长舍入
    info = await sugar.get_symbol_info(symbol)
    best_volume = round(best_volume / info.volume_step) * info.volume_step

    return best_volume

# 用法
volume = await calculate_volume_for_margin_level(sugar, "EURUSD", target_margin_level=200.0)
print(f"为维持 200% 保证金水平，可安全使用 {volume} lots")
```

---

## 📚 另请参阅

- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 获取可用保证金
- [get_margin_level](../2.%20Account_Properties/get_margin_level.md) - 获取保证金水平百分比
- [can_open_position](can_open_position.md) - 校验是否可以开立头寸
- [calculate_position_size](calculate_position_size.md) - 根据风险计算头寸规模
