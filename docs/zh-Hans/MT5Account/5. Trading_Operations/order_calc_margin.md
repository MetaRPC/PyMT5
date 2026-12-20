# 计算所需保证金

> **请求：** 计算计划交易操作所需的保证金。

**API 信息：**

* **Python API：** `MT5Account.order_calc_margin(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradeFunctions`
* **Proto 定义：** `OrderCalcMargin`（定义于 `mt5-term-api-trade-functions.proto`）
* **此方法中的枚举：** 1 个枚举，包含 9 个常量（1 个输入）

### RPC

* **服务：** `mt5_term_api.TradeFunctions`
* **方法：** `OrderCalcMargin(OrderCalcMarginRequest) -> OrderCalcMarginReply`
* **底层客户端（自动生成）：** `TradeFunctionsStub.OrderCalcMargin(request, metadata)`

---

## 💬 核心要点

* **功能：** 计算交易所需保证金，但不会执行交易。
* **用途。** 规划仓位规模并进行风险管理。
* **账户货币。** 以账户货币（USD、EUR 等）返回保证金。

---

## 🎯 用途

可用于：

* 在交易前计算保证金需求
* 根据可用保证金确定最大仓位规模
* 规划多个仓位
* 进行风险管理计算
* 分析投资组合的保证金需求
* 比较不同交易品种的保证金需求

