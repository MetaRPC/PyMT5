# MT5Account - 交易操作 - 概览

> 执行、修改和管理交易：发送订单、平仓、验证请求并计算保证金。

## 📁 本节内容

### 订单执行

* **[order_send](./order_send.md)** - 发送市价单或挂单。
* **[order_close](./order_close.md)** - 平仓或删除挂单。
* **[order_modify](./order_modify.md)** - 修改 SL/TP、价格或到期时间。

### 订单验证与计算

* **[order_check](./order_check.md)** - 执行前验证订单。
* **[order_calc_margin](./order_calc_margin.md)** - 计算所需保证金。
* **[order_calc_profit](./order_calc_profit.md)** - 计算潜在盈亏。

---

## 📚 分步教程

**注意：** 所有交易操作方法都是异步方法。详细示例请参阅各方法页面。

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - 订单执行示例
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - 平仓操作示例
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - SL/TP 修改示例
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - 订单验证示例
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - 保证金计算示例
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - 盈亏计算示例

---

## 🧭 简明说明

* **order_send** -> **开立仓位**或挂出挂单 (BUY, SELL, LIMIT, STOP).
* **order_close** -> **全部或部分平仓**，或删除挂单.
* **order_modify** -> **修改 SL/TP** 或调整挂单参数.
* **order_check** -> 发送前**验证订单**（检查保证金和参数）.
* **order_calc_margin** -> 计算计划交易所需的**保证金**.
* **order_calc_profit** -> 计算计划交易的**盈亏**（风险收益分析）.

> 简单记忆：**开仓**用 `order_send`；**平仓**用 `order_close`；**调整**用 `order_modify`；**验证**用 `order_check`；**规划保证金**用 `order_calc_margin`；**预估盈亏**用 `order_calc_profit`。

---

## 快速选择

| 需求                                   | 使用                 | 返回值                    | 主要输入                          |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| 开立市价仓位（BUY/SELL）                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 挂 LIMIT/STOP 挂单                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| 全部平仓                        | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| 部分平仓                         | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| 删除挂单                             | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| 设置或修改止损 或 止盈              | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| 修改挂单价格                       | `order_modify`      | OrderModifyData            | ticket, price                       |
| 发送前验证订单                    | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| 计算计划交易的保证金               | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| 计算计划交易的盈亏          | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> 注意：每个方法都接收一个 `request` 对象；最后一列列出的是该对象中的**字段**，不是单独传给方法的参数。

---

## ℹ️ 交叉引用与注意事项

* **返回代码：** 始终检查操作是否成功：`order_send` 和 `order_close` 成功时为 `returned_code == 10009`，验证方法成功时为 `== 0`。
* **异步方法：** 所有交易操作都是异步的，请使用 `await`。
* **自动重连：** 所有方法都可通过 `execute_with_reconnect` 自动重新连接。
* **Volume = 0：** 在 `order_close` 中，volume=0 表示平掉整个仓位。
* **Ticket：** `order_send` 会返回 `deal`（成交 ID）和 `order`（订单 ticket）；**两者都不会自动成为仓位 ticket**。修改或平仓时，请从 `opened_orders().position_infos` 获取仓位的 `ticket`。
* **滑点：** 为市价单设置合适的滑点（例如 20 点）。
* **SL/TP = 0：** 在 `order_modify` 中将值设为 0 即可移除 SL 或 TP。
* **发送前检查：** 大额订单发送前务必先调用 `order_check`。
* **保证金计算：** `order_check` 会一并检查保证金；`order_calc_margin` 只计算保证金。
* **盈亏计算：** `order_calc_profit` 用于计算潜在盈亏和分析风险收益。
* **冻结级别：** 不能修改距离市场价格过近的订单（具体限制由经纪商设置）。
* **最小距离：** 经纪商会限制 SL/TP 与当前价格之间的最小距离。

---

## 🟢 最简示例

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 发送 BUY 市价单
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 成交编号：#{result.deal}, 价格： {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# 平仓
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Close all
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 仓位已平仓")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# 修改止损
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 removes the TP; to keep it, pass its current value
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL 已修改为 {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# 发送前检查订单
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 创建交易请求
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # 先检查
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] 保证金: ${check_result.mql_trade_check_result.margin:.2f}")

            # 发送订单
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] 成交编号：#{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# 计算保证金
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"所需保证金： ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# 完整交易流程
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. 计算保证金
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] 保证金: ${margin_result.margin:.2f}")

        # 2. 检查订单
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] 检查失败： {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] 订单有效，执行后的可用保证金：${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. 发送订单
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] 发送失败： {send_result.returned_code_description}")
            return

        print(f"[3] 订单已发送！成交编号： #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. 修改订单，添加 SL/TP
        await asyncio.sleep(1)  # 稍等片刻


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] 已添加 SL/TP： SL={sl:.5f}, TP={tp:.5f}")

        # 5. 之后平仓
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] 仓位已平仓")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# 批量操作
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # 开立多个仓位

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # 等待……
        await asyncio.sleep(10)

        # 平掉所有仓位
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 另请参阅

* **仓位：** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - 获取当前仓位
* **历史记录：** [order_history](../3.%20Positions_Orders/order_history.md) - 获取订单历史
* **账户：** [account_summary](../1.%20Account_Information/account_summary.md) - 获取账户状态
* **价格：** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - 获取当前价格
