# 获取历史已平仓持仓

> **请求：** 获取指定时间范围内的历史已平仓持仓，并支持排序和分页。

**API 信息：**

* **底层 API：** `MT5Account.positions_history(...)` （定义于 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC 服务：** `mt5_term_api.AccountHelper`
* **Proto 定义：** `PositionsHistory`（定义于 `mt5-term-api-account-helper.proto`）
* **此方法中的枚举：** 2 个枚举，共 13 个常量（1 个输入、1 个输出）

### RPC

* **服务：** `mt5_term_api.AccountHelper`
* **方法：** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **底层客户端（自动生成）：** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 核心要点

* **功能：** 按开仓时间范围筛选并获取历史已平仓持仓。
* **用途。** 分析交易表现并计算已平仓持仓的统计数据。
* **适用场景。** 查询已平仓持仓时使用此方法；查询订单/成交历史时使用 `order_history()`。

---

## 🎯 用途

使用此方法获取历史已平仓持仓：

* 获取指定日期范围内已平仓的持仓
* 分析持仓表现
* 按持仓计算盈亏
* 查看已平仓交易
* 按开仓时间筛选
* 支持对大型数据集分页

---

## 📚 教程

如需查看逐行讲解和示例，请参阅：
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## 方法签名

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**请求消息：**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**响应消息：**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 输入

| 参数           | 类型                                        | 描述                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`（必填枚举） | 持仓排序方式                 |
| `open_from`     | `datetime`（可选）                       | 开仓时间筛选的起始时间（UTC）                      |
| `open_to`       | `datetime`（可选）                       | 开仓时间筛选的结束时间（UTC）                        |
| `page`          | `int`（可选）                            | 分页页码（默认值为 0）               |
| `size`          | `int`（可选）                            | 每页条目数（默认值为 0，表示全部）                     |
| `deadline`      | `datetime`（可选）                       | gRPC 调用的截止时间（UTC 时间）            |
| `cancellation_event` | `asyncio.Event`（可选）             | 用于取消操作的事件                        |

**用法：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 获取最近 7 天内开仓的持仓
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ 输出 - `PositionsHistoryData`

| 字段               | 类型                           | Python 类型                  | 描述                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | 历史持仓记录列表      |
| `total_count`       | `int32`                        | `int`                        | 所有页中符合条件的持仓总数 |
| `next_page_token`   | `string`                       | `str`                        | 下一页游标（最后一页时为空） |

**每个 `PositionHistoryInfo` 对象包含：**

| 字段              | 类型               | 描述                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | 结果集中的索引                              |
| `position_ticket`  | `uint64`           | 持仓 ticket ID                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | 订单类型（BUY、SELL 等）          |
| `open_time`        | `Timestamp`        | 持仓开仓时间（服务器时间）                     |
| `open_time_utc`    | `Timestamp`        | 持仓开仓时间（UTC）                             |
| `close_time`       | `Timestamp`        | 持仓平仓时间（服务器时间）                    |
| `close_time_utc`   | `Timestamp`        | 持仓平仓时间（UTC）                            |
| `volume`           | `double`           | 持仓手数                              |
| `open_price`       | `double`           | 开仓价格                                           |
| `close_price`      | `double`           | 平仓价格                                          |
| `stop_loss`        | `double`           | 止损价                                      |
| `take_profit`      | `double`           | 止盈价                                    |
| `market_value`     | `double`           | 市值                                         |
| `commission`       | `double`           | 佣金                                   |
| `fee`              | `double`           | 额外费用                                      |
| `profit`           | `double`           | 持仓盈亏                                 |
| `swap`             | `double`           | 隔夜利息（swap）                                      |
| `comment`          | `string`           | 备注                                              |
| `symbol`           | `string`           | 交易品种名称                                          |
| `magic`            | `int64`            | Expert Advisor 标识号                         |

---

## 🧱 相关枚举（来自 proto）

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

定义于 `mt5-term-api-account-helper.proto`。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | 按开仓时间升序 |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | 按开仓时间降序 |
| `AH_POSITION_TICKET_ASC` | 2 | 按 ticket ID 升序 |
| `AH_POSITION_TICKET_DESC` | 3 | 按 ticket ID 降序 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

定义于 `mt5-term-api-account-helper.proto`，用于在 `PositionHistoryInfo` 中表示订单类型。

| 常量 | 值 | 描述 |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | BUY 市价单 |
| `AH_ORDER_TYPE_SELL` | 1 | SELL 市价单 |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT 挂单 |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT 挂单 |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP 挂单 |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP 挂单 |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT 挂单 |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT 挂单 |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | 通过反向持仓平仓 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 筛选 BUY 持仓
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"BUY 持仓：{pos.position_ticket}")
```

