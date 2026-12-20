# 平仓或删除挂单

> **请求：** 平掉市价仓位或删除挂单。

**API 信息：**

* **Python API：** `MT5Account.order_close(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.TradingHelper`
* **Proto 定义：** `OrderClose`（定义于 `mt5-term-api-trading-helper.proto`）
* **此方法中的枚举：** 1 个枚举，包含 3 个常量（1 个输出）

### RPC

* **服务：** `mt5_term_api.TradingHelper`
* **方法：** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **底层客户端（自动生成）：** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 核心要点

* **功能：** 平掉市价仓位或删除挂单。
* **用途。** 退出仓位或取消挂单。
* **部分平仓：** 将交易量设为小于当前持仓交易量的值可部分平仓；设为 0 则全部平仓。

---

## 🎯 用途

可用于：

* 全部或部分平掉市价仓位
* 删除挂单
* 及时退出亏损仓位
* 对盈利仓位获利了结
* 取消尚未成交的挂单


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Closes a market or pending order asynchronously.

        返回值：
            OrderCloseData: The close result and return codes.
        """
```

**请求消息：**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // 要平仓或删除的订单/持仓 ticket
  double volume = 2;      // 要平仓的交易量（0 = 全部平仓）
  int32 slippage = 5;     // 最大滑点（points）
}
```

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | 平仓请求（字段见上文）              |
| `deadline`           | `Optional[datetime]`           | 操作截止时间（可选）         |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消请求的事件（可选）        |

---

## ⬆️ 输出

返回 `OrderCloseData` 对象。

**OrderCloseData 字段：**

| 字段                         | 类型      | 描述                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | 返回代码（10009 表示成功）        |
| `returned_string_code`        | `string`  | 字符串形式的返回代码                   |
| `returned_code_description`   | `string`  | 描述 of return code           |
| `close_mode`                  | `int32`   | 所用的平仓模式                      |

---

## 🧱 相关枚举（来自 proto）

### `MRPC_ORDER_CLOSE_MODE`

用于在 `OrderCloseData` 中表示平仓模式。

| 常量名称                      | 值 | 描述                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | 全部平仓                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | 部分平仓               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | 删除挂单                |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# 访问枚举值
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 教程

如需逐行说明和示例，请参阅：
**[OrderClose - 使用说明](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 方法都内置了保护机制，可通过 `execute_with_reconnect` 自动处理暂时性 gRPC 错误并重连。
* **返回代码：** 始终检查 `returned_code == 10009`，以确认操作成功。
* **全部平仓：** 将 `volume = 0` 设为平掉整个仓位。
* **部分平仓：** 将 `volume` 设为指定数量即可部分平仓。
* **滑点：** 为市价仓位设置合适的滑点，以适应价格波动。
* **挂单：** 关闭挂单时会忽略滑点。
* **Ticket 编号：** 平掉**仓位**时使用仓位 ticket（`opened_orders().position_infos`）；删除**挂单**时使用订单 ticket（`opened_orders().opened_orders`）。不能使用 `order_send` 返回的 `deal`。
  
---

## 🔗 使用示例

### 1）平掉整个仓位

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # 使用 ticket 平仓 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 表示全部平仓
            slippage=20  # 最大滑点 20 点
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 仓位已平仓！")
            print(f"  模式： {result.close_mode}")
        else:
            print(f"[FAILED] 返回代码： {result.returned_code}")
            print(f"  说明： {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2）平掉所有未平仓位

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # 获取所有未平仓位
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # 逐个平仓
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Close all
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] 仓位 #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] 仓位 #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] 已平仓： {closed_count}, 失败： {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3）部分平仓

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # 平掉 0.10 手仓位的一半
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # 平掉 0.05 手
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 部分平仓已执行！")
            print(f"  平仓交易量： 0.05 手")
            print(f"  剩余： 0.05 手")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4）删除挂单

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # 删除挂单
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # 挂单不使用滑点
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] 挂单已删除！")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5）按交易品种平仓

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # 获取所有未平仓位
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # 平掉指定交易品种的仓位
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] {symbol} 持仓 #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] 已平仓： {len(closed)}, 失败： {len(failed)}")

    finally:
        await account.channel.close()

# 平掉所有 EURUSD 仓位
asyncio.run(close_by_symbol("EURUSD"))
```

### 6）带重试和错误处理的平仓

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # 重新发送平仓请求前，先确认仓位仍未平仓
            # （避免处理已平仓仓位或过期 ticket）。
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] 仓位 #{ticket} 已不再处于未平仓状态，无需操作。")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # 重试时允许更高滑点
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] 仓位已在第 {attempt} 次尝试中平仓！")
                    return True
                else:
                    print(f"[FAILED] 返回代码： {result.returned_code}")
                    print(f"  说明： {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  1 秒后重试……")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] 已重试 {max_retries} 次，仍无法平仓。")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 另请参阅

* [OrderSend](./order_send.md) - Open positions
* [OrderModify](./order_modify.md) - 修改持仓/订单
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 获取当前持仓
