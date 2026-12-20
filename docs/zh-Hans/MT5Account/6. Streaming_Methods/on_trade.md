# 推送交易事件

> **请求：** 订阅所有交易相关事件：订单、成交和持仓。

**API 信息：**

* **Python API：** `MT5Account.on_trade(...)`（定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.SubscriptionService`
* **Proto 定义：** `OnTrade`（定义于 `mt5-term-api-subscriptions.proto`）

### RPC

* **服务：** `mt5_term_api.SubscriptionService`
* **方法：** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **底层客户端（自动生成）：** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        订阅所有交易相关事件：订单、成交和持仓。

        生成：
            OnTradeData: 交易事件数据。
        """
```

**请求消息：**

```protobuf
message OnTradeRequest {
  // 无需参数；订阅所有交易事件
}
```

## 💬 核心要点

* **功能：** 账户所有交易活动的实时数据流。
* **用途。** 监控交易、检测持仓变化并跟踪订单执行情况。
* **事件驱动。** 发生交易事件时立即推送更新。

---

## 🎯 用途

可用于：

* 实时监控所有交易活动
* 检测仓位开立和平仓事件
* 跟踪挂单的整个生命周期
* 构建交易事件日志系统
* 实现交易通知
* 将本地状态与 MT5 同步


---

## 🔽 输入

| 参数            | 类型                           | 描述                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | 用于取消数据流ing 的事件（可选）          |

---

## ⬆️ 输出 - 异步生成器

返回一个异步生成器，并逐个生成 `OnTradeData` 对象。

**OnTradeData 字段：**

| 字段                         | 类型                      | 描述                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | 事件类型                           |
| `event_data`                  | `OnTradeEventData`        | 事件详细信息           |
| `account_info`                | `OnEventAccountInfo`      | 当前账户状态                |
| `terminal_instance_guid_id`   | `str`                     | 终端实例标识符         |

**OnTradeEventData 字段（均为 repeated/list）：**

| 字段                         | 类型                              | 描述                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | 新创建的挂单           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | 已移除的挂单               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| 状态已变化的订单            |
| `new_positions`               | `repeated OnTradePositionInfo`    | 新开立的仓位                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | 已平仓位                     |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | 已修改的仓位                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| 新增历史订单                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| 已移除的历史订单            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| 已更新的历史订单          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | 新增历史 成交记录                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | 已移除的历史 成交记录           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| 已更新的历史 成交记录            |

**结构及 ENUM 使用说明：**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - 事件组类型
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── 使用： SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── 使用： SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── 使用： SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── 使用： SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 使用： SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── 使用： SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── 使用： SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── 使用： SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**事件组类型枚举（MT5_SUB_ENUM_EVENT_GROUP_TYPE）：**

用于 `OnTradeData.type` 字段：

| 名称           | 值 | 描述                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | 订单盈利事件                   |
| `OrderUpdate`  | 1     | 订单更新事件                   |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**嵌套结构中使用的枚举：**

`OnTradeEventData` 内部的嵌套消息类型会使用以下枚举：

| 嵌套结构              | 所用字段                                    | 所用枚举                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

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
| `SUB_POSITION_REASON_CLIENT`   | 0     | 通过桌面终端开立的仓位|
| `SUB_POSITION_REASON_MOBILE`   | 1     | 通过移动应用开立的仓位      |
| `SUB_POSITION_REASON_WEB`      | 2     | 通过 Web 终端开立的仓位    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | 由 Expert Advisor 开立的仓位    |
| `SUB_POSITION_REASON_SL`       | 4     | 因止损 平仓         |
| `SUB_POSITION_REASON_TP`       | 5     | 因止盈 平仓       |
| `SUB_POSITION_REASON_SO`       | 6     | 因强制平仓 平仓          |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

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
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**成交类型枚举（SUB_ENUM_DEAL_TYPE）：**

| 名称                                  | 值 | 描述                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | BUY 成交                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | SELL 成交                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Balance operation                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Credit operation                     |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Additional charge                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Correction                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Commission                           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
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

**成交入场方式枚举（SUB_ENUM_DEAL_ENTRY）：**

| 名称                       | 值 | 描述                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | 进入市场                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | 退出市场                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | 反转仓位                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | 通过反向仓位平仓           |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**成交原因枚举（SUB_ENUM_DEAL_REASON）：**

| 名称                                 | 值 | 描述                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | 通过桌面终端产生的成交           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | 通过移动应用产生的成交                 |
| `SUB_DEAL_REASON_WEB`                | 2     | 通过 Web 终端产生的成交               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | 由 Expert Advisor 执行的成交               |
| `SUB_DEAL_REASON_SL`                 | 4     | 由止损触发的成交                    |
| `SUB_DEAL_REASON_TP`                 | 5     | 由止盈触发的成交                  |
| `SUB_DEAL_REASON_SO`                 | 6     | 由强制平仓触发的成交                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | 由展期产生的成交                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | 由变动保证金产生的成交             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | 由拆股产生的成交                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | 由公司行为产生的成交             |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 教程

