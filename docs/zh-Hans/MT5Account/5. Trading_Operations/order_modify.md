# 修改订单或仓位

> **请求：** 修改订单或仓位的止损、止盈、价格或到期时间。

**API 信息：**

* **Python API：** `MT5Account.order_modify(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradingHelper`
* **Proto 定义：** `OrderModify`（定义于 `mt5-term-api-trading-helper.proto`）
* **此方法中的枚举：** 1 个枚举，包含 4 个常量（1 个输入）

### RPC

* **服务：** `mt5_term_api.TradingHelper`
* **方法：** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **底层客户端（自动生成）：** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 核心要点

* **功能：** 修改现有订单或仓位的 SL/TP、价格或到期时间。
* **用途。** 调整风险管理价位或挂单参数。
* **设为零。** 将 SL 或 TP 设为 0 即可移除。

---

## 🎯 用途

可用于：

* 设置或修改止损
* 设置或修改止盈
* 更改挂单价格
* 更新订单到期时间
* 调整移动止损
* 移除 SL/TP（设为 0）


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifies an existing order or position asynchronously.

        返回值：
            OrderModifyData: Response containing updated order/deal info.
        """
```

**请求消息：**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // 要修改的订单/持仓 ticket
  double stop_loss = 2;                          // 新止损价（0 表示移除）
  double take_profit = 3;                        // 新止盈价（0 表示移除）
  double price = 4;                              // 新价格（适用于挂单）
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // 新的到期类型
  google.protobuf.Timestamp expiration_time = 6;       // 新的到期时间
  double stop_limit = 8;                         // 新的止损限价
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | 修改请求（字段见上文）       |
| `deadline`           | `Optional[datetime]`           | 操作截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

---

## ⬆️ 输出

返回 `OrderModifyData` 对象。

**OrderModifyData 字段：**

| 字段                         | 类型      | 描述                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | 返回代码（10009 表示成功）        |
| `returned_string_code`        | `string`  | 字符串形式的返回代码                   |
| `returned_code_description`   | `string`  | 描述 of return code           |
| `deal`                        | `uint64`  | Deal ticket（若已执行）            |
| `order`                       | `uint64`  | 订单 ticket                         |
| `volume`                      | `double`  | 交易量                               |
| `price`                       | `double`  | 成交价格                      |
| `bid`                         | `double`  | 当前 Bid 价格                    |
| `ask`                         | `double`  | 当前 Ask 价格                    |
| `comment`                     | `string`  | 经纪商备注                       |
| `request_id`                  | `uint64`  | Request ID                           |
| `ret_code_external`           | `uint32`  | 外部返回代码                 |

---

## 🧱 相关枚举（来自 proto）

### `TMT5_ENUM_ORDER_TYPE_TIME`

用于在 `OrderModifyRequest` 中指定到期时间类型。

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


## 📚 教程

如需逐行说明和示例，请参阅：
**[OrderModify - 使用说明](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性 gRPC 错误并重连。
* **设为零即可移除：** 将 `stop_loss=0` 或 `take_profit=0` 即可移除对应价格。
* **保留现有价格：** 由于设为 0 会移除该价格，若只想修改其中一个并保留另一个，请重新传入要保留的当前值（可从 `opened_orders().position_infos` 读取）。
* **Ticket：** 修改仓位时使用仓位 ticket，修改挂单时使用订单 ticket。`order_send` 返回的 `deal` 本身并不是仓位 ticket。
* **Pending orders:** 可以修改挂单价格和到期时间。
* **市价仓位：** 对市价仓位只能修改 SL/TP。
* **最小距离：** 经纪商会限制 SL/TP 与当前价格之间的最小距离。
* **冻结级别：** 不能修改距离市场价格过近的订单（具体限制由经纪商设置）。

---

## 🔗 使用示例

### 1）为仓位设置止损

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # 将 SL 设在当前价格下方 50 pip
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # 修改仓位并设置 SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 设为 0 会移除 TP（若要保留，请传入当前 TP 值）
            price=0         # 市价仓位不使用此参数
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 止损已设置为 {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2）同时修改 SL 和 TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # SL 距离 30 pip
        new_tp = current_bid + (60 * pip_size)  # TP 距离 60 pip（风险收益比 2:1）

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP 已修改！")
        print(f"  New SL: {new_sl:.5f}")
        print(f"  New TP: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3）移除 止损

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # 将 SL 设为 0 以移除止损
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Remove SL
            take_profit=0,   # 设为 0 会移除 TP（若要保留，请传入当前 TP 值）
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 止损已移除！")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4）修改挂单价格

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # 新的 BUY LIMIT 价格（低于当前价格 15 pip）
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # 挂单 ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # 新的开仓价格
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] 挂单价格已更新为 {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5）实现移动止损

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # 获取当前价格
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # 计算新的 SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # 仅当新的 SL 更高时才更新（BUY）
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL 已更新为 {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # 每秒检查一次

    except KeyboardInterrupt:
        print("\n移动止损已停止")

    finally:
        await account.channel.close()

# 将止损设在当前价格后方 30 pip
asyncio.run(trailing_stop(123456, 30))
```

### 6）保本止损

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # 获取仓位详情
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] 仓位 #{ticket} 未找到")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # 盈亏 pip 数取决于仓位方向
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # 将 SL 移至保本位
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # 将 SL 设为开仓价
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL 已移至开仓价 {entry_price:.5f}")
            print(f"  当前盈利： {profit_pips:.1f} pip")
        else:
            print(f"[WAITING] 盈利 {profit_pips:.1f} pip < 触发阈值 {breakeven_trigger_pips} pip")

    finally:
        await account.channel.close()

# 盈利达到 20 pip 时将止损移至保本位
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 另请参阅

* [OrderSend](./order_send.md) - Open positions
* [OrderClose](./order_close.md) - Close positions
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 获取持仓详情
