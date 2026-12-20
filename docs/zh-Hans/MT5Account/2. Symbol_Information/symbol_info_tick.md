# 获取交易品种的当前 tick

> **请求：** 获取交易品种当前的 tick 数据（bid、ask、last、交易量和时间）。

**API 信息：**

* **底层 API：** `MT5Account.symbol_info_tick(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolInfoTick`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolInfoTick(SymbolInfoTickRequest) -> SymbolInfoTickRequestReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolInfoTick(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取交易品种最新的 tick 快照，其中包含 bid/ask 价格、交易量和时间戳。
* **用途：** 获取实时报价数据，用于显示报价、计算 spread，并在交易前确认报价仍然有效。
* **适用场景：** 查询单个 tick。需要持续更新时，请使用 streaming 方法 `on_symbol_tick()`。

---

## 🎯 用途

使用此方法获取当前市场数据：

* 在界面中显示实时 bid/ask 价格
* 计算当前 spread
* 检查报价是否为最新
* 获取最后成交价和交易量
* 下单前验证市场数据
* 监控 tick 时间戳和延迟

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_info_tick - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**

---

## 方法签名

```python
async def symbol_info_tick(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.MrpcMqlTick
```

**请求消息：**

```protobuf
message SymbolInfoTickRequest {
  string symbol = 1;
}
```

**响应消息：**

```protobuf
message SymbolInfoTickRequestReply {
  oneof response {
    MrpcMqlTick data = 1;
    Error error = 2;
  }
}

message MrpcMqlTick {
  int64 time = 1;
  double bid = 2;
  double ask = 3;
  double last = 4;
  uint64 volume = 5;
  int64 time_msc = 6;
  uint32 flags = 7;
  double volume_real = 8;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ----------- | ----------------------- | -------------------- |
| `symbol` | `str`（必填） | 交易品种名称 |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| ------------- | -------- | ----------- | ------------------------------------------------ |
| `time` | `int64` | `int` | tick 时间，为经纪商服务器时区下的 Unix 时间戳（秒） |
| `time_utc` | `int64` | `int` | 同一时刻对应的 UTC 时间戳（秒） |
| `bid` | `double` | `float` | 当前最优 bid 价格 |
| `ask` | `double` | `float` | 当前最优 ask 价格 |
| `last` | `double` | `float` | 最后一笔成交价格（如适用） |
| `volume` | `uint64` | `int` | tick 交易量（tick 数量） |
| `time_msc` | `int64` | `int` | 经纪商服务器时区下的 tick 时间（毫秒） |
| `time_msc_utc` | `int64` | `int` | 同一时刻对应的 UTC 时间戳（毫秒） |
| `flags` | `uint32` | `int` | tick 标志位掩码（MT5 tick 标志） |
| `volume_real` | `double` | `float` | 实际交易量（经纪商提供时） |

**返回值：** 方法返回 `MrpcMqlTick` 对象，包含全部 tick 数据字段。

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **交易品种同步：** 交易品种必须已选中并完成同步，才能获得有效数据。如果 bid/ask 为零，请先调用 `symbol_select()` 和 `symbol_is_synchronized()`。
* **时间字段：** `time`（秒）和 `time_msc`（毫秒）是经纪商服务器时区下的 Unix 时间戳。使用 `time_utc` / `time_msc_utc` 可获取同一时刻的 UTC 时间。
* **Spread 计算：** Spread = `ask - bid`。中间价 = `(ask + bid) / 2`。
* **交易量字段：** `volume` 是 tick 数量（uint64），`volume_real` 是实际成交量（double）。
* **Flags 字段：** 位掩码表示 tick 属性是否发生变化（bid、ask、last 或交易量变化）。
* **时效性检查：** 将 `time` 与当前时间戳比较，可判断数据是否过时。
* **零值：** 如果 tick 数据全为零，交易品种可能尚未同步或选中。

---

## 🔗 使用示例

### 1）获取当前 bid/ask 和 spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取当前 tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"交易品种：EURUSD")
print(f"  Bid：{tick.bid}")
print(f"  Ask：{tick.ask}")
print(f"  Spread：{tick.ask - tick.bid}")
print(f"  中间价：{(tick.bid + tick.ask) / 2}")
```

### 2）检查 tick 是否为最新

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# 获取 tick 并检查其时效性
tick = await account.symbol_info_tick(symbol="XAUUSD")

if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age_seconds = int(current_time - tick.time_utc)

    print(f"Tick 已过去 {age_seconds} 秒")

    if age_seconds > 5:
        print("警告：tick 数据可能已过时！")
    else:
        print("Tick 数据是最新的")
else:
    print("没有可用的 tick 时间")
```

### 3）获取 tick 前确保交易品种已同步

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

symbol = "BTCUSD"

# 检查交易品种是否已同步
sync_status = await account.symbol_is_synchronized(symbol)

if not sync_status.is_synchronized:
    print(f"交易品种 {symbol} 尚未同步，正在选中……")

    # 选中交易品种
    await account.symbol_select(symbol, True)

    # 等待同步
    sync_status = await account.symbol_is_synchronized(symbol)
    print(f"已同步：{sync_status.is_synchronized}")

# 现在获取 tick
tick = await account.symbol_info_tick(symbol)
print(f"{symbol}：Bid：{tick.bid}，Ask：{tick.ask}")
```

### 4）显示交易量信息

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取包含交易量数据的 tick
tick = await account.symbol_info_tick(symbol="EURUSD")

print(f"交易量信息：")
print(f"  Tick 数量：{tick.volume}")
print(f"  实际交易量：{tick.volume_real}")
print(f"  最后成交价：{tick.last}")
```

### 5）将时间戳转换为易读格式

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

# 获取 tick
tick = await account.symbol_info_tick(symbol="GBPUSD")

# 转换时间戳
if tick.time_utc > 0:
    time_dt = datetime.fromtimestamp(tick.time_utc, tz=timezone.utc)
    print(f"Tick 时间：{time_dt.isoformat()}")

if tick.time_msc_utc > 0:
    time_msc_dt = datetime.fromtimestamp(tick.time_msc_utc / 1000, tz=timezone.utc)
    print(f"Tick 时间（毫秒）：{time_msc_dt.isoformat()}")
    print(f"毫秒精度：{tick.time_msc_utc % 1000}ms")
```

### 6）设置超时获取 tick

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# 创建 cancellation event
cancel_event = asyncio.Event()

# 设置截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    tick = await account.symbol_info_tick(
        symbol="EURUSD",
        deadline=deadline,
        cancellation_event=cancel_event
    )
    print(f"已获取 tick：Bid={tick.bid}，Ask={tick.ask}")
