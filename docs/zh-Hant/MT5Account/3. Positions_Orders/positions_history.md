# 取得歷史已平倉部位

> **請求：** 時間範圍內的歷史已平倉部位，支援排序與分頁。

**API 資訊：**

* **低階 API：** `MT5Account.positions_history(...)`（定義於 `package/MetaRpcMT5/mt5_account.py`）
* **gRPC service：** `mt5_term_api.AccountHelper`
* **Proto 定義：** `PositionsHistory`（定義於 `mt5-term-api-account-helper.proto`）
* **此方法中的列舉：** 2 個列舉，共 13 個常數（1 個輸入，1 個輸出）

### RPC

* **Service：** `mt5_term_api.AccountHelper`
* **Method：** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **低階 client（自動產生）：** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 只講重點

* **它是什麼。** 取得依開倉時間範圍篩選的歷史已平倉部位。
* **為什麼需要它。** 分析交易績效、計算已平倉部位的統計資料。
* **何時使用。** 需要已平倉部位時使用這個。需要訂單/成交歷史時使用 `order_history()`。

---

## 🎯 用途

用它來擷取歷史已平倉部位：

* 取得日期範圍內的已平倉部位
* 分析部位績效
* 依部位計算獲利/虧損
* 檢視已平倉的交易
* 依開倉時間篩選
* 支援分頁以處理大型資料集

---

## 📚 教學

如需逐行說明與範例，請參閱：
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Method Signature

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

**Request message：**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Reply message：**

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

## 🔽 輸入

| 參數            | 型別                                        | 說明                                                 |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, 必填) | 部位的排序模式                          |
| `open_from`     | `datetime`（選填）                          | 開倉時間篩選的起始（UTC）                            |
| `open_to`       | `datetime`（選填）                          | 開倉時間篩選的結束（UTC）                            |
| `page`          | `int`（選填）                               | 分頁的頁數（預設 0）                                 |
| `size`          | `int`（選填）                               | 每頁項目數（預設 0 = 全部）                          |
| `deadline`      | `datetime`（選填）                          | gRPC 呼叫的截止時間（UTC datetime）                  |
| `cancellation_event` | `asyncio.Event`（選填）                | 用來取消操作的事件                                   |

**用法：**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# 取得最近 7 天內開倉的部位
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

## ⬆️ 輸出 - `PositionsHistoryData`

| 欄位                | 型別                           | Python 型別                  | 說明                                     |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | 歷史部位記錄清單                         |
| `total_count`       | `int32`                        | `int`                        | 所有頁面中符合條件的部位總數             |
| `next_page_token`   | `string`                       | `str`                        | 下一頁的游標（若為最後一頁則為空）       |

**每個 PositionHistoryInfo 包含：**

| 欄位               | 型別               | 說明                                                 |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | 結果集中的索引                                       |
| `position_ticket`  | `uint64`           | 部位 ticket ID                                       |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | 訂單類型（BUY、SELL 等）              |
| `open_time`        | `Timestamp`        | 部位開倉時間（伺服器時間）                           |
| `open_time_utc`    | `Timestamp`        | 部位開倉時間（UTC）                                  |
| `close_time`       | `Timestamp`        | 部位平倉時間（伺服器時間）                           |
| `close_time_utc`   | `Timestamp`        | 部位平倉時間（UTC）                                  |
| `volume`           | `double`           | 部位成交量（lots）                                   |
| `open_price`       | `double`           | 開倉價格                                             |
| `close_price`      | `double`           | 平倉價格                                             |
| `stop_loss`        | `double`           | Stop loss 水準                                       |
| `take_profit`      | `double`           | Take profit 水準                                     |
| `market_value`     | `double`           | 市值                                                 |
| `commission`       | `double`           | 收取的手續費                                         |
| `fee`              | `double`           | 額外費用                                             |
| `profit`           | `double`           | 部位獲利/虧損                                        |
| `swap`             | `double`           | Swap（rollover）                                     |
| `comment`          | `string`           | 備註                                                 |
| `symbol`           | `string`           | 商品名稱                                             |
| `magic`            | `int64`            | Magic number（EA 識別碼）                            |

