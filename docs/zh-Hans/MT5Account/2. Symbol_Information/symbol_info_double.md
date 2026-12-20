# 获取交易品种的 double 类型属性

> **请求：** 获取指定交易品种的 double 类型属性值。

**API 信息：**

* **底层 API：** `MT5Account.symbol_info_double(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolInfoDouble`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取交易品种的单个 double 类型属性值（BID、ASK、VOLUME 等）。
* **用途：** 无需获取交易品种的全部数据，即可读取指定的数值属性。
* **适用场景：** 需要查询多个属性时使用 `symbol_params_many()`；只查询单个属性时使用此方法。

---

## 🎯 用途

用于查询指定的 double 类型交易品种属性：

* 获取当前 BID/ASK 价格
* 检查交易量
* 获取保证金要求
* 获取隔夜利息
* 查询 tick value 和合约规模
* 监控当前交易时段的价格和限制

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_info_double - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## 方法签名

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**请求消息：**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**响应消息：**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `symbol` | `str`（必填） | 交易品种名称 |
| `property` | `SymbolInfoDoubleProperty`（enum） | 要获取的属性（BID、ASK 等） |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出 - `SymbolInfoDoubleData`

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `value` | `double` | `float` | 所请求属性的值 |

**返回值：** 方法返回 `SymbolInfoDoubleData` 对象，可通过 `.value` 属性读取数值。

## 🧱 相关 enum（来自 proto）

> **说明：** 在 Python 代码中，请使用 market_info 模块中的完整 enum 路径。

### `SymbolInfoDoubleProperty`

定义于 `mt5-term-api-market-info.proto`。

### 价格属性

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_BID` | 0 | 当前 Bid 价格 |
| `SYMBOL_BIDHIGH` | 1 | 当日最高 Bid 价格 |
| `SYMBOL_BIDLOW` | 2 | 当日最低 Bid 价格 |
| `SYMBOL_ASK` | 3 | 当前 Ask 价格 |
| `SYMBOL_ASKHIGH` | 4 | 当日最高 Ask 价格 |
| `SYMBOL_ASKLOW` | 5 | 当日最低 Ask 价格 |
| `SYMBOL_LAST` | 6 | 最近成交价 |
| `SYMBOL_LASTHIGH` | 7 | 当日最高成交价 |
| `SYMBOL_LASTLOW` | 8 | 当日最低成交价 |

### 交易量属性

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_VOLUME_REAL` | 9 | 当日实际交易量 |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | 当日最高实际交易量 |
| `SYMBOL_VOLUMELOW_REAL` | 11 | 当日最低实际交易量 |
| `SYMBOL_VOLUME_MIN` | 22 | 单笔交易的最小交易量 |
| `SYMBOL_VOLUME_MAX` | 23 | 单笔交易的最大交易量 |
| `SYMBOL_VOLUME_STEP` | 24 | 交易量变动的最小步长 |
| `SYMBOL_VOLUME_LIMIT` | 25 | 允许的总交易量上限 |

### 交易属性

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_POINT` | 13 | 交易品种的 point 值（最小报价单位） |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | 持仓的 tick value（每个 tick 的价值） |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | 盈利时每个 tick 的价值 |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | 亏损时每个 tick 的价值 |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | 最小价格变动 |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | 交易合约规模 |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | 应计利息 |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | 面值 |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | 流动性比率 |

### 隔夜利息

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_SWAP_LONG` | 26 | 多头隔夜利息 |
| `SYMBOL_SWAP_SHORT` | 27 | 空头隔夜利息 |
| `SYMBOL_SWAP_SUNDAY` | 28 | 周日隔夜利息 |
| `SYMBOL_SWAP_MONDAY` | 29 | 周一隔夜利息 |
| `SYMBOL_SWAP_TUESDAY` | 30 | 周二隔夜利息 |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | 周三隔夜利息 |
| `SYMBOL_SWAP_THURSDAY` | 32 | 周四隔夜利息 |
| `SYMBOL_SWAP_FRIDAY` | 33 | 周五隔夜利息 |
| `SYMBOL_SWAP_SATURDAY` | 34 | 周六隔夜利息 |

### 保证金要求

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_MARGIN_INITIAL` | 35 | 初始保证金 |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | 维持保证金 |
| `SYMBOL_MARGIN_HEDGED` | 48 | 对冲头寸的保证金 |

### 交易时段属性

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_SESSION_VOLUME` | 37 | 当前时段总交易量 |
| `SYMBOL_SESSION_TURNOVER` | 38 | 当前时段总成交额 |
| `SYMBOL_SESSION_INTEREST` | 39 | 总持仓量 |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | 当前买单交易量 |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | 当前卖单交易量 |
| `SYMBOL_SESSION_OPEN` | 42 | 当前时段开盘价 |
| `SYMBOL_SESSION_CLOSE` | 43 | 当前时段收盘价 |
| `SYMBOL_SESSION_AW` | 44 | 加权平均价 |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | 当前时段结算价 |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | 当前时段最低价 |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | 当前时段最高价 |

