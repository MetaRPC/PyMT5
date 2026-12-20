# 获取交易品种的保证金率

> **请求：** 获取指定交易品种和订单类型对应的保证金率。

**API 信息：**

* **底层 API：** `MT5Account.symbol_info_margin_rate(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.MarketInfo`
* **Proto 定义：** `SymbolInfoMarginRate`（定义于 `mt5-term-api-market-info.proto`）

### RPC

* **服务：** `mt5_term_api.MarketInfo`
* **方法：** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **底层客户端（自动生成）：** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取指定交易品种和订单类型的初始保证金率与维持保证金率。
* **用途：** 在下单前计算保证金需求，并了解杠杆条件。
* **适用场景：** 交易前估算保证金需求，尤其是比较不同订单类型（BUY/SELL）时。

---

## 🎯 用途

使用此方法查询保证金要求：

* 开仓前计算所需保证金
* 了解 BUY 和 SELL 订单的保证金差异
* 估算杠杆对保证金的影响
* 交易前确认可用保证金是否充足
* 比较不同交易品种的保证金要求
* 根据可用保证金规划仓位规模

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [symbol_info_margin_rate - 工作原理](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## 方法签名

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**请求消息：**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**响应消息：**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol` | `str`（必填） | 交易品种名称 |
| `order_type` | `ENUM_ORDER_TYPE`（enum） | 订单类型（BUY、SELL 等） |
| `deadline` | `datetime`（可选） | gRPC 调用截止时间（UTC 时间） |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件 |

---

## ⬆️ 输出

| 字段 | 类型 | Python 类型 | 描述 |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate` | `double` | `float` | 初始保证金率 |
| `maintenance_margin_rate` | `double` | `float` | 维持保证金率 |

**返回值：** 方法返回 `SymbolInfoMarginRateData` 对象，其中包含保证金率字段。

---

## 🧱 相关 enum（来自 proto）

> **说明：** 在 Python 代码中，请使用 market_info 模块中的完整 enum 路径。

### `ENUM_ORDER_TYPE`

定义于 `mt5-term-api-market-info.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | 市价买入订单 |
| `ORDER_TYPE_SELL` | 1 | 市价卖出订单 |
| `ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT 挂单 |
| `ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT 挂单 |
| `ORDER_TYPE_BUY_STOP` | 4 | BUY STOP 挂单 |
| `ORDER_TYPE_SELL_STOP` | 5 | SELL STOP 挂单 |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT 挂单 |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT 挂单 |
| `ORDER_TYPE_CLOSE_BY` | 8 | 通过反向订单平仓 |

**Python 用法：**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取 BUY 订单的保证金率
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"初始保证金率：{rates.initial_margin_rate}")
print(f"维持保证金率：{rates.maintenance_margin_rate}")
```

---

## 🧩 说明与提示

* **自动重新连接：** 内置机制可防护临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **保证金率的含义：**
  - **初始保证金率：** 开仓时使用的比率（乘以合约价值）
  - **维持保证金率：** 维持已开头寸时使用的比率
* **比率差异：** 同一交易品种的 BUY 和 SELL 订单可能采用不同的保证金率。
* **对冲账户：** 对冲账户中，BUY 和 SELL 的保证金率通常相同。
* **净额账户：** 净额账户的保证金计算可能因持仓方向而异。
* **计算方式：** 所需保证金 =（合约大小 × 交易量 × 价格）× 保证金率
* **UUID 处理：** 如果未提供 terminal instance UUID，服务器会自动生成。
  如需显式控制（例如在 streaming 场景中），可在构造函数中传入 `id_=uuid4()`。
  
---

## 🔗 使用示例

### 1）获取 BUY 订单的保证金率

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取 BUY 订单的保证金率
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"BUY 订单保证金率：")
print(f"  初始：{rates.initial_margin_rate}")
print(f"  维持：{rates.maintenance_margin_rate}")
```

### 2）比较 BUY 和 SELL 的保证金率

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 获取 BUY 保证金率
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# 获取 SELL 保证金率
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"XAUUSD 保证金率：")
print(f"  BUY  - 初始：{buy_rates.initial_margin_rate}，维持：{buy_rates.maintenance_margin_rate}")
print(f"  SELL - 初始：{sell_rates.initial_margin_rate}，维持：{sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("两个方向的保证金率相同（对冲账户）")
else:
    print("保证金率不同（请确认账户类型）")
```

### 3）交易前计算所需保证金

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """计算开仓所需的保证金"""

    # 获取保证金率
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # 获取合约大小
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # 获取当前价格（BUY 使用 ASK，SELL 使用 BID）
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # 计算保证金
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# 用法
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"EURUSD BUY 1.0 手所需保证金：${margin:.2f}")
```

### 4）检查可用保证金是否充足

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """检查账户是否有足够保证金开仓"""

    # 计算所需保证金（见上一个示例）
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # 获取可用保证金
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # 检查保证金是否充足
    if free_margin >= required_margin:
        print(f"[OK] 可用保证金充足：")
        print(f"  所需：${required_margin:.2f}")
        print(f"  可用：${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] 可用保证金不足：")
        print(f"  所需：${required_margin:.2f}")
        print(f"  可用：${free_margin:.2f}")
        print(f"  缺口：${required_margin - free_margin:.2f}")
        return False

# 用法
if await can_open_position(account, "EURUSD", 2.0):
    print("根据当前估算，账户有足够的可用保证金开立 2.0 手仓位")
```

### 5）设置超时获取保证金率

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# 设置截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"已获取保证金率：{rates.initial_margin_rate}")
except Exception as e:
    print(f"超时或发生错误：{e}")
```

### 6）比较不同交易品种的保证金要求

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """比较多个交易品种的保证金要求"""

    print(f"{'Symbol':<10} {'初始保证金率':<15} {'维持保证金率':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# 用法
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 另请参阅

* [symbol_info_double](./symbol_info_double.md) - 获取交易品种的 double 类型属性（合约大小、价格）
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - 根据指定订单参数计算保证金
* [account_info_double](../1. Account_Information/account_info_double.md) - 获取账户保证金信息
