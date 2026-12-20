# 检查 symbol 是否可用（`is_symbol_available`）

> **Sugar 方法：**检查交易 symbol 是否存在且可用。

**API 信息：**

* **方法：**`sugar.is_symbol_available(symbol)`
* **返回值：**表示 symbol 是否存在的布尔值
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 描述 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 要检查的交易 symbol（例如 `"EURUSD"`） |

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `bool` | symbol 存在且可用时为 `True`，否则为 `False` |

---

## 🏛️ 核心要点

**功能：**

- 检查经纪商是否提供该 symbol
- 确认该 symbol 当前可用
- 可在交易前快速校验
- 返回布尔值（True/False）

**主要行为：**

- symbol 不存在时返回 False
- symbol 已禁用时返回 False
- symbol 名称区分大小写
- 只进行一次快速查询，不是批量查询
- 不检查 symbol 是否可交易，只检查它是否存在

---

## ⚡ 内部调用流程

```
MT5Sugar.is_symbol_available()
    ↓ calls
MT5Service.symbol_exist(symbol)
    ↓ calls
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 Terminal
    ↓ returns (exists: bool, _)
```

**调用链：**

1. Sugar 将 symbol 名称传给 Service.symbol_exist()
2. Service 将请求转发给 Account.symbol_exist()
3. Account 向终端发送 gRPC 请求
4. 终端检查该 symbol 是否存在
5. 返回元组 (exists: bool, unknown)
6. Sugar 提取 exists 布尔值并返回

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1672`
- Service：`src/pymt5/mt5_service.py:567`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## 适用场景

**在以下情况使用 `is_symbol_available()`：**

- 交易前校验用户输入
- 获取信息前检查 symbol 是否存在
- 在交易循环中避免因 symbol 无效导致错误
- 校验配置中的 symbol
- 构建更安全的交易应用

**以下情况不需要使用：**

- 已经确认 symbol 存在时（可跳过检查）
- 需要完整的 symbol 信息时（使用 `get_symbol_info()`）
- 需要列出所有 symbol 时（使用 `get_all_symbols()`）
- symbol 已写入代码且确认有效时

---

## 🔗 示例

### 示例 1：交易前校验 symbol

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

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

    # 检查 symbol 是否存在
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} 可用")

        # 可以进行交易
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"订单已提交：{ticket}")
    else:
        print(f"该经纪商不提供 {symbol}")

# Output:
# EURUSD is available
# Order placed: 123456789
```

### 示例 2：校验用户输入

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 用户输入 symbol
    user_symbol = input("请输入 symbol：").upper()

    # 校验输入
    if not await sugar.is_symbol_available(user_symbol):
        print(f"错误：'{user_symbol}' 当前不可用")
        print("请检查 symbol 名称后重试")
        return

    # 使用已校验的 symbol 继续操作
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}：BID={info.bid}，ASK={info.ask}")

# Example interaction:
# Enter symbol: FAKEUSD
# Error: 'FAKEUSD' is not available
# Please check the symbol name and try again
```

### 示例 3：校验 symbol 列表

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

    # 用户的自选列表
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # 校验所有 symbol
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"有效 symbol（{len(valid_symbols)} 个）：{valid_symbols}")
    print(f"无效 symbol（{len(invalid_symbols)} 个）：{invalid_symbols}")

# Output:
# Valid symbols (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# Invalid symbols (1): ['FAKEUSD']
```

---

## 常见问题

**问题 1：大小写敏感**
```python
# 错误：symbol 的大小写必须一致
exists = await sugar.is_symbol_available("eurusd")
# 如果经纪商使用 "EURUSD"，这里会返回 False
```

**解决方法：**始终使用大写名称
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**问题 2：以为可用就代表可以交易**
```python
# symbol 存在，但此时可能无法交易
if await sugar.is_symbol_available("EURUSD"):
    # symbol 虽然存在，但也可能遇到以下情况：
    # - 市场已休市
    # - 交易已被禁用
    # - 保证金不足
    await sugar.buy_market("EURUSD", volume=0.1)  # 仍可能失败
```

**解决方法：**单独处理交易错误
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"交易失败：{e}")
```

**问题 3：每次操作前都重复检查**
```python
# 重复检查
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # 方法本身已会校验

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # 此方法也会校验
```

**解决方法：**检查一次后继续操作
```python
# 只校验一次
if await sugar.is_symbol_available("EURUSD"):
    # 后续调用可以继续执行
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## 实用技巧

**技巧 1：不可用时使用备用 symbol**
```python
async def get_symbol_with_fallback(primary, fallback):
    """尝试使用首选 symbol；不可用时改用备用项。"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} 不可用，改用 {fallback}")
        return fallback
    else:
        raise ValueError(f"{primary} 和 {fallback} 均不可用")

# 用法
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**技巧 2：批量校验辅助函数**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """高效校验多个 symbol。"""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# 用法
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"有效：{valid}")
print(f"无效：{invalid}")
```

**技巧 3：安全获取 symbol 信息**
```python
async def get_symbol_info_safe(symbol: str):
    """先检查 symbol 是否存在，再获取其信息。"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' 不可用")

    return await sugar.get_symbol_info(symbol)

# 用法
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"已获取信息：{info.name}")
except ValueError as e:
    print(f"错误：{e}")
```

---

## 📚 另请参阅

- [get_symbol_info](get_symbol_info.md) - 获取完整的 symbol 信息
- [get_all_symbols](get_all_symbols.md) - 列出所有可用 symbol
- [get_symbol_digits](get_symbol_digits.md) - 获取小数位数