---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OrderCalcMargin - 使用说明](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)**


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_calc_margin(
        self,
        request: trade_pb2.OrderCalcMarginRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCalcMarginData:
        """
        计算计划交易所需的保证金。

        返回值：
            OrderCalcMarginData: The required保证金 in account currency.
        """
```

**请求消息：**

```protobuf
message OrderCalcMarginRequest {
  string symbol = 1;            // 交易品种名称
  ENUM_ORDER_TYPE_TF order_type = 2;  // 订单类型
  double volume = 3;            // 交易量（单位：手）
  double open_price = 4;        // 订单开仓价格
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCalcMarginRequest`       | 保证金计算请求                    |
| `deadline`           | `Optional[datetime]`           | 操作截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

**OrderCalcMarginRequest 字段：**

| 字段        | 类型                    | 描述                          |
| ------------ | ----------------------- | ------------------------------------ |
| `symbol`     | `string`                | 交易品种名称（例如 "EURUSD"）         |
| `order_type` | `ENUM_ORDER_TYPE_TF`    | 订单类型（枚举）                    |
| `volume`     | `double`                | 交易量（手）                 |
| `open_price` | `double`                | 订单开仓价格                     |

---

## ⬆️ 输出

返回包含保证金计算结果的 `OrderCalcMarginData` 对象。

**OrderCalcMarginData 字段：**

| 字段    | 类型     | 描述                          |
| -------- | -------- | ------------------------------------ |
| `margin` | `double` | 所需保证金 in account currency  |

---

## 🧱 相关枚举（来自 proto）

### `ENUM_ORDER_TYPE_TF`

用于在 `OrderCalcMarginRequest` 中指定保证金计算所用的订单类型。

| 常量名称                 | 值 | 描述                          |
| ----------------------------- | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`           | 0     | 市价买入订单                     |
| `ORDER_TYPE_TF_SELL`          | 1     | 市价卖出订单                    |
| `ORDER_TYPE_TF_BUY_LIMIT`     | 2     | 买入限价挂单              |
| `ORDER_TYPE_TF_SELL_LIMIT`    | 3     | 卖出限价挂单             |
| `ORDER_TYPE_TF_BUY_STOP`      | 4     | 买入止损挂单               |
| `ORDER_TYPE_TF_SELL_STOP`     | 5     | 卖出止损挂单              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT`| 6     | 买入止损限价挂单         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`|7    | 卖出止损限价挂单        |
| `ORDER_TYPE_TF_CLOSE_BY`      | 8     | 通过反向仓位平仓           |

**用法：**
```python
from MetaRpcMT5 import mt5_term_api_trade_functions_pb2 as trade_pb2

# 访问枚举值
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
```

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性 gRPC 错误并重连。
* **不会执行交易：** 此方法只计算保证金，不会执行订单。
* **请求结构相同：** 使用与 `order_send` 相同的请求结构。
* **杠杆影响：** 结果取决于交易品种的杠杆和账户设置。
* **实时计算：** 使用当前市场价格进行计算。
* **与 order_check 的区别：** 此方法只返回保证金；`order_check` 会验证完整订单。

---

## 🔗 使用示例

### 1）计算单笔交易的保证金

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_margin():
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
        # 计算 EURUSD 0.10 手所需保证金
        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=0.10,
            open_price=1.0850
        )

        result = await account.order_calc_margin(request)

        print(f"[SUCCESS] 保证金计算结果：")
        print(f"  交易品种： EURUSD")
        print(f"  交易量： 0.10 手")
        print(f"  所需保证金： ${result.margin:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

### 2）比较不同交易品种的保证金

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def compare_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
    volume = 0.10

    try:
        print(f"保证金需求： {volume} 手:\n")
        print(f"{'交易品种':<10} {'保证金':<15}")
        print("-" * 30)

        for symbol in symbols:
            # 保证金取决于实时价格和交易品种规格：
            # 使用当前报价，而不是固定价格。
            tick = await account.symbol_info_tick(symbol)

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)
            print(f"{symbol:<10} ${result.margin:>12,.2f}")

    finally:
        await account.channel.close()

asyncio.run(compare_margin())
```

### 3）计算最大仓位规模

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_max_position(symbol: str, margin_percent: float = 50.0):
    """按可用保证金的 X% 计算最大仓位规模"""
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
        # 获取可用保证金
        summary = await account.account_summary()
        available_margin = summary.account_margin_free * (margin_percent / 100.0)

        print(f"正在计算 {symbol} 的最大仓位：")
        print(f"  可用保证金： ${summary.account_margin_free:,.2f}")
        print(f"  使用 {margin_percent}% = ${available_margin:,.2f}\n")

        # 保证金取决于交易品种的实时价格，请使用当前报价。
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        # 通过二分查找确定最大交易量
        min_vol = 0.01
        max_vol = 100.0
        best_volume = 0.01

        while max_vol - min_vol > 0.01:
            test_volume = (min_vol + max_vol) / 2

            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=test_volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            if result.margin <= available_margin:
                best_volume = test_volume
                min_vol = test_volume
            else:
                max_vol = test_volume

        print(f"[RESULT] 最大仓位规模： {best_volume:.2f} 手")

        # 验证最终计算结果
        final_req = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            volume=best_volume,
            open_price=price
        )
        final_result = await account.order_calc_margin(final_req)

        print(f"  所需保证金： ${final_result.margin:,.2f}")
        print(f"  保证金使用率： {(final_result.margin / available_margin * 100):.1f}%")

    finally:
        await account.channel.close()

asyncio.run(calc_max_position("EURUSD", margin_percent=50.0))
```

### 4）投资组合保证金计算

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def portfolio_margin():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # 计划中的投资组合
    trades = [
        ("EURUSD", 0.10),
        ("GBPUSD", 0.05),
        ("USDJPY", 0.10),
        ("XAUUSD", 0.01),
    ]

    try:
        # 获取当前账户状态
        summary = await account.account_summary()

        print(f"投资组合保证金分析\n")
        print(f"当前状态：")
        print(f"  账户余额： ${summary.account_balance:,.2f}")
        print(f"  可用保证金： ${summary.account_margin_free:,.2f}\n")

        print(f"计划交易：")
        print(f"{'交易品种':<10} {'交易量':<10} {'保证金':<15}")
        print("-" * 40)

        total_margin = 0.0

        for symbol, volume in trades:
            tick = await account.symbol_info_tick(symbol)
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=tick.ask
            )

            result = await account.order_calc_margin(request)

            print(f"{symbol:<10} {volume:<10.2f} ${result.margin:>12,.2f}")
            total_margin += result.margin

        print("-" * 40)
        print(f"{'合计':<10} {'':<10} ${total_margin:>12,.2f}\n")

        # 检查投资组合是否符合保证金要求
        if total_margin <= summary.account_margin_free:
            remaining = summary.account_margin_free - total_margin
            usage_percent = (total_margin / summary.account_margin_free) * 100
            print(f"[OK] 投资组合符合要求！")
            print(f"  保证金使用率： {usage_percent:.1f}%")
            print(f"  剩余可用保证金： ${remaining:,.2f}")
        else:
            shortage = total_margin - summary.account_margin_free
            print(f"[WARNING] 保证金不足！")
            print(f"  所需金额： ${total_margin:,.2f}")
            print(f"  可用金额： ${summary.account_margin_free:,.2f}")
            print(f"  缺口： ${shortage:,.2f}")

    finally:
        await account.channel.close()

