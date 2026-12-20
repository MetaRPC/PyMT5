# 获取 symbol 信息（`get_symbol_info`）

> **Sugar 方法：**返回 symbol 的完整交易参数。

**API 信息：**

* **方法：**`sugar.get_symbol_info(symbol)`
* **返回值：**包含交易参数的 `SymbolInfo` dataclass
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易 symbol（例如 `"EURUSD"`） |

---

## 返回值

返回包含以下字段的 `SymbolInfo` dataclass：

| 字段 | 类型 | 描述 |
|-------|------|-------------|
| `name` | `str` | symbol 名称 |
| `bid` | `float` | 当前 BID 价格 |
| `ask` | `float` | 当前 ASK 价格 |
| `spread` | `int` | 当前点差，单位为 points |
| `digits` | `int` | 价格的小数位数 |
| `point` | `float` | 最小价格变动单位（EURUSD 为 0.00001） |
| `volume_min` | `float` | 最小交易量，单位为 lots |
| `volume_max` | `float` | 最大交易量，单位为 lots |
| `volume_step` | `float` | 交易量步长（例如 0.01） |
| `contract_size` | `float` | 合约大小（标准外汇合约为 100,000） |

**可能引发的异常：**

- 找不到 symbol 时引发 `ValueError`

---

## 🏛️ 核心要点

**功能：**

- 一次调用即可获取完整的 symbol 参数
- 返回结构化的 SymbolInfo 对象
- 比多次单独调用更高效
- 包含当前价格和交易限制

**主要行为：**

- symbol 不存在时引发 ValueError
- 返回当前价格（bid/ask）
- 包含用于校验的交易量限制
- 提供用于保证金和 pip 计算的合约大小

---

## ⚡ 内部调用流程

```
MT5Sugar.get_symbol_info()
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts 10 key fields into SymbolInfo
```

**调用链：**

1. Sugar 使用 symbol 筛选条件调用 Service.get_symbol_params_many()
2. Service 将请求转发给 Account.symbol_params_many()
3. Account 向终端发送 gRPC 请求
4. Sugar 从 SymbolParams 中提取 10 个关键字段
5. 返回 SymbolInfo dataclass

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass：`src/pymt5/mt5_sugar.py:179`
- Service：`src/pymt5/mt5_service.py:658`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 适用场景

**在以下情况使用 `get_symbol_info()`：**

- 需要获取多个 symbol 参数
- 下单前校验交易量
- 计算 pip 值
- 按正确的小数位数格式化价格
- 检查交易限制

**以下情况不建议使用：**

- 只需要当前价格时（使用 `get_bid()` / `get_ask()`）
- 只需要一个参数时（使用对应的专用方法）
- 需要获取所有 symbol 时（使用 `get_all_symbols()`）

---

## 🔗 示例

### 示例 1：查看 symbol 基本信息

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取 EURUSD 信息
    info = await sugar.get_symbol_info("EURUSD")

    print(f"Symbol：{info.name}")
    print(f"BID：{info.bid:.{info.digits}f}")
    print(f"ASK：{info.ask:.{info.digits}f}")
    print(f"Spread：{info.spread} points")
    print(f"小数位数：{info.digits}")
    print(f"Point：{info.point}")
    print(f"交易量范围：{info.volume_min} - {info.volume_max}")
    print(f"交易量步长：{info.volume_step}")
    print(f"合约大小：{info.contract_size}")

# Output:
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# Digits: 5
# Point: 0.00001
# Volume limits: 0.01 - 100.0
# Volume step: 0.01
# Contract size: 100000.0
```

### 示例 2：校验交易量

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # 获取 symbol 信息
    info = await sugar.get_symbol_info(symbol)

    # 校验交易量
    if desired_volume < info.volume_min:
        print(f"交易量过小（最小值：{info.volume_min}）")
    elif desired_volume > info.volume_max:
        print(f"交易量过大（最大值：{info.volume_max}）")
    elif (desired_volume % info.volume_step) != 0:
        # 舍入到最近的步长
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"交易量已调整：{desired_volume} → {adjusted}")
        desired_volume = adjusted

    # 现在可以安全地进行交易
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### 示例 3：计算 pip 值

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 计算 1 lot 的 pip 值
    # 外汇计算方式：pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} 的 pip 值（1 lot）：")
    print(f"  Point：{info.point}")
    print(f"  合约大小：{info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 计算 0.1 lot 的 pip 值
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot：每 pip ${pip_value_mini:.2f}")

# Output:
# EURUSD Pip Value (1 lot):
#   Point: 1e-05
#   Contract size: 100000.0
#   1 pip = $10.00
#   0.1 lot: $1.00 per pip
```

---

## 常见问题

**问题 1：没有处理 ValueError**
```python
# 错误：symbol 不存在
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**解决方法：**使用 try-except，或先检查 symbol
```python
# 先检查 symbol 是否存在
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**问题 2：使用过期价格**
```python
# SymbolInfo 中的价格是调用时的快照
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# 此时 info.bid 和 info.ask 已经是 60 秒前的价格！
```

**解决方法：**刷新信息，或使用 get_bid()/get_ask()
```python
# 获取当前价格时，使用专用方法
current_bid = await sugar.get_bid("EURUSD")

# 或重新获取 symbol 信息
info = await sugar.get_symbol_info("EURUSD")
```

**问题 3：混淆 point 和 pip**
```python
# Point 不等于 pip
info = await sugar.get_symbol_info("EURUSD")

# Point = 最小价格变动单位（0.00001）
# Pip = 10 points（0.0001）

# 根据 points 计算 pips
spread_pips = info.spread / 10  # 将 points 换算为 pips
```

---

## 实用技巧

**技巧 1：正确格式化价格**
```python
info = await sugar.get_symbol_info("EURUSD")

# 使用 digits 格式化
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"价格：{formatted}")  # 1.08432（5 位小数）
```

**技巧 2：校验并调整交易量**
```python
def adjust_volume(desired, info):
    """根据 symbol 的限制调整交易量。"""
    # 限制在最小值和最大值之间
    volume = max(info.volume_min, min(desired, info.volume_max))

    # 舍入到步长的整数倍
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**技巧 3：缓存 symbol 信息**
```python
# 缓存常用的 symbol 信息
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """获取 symbol 信息并缓存结果。"""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# 使用缓存中的信息
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 另请参阅

- [get_all_symbols](get_all_symbols.md) - 列出所有可用 symbol
- [is_symbol_available](is_symbol_available.md) - 检查 symbol 是否存在
- [get_symbol_digits](get_symbol_digits.md) - 只获取小数位数
- [get_min_stop_level](get_min_stop_level.md) - 获取 SL/TP 的最小距离
