# 获取所有 symbol（`get_all_symbols`）

> **Sugar 方法：**返回所有可用交易 symbol 的完整列表。

**API 信息：**

* **方法：**`sugar.get_all_symbols()`
* **返回值：**symbol 名称列表（字符串）
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 输入参数

无需参数。

---

## 返回值

| 类型 | 描述 |
|------|-------------|
| `List[str]` | 所有可用 symbol 名称的列表（例如 `["EURUSD", "GBPUSD", ...]`） |

---

## 🏛️ 核心要点

**功能：**

- 获取经纪商提供的所有 symbol 的完整列表
- 使用分页批量获取来提高效率
- 每页返回 100 个 symbol
- 比逐个查询 symbol 更高效

**主要行为：**

- 自动处理分页
- 返回所有 symbol（不只是当前可见的 symbol）
- 每次请求获取 100 个 symbol
- 返回结果可能包含数百个 symbol
- 只返回 symbol 名称，不包含完整信息

---

## ⚡ 内部调用流程

```
MT5Sugar.get_all_symbols()
    ↓ loops with pagination (100 per page)
    ↓ calls
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ calls
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 Terminal
    ↓ extracts symbol names from SymbolParams
```

**调用链：**

1. Sugar 启动分页循环（page=1，size=100）
2. Sugar 调用 Service.get_symbol_params_many()，不设置筛选条件
3. Service 将请求转发给 Account.symbol_params_many()
4. Account 向终端发送 gRPC 请求
5. Sugar 从每个 SymbolParams 中提取 name
6. 持续分页，直到获取所有 symbol
7. 返回完整的 symbol 名称列表

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1642`
- Service：`src/pymt5/mt5_service.py:658`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 适用场景

**在以下情况使用 `get_all_symbols()`：**

- 构建 symbol 选择界面
- 扫描所有 symbol，寻找交易机会
- 校验 symbol 列表
- 查找可用的交易品种
- 实现 symbol 自动补全

**以下情况不建议使用：**

- 只需要指定的 symbol 时（直接指定即可）
- 只需要外汇货币对时（使用筛选方式）
- 需要完整的 symbol 信息时（使用 `get_symbol_info()`）
- 只需检查某个 symbol 是否存在时（使用 `is_symbol_available()`）

---

## 🔗 示例

### 示例 1：列出所有可用 symbol

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取所有 symbol
    symbols = await sugar.get_all_symbols()

    print(f"可用 symbol 总数：{len(symbols)}")
    print(f"前 10 个 symbol：{symbols[:10]}")

# Output:
# Total symbols available: 358
# First 10 symbols: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### 示例 2：只查找外汇货币对

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取所有 symbol
    all_symbols = await sugar.get_all_symbols()

    # 常见的外汇货币代码
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # 筛选两种货币都在常见列表中的货币对
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"外汇货币对：{len(forex_pairs)}")
    print(forex_pairs)

# Output:
# Forex pairs: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### 示例 3：搜索指定 symbol

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 获取所有 symbol
    all_symbols = await sugar.get_all_symbols()

    # 查找黄金相关 symbol
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"黄金 symbol：{gold_symbols}")

    # 查找 EUR 货币对
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR 货币对（{len(eur_pairs)} 个）：{eur_pairs}")

    # 查找加密货币
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"加密货币：{crypto}")
```

---

## 常见问题

**问题 1：以为返回结果已排序**
```python
# symbol 列表不一定按字母顺序排列
symbols = await sugar.get_all_symbols()
# 顺序取决于经纪商的响应
```

**解决方法：**需要时自行排序
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**问题 2：没有缓存结果**
```python
# 反复获取所有 symbol 会很慢
for i in range(10):
    symbols = await sugar.get_all_symbols()  # 很慢！
    # 对 symbol 执行操作
```

**解决方法：**缓存列表
```python
# 只获取一次
symbols_cache = await sugar.get_all_symbols()

# 使用缓存列表
for i in range(10):
    # 使用 symbols_cache
    pass
```

**问题 3：假设所有 symbol 都可以交易**
```python
# 某些 symbol 当前可能不可交易
symbols = await sugar.get_all_symbols()

# 部分 symbol 可能已禁用或受限
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # 可能失败！
```

**解决方法：**先检查 symbol 是否可交易
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # 检查是否可用
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # 确认可用后再进行交易
        pass
```

---

## 实用技巧

**技巧 1：为 symbol 列表设置 TTL 缓存**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """获取 symbol，并缓存 1 小时。"""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# 用法
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**技巧 2：按品种类型对 symbol 分组**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """将 symbol 按类别分组。"""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['Metals'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['Crypto'].append(symbol)
        elif len(symbol) == 6:  # 可能是外汇货币对
            groups['Forex'].append(symbol)
        else:
            groups['Other'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}：{len(syms)} 个 symbol")
```

**技巧 3：实现 symbol 自动补全**
```python
async def autocomplete_symbol(prefix: str):
    """根据前缀补全 symbol 名称。"""
    all_symbols = await sugar.get_all_symbols()

    # 查找匹配项
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # 返回前 10 个匹配项

# 用法
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 另请参阅

- [get_symbol_info](get_symbol_info.md) - 获取完整的 symbol 参数
- [is_symbol_available](is_symbol_available.md) - 检查 symbol 是否存在
- [get_symbol_digits](get_symbol_digits.md) - 获取 symbol 的小数位数
