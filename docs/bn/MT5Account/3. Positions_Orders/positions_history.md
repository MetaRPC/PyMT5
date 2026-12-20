# অতীতে বন্ধ হওয়া পজিশনের তথ্য পাওয়া

> **Request:** sorting এবং pagination সাপোর্টসহ নির্দিষ্ট সময়সীমার মধ্যে অতীতে বন্ধ হওয়া পজিশনের তথ্য পাওয়া।

**API সম্পর্কিত তথ্য:**

* **নিম্ন-স্তরের API:** `MT5Account.positions_history(...)` (`package/MetaRpcMT5/mt5_account.py`-এ সংজ্ঞায়িত)
* **gRPC সার্ভিস:** `mt5_term_api.AccountHelper`
* **Proto ডেফিনিশন:** `PositionsHistory` (`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত)
* **এই মেথডের enum:** 2টি enum এবং মোট 13টি constant (1টি ইনপুট, 1টি আউটপুট)

### RPC

* **সার্ভিস:** `mt5_term_api.AccountHelper`
* **মেথড:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **নিম্ন-স্তরের ক্লায়েন্ট (জেনারেট করা):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 শুধু প্রয়োজনীয় তথ্য

* **এটি কী।** পজিশন খোলার সময়সীমা অনুযায়ী ফিল্টার করা অতীতে বন্ধ হওয়া পজিশনের তথ্য পাওয়া।
* **কেন এটি প্রয়োজন।** ট্রেডিং পারফরম্যান্স বিশ্লেষণ এবং বন্ধ হওয়া পজিশনের পরিসংখ্যান গণনা করার জন্য।
* **কখন ব্যবহার করবেন।** বন্ধ হওয়া পজিশনের জন্য এটি ব্যবহার করুন। অর্ডার/ডিলের ইতিহাসের জন্য `order_history()` ব্যবহার করুন।

---

## 🎯 উদ্দেশ্য

অতীতে বন্ধ হওয়া পজিশনের তথ্য পাওয়ার জন্য এটি ব্যবহার করুন:

* নির্দিষ্ট তারিখের সীমার মধ্যে বন্ধ হওয়া পজিশন পাওয়া
* পজিশনের পারফরম্যান্স বিশ্লেষণ করা
* পজিশন অনুযায়ী লাভ/ক্ষতি গণনা করা
* বন্ধ হওয়া ট্রেড পর্যালোচনা করা
* খোলার সময় অনুযায়ী ফিল্টার করা
* বড় dataset-এর জন্য pagination সাপোর্ট

---

## 📚 টিউটোরিয়াল

উদাহরণসহ প্রতিটি লাইনের বিস্তারিত ব্যাখ্যার জন্য দেখুন:

**-> [positions_history - এটি কীভাবে কাজ করে](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## মেথড সিগনেচার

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

**Request মেসেজ:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Reply মেসেজ:**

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

## 🔽 ইনপুট

| প্যারামিটার | টাইপ | বিবরণ |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type` | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, আবশ্যক) | পজিশন সাজানোর মোড |
| `open_from` | `datetime` (ঐচ্ছিক) | পজিশন খোলার সময়ের ফিল্টারের শুরু (UTC) |
| `open_to` | `datetime` (ঐচ্ছিক) | পজিশন খোলার সময়ের ফিল্টারের শেষ (UTC) |
| `page` | `int` (ঐচ্ছিক) | pagination-এর জন্য পেজ নম্বর (ডিফল্ট 0) |
| `size` | `int` (ঐচ্ছিক) | প্রতি পেজে আইটেমের সংখ্যা (ডিফল্ট 0 = সব) |
| `deadline` | `datetime` (ঐচ্ছিক) | gRPC কলের সময়সীমা (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ঐচ্ছিক) | অপারেশন বাতিল করার জন্য ইভেন্ট |

**ব্যবহার:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# গত 7 দিনে খোলা পজিশনগুলো পান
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

