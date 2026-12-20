# 获取当前未平仓订单和持仓

> **请求：** 获取当前所有未平仓订单和持仓的完整快照及详细信息。

**API 信息：**

* **底层 API：** `MT5Account.opened_orders(...)` (定义于 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `OpenedOrders` (定义于 `mt5-term-api-account-helper.proto`)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **方法：** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **底层客户端（自动生成）：** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取全部挂单和未平仓持仓的完整详情。
* **用途。** 全面查看当前交易状态，并获取订单和持仓的详细信息。
* **适用场景：** 需要查看完整详情时使用此方法。只需数量时使用 `positions_total()`，只需 ticket ID 时使用 `opened_orders_tickets()`。

---

## 🎯 用途

使用此方法获取当前订单和持仓的详细信息：

* 获取全部挂单（BUY LIMIT、SELL STOP 等）
* 获取全部未平仓持仓（BUY/SELL 及 P/L）
* 监控当前交易状态
* 实现持仓管理逻辑
* 在界面中显示当前订单和持仓
* 计算总敞口

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## 方法签名

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**请求消息：**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**响应消息：**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 输入参数

| 参数 | 类型 | 描述 |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`（enum） | 订单排序方式（按时间或 ticket ID） |
| `deadline`    | `datetime`（可选）             | gRPC 调用的截止时间（UTC）              |
| `cancellation_event` | `asyncio.Event`（可选） | 用于取消操作的事件                    |

**截止时间设置方式：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 设置排序方式和截止时间
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# 默认排序（按开仓时间升序）
data = await account.opened_orders()
```

---

## ⬆️ 输出 - `OpenedOrdersData`

| 字段 | 类型 | Python 类型 | 描述 |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | 挂单列表 |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | 持仓列表 |

**返回值：** 方法返回 `OpenedOrdersData` 对象，可通过属性访问这两个列表。

### `OpenedOrderInfo`（`opened_orders` 中的列表项）— 挂单

| 字段 | 类型 | 描述 |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | 结果列表中从 0 开始的索引                    |
| `ticket`               | `uint64`                      | 订单 ticket（唯一标识）                               |
| `price_current`        | `double`                      | 当前市场价格                                   |
| `price_open`           | `double`                      | 订单指定/开仓价格                      |
| `stop_limit`           | `double`                      | Stop Limit 触发价格                               |
| `stop_loss`            | `double`                      | 止损价                                        |
| `take_profit`          | `double`                      | 止盈价                                      |
| `volume_current`       | `double`                      | 剩余（未成交）交易量，单位为手                    |
| `volume_initial`       | `double`                      | 初始交易量，单位为手                                 |
| `magic_number`         | `int64`                       | Expert Advisor 的标识号                            |
| `reason`               | `int32`                       | 订单创建原因代码                             |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | 订单类型（买入/卖出/limit/stop 等）                     |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | 订单状态（已提交/已成交等）                          |
| `time_expiration`      | `Timestamp`                   | 到期时间（服务器时间）                          |
| `time_setup`           | `Timestamp`                   | 提交时间（服务器时间）                           |
| `time_done`            | `Timestamp`                   | 执行/取消时间（服务器时间）              |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| 成交策略                                         |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | 到期策略                                      |
| `position_id`          | `int64`                       | 此订单所属的持仓 ID                      |
| `position_by_id`       | `int64`                       | 反向持仓 ID（用于 close-by）                    |
| `symbol`               | `string`                      | 交易品种                                         |
| `external_id`          | `string`                      | 经纪商侧的外部 ID                                |
| `comment`              | `string`                      | 订单备注                                          |
| `account_login`        | `int64`                       | 账户登录号（所有者）                                  |
| `time_expiration_utc`  | `Timestamp`                   | 到期时间（UTC）                                  |
| `time_setup_utc`       | `Timestamp`                   | 提交时间（UTC）                                   |
| `time_done_utc`        | `Timestamp`                   | 执行/取消时间（UTC）                      |

### `PositionInfo`（`position_infos` 中的列表项）— 持仓

| 字段 | 类型 | 描述 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | 结果列表中从 0 开始的索引         |
| `ticket`                | `uint64`                    | 持仓 ticket（唯一标识）                 |
| `open_time`             | `Timestamp`                 | 持仓开仓时间（服务器时间）            |
| `volume`                | `double`                    | 持仓交易量，单位为手                     |
| `price_open`            | `double`                    | 开仓价格                                  |
| `stop_loss`             | `double`                    | 止损价                             |
| `take_profit`           | `double`                    | 止盈价                           |
| `price_current`         | `double`                    | 当前市场价格                        |
| `swap`                  | `double`                    | 累计 swap                            |
| `profit`                | `double`                    | 当前浮动盈亏                |
| `last_update_time`      | `Timestamp`                 | 最后更新时间（服务器时间）              |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | 持仓类型（买入/卖出）                    |
| `magic_number`          | `int64`                     | Expert Advisor 的标识号                 |
| `identifier`            | `int64`                     | 持仓标识符                         |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | 持仓开仓原因              |
| `symbol`                | `string`                    | 交易品种                              |
| `comment`               | `string`                    | 持仓备注                            |
| `external_id`           | `string`                    | 经纪商侧的外部 ID                     |
| `position_commission`   | `double`                    | 该持仓的佣金                 |
| `account_login`         | `int64`                     | 账户登录号（所有者）                       |
| `open_time_utc`         | `Timestamp`                 | 持仓开仓时间（UTC）                     |
| `last_update_time_utc`  | `Timestamp`                 | 最后更新时间（UTC）                      |

---

## 🧱 相关枚举（来自 proto）

> **说明：** 在 Python 代码中，可以使用 account_helper_pb2 模块中的枚举。此方法使用 **7 个枚举**，共包含 **40 个常量**。

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | 按开仓时间排序（最早的在前） |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | 按开仓时间排序（最新的在前） |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | 按 ticket ID 升序 |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | 按 ticket ID 降序 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` （对应字段 `OpenedOrderInfo.type`）

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | 市价买入订单（多头持仓） |
| `BMT5_ORDER_TYPE_SELL` | 1 | 市价卖出订单（空头持仓） |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT 挂单 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 挂单 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 挂单 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP 挂单 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 订单 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP Limit 订单 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 通过反向持仓平仓的订单 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查订单类型
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"BUY LIMIT 订单：{order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` （对应字段 `OpenedOrderInfo.state`）

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | 订单已检查，但尚未被经纪商接受 |
| `BMT5_ORDER_STATE_PLACED` | 1 | 订单已接受 |
| `BMT5_ORDER_STATE_CANCELED` | 2 | 订单已由客户端取消 |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | 订单部分成交 |
| `BMT5_ORDER_STATE_FILLED` | 4 | 订单全部成交 |
| `BMT5_ORDER_STATE_REJECTED` | 5 | 订单被拒绝 |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | 订单已到期 |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | 正在登记订单（提交到交易系统） |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 正在修改订单（更改参数） |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 正在删除订单（从交易系统中撤销） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查订单状态
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"订单 {order.ticket} 当前处于活动状态")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` （对应字段 `OpenedOrderInfo.type_filling`）

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | 全部成交，否则取消 |
| `BMT5_ORDER_FILLING_IOC` | 1 | 立即成交，否则取消（成交可用数量） |
| `BMT5_ORDER_FILLING_RETURN` | 2 | 按需返回模式 |
| `BMT5_ORDER_FILLING_BOC` | 3 | 入簿或取消（将订单放入订单簿） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查成交类型
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"订单 {order.ticket} 使用 Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` （对应字段 `OpenedOrderInfo.type_time`）

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | 有效至取消 |
| `BMT5_ORDER_TIME_DAY` | 1 | 当日有效（至当天结束） |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | 有效至指定时间 |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | 有效至指定日期（至指定日期结束） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查到期类型
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"订单 {order.ticket} 的有效期为 GTC")
```

### `BMT5_ENUM_POSITION_TYPE` （对应字段 `PositionInfo.type`）

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | 买入持仓（多头） |
| `BMT5_POSITION_TYPE_SELL` | 1 | 卖出持仓（空头） |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查持仓类型
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"BUY 持仓：{pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` （对应字段 `PositionInfo.reason`）

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | 客户端手动开立的持仓 |
| `BMT5_POSITION_REASON_MOBILE` | 1 | 通过移动应用开立的持仓 |
| `BMT5_POSITION_REASON_WEB` | 2 | 通过 Web 平台开立的持仓 |
| `BMT5_POSITION_REASON_EXPERT` | 3 | 由 Expert Advisor 开立的持仓 |
| `ORDER_REASON_SL` | 4 | 因 止损而平仓 |
| `ORDER_REASON_TP` | 5 | 因 止盈而平仓 |
| `ORDER_REASON_SO` | 6 | 因 强制平仓 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查持仓原因
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"持仓 {pos.ticket} 由 EA 开立")
```

---

## 🧩 说明与提示

* **自动重新连接：** 所有 `MT5Account` 方法都内置了防护机制，可应对临时 gRPC 错误，并通过 `execute_with_reconnect` 自动重新连接。
* **默认超时：** 如果 `deadline` 为 `None`，方法会一直等待，直到服务器超时或操作完成。
* **两个独立列表：** 订单和持仓分别通过不同列表返回，请同时检查这两个列表。
* **需要先连接：** 使用此方法前，必须先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **完整详情：** 此方法会返回完整的订单/持仓信息；若要减少返回数据量，请使用 `opened_orders_tickets()`。
* **线程安全：** 所有异步方法都可以在多个 asyncio 任务中并发调用。
* **UUID 处理：** 如果未提供终端实例 UUID，服务器会自动生成。需要显式控制（例如在流式场景中）时，可在构造函数中传入 `id_=uuid4()`。

---

## 🔗 使用示例

### 1) 获取全部未平仓订单和持仓

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"挂单数量：{len(data.opened_orders)}")
        print(f"未平仓持仓数量：{len(data.position_infos)}")

        # 显示持仓
        for pos in data.position_infos:
            print(f"持仓 #{pos.ticket} {pos.symbol}："
                  f"{pos.volume} 手 ，价格 {pos.price_open}，P/L：${pos.profit:.2f}")

        # 显示订单
        for order in data.opened_orders:
            print(f"订单 #{order.ticket} {order.symbol}："
                  f"{order.volume_initial} 手 ，价格 {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 分别统计订单和持仓

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """汇总未平仓订单和持仓"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] 挂单数量： {summary['orders_count']}")
    print(f"[OK] 未平仓持仓数量： {summary['positions_count']}")
    print(f"[OK] 总数： {summary['total_count']}")

    return summary

# 用法：
summary = await get_opened_summary(account)
```

