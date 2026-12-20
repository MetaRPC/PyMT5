# 获取完整价格信息（`get_price_info`）

> **Sugar 方法：** 一次调用即可返回完整价格数据（BID、ASK、Spread、时间戳）。

**API 信息：**

* **方法：** `sugar.get_price_info(symbol: Optional[str] = None)`
* **返回值：** 包含 bid、ask、spread、time、symbol 的 `PriceInfo` 数据类
* **层级：** HIGH（MT5Sugar）

---

## 方法签名

```python
async def get_price_info(
    self,
    symbol: Optional[str] = None
) -> PriceInfo
```

---

## 🔽 输入参数

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `Optional[str]` | 否 | `None` | symbol 名称（未指定时使用默认值） |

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

- 从 MT5 终端获取完整 tick 数据
- 自动计算 Spread
- 返回结构化的 PriceInfo 数据类
- 未指定 symbol 时使用默认值

**主要行为：**

- 未指定 symbol 且没有默认值时抛出 `ValueError`
- 返回实时市场数据
- Spread 由方法计算得出（不是直接读取终端的 spread 字段）

---

## ⚡ 内部实现

```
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

1. Sugar 校验 symbol（使用默认值，或在没有默认值时抛出错误）
2. Service 通过 Account 层获取 tick
3. Account 向终端发送 gRPC 请求
4. Sugar 计算 Spread，并将结果封装到 PriceInfo 数据类中

**相关文件：**

- Sugar：`src/pymt5/mt5_sugar.py:530`
- Service：`src/pymt5/mt5_service.py:1145`
- Account：`package/MetaRpcMT5/helpers/mt5_account.py:1850`

---

## 适用场景

**以下情况使用 `get_price_info()`：**

- 需要包含时间戳的完整价格快照
- 构建价格监控系统
- 需要记录带准确时间的价格数据
- 希望获取结构化数据，避免分别调用多个方法

**以下情况不要使用：**

- 只需要 BID 或 ASK（使用 `get_bid()` 或 `get_ask()`）
- 只需要 Spread（使用 `get_spread()`）
- 需要实时 Stream 更新（可使用持仓利润 Stream）

---

## 🔗 示例

### 示例 1：获取基本价格信息

```python
from pymt5 import MT5Account, MT5Service, MT5Sugar

async def check_current_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 获取完整价格信息
    price = await sugar.get_price_info()

    print(f"Symbol：{price.symbol}")
    print(f"BID：{price.bid}")
    print(f"ASK：{price.ask}")
    print(f"Spread：{price.spread}")
    print(f"时间：{price.time}")

    await sugar.disconnect()

# 输出：
# Symbol: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 0.00013
# Time: 2026-02-03 14:23:15
```

### 示例 2：获取指定 symbol 的价格

```python
async def compare_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("YourBroker-Demo")

    # 获取多个 symbol 的价格
    eurusd = await sugar.get_price_info("EURUSD")
    gbpusd = await sugar.get_price_info("GBPUSD")

    print(f"EURUSD Spread：{eurusd.spread:.5f}")
    print(f"GBPUSD Spread：{gbpusd.spread:.5f}")

    await sugar.disconnect()
```

### 示例 3：价格记录系统

```python
import asyncio
from datetime import datetime

async def log_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol="EURUSD")

    await sugar.quick_connect("YourBroker-Demo")

    # 每 5 秒记录一次价格
    for _ in range(10):
        price = await sugar.get_price_info()

        log_entry = (
            f"{price.time} | "
            f"BID：{price.bid} | "
            f"ASK：{price.ask} | "
            f"Spread：{price.spread:.5f}"
        )
        print(log_entry)

        await asyncio.sleep(5)

    await sugar.disconnect()
```

---

## 常见问题

**问题 1：没有设置默认 symbol**
```python
# 错误：没有指定 symbol
account = MT5Account.create(
    user=123,
    password="pass",
    grpc_server="server",
)
service = MT5Service(account)
sugar = MT5Sugar(service)

await sugar.quick_connect("YourBroker-Demo")
price = await sugar.get_price_info()  # 抛出 ValueError
```

**解决方法：** 始终指定 symbol 或设置默认值
```python
# 方式 1：设置默认值
sugar = MT5Sugar(..., default_symbol="EURUSD")
price = await sugar.get_price_info()

# 方式 2：直接传入
price = await sugar.get_price_info("EURUSD")
```

**问题 2：使用过期的价格数据**
```python
# price 是快照，不会实时更新
price = await sugar.get_price_info()
await asyncio.sleep(60)
print(price.bid)  # 显示 60 秒前的旧价格
```

**解决方法：** 使用前始终获取最新数据
```python
# 需要时获取新的快照
price = await sugar.get_price_info()
print(price.bid)  # 当前价格
```

---

## 实用技巧

**技巧 1：结构化数据便于访问**

```python
price = await sugar.get_price_info()

# 清晰地访问所有字段
mid_price = (price.bid + price.ask) / 2
spread_pct = (price.spread / price.bid) * 100
age = datetime.now() - price.time
```

**技巧 2：用于价格校验**

```python
price = await sugar.get_price_info()

# 检查 Spread 是否过大
if price.spread > 0.0005:  # EURUSD 的 5 pips
    print(f"警告：Spread 偏大（{price.spread}）")
```

**技巧 3：与 symbol 信息一起使用**

```python
# 获取价格，并根据账户货币进行计算
price = await sugar.get_price_info("EURUSD")
symbol_info = await sugar._service.get_symbol_info("EURUSD")

# 使用 symbol 的小数位数正确格式化价格
formatted_bid = f"{price.bid:.{symbol_info.digits}f}"
```

---

## 📚 另请参阅

- [get_bid](get_bid.md) - 只获取 BID 价格
- [get_ask](get_ask.md) - 只获取 ASK 价格
- [get_spread](get_spread.md) - 只获取 Spread
- [wait_for_price](wait_for_price.md) - 在指定超时时间内等待价格更新

