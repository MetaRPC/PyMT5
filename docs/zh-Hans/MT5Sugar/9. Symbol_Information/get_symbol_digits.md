# 获取 symbol 的小数位数（`get_symbol_digits`）

> **Sugar 方法：**返回 symbol 价格的小数位数。

**API 信息：**

* **方法：**`sugar.get_symbol_digits(symbol)`
* **返回值：**小数点后的位数，类型为 integer
* **层级：**HIGH (MT5Sugar)

---

## 方法签名

```python
async def get_symbol_digits(self, symbol: str) -> int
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
| `int` | 小数位数（例如 EURUSD 为 5 位，USDJPY 为 3 位，XAUUSD 为 2 位） |

---

## 🏛️ 核心要点

**功能：**

- 获取 symbol 价格的精度
- 格式化价格时必不可少
- 用于价格计算
- 具体值由经纪商决定

**主要行为：**

- 主要外汇货币对通常为 5 位小数（EURUSD：1.08432）
- JPY 货币对通常为 3 位小数（USDJPY：149.385）
- 金属通常为 2 位小数（XAUUSD：2043.50）
- 正确显示价格时需要使用该值
- 也可用于舍入计算

---

## ⚡ 内部调用流程

```
MT5Sugar.get_symbol_digits()
    ↓ calls
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ calls
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 Terminal
    ↓ returns digits value
```

**调用链：**

1. Sugar 使用 SYMBOL_DIGITS 属性调用 Service.get_symbol_integer()
2. Service 将请求转发给 Account.symbol_info_integer()
3. Account 使用 property enum 发送 gRPC 请求
4. 终端获取该 symbol 的小数位数
5. 以 integer 形式返回小数位数

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:1697`
- Service：`src/pymt5/mt5_service.py:497`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 适用场景

**在以下情况使用 `get_symbol_digits()`：**

- 格式化价格以供显示
- 将价格舍入到有效精度
- 计算价格差
- 记录价格数值
- 编写价格输入校验逻辑

**以下情况不需要使用：**

- 已经有 SymbolInfo 对象时（直接读取 `info.digits`）
- symbol 固定且已知小数位数时
- 不需要精确格式化时
- 处理交易量而不是价格时

---

## 🔗 示例

### 示例 1：正确格式化价格

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # 获取小数位数
        digits = await sugar.get_symbol_digits(symbol)

        # 获取当前价格
        bid = await sugar.get_bid(symbol)

        # 按正确精度格式化
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}：{formatted}（{digits} 位小数）")

# Output:
# EURUSD: 1.08432 (5 digits)
# USDJPY: 149.385 (3 digits)
# XAUUSD: 2043.50 (2 digits)
```

### 示例 2：将价格舍入到有效精度

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 用户计算出的自定义价格
    calculated_price = 1.084567890123  # 小数位过多

    # 获取有效精度
    digits = await sugar.get_symbol_digits(symbol)

    # 舍入到有效精度
    valid_price = round(calculated_price, digits)

    print(f"计算结果：{calculated_price}")
    print(f"舍入后（{digits} 位小数）：{valid_price:.{digits}f}")

    # 现在可以安全地用于订单
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# Output:
# Calculated: 1.084567890123
# Rounded (5 digits): 1.08457
```

### 示例 3：计算 pip 值

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 获取两个价格
    price1 = 1.08432
    price2 = 1.08567

    # 获取小数位数，以确定 pip 的大小
    digits = await sugar.get_symbol_digits(symbol)

    # 计算价格差
    diff = abs(price2 - price1)

    # 根据小数位数换算为 pips
    if digits == 5 or digits == 3:
        # 5 位报价：1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4 位报价：1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol}（{digits} 位小数）：")
    print(f"价格 1：{price1:.{digits}f}")
    print(f"价格 2：{price2:.{digits}f}")
    print(f"差值：{pips:.1f} pips")

# Output:
# EURUSD (5 digits):
# Price 1: 1.08432
# Price 2: 1.08567
# Difference: 13.5 pips
```

---

## 常见问题

**问题 1：将小数位数写死**
```python
# 错误：不同经纪商的小数位数可能不同
price = 1.08432
formatted = f"{price:.5f}"  # 假设为 5 位小数

# 对部分经纪商有效，对其他经纪商可能不适用
```

**解决方法：**始终动态获取
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**问题 2：混淆小数位数和 point**
```python
# 错误：digits 不等于 point 值
digits = await sugar.get_symbol_digits("EURUSD")  # 返回 5

# 这与 point（0.00001）不是一回事
point = 10 ** -digits  # 0.00001 ✓
```

**解决方法：**从 SymbolInfo 获取 point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**问题 3：使用了错误的小数分隔符**
```python
# 系统区域设置可能使用逗号
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # 某些区域设置下可能显示为 "1,08432"

# MT5 使用句点，不使用逗号
```

**解决方法：**强制使用句点
```python
# 始终为 MT5 使用句点
formatted = f"{price:.{digits}f}".replace(',', '.')

# 或使用显式格式化
formatted = "{:.{}f}".format(price, digits)
```

---

## 实用技巧

**技巧 1：编写价格格式化辅助函数**
```python
async def format_price(sugar, symbol, price):
    """按 symbol 对应的精度格式化价格。"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# 用法
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID：{formatted}")
```

**技巧 2：校验价格精度**
```python
async def validate_price_precision(sugar, symbol, price):
    """检查价格精度是否有效。"""
    digits = await sugar.get_symbol_digits(symbol)

    # 舍入到有效精度
    rounded = round(price, digits)

    # 检查价格是否发生变化
    if rounded != price:
        print(f"注意：价格 {price} 已舍入为 {rounded:.{digits}f}")
        return rounded

    return price

# 用法
price = 1.084567890  # 小数位过多
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**技巧 3：生成多个 symbol 的价格表**
```python
async def price_table(sugar, symbols):
    """显示多个 symbol 的格式化价格。"""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# 用法
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# Output:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 另请参阅

- [get_symbol_info](get_symbol_info.md) - 获取完整的 symbol 信息（包括小数位数）
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - 获取当前 BID 价格
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - 获取当前 ASK 价格
