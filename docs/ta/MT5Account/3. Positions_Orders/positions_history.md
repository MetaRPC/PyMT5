# மூடப்பட்ட position-களின் வரலாற்றைப் பெறுதல்

> கொடுத்த கால இடைவெளியில் மூடப்பட்ட வர்த்தக நிலைகளை வரிசைப்படுத்திப் பக்கம் பக்கமாகப் பெறலாம்.

**API தகவல்:**

* **கீழ்நிலை API:** `MT5Account.positions_history(...)` (`package/MetaRpcMT5/mt5_account.py`-இல் வரையறுக்கப்பட்டுள்ளது)
* **gRPC சேவை:** `mt5_term_api.AccountHelper`
* **Proto வரையறை:** `PositionsHistory` (`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது)
* **இந்த method-இல் enum-கள்:** மொத்தம் 13 constant-களைக் கொண்ட 2 enum-கள் (1 input, 1 output)

### RPC

* **Service:** `mt5_term_api.AccountHelper`
* **Method:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **உருவாக்கப்பட்ட Low-level client:** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 சுருக்கமாக

* **இது என்ன?** மூடப்பட்ட வர்த்தக நிலைகளின் வரலாற்றை, அவை திறக்கப்பட்ட நேரத்தின் அடிப்படையில் வடிகட்டி வழங்குகிறது.
* **எதற்கு?** trading செயல்திறனைப் பகுப்பாய்வு செய்து, மூடப்பட்ட position-களுக்கான புள்ளிவிவரங்களைக் கணக்கிட.
* **எப்போது?** மூடப்பட்ட position-களுக்கு இதைப் பயன்படுத்தவும். order/deal வரலாற்றுக்கு `order_history()`-ஐப் பயன்படுத்தவும்.

---

## 🎯 நோக்கம்

மூடப்பட்ட position-களின் வரலாற்றைப் பெற இதைப் பயன்படுத்தவும்:

* குறிப்பிட்ட தேதிக் காலத்திலுள்ள மூடப்பட்ட position-களைப் பெறுதல்
* position செயல்திறனைப் பகுப்பாய்வு செய்தல்
* position அடிப்படையில் லாபம்/நஷ்டத்தைக் கணக்கிடுதல்
* மூடப்பட்ட trade-களை ஆய்வு செய்தல்
* திறந்த நேரத்தின் அடிப்படையில் filter செய்தல்
* பெரிய data தொகுப்புகளுக்கான pagination ஆதரவு

---

## 📚 வழிகாட்டி

ஒவ்வொரு வரியும் எடுத்துக்காட்டுகளுடன் விளக்கப்பட்டுள்ள வழிகாட்டியைப் பார்க்கவும்:
**-> [positions_history  - செயல்படும் விதம்](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## செயல்முறையின் கையொப்பம்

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

## 🔽 உள்ளீடு

| அளவுரு       | வகை                                        | விளக்கம்                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, required) | position-களை வரிசைப்படுத்தும் முறை                 |
| `open_from`     | `datetime` (optional)                       | திறந்த நேர filter-இன் தொடக்கம் (UTC)                      |
| `open_to`       | `datetime` (optional)                       | திறந்த நேர filter-இன் முடிவு (UTC)                        |
| `page`          | `int` (optional)                            | pagination-க்கான பக்க எண் (இயல்புநிலை 0)               |
| `size`          | `int` (optional)                            | ஒரு பக்கத்திற்கான உருப்படிகள் (இயல்புநிலை 0 = அனைத்தும்)                     |
| `deadline`      | `datetime` (optional)                       | gRPC call-க்கான deadline (UTC datetime)            |
| `cancellation_event` | `asyncio.Event` (optional)             | செயல்பாட்டை ரத்து செய்யும் நிகழ்வு                        |

**பயன்பாடு:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# கடந்த 7 நாட்களில் திறக்கப்பட்ட position-களைப் பெறுதல்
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

## ⬆️ வெளியீடு - `PositionsHistoryData`

| புலம்               | வகை                           | Python வகை                  | விளக்கம்                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | பழைய position பதிவுகளின் பட்டியல்      |
| `total_count`       | `int32`                        | `int`                        | அனைத்து பக்கங்களிலும் பொருந்தும் position-களின் மொத்த எண்ணிக்கை |
| `next_page_token`   | `string`                       | `str`                        | அடுத்த பக்கத்திற்கான cursor (கடைசிப் பக்கம் என்றால் காலியாக இருக்கும்) |

**ஒவ்வொரு PositionHistoryInfo-விலும் உள்ளவை:**

| புலம்              | வகை               | விளக்கம்                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | முடிவுத் தொகுப்பில் உள்ள index                              |
| `position_ticket`  | `uint64`           | வர்த்தக நிலையின் ticket ID                                   |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | order வகை (BUY, SELL போன்றவை)          |
| `open_time`        | `Timestamp`        | position திறக்கப்பட்ட நேரம் (server நேரம்)                     |
| `open_time_utc`    | `Timestamp`        | position திறக்கப்பட்ட நேரம் (UTC)                             |
| `close_time`       | `Timestamp`        | position மூடப்பட்ட நேரம் (server நேரம்)                    |
| `close_time_utc`   | `Timestamp`        | position மூடப்பட்ட நேரம் (UTC)                            |
| `volume`           | `double`           | position volume (lot-களில்)                              |
| `open_price`       | `double`           | திறந்த விலை                                           |
| `close_price`      | `double`           | மூடிய விலை                                          |
| `stop_loss`        | `double`           | Stop loss நிலை                                      |
| `take_profit`      | `double`           | Take profit நிலை                                    |
| `market_value`     | `double`           | சந்தை மதிப்பு                                         |
| `commission`       | `double`           | வசூலிக்கப்பட்ட தரகுக் கட்டணம்                                   |
| `fee`              | `double`           | கூடுதல் கட்டணம்s                                      |
| `profit`           | `double`           | position லாபம்/நஷ்டம்                                 |
| `swap`             | `double`           | நாளைத் தாண்டி நிலையை வைத்திருப்பதற்கான swap                                      |
| `comment`          | `string`           | குறிப்பு                                              |
| `symbol`           | `string`           | வர்த்தகக் குறியீட்டின் பெயர்                                          |
| `magic`            | `int64`            | magic number (EA அடையாளம்)                         |

---

## 🧱 தொடர்புடைய enum-கள் (proto-விலிருந்து)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | திறந்த நேரத்தின் ஏறுவரிசையில் வரிசைப்படுத்து |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | திறந்த நேரத்தின் இறங்குவரிசையில் வரிசைப்படுத்து |
| `AH_POSITION_TICKET_ASC` | 2 | ticket ID-ஐ ஏறுவரிசையில் வரிசைப்படுத்து |
| `AH_POSITION_TICKET_DESC` | 3 | ticket ID-ஐ இறங்குவரிசையில் வரிசைப்படுத்து |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto`-இல் வரையறுக்கப்பட்டுள்ளது. `PositionHistoryInfo`-இல் order வகையைக் குறிக்கப் பயன்படுகிறது.

| Constant | மதிப்பு | விளக்கம் |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | சந்தை விலையில் வாங்கும் ஆர்டர் (BUY) |
| `AH_ORDER_TYPE_SELL` | 1 | சந்தை விலையில் விற்கும் ஆர்டர் (SELL) |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | நிலுவையில் உள்ள BUY LIMIT ஆர்டர் |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | நிலுவையில் உள்ள SELL LIMIT ஆர்டர் |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | நிலுவையில் உள்ள BUY STOP ஆர்டர் |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | நிலுவையில் உள்ள SELL STOP ஆர்டர் |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | நிலுவையில் உள்ள BUY STOP LIMIT ஆர்டர் |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | நிலுவையில் உள்ள SELL STOP LIMIT ஆர்டர் |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | எதிர் position-ஐ close செய்தல் |

**பயன்பாடு:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY position-களை வடிகட்டுதல்
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"BUY position: {pos.position_ticket}")
```

---

## 🧩 குறிப்புகள் மற்றும் ஆலோசனைகள்

* **திறந்த நேரத்தின் அடிப்படையிலான filter:** `open_from`, `open_to` ஆகியவை position திறக்கப்பட்ட நேரத்தின் அடிப்படையில் filter செய்கின்றன; மூடப்பட்ட நேரத்தின் அடிப்படையில் அல்ல.
* **Pagination:** பெரிய data தொகுப்புகளுக்கு `page`, `size` பயன்படுத்தவும். எல்லா முடிவுகளையும் பெற `size=0` என அமைக்கவும்.
* **தானாக மீண்டும் இணைதல்:** தற்காலிக gRPC பிழைகளைக் கையாள மீள்இணைப்பு வசதி உள்ளது.
* **இணைப்பு தேவை:** Call `connect_by_host_port()` or `connect_by_server_name()` first.
* **Thread பாதுகாப்பு:** பல asyncio task-களிலிருந்து ஒரே நேரத்தில் பாதுகாப்பாக அழைக்கலாம்.
* **UUID கையாளுதல்:** terminal instance UUID வழங்கப்படாவிட்டால் server தானாக உருவாக்கும். (streaming போன்ற சூழல்களில்) இதைத் தெளிவாகக் கட்டுப்படுத்த constructor-க்கு `id_=uuid4()` அனுப்பவும்.

---

## 🔗 பயன்பாட்டு எடுத்துக்காட்டுகள்

### 1) கடந்த 30 நாட்களில் மூடப்பட்ட position-களைப் பெறுதல்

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
        # கடந்த 30 நாட்கள்
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"மூடப்பட்ட position-கள்: {len(data.history_positions)}")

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

### 2) மூடப்பட்ட position-களின் மொத்த லாபத்தைக் கணக்கிடுதல்

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """மூடப்பட்ட position-களின் மொத்த லாபத்தைக் கணக்கிடுதல்"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # அனைத்தையும் பெறவும்
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"மூடப்பட்ட position-களின் புள்ளிவிவரங்கள்:")
    print(f"  மொத்த position-கள்: {len(data.history_positions)}")
    print(f"  மொத்த லாபம்: ${total_profit:+.2f}")
    print(f"  தரகுக் கட்டணம்: ${total_commission:.2f}")
    print(f"  swap: ${total_swap:+.2f}")
    print(f"  நிகர லாபம்: ${net_profit:+.2f}")

    return net_profit

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) வெற்றி விகிதத்தைப் பகுப்பாய்வு செய்தல்

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """மூடப்பட்ட position-களின் செயல்திறனைப் பகுப்பாய்வு செய்தல்"""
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

    print(f"\nposition பகுப்பாய்வு:")
    print(f"  Total: {total}")
    print(f"  வெற்றிகள்: {wins} ({win_rate:.1f}%)")
    print(f"  நஷ்டங்கள்: {losses}")
    print(f"  சராசரி லாபம்: ${avg_win:.2f}")
    print(f"  சராசரி நஷ்டம்: ${avg_loss:.2f}")
    print(f"  லாப விகிதம்: {result['profit_factor']:.2f}")

    return result

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) சிறந்த மற்றும் மோசமான position-களைப் பெறுதல்

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """சிறந்த மற்றும் மோசமான செயல்திறன் கொண்ட position-களைப் பெறுதல்"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # லாபத்தின் அடிப்படையில் வரிசைப்படுத்துதல்
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nBest {limit} position-கள்:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nWorst {limit} position-கள்:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) symbol அடிப்படையில் position-களைப் பெறுதல்

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """குறிப்பிட்ட symbol-க்கான மூடப்பட்ட position-களைப் பெறுதல்"""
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

    print(f"\n{symbol} closed position-கள்: {len(symbol_positions)}")
    print(f"மொத்த லாபம்: ${total_profit:+.2f}")

    return symbol_positions

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV-ஆக ஏற்றுமதி செய்தல்

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """மூடப்பட்ட position-களை CSV-ஆக ஏற்றுமதி செய்தல்"""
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

    print(f"[OK] Exported {len(data.history_positions)} position-கள் to {filename}")

# பயன்பாடு:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## பொதுவான பயன்பாட்டு முறைகள்

### தினசரி லாபத்தைக் கணக்கிடுதல்

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """மூடப்பட்ட position-களிலிருந்து ஒவ்வொரு நாளுக்குமான லாபத்தைக் கணக்கிடுதல்"""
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

### pagination மூலம் position-களைப் பெறுதல்

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """pagination மூலம் அனைத்து position-களையும் பெறுதல்"""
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

## 📚 மேலும் பார்க்க

* [order_history](./order_history.md) - பழைய order மற்றும் deal-களைப் பெறுதல்
* [opened_orders](./opened_orders.md) - தற்போது திறந்திருக்கும் position-களைப் பெறுதல்
* [positions_total](./positions_total.md) - திறந்த வர்த்தக நிலைகளின் எண்ணிக்கையைப் பெறுதல்
