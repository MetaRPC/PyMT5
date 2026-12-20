# MT5Service - 中层 API 概览

---

## ⚠️ 关键理解

**MT5Service 是架构中间层**，位于 MT5Account（gRPC protobuf）与 MT5Sugar（业务逻辑）之间。

### 三层架构：

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ 业务逻辑、可直接使用的模式、单行操作                      │
└────────────────────┬─────────────────────────────────────┘
                     │  使用 Service 方法
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← 当前所在层                      │
│ 将 protobuf 解包为数据类                                  │
│（有些方法提供额外价值，有些只是转发）                     │
└────────────────────┬─────────────────────────────────────┘
                     │  调用 Account 方法
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ 直接发起 gRPC 调用，返回 protobuf Data 对象               │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 Terminal
```

### 价值说明

**MT5Service 的各个方法提供的价值并不相同：**

- ✅ **高/非常高价值** - 复杂的 protobuf 解包 + 数据类转换

- ⚪ **中/低价值** - 简单提取 protobuf 字段

- ⚪ **无额外价值** - 直接转发（`return await account.method()` 或 `yield data`）

**关键点：** MT5Service 主要是为了满足 **MT5Sugar 的架构需求**。直接使用时，应根据每个方法实际进行的数据处理来判断其价值。

---

## 快速导航 - 各章节概览

### [1. Account 信息](./1.%20Account_Information.md)

**4 个方法** - Account 余额/净值/保证金/杠杆

- ✅ 1 个高价值方法：`get_account_summary()` - 汇总 5 次 RPC 调用并转换 datetime

- ⚪ 3 个无额外价值的方法：只做简单转发，以保持架构一致性

### [2. Symbol 信息](./2.%20Symbol_Information.md)

**13 个方法** - Symbol 属性、报价、交易条件

- ✅ 9 个方法有实际价值 - MT5Account 返回的 protobuf Data 需要解包（价值从非常高到低）
- ⚪ 4 个方法没有额外价值 - 直接转发，以保持架构一致性

### [3. 持仓与订单](./3.%20Positions_Orders.md)

**5 个方法** - 未平仓持仓、挂单、历史记录

- ✅ 1 个中等价值方法：`get_opened_tickets()` - 将 protobuf repeated 字段转换为 Python 列表

- ⚪ 1 个低价值方法：简单解包

- ⚪ 3 个无额外价值的方法：直接转发

### [4. 市场深度](./4.%20Market_Depth.md)

**3 个方法** - Level II 报价、订单簿（DOM）

- ✅ 1 个高价值方法：`get_market_depth()` - 将 protobuf repeated 字段转换为 List[BookInfo]

- ⚪ 2 个中等价值方法：简单提取 bool

### [5. 交易操作](./5.%20Trading_Operations.md)

**6 个方法** - 订单执行、保证金计算

- ✅ 1 个非常高价值方法：`check_order()` - 提取深层嵌套的 protobuf 结构

- ✅ 2 个高价值方法：`place_order()`、`modify_order()` - 将 10 个字段整理为数据类

- ⚪ 3 个低价值方法：只提取单个字段

### [6. Stream 方法](./6.%20Streaming_Methods.md)

**5 个 async generator** - 实时 tick、交易、利润数据

- ✅ 1 个高价值方法：`stream_ticks()` - 转换 datetime 并创建数据类

- ⚪ 4 个无额外价值的方法：直接转发（`yield data`）

---

## 全部 36 个方法 - 按价值分类

### ✅ 值得直接使用的方法

**非常高价值**（1 个方法）：

- `check_order()` - 提取深层嵌套的 `mql_trade_check_result` → OrderCheckResult

**高价值**（7 个方法）：

- `get_account_summary()` - 汇总 5 次 RPC 调用并转换 datetime
- `get_symbol_params_many()` - 汇总 17 个字段并解包 protobuf 列表
- `get_symbol_tick()` - Unix 时间戳 → datetime，并解包 8 个字段
- `get_symbol_session_quote()` - 将 2 个 protobuf Timestamp 转为 datetime
- `get_symbol_session_trade()` - 将 2 个 protobuf Timestamp 转为 datetime
- `place_order()` - 将 10 个 protobuf 字段整理为 OrderResult 数据类
- `modify_order()` - 将 10 个 protobuf 字段整理为 OrderResult 数据类
- `get_market_depth()` - 将 protobuf repeated 字段转换为 List[BookInfo] 数据类
- `stream_ticks()` - 将 protobuf Timestamp 转为 datetime 并创建 SymbolTick 数据类

**中等价值**（3 个方法）：

- `get_symbol_margin_rate()` - 解包 protobuf 并创建数据类
- `get_opened_tickets()` - 将 protobuf repeated 字段转换为 Python 列表
- `subscribe_market_depth()` - 从 protobuf 中提取 `data.opened_successfully`
- `unsubscribe_market_depth()` - 从 protobuf 中提取 `data.closed_successfully`

### ⚪ 价值有限或没有额外价值的方法

**低价值**（8 个方法）- 只提取单个字段：

- `get_symbols_total()` - 解包 `data.total`
- `get_symbol_double()` - 解包 `data.value`
- `get_symbol_integer()` - 解包 `data.value`
- `get_symbol_string()` - 解包 `data.value`
- `get_positions_total()` - 解包 `data.total_positions`
- `close_order()` - 解包 `data.returned_code`
- `calculate_margin()` - 解包 `data.margin`
- `calculate_profit()` - 解包 `data.profit`

**无额外价值**（18 个方法）- 直接转发：

- `get_account_double()` - 只调用 `account.account_info_double()`
- `get_account_integer()` - 只调用 `account.account_info_integer()`
- `get_account_string()` - 只调用 `account.account_info_string()`
- `symbol_exist()` - 只调用 `account.symbol_exist()`
- `get_symbol_name()` - 只调用 `account.symbol_name()`
- `symbol_select()` - 只调用 `account.symbol_select()`
- `is_symbol_synchronized()` - 只调用 `account.symbol_is_synchronized()`
- `get_opened_orders()` - 只调用 `account.opened_orders()`
- `get_order_history()` - 只调用 `account.order_history()`
- `get_positions_history()` - 只调用 `account.positions_history()`
- `stream_trade_updates()` - 只执行 `yield data`
- `stream_position_profits()` - 只执行 `yield data`
- `stream_opened_tickets()` - 只执行 `yield data`
- `stream_transactions()` - 只执行 `yield data`

---

## 何时使用 MT5Service，何时直接使用 MT5Account

### 以下情况使用 MT5Service：

- ✅ 方法能够提供明显价值（见上方的高/非常高价值列表）
- ✅ 需要比 protobuf 更简洁的 API（datetime 转换、数据类）
- ✅ 正在使用 MT5Sugar（架构要求）

### 以下情况直接使用 MT5Account：

- 方法价值为无/低（直接转发或简单解包）
- 需要完全控制 protobuf 结构
- 对性能要求很高（避免额外层）
- MT5Service 中没有对应方法

**从 MT5Service 获取 MT5Account：**

```python
account = service.get_account()
# 现在可以直接调用底层方法
```

---

## 使用方式

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # 底层 gRPC 客户端
from pymt5.mt5_service import MT5Service  # 中层封装
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. 创建 MT5Account（底层 gRPC 客户端）
    account = MT5Account(
        user=12345678,  # MT5 登录号
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # 默认值为 "mt5.mrpc.pro:443"
        id_=uuid4()  # 可选的终端实例 UUID
    )

    # 2. 连接 MT5 服务器
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 经纪商服务器/集群名称
        base_chart_symbol="EURUSD",  # 初始化图表所用的 symbol
        timeout_seconds=120
    )

    # 3. 封装为 MT5Service（中层）
    service = MT5Service(account)

    # 4. 使用高价值方法
    summary = await service.get_account_summary()
    print(f"余额：${summary.balance:.2f}，净值：${summary.equity:.2f}")

    # 5. 对于没有额外价值的方法，可以考虑直接调用 Account
    # 不要这样：balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # 直接调用：balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. 使用完毕后断开连接
    await account.disconnect()

asyncio.run(main())
```

