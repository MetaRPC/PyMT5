# बंद Positions का इतिहास प्राप्त करें

> **Request:** sorting और pagination support के साथ समय-सीमा के भीतर बंद positions का history प्राप्त करें।

**API जानकारी:**

* **Low-level API:** `MT5Account.positions_history(...)` (`package/MetaRpcMT5/mt5_account.py` में परिभाषित)
* **gRPC सेवा:** `mt5_term_api.AccountHelper`
* **Proto परिभाषा:** `PositionsHistory` (defined in `mt5-term-api-account-helper.proto`)
* **इस method में enums:** 2 enums और कुल 13 constants (1 input, 1 output)

### RPC

* **सेवा:** `mt5_term_api.AccountHelper`
* **विधि:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **जनरेट किया गया Low-level client:** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 ज़रूरी बातें

* **यह क्या करता है।** खुलने के समय की सीमा के आधार पर पुराने बंद positions देता है।
* **इसकी ज़रूरत क्यों पड़ती है।** trading performance का विश्लेषण करने और बंद positions के आँकड़े निकालने के लिए।
* **कब इस्तेमाल करें।** बंद positions के लिए इसे इस्तेमाल करें। orders/deals के history के लिए `order_history()` चुनें।

---

## 🎯 उद्देश्य

पुरानी बंद positions पाने के लिए इसका उपयोग करें:

* दी गई तारीख़ों के बीच बंद हुई positions प्राप्त करें।
* positions के प्रदर्शन का विश्लेषण करें।
* हर position का profit/loss निकालें।
* बंद trades की समीक्षा करें।
* खुलने के समय के आधार पर filter करें।
* बड़े data के लिए pagination का उपयोग करें।

---

## 📚 ट्यूटोरियल

हर पंक्ति की विस्तृत व्याख्या और उदाहरणों के लिए देखें:
**-> [positions_history - यह कैसे काम करता है](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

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

**Request message:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Reply message:**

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

## 🔽 इनपुट

| पैरामीटर       | प्रकार                                        | विवरण                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, required) | positions को sort करने का तरीका                 |
| `open_from`     | `datetime` (optional)                       | खुलने के समय की filter सीमा की शुरुआत (UTC)                      |
| `open_to`       | `datetime` (optional)                       | खुलने के समय की filter सीमा का अंत (UTC)                        |
| `page`          | `int` (optional)                            | pagination में page number (default 0)               |
| `size`          | `int` (optional)                            | हर page पर items (default 0 = सभी)                     |
| `deadline`      | `datetime` (optional)                       | gRPC call की समय-सीमा (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (optional)             | operation रद्द करने के लिए event                        |

**उदाहरण:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# प्राप्त करें: positions opened in last 7 days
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

## ⬆️ आउटपुट - `PositionsHistoryData`

| फ़ील्ड               | प्रकार                           | Python प्रकार                  | विवरण                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | पुराने position records की सूची      |
| `total_count`       | `int32`                        | `int`                        | सभी pages में मेल खाती positions की कुल संख्या |
| `next_page_token`   | `string`                       | `str`                        | अगले page का cursor (आखिरी page पर खाली) |

**हर PositionHistoryInfo में ये शामिल हैं:**

| फ़ील्ड              | प्रकार               | विवरण                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | परिणामों में index                              |
| `position_ticket`  | `uint64`           | position ticket ID                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | order का type (BUY, SELL आदि)          |
| `open_time`        | `Timestamp`        | position खुलने का समय (server time)                     |
| `open_time_utc`    | `Timestamp`        | position खुलने का समय (UTC)                             |
| `close_time`       | `Timestamp`        | position बंद होने का समय (server time)                    |
| `close_time_utc`   | `Timestamp`        | position बंद होने का समय (UTC)                            |
| `volume`           | `double`           | lots में position का volume                              |
| `open_price`       | `double`           | खुलने की कीमत                                           |
| `close_price`      | `double`           | बंद होने की कीमत                                          |
| `stop_loss`        | `double`           | Stop Loss का स्तर                                      |
| `take_profit`      | `double`           | Take Profit का स्तर                                    |
| `market_value`     | `double`           | market value                                         |
| `commission`       | `double`           | लागू commission                                   |
| `fee`              | `double`           | अतिरिक्त fees                                      |
| `profit`           | `double`           | position का profit/loss                                 |
| `swap`             | `double`           | swap (rollover)                                      |
| `comment`          | `string`           | comment                                              |
| `symbol`           | `string`           | symbol का नाम                                          |
| `magic`            | `int64`            | magic number (EA identifier)                         |

---

## 🧱 संबंधित enum (proto से)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | खुलने के समय के आरोही क्रम में sort करें |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | खुलने के समय के घटते क्रम में |
| `AH_POSITION_TICKET_ASC` | 2 | ticket ID के बढ़ते क्रम में |
| `AH_POSITION_TICKET_DESC` | 3 | ticket ID के घटते क्रम में |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto` में परिभाषित। `PositionHistoryInfo` में order type बताने के लिए इस्तेमाल होता है।

| Constant | Value | विवरण |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | BUY market order |
| `AH_ORDER_TYPE_SELL` | 1 | SELL market order |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | BUY Limit pending order |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | SELL Limit pending order |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | BUY Stop pending order |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | SELL Stop pending order |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY Stop Limit pending order |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL Stop Limit pending order |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | opposite position से बंद करने का order |

**उदाहरण:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY positions filter करें
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"BUY position: {pos.position_ticket}")
```

---

## 🧩 ध्यान रखने योग्य बातें और सुझाव

* **खुलने के समय से filter करें:** `open_from` और `open_to` positions को खुलने के समय के आधार पर filter करते हैं, बंद होने के समय से नहीं।
* **Pagination:** बड़े data के लिए `page` और `size` इस्तेमाल करें। सभी results पाने के लिए `size=0` रखें।
* **Automatic reconnection:** अस्थायी gRPC errors से बचने के लिए built-in सुरक्षा।
* **Connection required:** पहले `connect_by_host_port()` या `connect_by_server_name()` call करें।
* **Thread safety:** कई asyncio tasks से एक साथ call करना सुरक्षित है।
* **UUID handling:** UUID न देने पर server terminal instance के लिए UUID अपने-आप बनाता है। इसे खुद तय करने के लिए (जैसे streaming में), constructor को `id_=uuid4()` दें।

---

## 🔗 इस्तेमाल के उदाहरण

### 1) पिछले 30 दिनों में बंद हुई positions प्राप्त करें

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
        # पिछले 30 दिन
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"बंद positions: {len(data.history_positions)}")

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

