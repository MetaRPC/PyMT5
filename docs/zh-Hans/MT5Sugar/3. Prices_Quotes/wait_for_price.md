# 等待价格更新（`wait_for_price`）

> **Sugar 方法：** 等待有效价格更新，并可设置超时时间。

**API 信息：**

* **方法：** `sugar.wait_for_price(symbol: Optional[str] = None, timeout: float = 5.0)`
* **返回值：** 收到价格后返回 `PriceInfo` 数据类
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def wait_for_price(
    self,
    symbol: Optional[str] = None,
    timeout: float = 5.0
) -> PriceInfo
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | symbol 名称（未指定时使用默认值） |
| `timeout` | `float` | 否 | `5.0` | 最长等待时间，单位为秒 |

---

## 返回值

| 字段 | 类型 | 说明 |
|-------|------|-------------|
| `symbol` | `str` | symbol 名称 |
| `bid` | `float` | 当前 BID 价格（卖出价） |
| `ask` | `float` | 当前 ASK 价格（买入价） |
| `spread` | `float` | 当前 Spread（ask - bid） |
| `time` | `datetime` | 价格时间戳 |

---

## 🏛️ 基本说明

**功能：**

- 在超时时间内尝试获取价格
- 使用 asyncio.timeout 限制操作时长
- 超时前没有收到价格时抛出 TimeoutError
- 成功时返回 PriceInfo

**主要行为：**

- 未指定 symbol 且没有默认值时抛出 `ValueError`
- 超时时间结束前没有收到价格时抛出 `TimeoutError`
- 默认超时时间为 5 秒
- 内部调用 `get_price_info()`

---

## ⚡ 内部实现

```
MT5Sugar.wait_for_price()
    ↓ 使用超时机制包装
MT5Sugar.get_price_info()
    ↓ 调用
MT5Service.get_symbol_tick()
    ↓ 调用
MT5Account.symbol_info_tick()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoTick()
    ↓ MT5 Terminal
```

**调用链：**

1. Sugar 使用 asyncio.timeout 上下文包装 get_price_info()
2. 在超时时间内收到价格时返回 PriceInfo
3. 超时时抛出包含说明信息的 TimeoutError
4. 超时机制可避免操作一直等待下去

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:545`
- 内部调用 get_price_info：`src/pymt5/mt5_sugar.py:530`

---

## 适用场景

**以下情况使用 `wait_for_price()`：**

- 程序刚启动，需要确认市场连接正常
- 检查某个 symbol 是否有实时报价
- 需要确保价格会在指定时间内返回
- 构建可靠的启动流程

**以下情况不要使用：**

- 已确定市场开放（使用 `get_price_info()`）
- 需要 Stream 实时更新（可使用持仓利润 Stream）
- 无需限制等待时间（使用 `get_price_info()`）

---

## 🔗 示例

### 示例 1：安全地启动并验证连接

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def connect_and_validate():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    try:
        # 最多等待 10 秒，直到收到有效价格
        price = await sugar.wait_for_price(timeout=10.0)
        print(f"连接已验证！BID：{price.bid}")

    except TimeoutError as e:
        print(f"获取价格失败：{e}")
        await sugar.disconnect()
        return

    # 继续执行交易逻辑
    await sugar.disconnect()
```

### 示例 2：验证多个 symbol

```python
async def validate_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    for symbol in symbols:
        try:
            price = await sugar.wait_for_price(symbol, timeout=3.0)
            print(f"{symbol}：正常（BID：{price.bid}）")

        except TimeoutError:
            print(f"{symbol}：没有可用报价")

    await sugar.disconnect()
```

### 示例 3：使用指数退避重试

```python
import asyncio

async def get_price_with_retry():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    max_attempts = 3
    timeout = 5.0

    for attempt in range(max_attempts):
        try:
            price = await sugar.wait_for_price(timeout=timeout)
            print(f"第 {attempt + 1} 次尝试成功")
            print(f"BID：{price.bid}，ASK：{price.ask}")
            break

        except TimeoutError:
            print(f"第 {attempt + 1} 次尝试失败，准备重试……")
            timeout *= 2  # 指数退避

            if attempt == max_attempts - 1:
                print("所有尝试均失败")

    await sugar.disconnect()
```

---

## 常见问题

**问题 1：超时时间太短**
```python
# 错误：对于较慢的连接来说，超时时间太短
try:
    price = await sugar.wait_for_price(timeout=0.1)
except TimeoutError:
    # 即使连接正常也可能超时
    pass
```

**解决方法：** 使用合理的超时时间（5 到 10 秒）
```python
# 给网络和终端留出足够响应时间
price = await sugar.wait_for_price(timeout=10.0)
```

**问题 2：市场收盘时调用**
```python
# 市场已收盘，等待会一直超时
try:
    price = await sugar.wait_for_price("EURUSD", timeout=5.0)
except TimeoutError:
    # 周末或节假日出现此情况是正常的
    pass
```

**解决方法：** 先查看市场交易时间，或妥善处理超时
```python
try:
    price = await sugar.wait_for_price(timeout=5.0)
except TimeoutError:
    print("市场可能已收盘，或 symbol 当前不可用")
```

**问题 3：没有处理 TimeoutError**
```python
# 错误：未处理的异常会导致程序崩溃
price = await sugar.wait_for_price(timeout=3.0)  # 可能抛出异常！
```

**解决方法：** 始终使用 try-except 包装
```python
try:
    price = await sugar.wait_for_price(timeout=3.0)
except TimeoutError as e:
    # 妥善处理超时
    logger.error(f"获取价格超时：{e}")
```

---

## 实用技巧

**技巧 1：连接后验证状态**
```python
await sugar.quick_connect("YourBroker-Demo")

# 确认连接已完全可用
try:
    await sugar.wait_for_price(timeout=10.0)
    print("连接已就绪")
except TimeoutError:
    print("连接已建立，但没有收到市场数据")
```

**技巧 2：用于判断市场是否开放**
```python
# 快速检查市场是否有报价
try:
    await sugar.wait_for_price(timeout=2.0)
    market_open = True
except TimeoutError:
    market_open = False

print(f"市场{'开放' if market_open else '已关闭'}")
```

**技巧 3：配合 symbol 选择使用**
```python
# 确保 symbol 已选中并且有报价
symbol = "EURUSD"
await sugar._service.symbol_select(symbol, True)

# 等待价格，以确认选择操作生效
try:
    price = await sugar.wait_for_price(symbol, timeout=5.0)
    print(f"{symbol} 已选中，正在接收报价")
except TimeoutError:
    print(f"{symbol} 选择失败或当前没有报价")
```

---

## 📚 另请参阅

- [get_price_info](get_price_info.md) - 获取价格，不设置超时时间
- [get_bid](get_bid.md) - 只获取 BID 价格
- [get_ask](get_ask.md) - 只获取 ASK 价格
- [get_spread](get_spread.md) - 只获取 Spread

