# យកទីតាំងបិទកន្លងមក

> **ស្នើ៖** ទីតាំងបិទកន្លងមកក្នុងចន្លោះពេល ជាមួយការតម្រៀប និងការទាញតាមទំព័រ។

**ព័ត៌មាន API៖**

* **API កម្រិតទាប៖** `MT5Account.positions_history(...)` (កំណត់ក្នុង `package/MetaRpcMT5/mt5_account.py`)
* **សេវា gRPC៖** `mt5_term_api.AccountHelper`
* **និយមន័យ proto៖** `PositionsHistory` (កំណត់ក្នុង `mt5-term-api-account-helper.proto`)
* **enum ក្នុងវិធីនេះ៖** 2 enum សរុប 13 ថេរ (បញ្ចូល 1, លទ្ធផល 1)

### RPC

* **សេវា៖** `mt5_term_api.AccountHelper`
* **វិធី៖** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **client កម្រិតទាប (បង្កើតរួច)៖** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 🏛️ ចំណុចសំខាន់

* **វាជាអ្វី។** យកទីតាំងបិទកន្លងមក ត្រងតាមចន្លោះម៉ោងបើក។
* **ហេតុអ្វីត្រូវការ។** វិភាគលទ្ធផលជួញដូរ និងគណនាស្ថិតិលើទីតាំងបិទ។
* **ពេលណាគួរប្រើ។** ប្រើវិធីនេះសម្រាប់ទីតាំងបិទ។ ប្រើ `order_history()` សម្រាប់ប្រវត្តិ order/deal។

---

## 🎯 គោលបំណង

ប្រើវាដើម្បីយកទីតាំងបិទកន្លងមក៖

* យកទីតាំងបិទក្នុងចន្លោះកាលបរិច្ឆេទ
* វិភាគលទ្ធផលទីតាំង
* គណនាចំណេញ/ខាតតាមទីតាំង
* ពិនិត្យការជួញដូរដែលបិទ
* ត្រងតាមម៉ោងបើក
* ទាញតាមទំព័របានពេលទិន្នន័យច្រើន

---

## 📚 មេរៀន

ចង់បានការពន្យល់ម្តងមួយបន្ទាត់ ជាមួយឧទាហរណ៍ មើល៖
**-> [positions_history - របៀបដំណើរការ](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## ហត្ថលេខាវិធី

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

**សារស្នើ៖**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**សារឆ្លើយ៖**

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

## 🔽 ប៉ារ៉ាម៉ែត្របញ្ចូល

| ប៉ារ៉ាម៉ែត្រ | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `sort_type` | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, ចាំបាច់) | របៀបតម្រៀបទីតាំង |
| `open_from` | `datetime` (ស្រេចចិត្ត) | ចាប់ផ្តើមតម្រងម៉ោងបើក (UTC) |
| `open_to` | `datetime` (ស្រេចចិត្ត) | បញ្ចប់តម្រងម៉ោងបើក (UTC) |
| `page` | `int` (ស្រេចចិត្ត) | លេខទំព័រពេលទាញតាមទំព័រ (លំនាំដើម 0) |
| `size` | `int` (ស្រេចចិត្ត) | ចំនួនក្នុងមួយទំព័រ (លំនាំដើម 0 = ទាំងអស់) |
| `deadline` | `datetime` (ស្រេចចិត្ត) | deadline សម្រាប់ការហៅ gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (ស្រេចចិត្ត) | event សម្រាប់បោះបង់ប្រតិបត្តិការ |

**របៀបប្រើ៖**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Get positions opened in last 7 days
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

## ⬆️ លទ្ធផល - `PositionsHistoryData`

| វាល | ប្រភេទ | ប្រភេទ Python | ការពិពណ៌នា |
| --- | --- | --- | --- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]` | បញ្ជីកំណត់ត្រាទីតាំងកន្លងមក |
| `total_count` | `int32` | `int` | ចំនួនទីតាំងដែលត្រូវគ្នាសរុបគ្រប់ទំព័រ |
| `next_page_token` | `string` | `str` | ទស្សន៍ទ្រង់ទំព័របន្ទាប់ (ទទេបើជាទំព័រចុងក្រោយ) |

**PositionHistoryInfo នីមួយៗមាន៖**

| វាល | ប្រភេទ | ការពិពណ៌នា |
| --- | --- | --- |
| `index` | `int32` | លេខសន្ទស្សន៍ក្នុងលទ្ធផល |
| `position_ticket` | `uint64` | លេខ ticket ទីតាំង |
| `order_type` | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | ប្រភេទ order (BUY, SELL ។ល។) |
| `open_time` | `Timestamp` | ម៉ោងបើកទីតាំង (ម៉ោងម៉ាស៊ីនមេ) |
| `open_time_utc` | `Timestamp` | ម៉ោងបើកទីតាំង (UTC) |
| `close_time` | `Timestamp` | ម៉ោងបិទទីតាំង (ម៉ោងម៉ាស៊ីនមេ) |
| `close_time_utc` | `Timestamp` | ម៉ោងបិទទីតាំង (UTC) |
| `volume` | `double` | បរិមាណទីតាំងជា lot |
| `open_price` | `double` | តម្លៃបើក |
| `close_price` | `double` | តម្លៃបិទ |
| `stop_loss` | `double` | កម្រិត stop loss |
| `take_profit` | `double` | កម្រិត take profit |
| `market_value` | `double` | តម្លៃទីផ្សារ |
| `commission` | `double` | commission ដែលគិត |
| `fee` | `double` | កម្រៃបន្ថែម |
| `profit` | `double` | ចំណេញ/ខាតទីតាំង |
| `swap` | `double` | swap (rollover) |
| `comment` | `string` | មតិ |
| `symbol` | `string` | ឈ្មោះ symbol |
| `magic` | `int64` | លេខ magic (លេខសម្គាល់ EA) |

---

## 🧱 enum ពាក់ព័ន្ធ (ពី proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `AH_POSITION_OPEN_TIME_ASC` | 0 | តម្រៀបតាមម៉ោងបើក ឡើង |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | តម្រៀបតាមម៉ោងបើក ចុះ |
| `AH_POSITION_TICKET_ASC` | 2 | តម្រៀបតាមលេខ ticket ឡើង |
| `AH_POSITION_TICKET_DESC` | 3 | តម្រៀបតាមលេខ ticket ចុះ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

កំណត់ក្នុង `mt5-term-api-account-helper.proto`។ ប្រើក្នុង `PositionHistoryInfo` ដើម្បីបង្ហាញប្រភេទ order។

| ថេរ | តម្លៃ | ការពិពណ៌នា |
| --- | --- | --- |
| `AH_ORDER_TYPE_BUY` | 0 | order Buy ទីផ្សារ |
| `AH_ORDER_TYPE_SELL` | 1 | order Sell ទីផ្សារ |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | order រង់ចាំ Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | order រង់ចាំ Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | order រង់ចាំ Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | order រង់ចាំ Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | order រង់ចាំ Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | order រង់ចាំ Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | បិទដោយទីតាំងផ្ទុយ |

**របៀបប្រើ៖**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filter buy positions
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy position: {pos.position_ticket}")
```

