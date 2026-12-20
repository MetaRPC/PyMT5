# 获取交易品种的 integer 类型属性

> **请求：** 获取指定交易品种的 integer 类型属性值。

**API 信息：**

* **底层 API：** `MT5Account.symbol_info_integer(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolInfoInteger`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取交易品种的单个 integer 类型属性值（DIGITS、SPREAD、TRADE_MODE 等）。
* **用途：** 无需获取交易品种的全部数据，即可读取指定的 integer 属性。
* **适用场景：** 需要查询多个属性时使用 `symbol_params_many()`；只查询单个属性时使用此方法。

---

## 🎯 用途

用于查询指定的 integer 类型交易品种属性：

* 获取交易品种价格的小数位数
* 检查当前 spread（以 points 为单位）
* 查询交易模式和执行模式
* 获取时间戳（开始时间、到期时间）
* 检查交易量参数
* 获取交易止损限制和冻结水平
* 查询隔夜利息结算方式
* 查看订单类型和成交模式

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_info_integer - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## 方法签名

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**请求消息：**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**响应消息：**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| --- | --- | --- |
| `symbol` | `str`（必填） | 交易品种名称 |
| `property` | `SymbolInfoIntegerProperty`（enum） | 要获取的属性（DIGITS、SPREAD 等） |
| `deadline` | `datetime`（可选） | gRPC 调用的截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| --- | --- | --- | --- |
| `value` | `int64` | `int` | 该属性的整数值 |

**返回值：** 方法返回 `SymbolInfoIntegerData` 对象，所请求属性的值保存在 `value` 字段中。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 在 Python 代码中，请使用 market_info 模块中的完整 enum 路径。

### `SymbolInfoIntegerProperty`

定义于 `mt5-term-api-market-info.proto`。

### 交易品种状态与显示

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_EXIST` | 6 | 交易品种存在标志 |
| `SYMBOL_SELECT` | 7 | 交易品种已在 Market Watch 中选中 |
| `SYMBOL_VISIBLE` | 8 | 交易品种在 Market Watch 中可见 |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | 订阅延迟 |
| `SYMBOL_CUSTOM` | 3 | 自定义交易品种标志 |
| `SYMBOL_BACKGROUND_COLOR` | 4 | 背景颜色 |
| `SYMBOL_CHART_MODE` | 5 | 图表模式 |

### 分类

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_SECTOR` | 1 | 行业板块 |
| `SYMBOL_INDUSTRY` | 2 | 行业 |

### 时间与精度

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_TIME` | 15 | 最近一次报价时间 |
| `SYMBOL_TIME_MSC` | 16 | 最近一次报价时间（毫秒） |
| `SYMBOL_DIGITS` | 17 | 小数点后的位数 |
| `SYMBOL_START_TIME` | 23 | 交易品种开始时间 |
| `SYMBOL_EXPIRATION_TIME` | 24 | 交易品种到期时间 |

### Spread 与交易量

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_SPREAD` | 19 | spread 值（points） |
| `SYMBOL_SPREAD_FLOAT` | 18 | 浮动 spread 标志 |
| `SYMBOL_VOLUME` | 12 | 最近一笔交易的交易量 |
| `SYMBOL_VOLUMEHIGH` | 13 | 当日最大交易量 |
| `SYMBOL_VOLUMELOW` | 14 | 当日最小交易量 |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM 中显示的最大 request 数 |

### 时段数据

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_SESSION_DEALS` | 9 | 当前时段的成交笔数 |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | 买单数量 |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | 卖单数量 |

### 交易属性

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_TRADE_CALC_MODE` | 21 | 合约价格计算模式 |
| `SYMBOL_TRADE_MODE` | 22 | 该交易品种允许的交易模式 |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | stop 的最小距离 |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | 冻结交易操作的距离 |
| `SYMBOL_TRADE_EXEMODE` | 27 | 成交执行模式 |

### 订单与到期模式

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_EXPIRATION_MODE` | 31 | 允许的到期模式标志 |
| `SYMBOL_FILLING_MODE` | 32 | 允许的成交模式标志 |
| `SYMBOL_ORDER_MODE` | 33 | 允许的订单类型标志 |
| `SYMBOL_ORDER_GTC_MODE` | 34 | pending order 的 GTC 到期模式 |

### 隔夜利息与保证金

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_SWAP_MODE` | 28 | 隔夜利息计算方式 |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | 按 3 天收取隔夜利息的星期几 |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | 使用较大一侧计算 hedge 保证金 |

### 期权

| 常量 | 值 | 描述 |
| --- | --- | --- |
| `SYMBOL_OPTION_MODE` | 35 | 期权类型 |
| `SYMBOL_OPTION_RIGHT` | 36 | 期权方向（Call/Put） |

**在 Python 中的用法：**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取交易品种的小数位数
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"小数位数：{digits_data.value}")

# 检查 spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread：{spread_data.value} 点")
```

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **读取属性值：** 返回的 `SymbolInfoIntegerData` 对象通过 `.value` 字段提供整数值。
* **交易模式：** 模式属性返回整数标志；各标志的含义请参阅 MT5 文档。
* **时间戳：** TIME 和 TIME_MSC 属性返回 Unix 时间戳，单位分别为秒或毫秒。
* **Spread 单位：** SYMBOL_SPREAD 返回的 spread 以 points 为单位，而不是 pips。
* **布尔标志：** SYMBOL_EXIST、SYMBOL_SELECT、SYMBOL_VISIBLE 等属性返回 0 或 1。

---

## 🔗 使用示例

### 1）获取交易品种的小数位数和 spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取小数位数
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"小数位数：{result.value}")  # 输出：小数位数：5

# 获取 spread（points）
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread：{spread_result.value} 点")  # 输出：Spread：10 点
```

### 2）检查交易品种是否已在 Market Watch 中选中

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("交易品种已在 Market Watch 中选中")
else:
    print("交易品种未在 Market Watch 中选中")
```

### 3）获取交易模式

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# 映射为交易模式名称
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"交易模式：{mode_name}（值：{result.value}）")
```

### 4）获取最近报价的时间戳

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# 获取秒级时间戳
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# 转换为 datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"最近报价时间： {quote_time}")

# 或获取毫秒级时间戳
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"最近报价时间（毫秒精度）： {quote_time_msc}")
```

### 5）下单前检查 stops level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"最小 stops level： {stops_level} points")
print(f"SL/TP 与当前价格的距离至少应为 {stops_level} points")
```

### 6）获取 冻结水平

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"冻结水平： {freeze_level} 点")
    print(f"当价格距离限制在 {freeze_level} points 以内时，无法修改订单")
else:
    print("未设置 冻结水平")
```

### 7）检查允许的订单类型

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE 是一个 bitfield
order_flags = result.value

# 检查特定订单类型（示例标志值）
if order_flags & 1:
    print("允许 market order")
if order_flags & 2:
    print("允许 limit order")
if order_flags & 4:
    print("允许 stop order")
if order_flags & 8:
    print("Stop 允许 limit order")
```

---

## 📚 另请参阅

* [symbol_info_double](./symbol_info_double.md) - 获取 double 类型属性
* [symbol_info_string](./symbol_info_string.md) - 获取 string 类型属性
* [symbol_params_many](./symbol_params_many.md) - 一次获取全部交易品种参数