## ⬆️ আউটপুট - `PositionsHistoryData`

| ফিল্ড | টাইপ | Python টাইপ | বিবরণ |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]` | ঐতিহাসিক পজিশনের রেকর্ডের তালিকা |
| `total_count` | `int32` | `int` | সব পেজে ফিল্টারের সঙ্গে মিলে যাওয়া পজিশনের মোট সংখ্যা |
| `next_page_token` | `string` | `str` | পরবর্তী পেজের জন্য cursor (শেষ পেজ হলে খালি) |

**প্রতিটি PositionHistoryInfo-তে রয়েছে:**

| ফিল্ড | টাইপ | বিবরণ |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index` | `int32` | ফলাফলের set-এ index |
| `position_ticket` | `uint64` | পজিশনের Ticket ID |
| `order_type` | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | অর্ডারের ধরন (BUY, SELL ইত্যাদি) |
| `open_time` | `Timestamp` | পজিশন খোলার সময় (সার্ভারের সময়) |
| `open_time_utc` | `Timestamp` | পজিশন খোলার সময় (UTC) |
| `close_time` | `Timestamp` | পজিশন বন্ধ হওয়ার সময় (সার্ভারের সময়) |
| `close_time_utc` | `Timestamp` | পজিশন বন্ধ হওয়ার সময় (UTC) |
| `volume` | `double` | লটে পজিশনের ভলিউম |
| `open_price` | `double` | ওপেন মূল্য |
| `close_price` | `double` | ক্লোজ মূল্য |
| `stop_loss` | `double` | Stop Loss লেভেল |
| `take_profit` | `double` | Take Profit লেভেল |
| `market_value` | `double` | মার্কেট মূল্য |
| `commission` | `double` | ধার্য করা কমিশন |
| `fee` | `double` | অতিরিক্ত ফি |
| `profit` | `double` | পজিশনের লাভ/ক্ষতি |
| `swap` | `double` | Swap (rollover) |
| `comment` | `string` | মন্তব্য |
| `symbol` | `string` | সিম্বলের নাম |
| `magic` | `int64` | Magic number (EA identifier) |

---

## 🧱 সংশ্লিষ্ট enum (proto থেকে)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | খোলার সময় অনুযায়ী ঊর্ধ্বক্রমে সাজানো |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | খোলার সময় অনুযায়ী নিম্নক্রমে সাজানো |
| `AH_POSITION_TICKET_ASC` | 2 | Ticket ID অনুযায়ী ঊর্ধ্বক্রমে সাজানো |
| `AH_POSITION_TICKET_DESC` | 3 | Ticket ID অনুযায়ী নিম্নক্রমে সাজানো |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto`-এ সংজ্ঞায়িত। অর্ডারের ধরন নির্দেশ করতে `PositionHistoryInfo`-তে ব্যবহৃত হয়।

| Constant | মান | বিবরণ |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | MARKET BUY অর্ডার |
| `AH_ORDER_TYPE_SELL` | 1 | MARKET SELL অর্ডার |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | BUY LIMIT পেন্ডিং অর্ডার |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | SELL LIMIT পেন্ডিং অর্ডার |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | BUY STOP পেন্ডিং অর্ডার |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | SELL STOP পেন্ডিং অর্ডার |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | BUY STOP LIMIT পেন্ডিং অর্ডার |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | SELL STOP LIMIT পেন্ডিং অর্ডার |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | বিপরীত পজিশনের মাধ্যমে বন্ধ করা |

**ব্যবহার:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY পজিশন ফিল্টার করুন
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"BUY পজিশন: {pos.position_ticket}")
```

---

## 🧩 নোট ও পরামর্শ

