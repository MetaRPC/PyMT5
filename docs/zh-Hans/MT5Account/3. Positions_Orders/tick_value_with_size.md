# 获取交易品种的 tick 值和合约大小

> **请求：** 获取多个交易品种的 tick 值和合约大小信息。

**API 信息：**

* **底层 API：** `MT5Account.tick_value_with_size(...)` (定义于 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `TickValueWithSize` (定义于 `mt5-term-api-account-helper.proto`)
* **此方法中的枚举：** 0 个枚举（简单数据结构）

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **方法：** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **底层客户端（自动生成）：** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 一次调用即可获取多个交易品种的 tick 值和合约大小。
* **用途。** 以账户货币计算持仓价值、保证金要求和盈亏。
* **适用场景。** 交易前查询 tick 值和合约大小，以便进行风险计算。

---

## 🎯 用途

使用此方法获取重要的交易参数：

* 获取 tick 值（价格变动一个 tick 对应的价值）
* 获取 tick 大小（最小价格变动）
* 获取合约大小（手数对应的合约数量）
* 计算每个 tick 的盈亏
* 了解保证金要求
* 高效批量查询多个交易品种

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 方法签名

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**请求消息：**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**响应消息：**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 输入参数

| 参数          | 类型                    | 描述                                                  |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]`（必填）  | 要查询的交易品种名称列表                           |
| `deadline`    | `datetime`（可选）   | gRPC 调用截止时间（UTC 时间）              |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件                    |

**用法：**

```python
from datetime import datetime, timedelta, timezone

# 查询多个交易品种
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ 输出 - `TickValueWithSizeData`

| 字段                     | 类型                      | Python 类型           | 描述                                    |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | 每个交易品种对应的 tick 值/大小信息列表 |

**每个 TickSizeSymbol 包含：**

| 字段                   | 类型     | Python 类型   | 描述                                                   |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | 结果中的索引                              |
| `Name`                 | `string` | `str`       | 交易品种名称                                          |
| `TradeTickValue`       | `double` | `float`     | tick 值（适用于盈利和亏损）                |
| `TradeTickValueProfit` | `double` | `float`     | 计算盈利时使用的 tick 值                    |
| `TradeTickValueLoss`   | `double` | `float`     | 计算亏损时使用的 tick 值                      |
| `TradeTickSize`        | `double` | `float`     | 最小价格变动（tick 大小）                     |
| `TradeContractSize`    | `double` | `float`     | 合约大小（例如 EURUSD 为 100000）    |

---

## 🧩 说明与提示

* **批量查询：** 一次调用查询多个交易品种，效率更高。
* **Tick 值：** 价格变动一个 tick 对应的账户货币价值。
* **合约大小：** 一标准手对应的合约数量（例如 EURUSD 为 100000 单位）。
* **盈亏计算：** 使用 tick 值和 tick 大小计算每 pip/tick 的 P/L。
* **自动重连：** 内置机制可防护临时 gRPC 错误。
* **需要先连接：** 请先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **线程安全：** 可在多个 asyncio 任务中并发调用。

---

## 🔗 使用示例

### 1) 获取多个交易品种的 tick 值

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Tick 值：${info.TradeTickValue:.2f}")
            print(f"  Tick 大小：{info.TradeTickSize}")
            print(f"  合约大小：{info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 计算每 pip 的盈利

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """计算指定交易品种和手数对应的每 pip 盈利"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"未找到交易品种 {symbol}")

    info = data.symbol_tick_size_infos[0]

    # 计算每 pip 的盈利（假设大多数货币对每 pip 对应 10 个 tick）
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}：")
    print(f"  交易量：{lots} 手")
    print(f"  每 pip 盈利：${profit_per_pip:.2f}")

    return profit_per_pip

# 用法：
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) 计算保证金要求

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """计算该持仓所需的保证金"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"交易品种 {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # 保证金 =（合约大小 × 手数 × 价格）/ 杠杆
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"{symbol} 保证金计算：")
    print(f"  交易量：{lots} 手")
    print(f"  价格：{price}")
    print(f"  杠杆：1:{leverage}")
    print(f"  合约大小：{info.TradeContractSize:.0f}")
    print(f"  所需保证金：${margin:.2f}")

    return margin

# 用法：
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4）获取主要货币对的 tick 信息

```python
async def get_major_pairs_info(account: MT5Account):
    """获取主要货币对的 tick 值信息"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\n主要货币对的 tick 信息：")
    print(f"{'交易品种':<10} {'Tick 值':<12} {'Tick 大小':<12} {'合约大小':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# 用法：
await get_major_pairs_info(account)
```

### 5) 计算持仓价值

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """计算持仓总价值"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"交易品种 {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # 持仓价值 = 合约大小 × 手数 × 价格
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "手": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\n持仓价值计算：")
    print(f"  交易品种: {symbol}")
    print(f"  交易量：{lots} 手")
    print(f"  价格：{price}")
    print(f"  合约大小：{info.TradeContractSize:.0f}")
    print(f"  持仓价值：${position_value:,.2f}")

    return result

# 用法：
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) 比较不同交易品种的 tick 值

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """比较多个交易品种的 tick 值"""
    data = await account.tick_value_with_size(symbols=symbols)

    # 按 tick 值排序
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\n按 tick 值排序的交易品种：")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}：每 tick ${info.TradeTickValue:.2f}")

    return sorted_infos

# 用法：
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) 计算 止损 距离

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """根据最大亏损额计算最大 SL 距离"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"交易品种 {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # 计算可承受的 pip 数
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\n{symbol} 的 止损 计算：")
    print(f"  交易量：{lots} 手")
    print(f"  最大亏损：${max_loss:.2f}")
    print(f"  每 pip 盈利：${profit_per_pip:.2f}")
    print(f"  最大 SL 距离：{max_pips:.1f} pips")

    return max_pips

# 用法：
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) 验证交易品种是否存在

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """检查哪些交易品种有效且可用"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\n交易品种校验：")
    print(f"  有效交易品种：{valid}")
    if invalid:
        print(f"  无效交易品种：{invalid}")

    return result

# 用法：
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## 常见用法

### 获取单个交易品种的 tick 值

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """获取单个交易品种的 tick 值"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### 计算单个持仓的风险

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """计算设置 SL 后该持仓的风险金额"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 另请参阅

* [opened_orders](./opened_orders.md) - 获取当前未平仓持仓
* [positions_total](./positions_total.md) - 获取未平仓持仓数量
