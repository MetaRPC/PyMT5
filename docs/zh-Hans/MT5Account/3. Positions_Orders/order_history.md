# 获取历史订单

> **请求：** 获取指定时间范围内的历史订单数据，并支持分页。

**API 信息：**

* **底层 API：** `MT5Account.order_history(...)` （定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `OrderHistory`（定义于 `mt5-term-api-account-helper.proto`）
* **此方法中的枚举：** 8 个枚举，共 66 个常量（1 个输入、7 个输出）

### RPC

* **服务：** `mt5_term_api.AccountHelper`
* **方法：** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **底层客户端（自动生成）：** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 获取指定时间范围内的历史订单和成交记录，并支持排序和分页。
* **用途。** 分析交易历史、计算统计数据并审查订单。
* **适用场景。** 查询订单历史时使用此方法；查询已平仓持仓时使用 `positions_history()`。

---

## 🎯 用途

使用此方法获取历史交易数据：

* 获取指定日期范围内的历史订单和成交记录
* 分析交易表现
* 计算盈亏统计数据
* 审查交易活动
* 导出交易历史
* 支持对大型数据集分页

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## 方法签名

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**请求消息：**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**响应消息：**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 输入

| 参数           | 类型                                 | 描述                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` （必填）                | 历史查询的开始时间（服务器时间）           |
| `to_dt`         | `datetime` （必填）                | 历史查询的结束时间（服务器时间）             |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` （枚举） | 排序方式（按时间或 ticket ID）           |
| `page_number`   | `int` （可选）                     | 分页页码（默认值为 0）               |
| `items_per_page`| `int` （可选）                     | 每页条目数（默认值为 0，表示全部）                     |
| `deadline`      | `datetime` （可选）                | gRPC 调用的截止时间（UTC 时间）            |
| `cancellation_event` | `asyncio.Event` （可选）      | 用于取消操作的事件                        |

**用法：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取最近 7 天的历史记录
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ 输出 - `OrdersHistoryData`

| 字段           | 类型                    | Python 类型           | 描述                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | 记录总数（所有页）      |
| `pageNumber`    | `int32`                 | `int`                 | 当前页码                      |
| `itemsPerPage`  | `int32`                 | `int`                 | 每页条目数                           |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | 历史订单/成交记录列表    |
| `next_page_token` | `string`              | `str`                 | 下一页游标（最后一页时为空） |

**每个 `HistoryData` 对象包含：**

| 字段           | 类型               | 描述                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | 结果集中的索引                              |
| `history_order` | `OrderHistoryData` | 订单详情（如有）                        |
| `history_deal`  | `DealHistoryData`  | 成交详情（如有）                         |

**`OrderHistoryData` 字段：**

- `ticket` (uint64) - 订单 ticket 编号
- `setup_time` (Timestamp) - 订单设置时间
- `done_time` (Timestamp) - 订单完成时间
- `state` (BMT5_ENUM_ORDER_STATE) - 订单状态
- `price_current` (double) - 当前价格
- `price_open` (double) - 订单开仓价格
- `stop_limit` (double) - Stop Limit 价格
- `stop_loss` (double) - 止损价
- `take_profit` (double) - 止盈价
- `volume_current` (double) - 当前交易量
- `volume_initial` (double) - 初始交易量
- `magic_number` (int64) - Expert Advisor 的标识号
- `type` (BMT5_ENUM_ORDER_TYPE) - 订单类型
- `time_expiration` (Timestamp) - 订单到期时间
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - 成交方式
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - 订单有效期
- `position_id` (uint64) - 持仓 ticket
- `symbol` (string) - 交易品种名称
- `external_id` (string) - 外部 ID
- `comment` (string) - 订单备注
- `account_login` (int64) - 账户登录号
- `setup_time_utc` (Timestamp) - 订单设置时间（UTC）
- `done_time_utc` (Timestamp) - 订单完成时间（UTC）
- `time_expiration_utc` (Timestamp) - 订单到期时间（UTC）

**`DealHistoryData` 字段：**