except Exception as e:
    print(f"超时或发生错误：{e}")
```

### 7）交易前验证 tick 数据

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timezone

async def validate_tick(account, symbol: str) -> bool:
    """验证 tick 数据是否为最新，并且可用于交易"""
    try:
        tick = await account.symbol_info_tick(symbol)

        # 检查 bid/ask 是否非零
        if tick.bid <= 0 or tick.ask <= 0:
            print(f"无效价格：bid={tick.bid}，ask={tick.ask}")
            return False

        # 检查 spread 是否合理（不能为零或过宽）
        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"无效 spread：{spread}")
            return False

        # 检查 tick 时效性（不超过 10 秒）
        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick 已过时：{age} 秒")
                return False

        print(f"Tick 验证通过")
        return True

    except Exception as e:
        print(f"校验出错：{e}")
        return False

# 用法
if await validate_tick(account, "EURUSD"):
    print("可以下单")
else:
    print("Tick 验证未通过，无法交易")
```

---

## 📚 另请参阅

* [symbol_is_synchronized](./symbol_is_synchronized.md) - 检查交易品种同步状态
* [symbol_select](./symbol_select.md) - 在 Market Watch 中选中/取消选中交易品种
* [on_symbol_tick](../6. Streaming_Methods/on_symbol_tick.md) - 订阅实时 tick 更新
* [symbol_info_double](./symbol_info_double.md) - 获取交易品种的 double 类型属性