asyncio.run(portfolio_margin())
```

### 5）按保证金使用率确定仓位规模

> **注意：** 所需保证金**不等于**交易的最大亏损。本示例将**保证金使用率**限制为余额的一定比例；若要按实际风险（触及止损时的潜在亏损）确定仓位，请使用 `order_calc_profit` 并传入 SL 价格。

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def margin_based_sizing(symbol: str, max_margin_percent: float = 20.0):
    """按保证金不超过余额的 X% 来确定持仓规模"""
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
        # 获取账户余额
        summary = await account.account_summary()

        max_margin_amount = summary.account_balance * (max_margin_percent / 100.0)

        # 保证金取决于交易品种的实时价格，请使用当前报价。
        tick = await account.symbol_info_tick(symbol)
        price = tick.ask

        print(f"正在按保证金使用率计算 {symbol} 的仓位：")
        print(f"  账户余额： ${summary.account_balance:,.2f}")
        print(f"  最大保证金使用率： {max_margin_percent}% = ${max_margin_amount:,.2f}\n")

        # 测试不同的交易量
        volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

        print(f"{'交易量':<10} {'保证金':<15} {'占余额比例':<15}")
        print("-" * 45)

        for volume in volumes:
            request = trade_pb2.OrderCalcMarginRequest(
                symbol=symbol,
                order_type=trade_pb2.ORDER_TYPE_TF_BUY,
                volume=volume,
                open_price=price
            )

            result = await account.order_calc_margin(request)

            margin_percent = (result.margin / summary.account_balance) * 100

            status = "[OK]" if margin_percent <= max_margin_percent else "[OVER]"

            print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")

    finally:
        await account.channel.close()

asyncio.run(margin_based_sizing("EURUSD", max_margin_percent=20.0))
```

### 6）保证金计算辅助类

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MarginCalculator:
    def __init__(self, account):
        self.account = account
        self.cache = {}  # 缓存计算结果

    async def get_margin(self, symbol: str, volume: float, order_type: int = 0):
        """获取保证金并缓存结果"""
        cache_key = f"{symbol}_{volume}_{order_type}"

        if cache_key in self.cache:
            return self.cache[cache_key]

        # 保证金取决于交易品种的实时价格，请使用当前报价。
        tick = await self.account.symbol_info_tick(symbol)

        request = trade_pb2.OrderCalcMarginRequest(
            symbol=symbol,
            order_type=order_type,
            volume=volume,
            open_price=tick.ask
        )

        result = await self.account.order_calc_margin(request)

        self.cache[cache_key] = result.margin
        return result.margin

    async def get_leverage_ratio(self, symbol: str, volume: float = 1.0,
                                 contract_size: float = 100000):
        """计算交易品种的实际杠杆。

        contract_size 是该交易品种的合约大小（仅标准
        外汇货币对为 100000）；其他品种请传入其实际合约大小。
        """
        # 获取当前价格（symbol_info_tick 会直接返回 tick 数据）
        tick = await self.account.symbol_info_tick(symbol)

        # 计算指定交易量所需的保证金
        margin = await self.get_margin(symbol, volume)

        # 合约价值 = 价格 * contract_size * 交易量
        contract_value = tick.ask * contract_size * volume

        leverage = contract_value / margin if margin > 0 else 0

        return leverage

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    calc = MarginCalculator(account)

    try:
        # 计算保证金
        margin = await calc.get_margin("EURUSD", 0.10)
        print(f"0.10 手 EURUSD 的保证金： ${margin:,.2f}")

        # 计算杠杆
        leverage = await calc.get_leverage_ratio("EURUSD", 1.0)
        print(f"实际杠杆： 1:{leverage:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另请参阅

* [OrderCheck](./order_check.md) - 完整订单校验（包括保证金检查）
* [OrderCalcProfit](./order_calc_profit.md) - 计算潜在盈亏
* [OrderSend](./order_send.md) - Execute orders
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 获取账户保证金信息
