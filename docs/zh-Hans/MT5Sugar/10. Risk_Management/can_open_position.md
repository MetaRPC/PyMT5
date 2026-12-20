# 检查是否可以开仓（`can_open_position`）

> **Sugar 方法：**根据指定参数检查是否可以开立头寸。

**API 信息：**

* **方法：**`sugar.can_open_position(symbol, volume)`
* **返回值：**由 (can_open: bool, reason: str) 组成的元组
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def can_open_position(
    self,
    symbol: str,
    volume: float
) -> Tuple[bool, str]
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |
| `volume` | `float` | 是 | - | 头寸交易量，单位为 lots |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `Tuple[bool, str]` | 第一个元素：可以开仓时为 True，否则为 False。第二个元素：原因字符串（"OK" 或错误说明） |

---

## 🏛️ 核心要点

**功能：**

- 在实际下单前校验订单
- 检查保证金要求
- 检查 symbol 是否可用
- 检查交易量限制
- 返回校验结果及原因

**主要行为：**

- 按当前 ASK 价格模拟 BUY 订单
- 不会实际提交订单
- 使用 MT5 的 order_check 函数
- 返回 (success, message) 元组
- 返回码为 0 表示通过
- 非零返回码表示校验失败

---

## ⚡ 内部调用流程

```
MT5Sugar.can_open_position()
    ↓ calls
MT5Service.get_symbol_tick(symbol)
    ↓ creates MrpcMqlTradeRequest (BUY at ASK)
    ↓ wraps in OrderCheckRequest
    ↓ calls
MT5Service.check_order(request)
    ↓ calls
MT5Account.order_check()
    ↓ gRPC protobuf
TradingService.OrderCheck()
    ↓ MT5 Terminal validates order
    ↓ returns (returned_code, comment)
```

**调用链：**

1. Sugar 调用 Service.get_symbol_tick() 获取当前价格
2. Sugar 创建 BUY 订单对应的 MrpcMqlTradeRequest
3. Sugar 将请求封装到 OrderCheckRequest 中
4. Sugar 调用 Service.check_order()
5. Service 将请求转发给 Account.order_check()
6. Account 发送 gRPC 订单校验请求
7. 终端校验订单参数
8. 返回包含返回码和说明的结果
9. Sugar 返回元组 (success: bool, reason: str)

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1774`
- Service：`src/pymt5/mt5_service.py:1018`

---

## 适用场景

**在以下情况使用 `can_open_position()`：**
- 下单前校验订单
- 检查保证金是否充足
- 在交易系统中执行下单前检查
- 避免错误
- 构建更安全的交易应用

**以下情况不建议使用：**
- 已确定订单能够成功时
- 对性能要求极高时（会增加一次调用）
- 重复执行订单校验时
- 使用模拟账户进行测试时

---

## 🔗 示例

### 示例 1：开仓前进行校验

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_open():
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

    # 检查是否可以开仓
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if can_open:
        print(f"校验通过：{reason}")

        # 可以开仓
        ticket = await sugar.buy_market(symbol, volume=volume)
        print(f"订单已开立：{ticket}")
    else:
        print(f"无法开仓：{reason}")

# Output:
# Validation passed: OK
# Order opened: 123456789
```

### 示例 2：交易前检查保证金

```python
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

    # 计划开立较大头寸
    desired_volume = 10.0

    # 检查是否可以开仓
    can_open, reason = await sugar.can_open_position(symbol, desired_volume)

    if not can_open:
        print(f"无法开立 {desired_volume} lots：{reason}")

        # 尝试较小的交易量
        for volume in [5.0, 2.0, 1.0, 0.5]:
            can_open, reason = await sugar.can_open_position(symbol, volume)

            if can_open:
                print(f"可以开立 {volume} lots")
                ticket = await sugar.buy_market(symbol, volume=volume)
                print(f"已开仓：{ticket}")
                break
    else:
        print(f"可以开立完整的 {desired_volume} lots")

# Output:
# Cannot open 10.0 lots: Check failed: code=1
# Can open 2.0 lots
# Opened: 123456789
```

### 示例 3：校验多个 symbol

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 检查多个 symbol
    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.1

    print("正在检查哪些 symbol 可以交易：")

    tradable = []
    not_tradable = []

    for symbol in symbols:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            tradable.append(symbol)
            print(f"  {symbol}：OK")
        else:
            not_tradable.append(symbol)
            print(f"  {symbol}：{reason}")

    print(f"\n可交易（{len(tradable)} 个）：{tradable}")
    print(f"不可交易（{len(not_tradable)} 个）：{not_tradable}")