---

## 🧱 相關列舉（來自 proto）

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

定義於 `mt5-term-api-account-helper.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | 依開倉時間遞增排序 |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | 依開倉時間遞減排序 |
| `AH_POSITION_TICKET_ASC` | 2 | 依 ticket ID 遞增排序 |
| `AH_POSITION_TICKET_DESC` | 3 | 依 ticket ID 遞減排序 |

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

定義於 `mt5-term-api-account-helper.proto`。用於 `PositionHistoryInfo` 以表示訂單類型。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | 市價 Buy 訂單 |
| `AH_ORDER_TYPE_SELL` | 1 | 市價 Sell 訂單 |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Buy Limit 掛單 |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Sell Limit 掛單 |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Buy Stop 掛單 |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Sell Stop 掛單 |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Buy Stop Limit 掛單 |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Sell Stop Limit 掛單 |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | 以反向部位平倉 |

**用法：**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# 篩選 buy 部位
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy 部位: {pos.position_ticket}")
```

---

## 🧩 注意事項與訣竅

* **依開倉時間篩選：** `open_from` 與 `open_to` 依部位的開倉時間篩選，而非平倉時間。
* **分頁：** 針對大型資料集使用 `page` 與 `size`。設定 `size=0` 可取得所有結果。
* **自動重連：** 內建保護機制，可防範暫時性的 gRPC error。
* **需要連線：** 請先呼叫 `connect_by_host_port()` 或 `connect_by_server_name()`。
* **執行緒安全：** 可安全地從多個 asyncio task 並行呼叫。
* **UUID 處理：** 若未提供，終端機實例 UUID 會由伺服器自動產生。若要明確控制（例如在串流情境中），請於建構子傳入 `id_=uuid4()`。

---

## 🔗 使用範例

### 1) 取得最近 30 天的已平倉部位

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

        print(f"已平倉部位: {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) 計算已平倉部位的總獲利

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """計算已平倉部位的總獲利"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # 取得全部
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"已平倉部位統計:")
    print(f"  總部位數: {len(data.history_positions)}")
    print(f"  毛獲利: ${total_profit:+.2f}")
    print(f"  手續費: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  淨獲利: ${net_profit:+.2f}")

    return net_profit

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) 分析勝率

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """分析已平倉部位的績效"""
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

    print(f"\n部位分析:")
    print(f"  總計: {total}")
    print(f"  勝: {wins} ({win_rate:.1f}%)")
    print(f"  負: {losses}")
    print(f"  平均獲利: ${avg_win:.2f}")
    print(f"  平均虧損: ${avg_loss:.2f}")
    print(f"  獲利因子: {result['profit_factor']:.2f}")

    return result

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) 取得最佳與最差的部位

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """取得績效最佳與最差的部位"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # 依獲利排序
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n最佳的 {limit} 個部位:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n最差的 {limit} 個部位:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) 依商品取得部位

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """取得特定商品的已平倉部位"""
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

    print(f"\n{symbol} 已平倉部位: {len(symbol_positions)}")
    print(f"總獲利: ${total_profit:+.2f}")

    return symbol_positions

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) 匯出為 CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """將已平倉部位匯出為 CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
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

    print(f"[OK] 已將 {len(data.history_positions)} 個部位匯出至 {filename}")

# 用法：
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## 常見模式

### 計算每日獲利

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """從已平倉部位計算每日獲利"""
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

### 以分頁取得部位

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """使用分頁取得所有部位"""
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

## 📚 另請參閱

* [order_history](./order_history.md) - 取得歷史訂單與成交
* [opened_orders](./opened_orders.md) - 取得目前未平倉部位
* [positions_total](./positions_total.md) - 取得未平倉部位的計數