如需逐行说明和示例，请参阅：
**[OnTrade - 工作原理](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 说明与提示

* **自动重连：** 所有 `MT5Account` 流式方法都内置了保护机制，可通过 `execute_stream_with_reconnect` 自动处理暂时性 gRPC 错误 并重连。
* **异步生成器：** 此方法返回异步生成器，请使用 `async for` 读取数据。
* **无需参数：** 此 stream 会自动订阅所有交易事件。
* **覆盖全面：** 跟踪订单、仓位和成交（包括当前及历史记录）。
* **事件驱动：** 事件发生时会立即推送更新（非定期推送）。
* **多个列表：** 每次更新可能同时包含多种事件。
* **资源管理：** 使用完毕后务必取消数据流，以释放资源。

---

## 🔗 使用示例

### 1）监控所有交易事件

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 新增仓位
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # 已平仓位
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # 已更新的仓位
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # 新挂单
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # 已移除的挂单
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # 账户信息
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] 余额： ${acc.balance:.2f}, "
                      f"净值： ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("正在停止交易监控……")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2）交易事件记录器

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # 记录新仓位
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] 新建持仓 | 索引： {pos.index}")

            # 记录已平仓位
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] 持仓已平仓 | 索引： {pos.index}")

            # 记录已更新的仓位
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] 持仓已更新 | 索引： {pos.index}")

            # 记录新挂单
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] 新建订单 | 索引： {order.index}")

            # 记录订单状态变化
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] 订单状态变更 | 索引： {order.index}")

            # 记录新成交
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] 新成交 | 索引： {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- 记录的事件总数： {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\n日志记录已停止。事件总数： {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3）仓位开立/平仓跟踪器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 跟踪新仓位
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] 仓位 #{pos.index}")
                print(f"   活跃仓位： {len(active_positions)}, "
                      f"开仓总数： {total_opened}")

            # 跟踪已平仓位
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] 仓位 #{pos.index}")
                print(f"   活跃仓位： {len(active_positions)}, "
                      f"平仓总数： {total_closed}")

            # 显示当前状态
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] 当前状态：")
                print(f"   活动仓位数： {len(active_positions)}")
                print(f"   开仓总数： {total_opened}")
                print(f"   平仓总数： {total_closed}")
                print(f"   胜率： "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\n正在停止跟踪器……")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4）实时交易通知

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 新仓位出现时通知
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] 新开仓位数：{count}")

                if trade_data.account_info:
                    print(f"   当前余额： ${trade_data.account_info.balance:.2f}")
                    print(f"   当前净值： ${trade_data.account_info.equity:.2f}")

            # 仓位平仓时通知
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] 已平仓位数：{count}")

                if trade_data.account_info:
                    print(f"   当前余额： ${trade_data.account_info.balance:.2f}")
                    print(f"   总盈利： ${trade_data.account_info.profit:.2f}")

            # 挂单发生变化时通知
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} 个挂单已创建")

            # 订单执行时通知
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} 个挂单已执行/取消")

    except KeyboardInterrupt:
        print("\n正在停止通知……")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5）交易统计收集器

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # 输出最终统计数据
        print("\n" + "=" * 60)
        print("交易统计报告")
        print("=" * 60)
        print(f"开立仓位数：     {stats['positions_opened']:>6,}")
        print(f"平仓数：     {stats['positions_closed']:>6,}")
        print(f"修改仓位数：   {stats['positions_modified']:>6,}")
        print(f"创建订单数：       {stats['orders_created']:>6,}")
        print(f"移除订单数：       {stats['orders_removed']:>6,}")
        print(f"已执行成交数：       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 收集 5 分钟的统计数据
asyncio.run(collect_trade_statistics(300))
```

### 6）实时交易同步器

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """将本地状态与 MT5 账户同步"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # 同步仓位
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] 已添加仓位 #{pos.index}")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] 已移除仓位 #{pos.index}")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # 更新仓位数据
                    print(f"[SYNC] 已更新仓位 #{pos.index}")

            # 同步订单
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] 已添加订单 #{order.index}")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] 已移除订单 #{order.index}")

            # 显示当前状态
            print(f"\n[STATE] 本地状态： {len(self.positions)} 个仓位，"
                  f"{len(self.orders)}个订单\n")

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

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\n正在停止同步器……")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 另请参阅

* [OnTradeTransaction](./on_trade_transaction.md) - 更详细的交易事务事件
* [OnPositionProfit](./on_position_profit.md) - 接收仓位盈亏更新的数据流
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - 获取当前仓位快照
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - 获取历史订单