### 3) 计算浮动 P/L 总额

```python
async def get_total_profit(account: MT5Account) -> float:
    """计算所有持仓的浮动盈亏总额"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"浮动 P/L 总额：${total_profit:+.2f}")
    return total_profit

# 用法：
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] 账户当前亏损：${profit:.2f}")
```

### 4) 按交易品种查找持仓

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """获取指定交易品种的全部未平仓持仓"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] 找到 {symbol} 的 {len(positions)} 个持仓")
    return positions

# 用法：
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}：{pos.volume} 手，P/L：${pos.profit:.2f}")
```

### 5) 显示持仓详情

```python
async def display_positions(account: MT5Account):
    """以格式化方式显示全部持仓"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] 当前没有未平仓持仓")
        return

    print(f"\n{'='*80}")
    print(f"未平仓持仓（{len(data.position_infos)}）")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'交易品种':<10} {'交易量':<8} {'价格':<10} {'当前价格':<10} {'盈亏':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'总计：':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# 用法：
await display_positions(account)
```

### 6) 监控新订单和持仓

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """监控订单和持仓变化"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # 收集当前所有 ticket
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # 检测新增项目
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] 新增 {item_type}：#{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] 已关闭 {item_type}：#{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# 用法：
# await monitor_opened(account, interval=5.0)
```

### 7) 按盈利排序获取持仓

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """获取表现最差的持仓"""
    data = await account.opened_orders()

    # 按盈亏排序（最差的排在前面）
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n表现最差的 {limit} 个持仓：")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}：${pos.profit:+.2f}")

    return worst

# 用法：
worst = await get_worst_positions(account, limit=5)
```

### 8) 检查交易品种是否有未平仓持仓

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """检查交易品种是否有未平仓持仓"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] 找到 {symbol} 的持仓")
    else:
        print(f"[INFO] {symbol} 没有持仓")

    return has_pos

# 用法：
if not await has_position_for_symbol(account, "EURUSD"):
    print("可以开立新的 EURUSD 持仓")
```

---

## 常见用法

### 快速查找持仓

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """根据 ticket 查找指定持仓"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### 按交易品种计算敞口

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """统计每个交易品种的总交易量"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 另请参阅

* [positions_total](./positions_total.md) - 仅获取数量（速度更快）
* [opened_orders_tickets](./opened_orders_tickets.md) - 仅获取 ticket ID
* [positions_history](./positions_history.md) - 获取已平仓持仓的历史记录
* [order_history](./order_history.md) - 获取历史订单