- `ticket` (uint64) - 成交 ticket 编号
- `profit` (double) - 成交盈亏
- `commission` (double) - 佣金
- `fee` (double) - 额外费用
- `price` (double) - 成交价格
- `stop_loss` (double) - 成交时的止损价
- `take_profit` (double) - 成交时的止盈价
- `swap` (double) - 隔夜利息（swap）
- `volume` (double) - 成交量
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - 入场类型
- `time` (Timestamp) - 成交时间
- `type` (BMT5_ENUM_DEAL_TYPE) - 成交类型
- `reason` (BMT5_ENUM_DEAL_REASON) - 成交原因
- `position_id` (uint64) - 持仓 ID
- `comment` (string) - 成交备注
- `symbol` (string) - 交易品种名称
- `external_id` (string) - 外部 ID
- `account_login` (int64) - 账户登录号
- `time_utc` (Timestamp) - 成交时间 (UTC)
- `order` (uint64) - 产生该成交的订单 ticket
- `magic` (int64) - Expert Advisor 的标识号

---

## 🧱 相关枚举（来自 proto）

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | 按开仓时间升序 |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | 按开仓时间降序 |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | 按平仓时间升序 |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | 按平仓时间降序 |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | 按 ticket ID 升序 |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | 按 ticket ID 降序 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

定义于 `mt5-term-api-account-helper.proto`，用于在 `OrderHistoryData` 中表示订单状态。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | 订单已检查，但尚未被经纪商接受 |
| `BMT5_ORDER_STATE_PLACED` | 1 | 订单已接受 |
| `BMT5_ORDER_STATE_CANCELED` | 2 | 订单已由客户端取消 |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | 订单部分成交 |
| `BMT5_ORDER_STATE_FILLED` | 4 | 订单已全部成交 |
| `BMT5_ORDER_STATE_REJECTED` | 5 | 订单已拒绝 |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | 订单已过期 |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | 订单正在登记（提交至交易系统） |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | 订单正在修改（更改其参数） |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | 订单正在删除（从交易系统中移除） |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查历史记录中的订单状态
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"订单 {item.history_order.ticket} 已成交")
```

### `BMT5_ENUM_ORDER_TYPE`

定义于 `mt5-term-api-account-helper.proto`，用于在 `OrderHistoryData` 中表示订单类型。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | BUY 市价单 |
| `BMT5_ORDER_TYPE_SELL` | 1 | SELL 市价单 |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT 挂单 |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT 挂单 |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP 挂单 |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP 挂单 |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT 挂单 |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT 挂单 |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | 通过反向持仓平仓 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 筛选 BUY 订单
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"BUY 订单： {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

定义于 `mt5-term-api-account-helper.proto`，用于在 `OrderHistoryData` 中表示订单成交方式。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | 全部成交或立即取消 |
| `BMT5_ORDER_FILLING_IOC` | 1 | 立即成交或取消 |
| `BMT5_ORDER_FILLING_RETURN` | 2 | 返回 |
| `BMT5_ORDER_FILLING_BOC` | 3 | 挂入订单簿或取消 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查成交方式
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"FOK 订单：{item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

定义于 `mt5-term-api-account-helper.proto`，用于在 `OrderHistoryData` 中表示订单有效期。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | 取消前有效（GTC） |
| `BMT5_ORDER_TIME_DAY` | 1 | 当个交易日有效 |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | 指定日期前有效 |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | 指定日期当天有效 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查订单有效期类型
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"GTC 订单：{item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

定义于 `mt5-term-api-account-helper.proto`，用于在 `DealHistoryData` 中表示成交的入场类型。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | 入场 |
| `BMT5_DEAL_ENTRY_OUT` | 1 | 出场 |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | 反向 |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | 对冲平仓 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查成交入场类型
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"入场成交：{item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

定义于 `mt5-term-api-account-helper.proto`，用于在 `DealHistoryData` 中表示成交类型。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | BUY |
| `BMT5_DEAL_TYPE_SELL` | 1 | SELL |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | 余额 |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | 信用额度 |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | 额外扣费 |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | 更正 |
| `BMT5_DEAL_TYPE_BONUS` | 6 | 奖金 |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | 额外佣金 |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | 每日佣金 |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | 每月佣金 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | 每日代理佣金 |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | 每月代理佣金 |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | 利息 |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | 已取消的 BUY 成交 |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | 已取消的 SELL 成交 |
| `BMT5_DEAL_DIVIDEND` | 15 | 股息 |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | 已抵税股息 |
| `BMT5_DEAL_TAX` | 17 | 税费 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 筛选 BUY/SELL 成交
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"BUY 成交：{item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"余额变动：{item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

定义于 `mt5-term-api-account-helper.proto`，用于在 `DealHistoryData` 中表示成交原因。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | 手动发起的成交 |
| `BMT5_DEAL_REASON_MOBILE` | 1 | 通过移动端发起的成交 |
| `BMT5_DEAL_REASON_WEB` | 2 | 通过 Web 端发起的成交 |
| `BMT5_DEAL_REASON_EXPERT` | 3 | 由 Expert Advisor 发起的成交 |
| `BMT5_DEAL_REASON_SL` | 4 | 因止损触发的成交 |
| `BMT5_DEAL_REASON_TP` | 5 | 因止盈触发的成交 |
| `BMT5_DEAL_REASON_SO` | 6 | 因强制平仓触发的成交 |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | 因隔夜展期产生的成交 |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | 因变动保证金产生的成交 |
| `BMT5_DEAL_REASON_SPLIT` | 9 | 因拆分产生的成交 |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | 因公司行为产生的成交 |

**用法：**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 检查成交原因
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"止损 成交：{item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"EA 成交：{item.history_deal.ticket}")
```

