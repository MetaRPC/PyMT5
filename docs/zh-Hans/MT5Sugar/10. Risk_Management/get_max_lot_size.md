# 获取最大手数（`get_max_lot_size`）

> **Sugar 方法：**返回该交易 symbol 允许的最大头寸规模。

**API 信息：**

* **方法：**`sugar.get_max_lot_size(symbol)`
* **返回值：**最大交易量，单位为 lots，类型为 float
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_max_lot_size(self, symbol: str) -> float
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `float` | 最大交易量，单位为 lots（大多数外汇货币对的上限为 100.0） |

---

## 🏛️ 核心要点

**功能：**

- 获取经纪商允许的最大手数
- 限制因 symbol 而异
- 校验交易量时会用到
- 属于 symbol 的交易参数之一

**主要行为：**

- 返回经纪商设定的最大值
- 主要外汇货币对的上限通常为 100.0 lots
- 不同类型的 symbol 上限可能不同
- 超过上限会导致订单被拒绝
- 返回值与 `SymbolInfo.volume_max` 相同

---

## ⚡ 内部调用流程

```
MT5Sugar.get_max_lot_size()
    ↓ calls
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ calls
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 Terminal
    ↓ returns maximum volume
```

**调用链：**

1. Sugar 使用 SYMBOL_VOLUME_MAX 属性调用 Service.get_symbol_double()
2. Service 将请求转发给 Account.symbol_info_double()
3. Account 使用 property enum 发送 gRPC 请求
4. 终端获取该 symbol 的最大交易量
5. 以 float 形式返回最大手数

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1821`
- Service：`src/pymt5/mt5_service.py:474`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## 适用场景

**在以下情况使用 `get_max_lot_size()`：**

- 校验较大的头寸规模
- 构建头寸规模校验器
- 检查交易限制
- 将计算出的交易量限制在允许范围内
- 构建风险管理系统

**以下情况不需要使用：**

- 已经有 SymbolInfo 对象时（直接读取 `info.volume_max`）
- 交易量较小时（通常不会达到上限）
- 已知并固定了最大值时
- 不需要校验交易量时

---

## 🔗 示例

### 示例 1：查看最大手数

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("最大手数：")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}：{max_lots} lots")

# Output:
# Maximum lot sizes:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### 示例 2：交易前校验交易量

```python
async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 150.0  # 过大

    # 获取最大交易量
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"错误：{desired_volume} lots 超过上限 {max_volume}")
        print(f"将交易量调整为上限：{max_volume}")
        desired_volume = max_volume

    # 现在可以安全地进行交易
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"订单已提交：{ticket}（{desired_volume} lots）")

# Output:
# ERROR: 150.0 lots exceeds maximum of 100.0
# Reducing to maximum: 100.0
# Order placed: 123456789 (100.0 lots)
```

### 示例 3：限制计算出的交易量

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 根据风险计算头寸规模
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # 风险较高
        sl_pips=10  # 止损距离较小
    )

    print(f"计算出的交易量：{calculated_volume} lots")

    # 获取交易限制
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # 将交易量限制在允许范围内
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"交易量已限制为：{final_volume} lots")

    # 使用安全的交易量下单
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"订单已提交：{ticket}")

# Output:
# Calculated volume: 200.0 lots
# Volume clamped to: 100.0 lots
# Order placed: 123456789
```

---

## 常见问题

**问题 1：假设所有 symbol 的最大值相同**
```python
# 错误：不同 symbol 的最大值可能不同
max_forex = 100.0  # 将外汇上限写死

# 加密货币的上限可能不同
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # 可能失败
```

**解决方法：**始终动态获取上限
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**问题 2：没有同时检查最小值**
```python
# 只检查最大值
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 结果为 0.005

# 但最小值可能是 0.01
await sugar.buy_market("EURUSD", volume=volume)  # 下单失败
```

**解决方法：**同时检查最小值和最大值
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**问题 3：浮点舍入误差导致交易量略微超限**
```python
# 浮点计算可能导致结果略微超出上限
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# 严格比较可能导致不必要的向下调整
if calculated > max_vol:
    # 需要进一步处理
```

**解决方法：**先按交易量步长舍入
```python
info = await sugar.get_symbol_info("EURUSD")

# 按步长舍入
volume = round(calculated / info.volume_step) * info.volume_step

# 再限制在上限内
volume = min(volume, info.volume_max)
```

---

## 实用技巧

**技巧 1：编写交易量校验辅助函数**
```python
async def validate_volume(sugar, symbol, volume):
    """校验交易量并按限制调整。"""
    info = await sugar.get_symbol_info(symbol)

    # 按步长舍入
    volume = round(volume / info.volume_step) * info.volume_step

    # 限制在允许范围内
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# 用法
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"已将交易量从 {desired} 调整为 {safe_volume}")
```

**技巧 2：获取所有交易量限制**
```python
async def get_volume_constraints(sugar, symbol):
    """获取所有与交易量有关的限制。"""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# 用法
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"交易量范围：{constraints['range']}")
print(f"步长：{constraints['step']}")
print(f"可选值数量：{constraints['step_count']}")

# Output:
# Volume range: 0.01 - 100.0
# Step: 0.01
# Possible values: 9991
```

**技巧 3：安全计算交易量**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """计算交易量，并确保符合所有限制。"""
    info = await sugar.get_symbol_info(symbol)

    # 按步长舍入
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # 限制在允许范围内
    if volume < info.volume_min:
        print(f"交易量 {desired_volume} 低于最小值 {info.volume_min}，将使用最小值")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"交易量 {desired_volume} 超过最大值 {info.volume_max}，将使用最大值")
        volume = info.volume_max

    # 最后进行校验
    if volume != desired_volume:
        print(f"交易量已调整：{desired_volume} → {volume}")

    return volume

# 用法
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# Output: Volume 150.0 above maximum 100.0, using maximum
# Output: Adjusted volume: 150.0 → 100.0
```

---

## 📚 另请参阅

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 获取完整的 symbol 信息（包括 volume_max）
- [calculate_position_size](calculate_position_size.md) - 根据风险计算头寸规模
- [can_open_position](can_open_position.md) - 校验是否可以开立头寸