### 2) बंद positions से कुल profit की गणना करें

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """बंद positions से कुल profit निकालें।"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # प्राप्त करें: all
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"बंद positions के आँकड़े:")
    print(f"  कुल positions: {len(data.history_positions)}")
    print(f"  कुल profit: ${total_profit:+.2f}")
    print(f"  commission: ${total_commission:.2f}")
    print(f"  swap: ${total_swap:+.2f}")
    print(f"  शुद्ध profit: ${net_profit:+.2f}")

    return net_profit

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) जीत की दर का विश्लेषण करें

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """बंद positions के प्रदर्शन का विश्लेषण करें।"""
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

    print(f"\npositions का विश्लेषण:")
    print(f"  कुल: {total}")
    print(f"  जीत: {wins} ({win_rate:.1f}%)")
    print(f"  नुकसान: {losses}")
    print(f"  औसत जीत: ${avg_win:.2f}")
    print(f"  औसत नुकसान: ${avg_loss:.2f}")
    print(f"  profit factor: {result['profit_factor']:.2f}")

    return result

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) सबसे अच्छे और खराब positions प्राप्त करें

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """सबसे अच्छा और सबसे खराब प्रदर्शन करने वाली positions प्राप्त करें।"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # profit के आधार पर sort करें
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nसबसे अच्छे {limit} positions:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nसबसे खराब {limit} positions:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) symbol के आधार पर positions प्राप्त करें

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """किसी खास symbol की बंद positions प्राप्त करें।"""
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

    print(f"\n{symbol} बंद positions: {len(symbol_positions)}")
    print(f"कुल profit: ${total_profit:+.2f}")

    return symbol_positions

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV में export करें

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """बंद positions को CSV में export करें।"""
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

    print(f"[OK] export हो गए: {len(data.history_positions)} positions to {filename}")

# इस्तेमाल:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## आम इस्तेमाल के तरीके

### गणना करें: daily profit

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """बंद positions से हर दिन का profit निकालें।"""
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

### प्राप्त करें: positions with pagination

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """pagination का उपयोग करके सभी positions प्राप्त करें।"""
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

## 📚 यह भी देखें

* [order_history](./order_history.md) - पुराने orders और deals का history प्राप्त करें
* [opened_orders](./opened_orders.md) - मौजूदा खुली positions प्राप्त करें
* [positions_total](./positions_total.md) - खुली positions की संख्या प्राप्त करें