---

## 完整方法索引

### 1. Account 信息（4 个方法）

**概览：** [Account_Information.md](./1.%20Account_Information.md)

| 方法 | 价值 | 功能 |
|--------|-------|--------------|
| `get_account_summary()` | ✅ 高 | 汇总 5 次 RPC 调用并转换 datetime |
| `get_account_double()` | ⚪ 无 | 直接转发：`return await account.account_info_double()` |
| `get_account_integer()` | ⚪ 无 | 直接转发：`return await account.account_info_integer()` |
| `get_account_string()` | ⚪ 无 | 直接转发：`return await account.account_info_string()` |

---

### 2. Symbol 信息（13 个方法）

**概览：** [Symbol_Information.md](./2.%20Symbol_Information.md)

| 方法 | 价值 | 功能 |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ 非常高 | 汇总 17 个字段并解包 protobuf 列表 |
| `get_symbol_tick()` | ✅ 高 | Unix 时间戳 → datetime，并解包 8 个字段 |
| `get_symbol_session_quote()` | ✅ 高 | 将 2 个 protobuf Timestamp 转为 datetime |
| `get_symbol_session_trade()` | ✅ 高 | 将 2 个 protobuf Timestamp 转为 datetime |
| `get_symbol_margin_rate()` | ⚪ 中 | 解包 protobuf 并创建数据类 |
| `get_symbols_total()` | ⚪ 低 | 从 protobuf 中解包 `data.total` |
| `get_symbol_double()` | ⚪ 低 | 从 protobuf 中解包 `data.value` |
| `get_symbol_integer()` | ⚪ 低 | 从 protobuf 中解包 `data.value` |
| `get_symbol_string()` | ⚪ 低 | 从 protobuf 中解包 `data.value` |
| `symbol_exist()` | ⚪ 无 | 直接转发：`return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ 无 | 直接转发：`return await account.symbol_name()` |
| `symbol_select()` | ⚪ 无 | 直接转发：`return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ 无 | 直接转发：`return await account.symbol_is_synchronized()` |