```

---

## 常见问题

**问题 1：预期错误说明很详细**
```python
# 错误原因可能不够具体
can_open, reason = await sugar.can_open_position("EURUSD", 100.0)

if not can_open:
    print(reason)  # 可能只会显示 "Check failed: code=1"
```

**解决方法：**单独检查具体条件
```python
# 单独检查保证金
margin_needed = await sugar.calculate_required_margin("EURUSD", 100.0)
free_margin = await sugar.get_free_margin()

if margin_needed > free_margin:
    print(f"保证金不足：需要 ${margin_needed:.2f}，可用 ${free_margin:.2f}")
```

**问题 2：以为校验通过就一定能下单**
```python
# 校验通过后，订单仍有可能失败
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # 校验和执行之间，市场条件可能发生变化
    ticket = await sugar.buy_market("EURUSD", volume=1.0)  # 仍可能失败
```

**解决方法：**处理下单错误
```python
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    try:
        ticket = await sugar.buy_market("EURUSD", volume=1.0)
    except Exception as e:
        print(f"校验通过后下单仍然失败：{e}")
```

**问题 3：只校验 BUY 订单**
```python
# can_open_position 只检查 BUY 订单
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

# 但实际可能想开立 SELL 头寸
ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

**解决方法：**此方法按方向无关的方式校验保证金
```python
# 就保证金而言，BUY/SELL 的校验方式相近
# 两者的交易量和保证金要求相同
can_open, reason = await sugar.can_open_position("EURUSD", 1.0)

if can_open:
    # 两个方向都应可以交易
    ticket = await sugar.sell_market("EURUSD", volume=1.0)
```

---

## 实用技巧

**技巧 1：编写安全交易封装函数**
```python
async def safe_buy_market(sugar, symbol, volume):
    """校验后开立 BUY 头寸。"""
    # 先进行校验
    can_open, reason = await sugar.can_open_position(symbol, volume)

    if not can_open:
        raise ValueError(f"无法开仓：{reason}")

    # 开仓
    ticket = await sugar.buy_market(symbol, volume=volume)

    return ticket

# 用法
try:
    ticket = await safe_buy_market(sugar, "EURUSD", 1.0)
    print(f"已开仓：{ticket}")
except ValueError as e:
    print(f"错误：{e}")
```

**技巧 2：查找最大可交易量**
```python
async def find_max_volume(sugar, symbol, start_volume=10.0):
    """查找可以开立的最大交易量。"""
    volume = start_volume

    # 二分查找最大值
    while volume > 0.01:
        can_open, reason = await sugar.can_open_position(symbol, volume)

        if can_open:
            return volume

        # 尝试减半
        volume = volume / 2

    return 0.01  # 最小交易量

# 用法
max_vol = await find_max_volume(sugar, "EURUSD", start_volume=10.0)
print(f"最大交易量：{max_vol} lots")
```

**技巧 3：下单前校验清单**
```python
async def validate_trade(sugar, symbol, volume):
    """完整校验交易条件。"""
    checks = {
        "symbol_exists": False,
        "can_open": False,
        "sufficient_margin": False
    }

    # 检查 1：symbol 是否存在
    exists = await sugar.is_symbol_available(symbol)
    checks["symbol_exists"] = exists

    if not exists:
        return checks, "Symbol 不可用"

    # 检查 2：是否可以开仓
    can_open, reason = await sugar.can_open_position(symbol, volume)
    checks["can_open"] = can_open

    if not can_open:
        return checks, f"校验失败：{reason}"

    # 检查 3：保证金是否充足
    margin_needed = await sugar.calculate_required_margin(symbol, volume)
    free_margin = await sugar.get_free_margin()
    checks["sufficient_margin"] = margin_needed <= free_margin

    if margin_needed > free_margin:
        return checks, f"保证金不足：需要 ${margin_needed:.2f}，可用 ${free_margin:.2f}"

    return checks, "所有检查均已通过"

# 用法
checks, message = await validate_trade(sugar, "EURUSD", 1.0)
print(f"校验结果：{message}")
print(f"检查项：{checks}")

if all(checks.values()):
    ticket = await sugar.buy_market("EURUSD", volume=1.0)
```

---

## 📚 另请参阅

- [calculate_required_margin](calculate_required_margin.md) - 计算所需保证金
- [get_free_margin](../2.%20Account_Properties/get_free_margin.md) - 查看可用保证金
- [buy_market](../4.%20Simple_Trading/buy_market.md) - 开立 BUY 头寸
- [calculate_position_size](calculate_position_size.md) - 计算安全的头寸规模
