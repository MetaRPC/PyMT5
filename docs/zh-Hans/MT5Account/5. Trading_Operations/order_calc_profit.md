# 计算潜在盈亏

> **请求：** 计算计划交易操作可能产生的盈利或亏损。

**API 信息：**

* **Python API：** `MT5Account.order_calc_profit(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradeFunctions`
* **Proto 定义：** `OrderCalcProfit`（定义于 `mt5-term-api-trade-functions.proto`）
* **此方法中的枚举：** 1 个枚举，包含 9 个常量（1 个输入）

### RPC

* **服务：** `mt5_term_api.TradeFunctions`
* **方法：** `OrderCalcProfit(OrderCalcProfitRequest) -> OrderCalcProfitReply`
* **底层客户端（自动生成）：** `TradeFunctionsStub.OrderCalcProfit(request, metadata)`

---

## 💬 核心要点

* **功能：** 计算交易可能产生的盈亏，但不会执行交易。
* **用途。** 用于规划交易、计算风险收益比并确定仓位规模。
* **账户货币。** 以账户货币（USD、EUR 等）返回盈亏。

---

## 🎯 用途

可用于：

* 开仓前计算盈亏
* 计算风险收益比
* 规划退出策略
* 比较不同交易品种的盈利能力
* 计算不同手数对应的 pip 价值
* 预测投资组合盈亏