### 价格分析与期权

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_OPTION_STRIKE` | 12 | 期权行权价 |
| `SYMBOL_PRICE_CHANGE` | 49 | 价格变动百分比 |
| `SYMBOL_PRICE_VOLATILITY` | 50 | 价格波动率（%） |
| `SYMBOL_PRICE_THEORETICAL` | 51 | 期权理论价格 |
| `SYMBOL_PRICE_DELTA` | 52 | 期权/权证 delta |
| `SYMBOL_PRICE_THETA` | 53 | 期权/权证 theta |
| `SYMBOL_PRICE_GAMMA` | 54 | 期权/权证 gamma |
| `SYMBOL_PRICE_VEGA` | 55 | 期权/权证 vega |
| `SYMBOL_PRICE_RHO` | 56 | 期权/权证 rho |
| `SYMBOL_PRICE_OMEGA` | 57 | 期权/权证 omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | 期权/权证敏感度 |
| `SYMBOL_COUNT` | 59 | 属性总数 |

**在 Python 中的用法：**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 访问价格常量
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# 在方法调用中使用
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID：{bid_data.value}")
```

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **属性可用性：** 并非所有交易品种都支持全部属性。请查阅 broker 文档，确认特定品种支持的属性。
* **Tick value：** 使用 `SYMBOL_TRADE_TICK_VALUE` 相关属性可准确计算盈亏。
* **交易量限制：** 下单前务必检查 `SYMBOL_VOLUME_MIN`、`SYMBOL_VOLUME_MAX` 和 `SYMBOL_VOLUME_STEP`。

---

## 🔗 使用示例

### 1）获取 BID 和 ASK 价格

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取 BID 价格（推荐使用简写形式）
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID：{bid_data.value}")

# 获取 ASK 价格
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK：{ask_data.value}")

# 计算 spread
spread = ask_data.value - bid_data.value
print(f"Spread：{spread:.5f}")
```

### 2）获取交易量限制

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """获取交易品种的交易量限制"""

    # 获取最小交易量
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # 获取最大交易量
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # 获取交易量步长
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol} 的交易量限制：")
    print(f"  最小值： {min_vol_data.value:.2f} lots")
    print(f"  最大值： {max_vol_data.value:.2f} lots")
    print(f"  步长： {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# 用法：
limits = await get_volume_limits(account, "EURUSD")
```

### 3）获取隔夜利息

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """获取多头和空头隔夜利息"""

    # 获取多头隔夜利息
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 获取空头隔夜利息
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} 的隔夜利息：")
    print(f"  多头： {long_swap_data.value:.2f}")
    print(f"  空头： {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# 用法：
swaps = await get_swap_info(account, "GBPUSD")
```

### 4）获取 tick size 和合约规模

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """获取 tick size 和合约规模，以便进行精确计算"""

    # 获取 tick size（最小价格变动）
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # 获取合约规模
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # 获取 point 值
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol} 的交易规格：")
    print(f"  最小变动价位： {tick_size_data.value}")
    print(f"  合约规模： {contract_size_data.value}")
    print(f"  point 值： {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# 用法：
specs = await get_trading_specs(account, "EURUSD")
```

### 5）检查价格是否处于时段限制范围内

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """检查价格是否处于当前时段限制范围内"""

    # 获取交易时段价格限制
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] 价格 {price} 处于限制范围 [{min_price}, {max_price}] 内")
        return True
    else:
        print(f"[ERROR] 价格 {price} 超出限制范围 [{min_price}, {max_price}]")
        return False

# 用法：
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## 常见用法

### 下单前验证交易量

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """验证交易量是否符合交易品种要求"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # 检查范围
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] 交易量 {volume} 超出范围 [{min_vol}, {max_vol}]")
        return False

    # 检查步长
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] 交易量 {volume} 不符合步长 {step}")
        return False

    return True
```

### 获取当前市场价格

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """获取 BUY 或 SELL 的当前市场价格"""

    if side.upper() == "BUY":
        # BUY 订单使用 ASK 价格
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # SELL 订单使用 BID 价格
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 另请参阅

* [symbol_info_integer](./symbol_info_integer.md) - 获取 integer 类型属性
* [symbol_info_string](./symbol_info_string.md) - 获取 string 类型属性
* [symbol_params_many](./symbol_params_many.md) - 一次获取全部交易品种参数
