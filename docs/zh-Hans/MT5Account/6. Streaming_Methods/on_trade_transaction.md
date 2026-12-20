# 推送交易事务事件

> **请求：** 订阅实时交易事务事件（详细审计记录）。

**API 信息：**

* **Python API：** `MT5Account.on_trade_transaction(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.SubscriptionService`
* **Proto 定义：** `OnTradeTransaction`（定义于 `mt5-term-api-subscriptions.proto`）

### RPC

* **服务：** `mt5_term_api.SubscriptionService`
* **方法：** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **底层客户端（自动生成）：** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        生成：
            OnTradeTransactionData: Trade transaction data.
        """
```

**请求消息：**

```protobuf
message OnTradeTransactionRequest {
  // 无需参数；订阅所有交易事务
}
```

## 💬 核心要点

* **功能：** 实时推送详细交易事务事件的数据流（信息最全面）。
* **用途。** 完整审计跟踪、详细事务日志和交易验证。
* **事件驱动。** 每次发生事务事件时都会立即推送更新。

---

## 🎯 用途

可用于：

* 构建完整的交易审计日志
* 跟踪交易事务的详细生命周期
* 详细监控订单状态变化
* 验证交易执行情况
* 调试交易操作
* 实现基于交易事务的逻辑
* 创建详细的交易日志

---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消数据流ing 的事件（可选）          |

---

## ⬆️ 输出 - 异步生成器

返回一个异步生成器，并逐个生成 `OnTradeTransactionData` 对象。

**OnTradeTransactionData 字段：**

| 字段                         | 类型                      | 描述                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | 事务类型                     |
| `trade_transaction`           | `MqlTradeTransaction`     | 详细事务信息     |
| `trade_request`               | `MqlTradeRequest`         | 原始交易 request               |
| `trade_result`                | `MqlTradeResult`          | 交易执行结果               |
| `account_info`                | `OnEventAccountInfo`      | 当前账户状态                |
| `terminal_instance_guid_id`   | `str`                     | 终端实例标识符         |

**订单类型枚举（SUB_ENUM_ORDER_TYPE）：**

| 名称                              | 值 | 描述                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | 市价买入订单                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | 市价卖出订单                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | 买入限价挂单              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | 卖出限价挂单             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | 买入止损挂单               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | 卖出止损挂单              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | 买入止损限价挂单         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | 卖出止损限价挂单        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**订单状态枚举（SUB_ENUM_ORDER_STATE）：**

| 名称                              | 值 | 描述                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | 订单已检查，但尚未接受  |
| `SUB_ORDER_STATE_PLACED`          | 1     | 订单已接受                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | 订单已被客户端取消             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | 订单已部分成交             |
| `SUB_ORDER_STATE_FILLED`          | 4     | 订单已全部成交                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | 订单已被拒绝                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | 订单已过期                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | 正在登记订单               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | 正在修改订单                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | 正在删除订单                  |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**成交类型枚举（SUB_ENUM_DEAL_TYPE）：**

| 名称                                      | 值 | 描述                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | BUY 成交                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | SELL 成交                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Balance operation                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Credit operation                     |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Additional charge                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Correction                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Commission                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | 每日佣金                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | 每月佣金                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | 代理商每日佣金               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | 代理商每月佣金             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | 利息                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | 已撤销的 BUY 成交                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | 已撤销的 SELL 成交                   |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**成交入场方式枚举（SUB_ENUM_DEAL_ENTRY）：**

| 名称                       | 值 | 描述                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 开立仓位                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 平仓                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | 反转仓位                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**成交原因枚举（SUB_ENUM_DEAL_REASON）：**

| 名称                                  | 值 | 描述                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | 通过桌面终端下达的成交    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | 通过移动应用下达的成交          |
| `SUB_DEAL_REASON_WEB`                 | 2     | 通过 Web 终端下达的成交        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | 由 Expert Advisor 发起的成交        |
| `SUB_DEAL_REASON_SL`                  | 4     | 止损触发后产生的成交     |
| `SUB_DEAL_REASON_TP`                  | 5     | 止盈触发后产生的成交   |
| `SUB_DEAL_REASON_SO`                  | 6     | Stop Out 触发后产生的成交                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | 因展期产生的成交                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | 因 变动保证金 产生的成交         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | 因拆分产生的成交                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | 因 公司行为 产生的成交         |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

**订单有效期类型枚举 (SUB_ENUM_ORDER_TYPE_TIME):**

| 名称                           | 值 | 描述                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | 取消前持续有效                     |
| `SUB_ORDER_TIME_DAY`           | 1     | 当日有效        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | 指定日期前有效             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | 指定日期当日有效              |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**订单成交方式枚举（SUB_ENUM_ORDER_TYPE_FILLING）：**

| 名称                         | 值 | 描述                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | 立即成交或取消                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | 进入订单簿或取消                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**订单原因枚举（SUB_ENUM_ORDER_REASON）：**

| 名称                         | 值 | 描述                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | 通过桌面终端下达的订单   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | 通过移动应用下达的订单         |
| `SUB_ORDER_REASON_WEB`       | 3     | 通过 Web 终端下达的订单       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | 由 Expert Advisor 发起的订单       |
| `SUB_ORDER_REASON_SL`        | 5     | 因止损 触发的订单         |
| `SUB_ORDER_REASON_TP`        | 6     | 因止盈 触发的订单       |
| `SUB_ORDER_REASON_SO`        | 7     | 因强制平仓 触发的订单          |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**仓位类型枚举（SUB_ENUM_POSITION_TYPE）：**

| 名称                       | 值 | 描述                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | 买入仓位                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | 卖出仓位                        |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**仓位原因枚举（SUB_ENUM_POSITION_REASON）：**

| 名称                           | 值 | 描述                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | 通过桌面终端建立的仓位       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | 通过移动应用建立的仓位             |
| `SUB_POSITION_REASON_WEB`      | 3     | 通过 Web 终端建立的仓位           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | 由 Expert Advisor 建立的仓位         |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**MqlTradeTransaction 字段（部分列表）：**

| 字段                      | 类型     | 描述                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | 成交 ticket 编号                       |
| `order_ticket`             | `uint64` | 订单 ticket 编号                      |
| `symbol`                   | `string` | 交易品种                           |
| `type`                     | `enum`   | 事务类型                         |
| `order_type`               | `enum`   | 订单类型（市价、限价、止损等）   |
| `order_state`              | `enum`   | 订单状态（已创建、已提交等）      |
| `deal_type`                | `enum`   | 成交类型（BUY、SELL）                    |
| `order_time_type`          | `enum`   | 订单有效期类型 (GTC, DAY, etc.)         |
| `price`                    | `double` | Price                                    |
| `price_stop_loss`          | `double` | Stop Loss 价格                          |
| `price_take_profit`        | `double` | Take Profit 价格                        |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | 仓位 ticket                          |

**MqlTradeRequest fields:**

| 字段         | 类型     | 描述                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | 交易操作类型                     |
| `magic`       | `uint64` | Expert Advisor ID                        |
| `order`       | `uint64` | 订单 ticket                             |
| `symbol`      | `string` | 交易品种                           |
| `volume`      | `double` | Requested volume                         |
| `price`       | `double` | Price                                    |

**MqlTradeResult fields:**

| 字段                          | 类型     | 描述                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | 内部返回码                     |
| `trade_return_code`            | `uint32` | 操作返回码                    |
| `deal_ticket`                  | `uint64` | 成交 ticket                              |
| `order_ticket`                 | `uint64` | 订单 ticket                             |
| `deal_volume`                  | `double` | Deal volume                              |
| `deal_price`                   | `double` | Deal price                               |
| `current_bid`                  | `double` | 当前 Bid 价格                        |
| `current_ask`                  | `double` | 当前 Ask 价格                        |
| `broker_comment_to_operation`  | `string` | Broker comment                           |
| `terminal_dispatch_request_id` | `uint32` | 终端 请求 ID                      |
| `return_code_external`         | `int32`  | 经纪商返回码            |

---


## 📚 教程

如需逐行说明和示例，请参阅：
**[OnTradeTransaction - 工作原理](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 流式方法都内置了保护机制，可通过 `execute_stream_with_reconnect` 自动处理暂时性 gRPC 错误 并重连。
* **异步生成器：** 此方法返回异步生成器，请使用 `async for` 读取数据。
* **信息最全面：** 这是信息最全面的交易事务 stream，包含完整的 请求和结果数据。
* **无需参数：** Subscribes to ALL trade transactions automatically.
* **事件驱动：** 事务发生时会立即推送更新（非定期推送）。
* **Complete lifecycle:** 跟踪订单的下达、修改、执行和取消。
* **包含失败事件：** 成功和失败的事务都会产生事件。
* **资源占用较高：** 这是信息最全面的数据流；如果不需要这么详细的信息，请使用 `on_trade`。

---

## 🔗 使用示例

### 1）基本事务监控器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   类型： {tx.type}")
            print(f"   交易品种： {tx.symbol}")
            print(f"   订单： #{tx.order_ticket}")
            print(f"   成交： #{tx.deal_ticket}")
            print(f"   仓位： #{tx.position_ticket}")
            print(f"   价格： {tx.price}")
            print(f"   交易量： {tx.volume}")
            print(f"   订单 状态： {tx.order_state}")

            # 如有请求，则显示
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   请求：")
                print(f"     交易品种： {req.symbol}")
                print(f"     交易量： {req.volume}")
                print(f"     价格： {req.price}")

            # 如有结果，则显示
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   结果：")
                print(f"     返回代码： {res.trade_return_code}")
                print(f"     备注： {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\n正在停止交易事务监控……")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2）完整交易事务审计日志

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # 写入审计日志
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] 已记录交易事务： "
                      f"订单 #{tx.order_ticket}，成交 #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\n正在停止审计日志……")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3）订单生命周期跟踪器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # 跟踪订单状态 变化
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] 订单 #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. 状态： {state['state']}, "
                          f"类型： {state['type']}, "
                          f"价格： {state['price']}")

    except KeyboardInterrupt:
        print("\n正在停止生命周期跟踪器……")
        print(f"\n已跟踪 {len(order_states)} 个订单")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4）失败交易事务监控器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # 检查失败的交易事务
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[失败的交易事务 #{failed_count}]")
                print(f"   返回代码： {res.trade_return_code}")
                print(f"   备注： {res.broker_comment_to_operation}")
                print(f"   交易品种： {tx.symbol}")
                print(f"   订单： #{tx.order_ticket}")
                print(f"   请求交易量： {tx.volume}")
                print(f"   价格： {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   原始请求：")
                    print(f"     操作： {req.action}")
                    print(f"     交易品种： {req.symbol}")
                    print(f"     交易量： {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\n监控已停止。失败总数： {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5）交易事务统计收集器

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # 检查成功/失败状态
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # 输出统计数据
        print("\n" + "=" * 70)
        print("交易事务统计报告")
        print("=" * 70)
        print(f"事务总数：  {stats['total_transactions']:>6,}")
        print(f"成功：          {stats['successful']:>6,}")
        print(f"失败：              {stats['failed']:>6,}")

        print("\n按类型统计：")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  类型 {tx_type}： {count:>6,}")

        print("\n按状态统计：")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  状态 {state}： {count:>6,}")

        print("\n按交易品种统计：")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}：{count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# 收集 5 分钟的统计数据
asyncio.run(collect_transaction_stats(300))
```

### 6）实时交易日志

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # 创建日志条目
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # 如有结果信息，则一并添加
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # 添加账户余额
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # 显示日志条目
            print(f"\n{'=' * 70}")
            print(f"日志条目 #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"时间：       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"交易品种：     {entry['symbol']}")
            print(f"类型：       {entry['type']}")
            print(f"订单：      #{entry['order_ticket']}")
            print(f"成交：       #{entry['deal_ticket']}")
            print(f"仓位：   #{entry['position_ticket']}")
            print(f"价格：      {entry['price']}")
            print(f"交易量：     {entry['volume']}")
            print(f"SL：         {entry['sl']}")
            print(f"TP：         {entry['tp']}")
            print(f"状态：      {entry['order_state']}")

            if 'balance' in entry:
                print(f"余额：    ${entry['balance']:.2f}")
                print(f"净值：     ${entry['equity']:.2f}")

            # 定期保存日志
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} 条目已写入日志")

    except KeyboardInterrupt:
        print(f"\n\n日志已停止。条目总数： {len(journal_entries)}")

        # 导出日志
        with open('trade_journal.txt', 'w') as f:
            f.write("TRADE JOURNAL\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entry #{i}\n")
                f.write(f"  时间： {entry['timestamp']}\n")
                f.write(f"  交易品种： {entry['symbol']}\n")
                f.write(f"  订单： #{entry['order_ticket']}\n")
                f.write(f"  价格： {entry['price']}\n")
                f.write("\n")

        print(f"日志已导出到 trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 另请参阅

* [OnTrade](./on_trade.md) - 更精简的交易事件 stream（详细程度较低）
* [OrderSend](../5.%20Trading_Operations/order_send.md) - 发送交易订单
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - 发送前验证订单
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 获取历史订单