---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OrderCalcProfit - 使用说明](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_profit(
        self,
        request: trade_pb2.OrderCalcProfitRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcProfitData:
        """
        计算计划交易可能产生的盈亏。

        返回值：
            OrderCalcProfitData：以账户货币计价的预估盈亏。
        """
```

**请求消息：**

```protobuf
message OrderCalcProfitRequest {
  ENUM_ORDER_TYPE_TF order_type = 1;  // 订单类型
  string symbol = 2;                  // 交易品种名称
  double volume = 3;                  // 交易量（单位：手）
  double open_price = 4;              // 开仓价格
  double close_price = 5;             // 平仓价格
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcProfitRequest`       | 盈亏计算请求                    |
| `deadline`           | `Optional[datetime]`           | 操作截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

**OrderCalcProfitRequest 字段：**

| 字段         | 类型                 | 描述                          |
| ------------- | -------------------- | ------------------------------------ |
| `order_type`  | `ENUM_ORDER_TYPE_TF` | 订单类型（枚举）                    |
| `symbol`      | `string`             | 交易品种名称（例如 "EURUSD"）         |
| `volume`      | `double`             | 交易量（手）                 |
| `open_price`  | `double`             | 开仓价格                          |
| `close_price` | `double`             | 平仓价格                           |

---

## ⬆️ 输出

返回 `OrderCalcProfitData` 对象。

**OrderCalcProfitData 字段：**

| 字段    | 类型     | 描述                                   |
| -------- | -------- | --------------------------------------------- |
| `profit` | `double` | 以账户货币计价的盈亏（负数表示亏损） |

---

## 🧱 相关枚举（来自 proto）

### `ENUM_ORDER_TYPE_TF`

用于在 `OrderCalcProfitRequest` 中指定订单类型。

| 常量名称            | 值 | 描述                          |
| ------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`         | 0     | 市价买入订单                     |
| `ORDER_TYPE_TF_SELL`        | 1     | 市价卖出订单                    |
| `ORDER_TYPE_TF_BUY_LIMIT`   | 2     | 买入限价挂单              |
| `ORDER_TYPE_TF_SELL_LIMIT`  | 3     | 卖出限价挂单             |
| `ORDER_TYPE_TF_BUY_STOP`    | 4     | 买入止损挂单               |
| `ORDER_TYPE_TF_SELL_STOP`   | 5     | 卖出止损挂单              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`  | 6 | 买入止损限价挂单         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT` | 7 | 卖出止损限价挂单        |
| `ORDER_TYPE_TF_CLOSE_BY`    | 8     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 访问枚举值
trade_pb2.ORDER_TYPE_TF_BUY          # = 0
trade_pb2.ORDER_TYPE_TF_SELL         # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT    # = 2
trade_pb2.ORDER_TYPE_TF_SELL_LIMIT   # = 3
```

---


## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性 gRPC 错误并重连。
* **返回代码：** 检查 `returned_code == 0` 是否成功（验证类方法成功时返回 0，而不是 10009）。
* **正负值：** 正数表示盈利，负数表示亏损。
* **账户货币：** 结果始终以账户货币计价（USD、EUR 等）。
* **不包含 Spread：** 这里计算的是理论盈亏；实际盈亏可能因 Spread 和佣金而不同。
* **用于规划：** 可在开仓前计算风险收益比。
* **pip 价值：** 用于计算当前手数下 1 pip 对应的金额。

---

## 🔗 使用示例

### 1）计算 BUY 交易的盈利

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_buy_profit():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 计算 BUY 0.10 手 EURUSD 的盈利
        # 开仓价：1.10000，平仓价：1.10100（盈利 10 pip）
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10100
        )

        result = await account.order_calc_profit(request)

        print(f"[PROFIT CALCULATION]")
        print(f"  开仓价： 1.10000")
        print(f"  平仓价： 1.10100")
        print(f"  交易量： 0.10 手")
        print(f"  盈利： ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_buy_profit())
```

### 2）计算 SELL 交易的亏损

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_sell_loss():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 计算 SELL 0.01 手 EURUSD 的亏损
        # 开仓价：1.10000，平仓价：1.10050（亏损 5 pip）
        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_SELL,
            symbol="EURUSD",
            volume=0.01,
            open_price=1.10000,
            close_price=1.10050  # 价格走势不利
        )

        result = await account.order_calc_profit(request)

        print(f"[LOSS CALCULATION]")
        print(f"  开仓价： 1.10000")
        print(f"  平仓价： 1.10050")
        print(f"  交易量： 0.01 手")
        print(f"  亏损： ${result.profit:.2f}")  # 结果为负数

    finally:
        await account.channel.close()

asyncio.run(calc_sell_loss())
```

### 3）计算风险收益比

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL 距离 5 pip
        take_profit = 1.10100  # TP 距离 10 pip

        # 计算潜在亏损（触及 SL）
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # 计算潜在盈利（触及 TP）
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        if risk == 0:
            print("[WARNING] 计算出的风险为 0，无法计算风险收益比。")
            return

        rr_ratio = reward / risk

        print(f"[RISK/REWARD ANALYSIS]")
        print(f"  开仓价： {entry}")
        print(f"  SL: {stop_loss} (风险： ${risk:.2f})")
        print(f"  TP: {take_profit} (收益： ${reward:.2f})")
        print(f"  风险收益比： 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

### 4）计算 pip 价值

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_pip_value():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 计算 EURUSD 0.10 手时 1 pip 的价值
        pip_size = 0.0001

        request = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=1.10000,
            close_price=1.10000 + pip_size  # 1 pip 的价格变动
        )

        result = await account.order_calc_profit(request)

        print(f"[PIP VALUE CALCULATION]")
        print(f"  交易品种： EURUSD")
        print(f"  交易量： 0.10 手")
        print(f"  1 pip = ${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_pip_value())
```

### 5）比较不同交易品种的盈利能力

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = [
        ("EURUSD", 1.10000, 1.10100),
        ("GBPUSD", 1.30000, 1.30100),
        ("USDJPY", 150.000, 150.100),
    ]

    try:
        print("[PROFITABILITY COMPARISON]")
        print("pip 变动相同（10 pip），手数相同（0.10）")
        print()

        for symbol, entry, exit in symbols:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol=symbol,
                volume=0.10,
                open_price=entry,
                close_price=exit
            )

            result = await account.order_calc_profit(request)

            print(f"交易品种 {symbol}：${result.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_symbols())
```

### 6）根据风险确定仓位规模

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_position_size():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        max_risk = 100.00  # 最大风险为 $100
        entry = 1.10000
        stop_loss = 1.09950  # SL 距离 5 pip

        # 测试不同手数以确定合适的仓位
        recommended_size = None
        for volume in [0.01, 0.05, 0.10, 0.20]:
            request = trade_pb2.OrderCalcProfitRequest(
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                symbol="EURUSD",
                volume=volume,
                open_price=entry,
                close_price=stop_loss
            )

            result = await account.order_calc_profit(request)
            risk = abs(result.profit)

            print(f"交易量： {volume} 手 -> 风险： ${risk:.2f}")

            if risk <= max_risk:
                recommended_size = volume
            else:
                break

        if recommended_size is None:
            print(f"[WARNING] 即使最小交易量也超过了 ${max_risk} 最大风险")
        else:
            print(f"\n[RECOMMENDATION] 使用 {recommended_size} 手 ，最大风险为 ${max_risk} 风险")

    finally:
        await account.channel.close()

asyncio.run(calc_position_size())
```

---

## 📚 另请参阅

* [OrderCalcMargin](./order_calc_margin.md) - 计算所需保证金
* [OrderCheck](./order_check.md) - 发送前校验订单
* [OrderSend](./order_send.md) - 发送市价单或挂单
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - 获取当前价格