* **খোলার সময় অনুযায়ী ফিল্টার:** `open_from` এবং `open_to` পজিশন কখন খোলা হয়েছিল তার ভিত্তিতে ফিল্টার করে, কখন বন্ধ হয়েছিল তার ভিত্তিতে নয়।
* **Pagination:** বড় dataset-এর জন্য `page` এবং `size` ব্যবহার করুন। সব ফলাফল পেতে `size=0` সেট করুন।
* **স্বয়ংক্রিয় পুনঃসংযোগ:** সাময়িক gRPC error-এর বিরুদ্ধে বিল্ট-ইন সুরক্ষা রয়েছে।
* **সংযোগ আবশ্যক:** প্রথমে `connect_by_host_port()` অথবা `connect_by_server_name()` কল করুন।
* **Thread safety:** একাধিক asyncio task থেকে একই সময়ে নিরাপদে কল করা যায়।
* **UUID handling:** টার্মিনাল instance-এর UUID প্রদান করা না হলে সার্ভার স্বয়ংক্রিয়ভাবে সেটি জেনারেট করে। সরাসরি নিয়ন্ত্রণের জন্য (যেমন, স্ট্রিমিং পরিস্থিতিতে), constructor-এ `id_=uuid4()` পাস করুন।

---

## 🔗 ব্যবহারের উদাহরণ

### 1) গত 30 দিনের বন্ধ হওয়া পজিশন পান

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
        # গত 30 দিন
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"বন্ধ হওয়া পজিশন: {len(data.history_positions)}")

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

### 2) বন্ধ হওয়া পজিশনের মোট লাভ গণনা করুন

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """বন্ধ হওয়া পজিশনের মোট লাভ গণনা করুন"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # সব পজিশন পান
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"বন্ধ হওয়া পজিশনের পরিসংখ্যান:")
    print(f"  মোট পজিশন: {len(data.history_positions)}")
    print(f"  মোট লাভ: ${total_profit:+.2f}")
    print(f"  কমিশন: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  নিট লাভ: ${net_profit:+.2f}")

    return net_profit

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Win rate বিশ্লেষণ করুন

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """বন্ধ হওয়া পজিশনের পারফরম্যান্স বিশ্লেষণ করুন"""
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

    print(f"\nপজিশন বিশ্লেষণ:")
    print(f"  মোট: {total}")
    print(f"  লাভজনক পজিশন: {wins} ({win_rate:.1f}%)")
    print(f"  ক্ষতিগ্রস্ত পজিশন: {losses}")
    print(f"  গড় লাভ: ${avg_win:.2f}")
    print(f"  গড় ক্ষতি: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) সেরা ও সবচেয়ে খারাপ পজিশন পান

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """সেরা ও সবচেয়ে খারাপ পারফরম্যান্সের পজিশনগুলো পান"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # লাভ অনুযায়ী sort করুন
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nসেরা {limit}টি পজিশন:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nসবচেয়ে খারাপ {limit}টি পজিশন:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) সিম্বল অনুযায়ী পজিশন পান

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """নির্দিষ্ট সিম্বলের বন্ধ হওয়া পজিশন পান"""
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

    print(f"\n{symbol}-এর বন্ধ হওয়া পজিশন: {len(symbol_positions)}")
    print(f"মোট লাভ: ${total_profit:+.2f}")

    return symbol_positions

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV-তে export করুন

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """বন্ধ হওয়া পজিশন CSV-তে export করুন"""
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

    print(f"[OK] {len(data.history_positions)}টি পজিশন export করা হয়েছে {filename}-এ")

# ব্যবহার:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## প্রচলিত Pattern

### দৈনিক লাভ গণনা করা

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """বন্ধ হওয়া পজিশন থেকে প্রতিদিনের লাভ গণনা করুন"""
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

### Pagination সহ পজিশন পাওয়া

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Pagination ব্যবহার করে সব পজিশন পান"""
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

## 📚 আরও দেখুন

* [order_history](./order_history.md) - ঐতিহাসিক অর্ডার ও ডিলের তথ্য পান
* [opened_orders](./opened_orders.md) - বর্তমানে খোলা পজিশনের তথ্য পান
* [positions_total](./positions_total.md) - খোলা পজিশনের সংখ্যা পান