---

## 🧩 说明与提示

* **服务器时间：**`from_dt` 和 `to_dt` 参数使用服务器时间，而不是 UTC。
* **分页：**数据量较大时使用 `page_number` 和 `items_per_page`。将 `items_per_page=0` 设为获取全部结果。
* **总数：**`arrayTotal` 字段表示所有页的记录总数。
* **自动重连：**内置机制可应对暂时性 gRPC 错误。
* **需要先连接：**请先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **线程安全：**可由多个 asyncio 任务并发调用。
* **UUID 处理：**如果未提供终端实例 UUID，服务器会自动生成。如需显式指定（例如流式场景），请在构造函数中传入 `id_=uuid4()`。
  
---

## 🔗 用法示例

### 1）获取最近 7 天的历史记录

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
        # 最近 7 天
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"记录总数：{data.arrayTotal}")
        print(f"本次返回：{len(data.history_data)} 条记录")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"成交 #{deal.ticket}：${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）分页获取历史记录

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """使用分页获取全部历史记录"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] 第 {page + 1} 页： {len(data.history_data)} 条记录")

        all_records.extend(data.history_data)

        # 检查是否已获取全部记录
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] 已获取记录总数：{len(all_records)}")
    return all_records

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3）计算指定时段的总盈亏

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """计算指定时段的总盈亏"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # 获取全部数据
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"总盈亏（{from_dt.date()} 至 {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# 用法：
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4）获取今天的交易历史

```python
async def get_today_history(account: MT5Account):
    """获取今天的全部交易记录"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\n今日交易活动：")
    print(f"记录总数：{data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"成交 #{deal.ticket} {deal.symbol}：${deal.profit:+.2f}")

    return data

# 用法：
await get_today_history(account)
```

### 5）将历史记录导出为 CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """将订单历史导出为 CSV 文件"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', '交易品种', 'Type', '交易量',
            '价格', '盈亏', '佣金', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] 已导出 {data.arrayTotal} 条记录至 {filename}")

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6）分析盈利与亏损交易

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """分析盈利与亏损交易"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\n交易统计：")
    print(f"  交易总数：{total_trades}")
    print(f"  盈利笔数：{wins} ({win_rate:.1f}%)")
    print(f"  亏损笔数：{losses}")
    print(f"  盈利金额：${total_win_profit:.2f}")
    print(f"  亏损金额：${total_loss_profit:.2f}")
    print(f"  净盈亏：${result['net_profit']:+.2f}")

    return result

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## 常见用法

### 获取指定交易品种的历史记录

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """按交易品种筛选历史记录"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### 计算每日盈亏

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """计算每日盈亏"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 另请参阅

* [positions_history](./positions_history.md) - 获取历史已平仓持仓
* [opened_orders](./opened_orders.md) - 获取当前未平仓订单
* [positions_total](./positions_total.md) - 获取未平仓持仓数量