---

## 🧩 说明与提示

* **按开仓时间筛选：**`open_from` 和 `open_to` 根据持仓的开仓时间筛选，而非平仓时间。
* **分页：**数据量较大时使用 `page` 和 `size`。将 `size=0` 设为获取全部结果。
* **自动重连：**内置机制可应对暂时性 gRPC 错误。
* **需要先连接：**先调用 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **线程安全：**可由多个 asyncio 任务并发调用。
* **UUID 处理：**如果未提供终端实例 UUID，服务器会自动生成。如需显式指定（例如流式场景），请在构造函数中传入 `id_=uuid4()`。

---

## 🔗 用法示例

### 1）获取最近 30 天内已平仓的持仓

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
        # 最近 30 天
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"已平仓持仓数：{len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"持仓 #{pos.position_ticket} {pos.symbol}："
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2）计算已平仓持仓的总盈亏

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """计算已平仓持仓的总盈亏"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # 获取全部数据
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"已平仓持仓统计：")
    print(f"  持仓总数：{len(data.history_positions)}")
    print(f"  毛盈亏：${total_profit:+.2f}")
    print(f"  佣金：${total_commission:.2f}")
    print(f"  Swap：${total_swap:+.2f}")
    print(f"  净盈亏：${net_profit:+.2f}")

    return net_profit

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3）分析胜率

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """分析已平仓持仓的表现"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\n持仓分析：")
    print(f"  总计：{total}")
    print(f"  盈利笔数：{wins} ({win_rate:.1f}%)")
    print(f"  亏损笔数：{losses}")
    print(f"  平均盈利：${avg_win:.2f}")
    print(f"  平均亏损：${avg_loss:.2f}")
    print(f"  盈亏 Factor： {result['profit_factor']:.2f}")

    return result

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4）获取表现最好和最差的持仓

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """获取表现最好和最差的持仓"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # 按盈亏排序
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n表现最佳的前 {limit} 个持仓：")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. 持仓 #{pos.position_ticket} {pos.symbol}：${pos.profit:+.2f}")

    print(f"\n表现最差的前 {limit} 个持仓：")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. 持仓 #{pos.position_ticket} {pos.symbol}：${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5）按交易品种获取持仓

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """获取指定交易品种的已平仓持仓"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\n{symbol} 已平仓持仓数：{len(symbol_positions)}")
    print(f"总盈亏：${total_profit:+.2f}")

    return symbol_positions

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6）导出为 CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """将已平仓持仓导出为 CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', '交易品种', '开仓时间', '平仓时间',
            '交易量', '开仓价格', '平仓价格',
            '盈亏', '佣金', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] 已导出 {len(data.history_positions)} 个持仓至 {filename}")

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## 常见用法

### 计算每日盈亏

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """根据已平仓持仓计算每日盈亏"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### 分页获取持仓

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """使用分页获取全部持仓"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 另请参阅

* [order_history](./order_history.md) - 获取历史订单和成交记录
* [opened_orders](./opened_orders.md) - 获取当前未平仓持仓
* [positions_total](./positions_total.md) - 获取未平仓持仓数量