---

## 🧩 កំណត់សម្គាល់ និងគន្លឹះ

* **ត្រងតាមម៉ោងបើក៖** `open_from` និង `open_to` ត្រងទីតាំងតាមពេលដែលបើក មិនមែនពេលបិទ។
* **ទាញតាមទំព័រ៖** ប្រើ `page` និង `size` ពេលទិន្នន័យច្រើន។ ដាក់ `size=0` ដើម្បីយកលទ្ធផលទាំងអស់។
* **ភ្ជាប់ឡើងវិញដោយស្វ័យប្រវត្តិ៖** មានការការពារកំហុស gRPC បណ្តោះអាសន្ន។
* **ត្រូវភ្ជាប់សិន៖** ហៅ `connect_by_host_port()` ឬ `connect_by_server_name()` សិន។
* **ហៅស្របគ្នាបាន៖** ហៅស្របគ្នាពី task asyncio ច្រើនបានដោយសុវត្ថិភាព។
* **ការគ្រប់គ្រង UUID៖** ម៉ាស៊ីនមេបង្កើត UUID របស់ terminal ដោយស្វ័យប្រវត្តិ បើអ្នកមិនដាក់។ បើចង់គ្រប់គ្រងផ្ទាល់ (ឧទាហរណ៍ក្នុងករណី streaming) ដាក់ `id_=uuid4()` ពេលបង្កើត។

---

## 🔗 ឧទាហរណ៍

### ឧទាហរណ៍ 1៖ យកទីតាំងបិទ 30 ថ្ងៃចុងក្រោយ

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
        # Last 30 days
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Closed positions: {len(data.history_positions)}")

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

### ឧទាហរណ៍ 2៖ គណនាចំណេញសរុបពីទីតាំងបិទ

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculate total profit from closed positions"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Get all
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Closed positions statistics:")
    print(f"  Total positions: {len(data.history_positions)}")
    print(f"  Gross profit: ${total_profit:+.2f}")
    print(f"  Commission: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  Net profit: ${net_profit:+.2f}")

    return net_profit

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### ឧទាហរណ៍ 3៖ វិភាគអត្រាឈ្នះ

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyze closed positions performance"""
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

    print(f"\nPosition Analysis:")
    print(f"  Total: {total}")
    print(f"  Wins: {wins} ({win_rate:.1f}%)")
    print(f"  Losses: {losses}")
    print(f"  Avg Win: ${avg_win:.2f}")
    print(f"  Avg Loss: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### ឧទាហរណ៍ 4៖ យកទីតាំងល្អបំផុត និងអាក្រក់បំផុត

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Get best and worst performing positions"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Sort by profit
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nBest {limit} positions:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nWorst {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### ឧទាហរណ៍ 5៖ យកទីតាំងតាម symbol

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Get closed positions for specific symbol"""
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

    print(f"\n{symbol} closed positions: {len(symbol_positions)}")
    print(f"Total profit: ${total_profit:+.2f}")

    return symbol_positions

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### ឧទាហរណ៍ 6៖ នាំចេញទៅ CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Export closed positions to CSV"""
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

    print(f"[OK] Exported {len(data.history_positions)} positions to {filename}")

# Usage:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## លំនាំប្រើញឹកញាប់

### គណនាចំណេញប្រចាំថ្ងៃ

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculate profit per day from closed positions"""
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

### យកទីតាំងជាមួយការទាញតាមទំព័រ

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Get all positions using pagination"""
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

## 📚 មើលផងដែរ

* [order_history](./order_history.md) - យក order និង deal កន្លងមក
* [opened_orders](./opened_orders.md) - យកទីតាំងដែលកំពុងបើក
* [positions_total](./positions_total.md) - យកចំនួនទីតាំងបើក