---

### 3. 持仓与订单（5 个方法）

**概览：** [Positions_Orders.md](./3.%20Positions_Orders.md)

| 方法 | 价值 | 功能 |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ 中 | 将 protobuf repeated 字段转换为 Python 列表 |
| `get_positions_total()` | ⚪ 低 | 从 protobuf 中解包 `data.total_positions` |
| `get_opened_orders()` | ⚪ 无 | 直接转发：`return await account.opened_orders()` |
| `get_order_history()` | ⚪ 无 | 直接转发：`return await account.order_history()` |
| `get_positions_history()` | ⚪ 无 | 直接转发：`return await account.positions_history()` |

---

### 4. 市场深度（3 个方法）

**概览：** [Market_Depth.md](./4.%20Market_Depth.md)

| 方法 | 价值 | 功能 |
|--------|-------|--------------|
| `get_market_depth()` | ✅ 高 | 将 protobuf repeated 字段转换为 List[BookInfo] 数据类 |
| `subscribe_market_depth()` | ⚪ 中 | 从 protobuf 中提取 `data.opened_successfully` |
| `unsubscribe_market_depth()` | ⚪ 中 | 从 protobuf 中提取 `data.closed_successfully` |

---

### 5. 交易操作（6 个方法）

**概览：** [Trading_Operations.md](./5.%20Trading_Operations.md)

| 方法 | 价值 | 功能 |
|--------|-------|--------------|
| `check_order()` | ✅ 非常高 | 提取深层嵌套的 `mql_trade_check_result` → OrderCheckResult（8 个字段） |
| `place_order()` | ✅ 高 | 将 10 个 protobuf 字段整理为 OrderResult 数据类 |
| `modify_order()` | ✅ 高 | 将 10 个 protobuf 字段整理为 OrderResult 数据类 |
| `close_order()` | ⚪ 低 | 从 protobuf 中提取 `data.returned_code` → int |
| `calculate_margin()` | ⚪ 低 | 从 protobuf 中提取 `data.margin` → float |
| `calculate_profit()` | ⚪ 低 | 从 protobuf 中提取 `data.profit` → float |

---

### 6. Stream 方法（5 个 async generator）

**概览：** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| 方法 | 价值 | 功能 |
|--------|-------|--------------|
| `stream_ticks()` | ✅ 高 | 将 protobuf Timestamp 转为 datetime，并创建包含 8 个字段的 SymbolTick 数据类 |
| `stream_trade_updates()` | ⚪ 无 | 直接转发：`async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ 无 | 直接转发：`async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ 无 | 直接转发：`async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ 无 | 直接转发：`async for data in account.on_trade_transaction(): yield data` |

---

## 最佳实践

### 1. 使用高价值方法

```python
# 推荐：使用能带来实际价值的方法
summary = await service.get_account_summary()  # 汇总 5 次 RPC 调用
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 汇总 17 个字段
result = await service.check_order(request)  # 提取深层嵌套的 protobuf

# 建议：对于没有额外价值的方法，直接调用 Account
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# 而不是：balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. 校验交易操作

```python
# 下单前务必使用 check_order() 进行校验；它有非常高的价值！
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"成功！订单：{result.order}")
```

### 3. 处理错误

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"错误：{e}")
```

### 4. 为 Stream 使用取消事件

```python
import asyncio

cancel_event = asyncio.Event()

# 使用高价值的 stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time 已经是 datetime！
    if should_stop:
        cancel_event.set()
```

---


**请根据方法实际进行的数据处理来选择，而不要只看 API 层级！**

