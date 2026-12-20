# 检查订单有效性

> **请求：** 验证交易请求能否在当前市场条件下执行。

**API 信息：**

* **Python API：** `MT5Account.order_check(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradeFunctions`
* **Proto 定义：** `OrderCheck`（定义于 `mt5-term-api-trade-functions.proto`）
* **此方法中的枚举：** 4 个枚举，包含 23 个常量（4 个输入）

### RPC

* **服务：** `mt5_term_api.TradeFunctions`
* **方法：** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **底层客户端（自动生成）：** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 核心要点

* **功能：** 在执行前验证交易请求。
* **用途。** 检查账户保证金是否充足，并验证订单参数。
* **发送前检查。** 发送订单前务必先检查，以免订单被拒绝。

---

## 🎯 用途

可用于：

* 开仓前确认保证金充足
* 验证订单参数（价格、交易量、SL/TP）
* 检查经纪商限制
* 计算保证金需求
* 估算余额和净值变化
* 避免订单被拒绝


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        检查交易请求是否能够成功执行。

        返回值：
            OrderCheckData：交易请求检查结果。
        """
```

**请求消息：**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // 待校验的交易请求
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // 交易操作类型
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor 标识号
  uint64 order = 3;                            // 订单 ticket
  string symbol = 4;                           // 交易品种名称
  double volume = 5;                           // 交易量（手）
  double price = 6;                            // 价格
  double stop_limit = 7;                       // 止损限价
  double stop_loss = 8;                        // 止损价
  double take_profit = 9;                      // 止盈价
  uint64 deviation = 10;                       // 相对于报价的最大偏差
  ENUM_ORDER_TYPE_TF order_type = 11;          // 订单类型
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // 成交方式
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // 订单有效期
  google.protobuf.Timestamp expiration = 14;   // 到期时间
  string comment = 15;                         // 备注
  uint64 position = 16;                        // 持仓 ticket
  uint64 position_by = 17;                     // 反向持仓 ticket
  google.protobuf.Timestamp expiration_utc = 18;  // 到期时间（UTC）
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | 待检查的交易请求                     |
| `deadline`           | `Optional[datetime]`           | 操作截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

---

## ⬆️ 输出

返回包含验证结果的 `OrderCheckData` 对象。

**OrderCheckData 字段：**

| 字段                    | 类型                          | 描述                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | 校验结果结构          |

**MrpcMqlTradeCheckResult 字段：**

| 字段                | 类型      | 描述                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | 返回代码（0 表示成功）            |
| `balance_after_deal` | `double`  | 订单执行后的余额        |
| `equity_after_deal`  | `double`  | 订单执行后的净值         |
| `profit`             | `double`  | 预估盈亏                |
| `margin`             | `double`  | 所需保证金                      |
| `free_margin`        | `double`  | 订单执行后的可用保证金              |
| `margin_level`       | `double`  | 保证金水平百分比              |
| `comment`            | `string`  | 备注或错误说明         |

---

## 🧱 相关枚举（来自 proto）

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

用于在 `MrpcMqlTradeRequest` 中指定交易操作类型。

| 常量名称           | 值 | 描述                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | 下市价单                   |
| `TRADE_ACTION_PENDING`  | 1     | 下挂单                  |
| `TRADE_ACTION_SLTP`     | 2     | 修改 SL/TP                         |
| `TRADE_ACTION_MODIFY`   | 3     | 修改订单                         |
| `TRADE_ACTION_REMOVE`   | 4     | 移除订单                         |
| `TRADE_ACTION_CLOSE_BY` | 5     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 访问枚举值
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

用于在 `MrpcMqlTradeRequest` 中指定订单类型。

| 常量名称                  | 值 | 描述                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | 市价买入订单                     |
| `ORDER_TYPE_TF_SELL`           | 1     | 市价卖出订单                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | 买入限价挂单              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | 卖出限价挂单             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | 买入止损挂单               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | 卖出止损挂单              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | 买入止损限价挂单         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | 卖出止损限价挂单        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 访问枚举值
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

用于在 `MrpcMqlTradeRequest` 中指定订单成交模式。

| 常量名称           | 值 | 描述                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | 全部成交或立即取消                         |
| `ORDER_FILLING_IOC`     | 1     | 立即成交否则取消                  |
| `ORDER_FILLING_RETURN`  | 2     | 执行可成交部分，剩余部分保留在系统中                         |
| `ORDER_FILLING_BOC`     | 3     | 进入订单簿否则取消                       |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 访问枚举值
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

用于在 `MrpcMqlTradeRequest` 中指定订单有效期。

| 常量名称              | 值 | 描述                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | 撤销前长期有效                  |
| `ORDER_TIME_DAY`           | 1     | 当日有效        |
| `ORDER_TIME_SPECIFIED`     | 2     | 截至指定日期和时间有效             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | 截至指定日期有效              |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# 访问枚举值
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OrderCheck - 使用说明](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性 gRPC 错误并重连。
* **不会执行交易：** 此方法只验证订单，不会执行订单。
* **嵌套结构：** 请求使用 `OrderCheckRequest`，其中包含 `MrpcMqlTradeRequest`。
* **保证金检查：** 返回所需保证金和订单执行后的可用保证金。
* **返回代码：** 检查 `returned_code` 字段（0 表示成功）。
* **最佳实践：** 发送订单前务必先检查，尤其是交易量较大时。
* **不保证订单一定成交：** 检查通过并不代表订单必定成交；在调用 `order_send` 前，市场条件（价格、Spread、保证金）仍可能变化。

---

## 🔗 使用示例

### 1）基本订单验证

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # 创建订单检查请求
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "检查订单"

        # 检查订单是否有效
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 表示有效
            print(f"[VALID] 订单可以执行！")
            print(f"  所需保证金： ${result.mql_trade_check_result.margin:.2f}")
            print(f"  执行后的可用保证金： ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  执行后的余额： ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] 订单无法执行！")
            print(f"  返回代码： {result.mql_trade_check_result.returned_code}")
            print(f"  备注： {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2）先检查再发送的流程

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # 创建订单检查请求
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # 首先检查订单
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] 订单有效")
            print(f"  保证金: ${check_result.mql_trade_check_result.margin:.2f}")

            # 现在将该订单作为市价单发送。
            # OrderSendRequest 是扁平结构（不包含 mql_trade_request），定义于 trading_helper。
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 订单已执行！")
                print(f"  成交编号：#{send_result.deal}")
                print(f"  价格： {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] 无法发送订单")
            print(f"  原因： {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3）检查多个交易量

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("正在检查 EURUSD BUY 订单的交易量：")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} 手 - "
                      f"保证金: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Free: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} 手 - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4）查找最大交易量

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # 通过二分查找确定最大交易量
        current = 0.01

        while current <= 10.0:  # 最多检查 10 手
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] 最大交易量： {max_volume:.2f} 手")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5）保证金使用率计算器

> **注意：** 所需保证金不等于交易的最大亏损。这里计算的是**保证金使用率**，而不是风险；若要计算实际风险（触及 SL 时的亏损），请使用 `order_calc_profit`。

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # 获取当前余额
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # 检查订单
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  交易量： {volume:.2f} 手")
            print(f"  当前余额： ${current_balance:,.2f}")
            print(f"  所需保证金： ${margin_required:,.2f}")
            print(f"  保证金使用率： {margin_use_percent:.2f}% 占余额")
            print(f"  执行后的可用保证金： ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6）自动交易前验证订单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """执行前验证订单"""

        # 检查订单
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # 检查可用保证金阈值（例如至少 30%）
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': '可用保证金不足（低于 30%）'
            }

        # 执行订单。OrderSendRequest 是扁平结构（不包含 mql_trade_request），定义于
        # trading_helper 中；映射已验证的字段（TF 和 TMT5 订单类型
        # 的数值相同，因此可以安全地将 order_type 映射为 operation）。
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # 创建交易请求
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] 成交编号：#{result['deal']}, 价格： {result['price']}")
        else:
            print(f"[FAILED] 阶段：{result['stage']}，错误： {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另请参阅

* [OrderSend](./order_send.md) - 校验后发送订单
* [OrderCalcMargin](./order_calc_margin.md) - 仅计算保证金
* [OrderCalcProfit](./order_calc_profit.md) - 计算潜在盈亏
* [AccountSummary](../1.%20Account_Information/account_summary.md) - 获取账户余额和保证金
