# 发送市价单或挂单

> **请求：** 向交易服务器发送市价单或挂单。

**API 信息：**

* **Python API：** `MT5Account.order_send(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradingHelper`
* **Proto 定义：** `OrderSend`（定义于 `mt5-term-api-trading-helper.proto`）
* **此方法中的枚举：** 2 个枚举，包含 13 个常量（2 个输入）

### RPC

* **服务：** `mt5_term_api.TradingHelper`
* **方法：** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **底层客户端（自动生成）：** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 核心要点

* **功能：** 向 MT5 交易服务器发送市价单或挂单。
* **用途。** 用于开仓和挂出挂单的主要方法。
* **成功代码。** 返回代码 10009 表示操作成功。

---

## 🎯 用途

可用于：

* 开立市价仓位（BUY 或 SELL）
* 挂出 LIMIT、STOP 或 STOP_LIMIT 订单
* 设置止损 和 止盈
* 指定订单到期时间
* 添加订单备注和 magic number

---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OrderSend - 使用说明](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        异步向交易服务器发送市价单或挂单。

        返回值：
            OrderSendData：包含成交和订单确认信息的响应。
        """
```

**请求消息：**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // 交易品种
  TMT5_ENUM_ORDER_TYPE operation = 2;            // 订单类型（BUY、SELL、BUY_LIMIT 等）
  double volume = 3;                             // 订单交易量（单位：手）
  double price = 4;                              // 订单价格（适用于挂单）
  uint64 slippage = 5;                           // 最大滑点（points）
  double stop_loss = 6;                          // 止损价（可选）
  double take_profit = 7;                        // 止盈价（可选）
  string comment = 8;                            // 订单备注
  uint64 expert_id = 9;                          // Expert Advisor 标识（magic number）
  double stop_limit_price = 10;                  // 止损限价（适用于 STOP_LIMIT 订单）
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // 到期类型（GTC、DAY 等）
  google.protobuf.Timestamp expiration_time = 12;       // 到期时间
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | 订单请求（字段详见上文）              |
| `deadline`           | `Optional[datetime]`           | 操作截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

---

## ⬆️ 输出

返回 `OrderSendData` 对象。

**OrderSendData 字段：**

| 字段                         | 类型      | 描述                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | 返回代码（10009 表示成功）        |
| `deal`                        | `uint32`  | 成交 ticket（适用于市价单）      |
| `order`                       | `uint32`  | 挂单 ticket（仅适用于挂单）    |
| `volume`                      | `double`  | 成交量                      |
| `price`                       | `double`  | 成交价格                      |
| `bid`                         | `double`  | 当前 Bid 价格                    |
| `ask`                         | `double`  | 当前 Ask 价格                    |
| `comment`                     | `string`  | 经纪商备注                       |
| `request_id`                  | `uint32`  | Request ID                           |
| `ret_code_external`           | `uint64`  | 外部返回代码                 |
| `returned_string_code`        | `string`  | 字符串形式的返回代码                   |
| `returned_code_description`   | `string`  | 描述 of return code           |

---

## 🧱 相关枚举（来自 proto）

### `TMT5_ENUM_ORDER_TYPE`

用于在 `OrderSendRequest` 中指定订单类型。

| 常量名称                     | 值 | 描述                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | 市价买入订单                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | 市价卖出订单                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | 买入限价挂单              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | 卖出限价挂单             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | 买入止损挂单               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | 卖出止损挂单              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | 买入止损限价挂单         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | 卖出止损限价挂单        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 访问枚举值
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

用于在 `OrderSendRequest` 中指定订单有效期。

| 常量名称                   | 值 | 描述                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | 撤销前长期有效                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | 当日有效        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | 截至指定日期有效             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | 截至指定日期有效              |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 访问枚举值
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性 gRPC 错误并重连。
* **返回代码：** 始终检查 `returned_code == 10009`，以确认操作成功。
* **市价单与挂单：** 市价单使用操作代码 0（BUY）或 1（SELL），其他代码用于挂单。
* **滑点：** 为市价单设置合适的滑点，以适应价格波动。
* **交易量：** 交易量以手为单位（例如，0.01 手为 1 微手）。
* **SL/TP：** 可在下单时设置，也可之后修改。
* **Magic number：** 使用 `expert_id` 标识由 EA 发出的订单。
* **返回结果（deal/order）：** `order_send` 返回 `deal`（成交 ID）和 `order`（挂单 ticket）。要修改或平掉成交后形成的**仓位**，不能把 `deal` 当作仓位 ticket；应从 `opened_orders().position_infos` 获取仓位 ticket。
* **验证：** 发送前使用 `order_check` 验证订单。

---

## 🔗 使用示例

### 1）发送 BUY 市价单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # 创建 BUY 市价单请求
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 手（1 微手）
            price=0,      # 市价单填 0
            slippage=20,  # 最大滑点 20 点
            stop_loss=0,  # 不设置 SL
            take_profit=0,  # 不设置 TP
            comment="Market BUY",
            expert_id=12345
        )

        # 发送订单
        result = await account.order_send(request)

        # 检查结果
        if result.returned_code == 10009:
            print(f"[SUCCESS] 订单已执行！")
            print(f"  成交编号：#{result.deal}")
            print(f"  交易量： {result.volume}")
            print(f"  价格： {result.price}")
            print(f"  Bid：{result.bid}，Ask：{result.ask}")
        else:
            print(f"[FAILED] 返回代码： {result.returned_code}")
            print(f"  说明： {result.returned_code_description}")
            print(f"  备注： {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2）发送带 SL/TP 的市价单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # 先获取当前价格
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # 计算 SL/TP 价位（50 pip）
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 低于当前价格 50 pip
        tp_price = current_ask + (50 * pip_size)  # 高于当前价格 50 pip

        # 创建带 SL/TP 的 BUY 订单
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 带 SL/TP 的订单已执行！")
            print(f"  开仓价： {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3）挂出 BUY LIMIT 订单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # 获取当前价格
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # 在当前价格下方 20 pip 处挂出 BUY LIMIT
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # 创建 BUY LIMIT 订单
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # 挂单不使用此参数
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY LIMIT 订单已挂出！")
            print(f"  订单： #{result.order}")
            print(f"  价格： {limit_price:.5f}")
            print(f"  当前价格： {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4）挂出带到期时间的 BUY STOP 订单

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # 获取当前价格
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # 在当前价格上方 20 pip 处挂出 BUY STOP
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # 将到期时间设为从现在起 1 小时后
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # 创建 BUY STOP 订单
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] BUY STOP 订单已挂出！")
            print(f"  订单： #{result.order}")
            print(f"  价格： {stop_price:.5f}")
            print(f"  到期时间： {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5）发送多个订单并进行错误处理

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: 成交编号 #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] 成功： {successful}, 失败： {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6）带重试逻辑的订单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # seconds

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="带重试的订单",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] 订单已在第 {attempt} 次尝试中执行！")
                print(f"  成交编号：#{result.deal}")
                print(f"  价格： {result.price}")
                break
            else:
                print(f"[FAILED] 返回代码： {result.returned_code}")
                print(f"  说明： {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  将在 {retry_delay} 秒后重试……")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  已达到最大重试次数，停止重试。")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 另请参阅

* [OrderCheck](./order_check.md) - 发送前校验订单
* [OrderModify](./order_modify.md) - 修改现有订单
* [OrderClose](./order_close.md) - Close positions
* [OrderCalcMargin](./order_calc_margin.md) - 计算所需保证金
* [OrderCalcProfit](./order_calc_profit.md) - 计算潜在盈亏
