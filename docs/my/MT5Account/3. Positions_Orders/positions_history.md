# ပိတ်ပြီးသား position မှတ်တမ်း ယူခြင်း

> **တောင်းဆိုမှု:** အချိန် အပိုင်းအခြား ထဲ က ပိတ်ပြီးသား position မှတ်တမ်း၊ စီပုံ နဲ့ စာမျက်နှာ ခွဲ ပါ။

**API အချက်အလက်:**

* **အနိမ့်အဆင့် API:** `MT5Account.positions_history(...)` (`package/MetaRpcMT5/mt5_account.py` မှာ သတ်မှတ်ထားတယ်)
* **gRPC service:** `mt5_term_api.AccountHelper`
* **proto သတ်မှတ်ချက်:** `PositionsHistory` (`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်)
* **ဒီ မက်သဒ် မှာ ပါတဲ့ enum:** enum 2 ခု၊ ကိန်းသေ စုစုပေါင်း 13 (ထည့်သွင်း 1၊ ရလဒ် 1)

### RPC

* **service:** `mt5_term_api.AccountHelper`
* **မက်သဒ်:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **အနိမ့်အဆင့် client (ထုတ်ထားတဲ့):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 အဓိက အချက်

* **ဘာလဲ.** ဖွင့်ချိန် အပိုင်းအခြား နဲ့ စစ်ထားတဲ့ ပိတ်ပြီးသား position မှတ်တမ်း ယူတယ်။
* **ဘာလို့ လိုသလဲ.** အရောင်းအဝယ် ရလဒ် သုံးသပ်ဖို့၊ ပိတ်ပြီးသား position စာရင်းဇယား တွက်ဖို့။
* **ဘယ်အချိန် သုံးမလဲ.** ပိတ်ပြီးသား position အတွက် ဒါကို သုံးပါ။ order/deal မှတ်တမ်း လိုရင် `order_history()` သုံးပါ။

---

## 🎯 ရည်ရွယ်ချက်

ပိတ်ပြီးသား position မှတ်တမ်း ယူဖို့ သုံးပါ:

* ရက်စွဲ အပိုင်းအခြား ထဲ က ပိတ်ပြီးသား position ယူ
* position ရလဒ် သုံးသပ်
* position အလိုက် အမြတ်/အရှုံး တွက်
* ပိတ်ပြီးသား အရောင်းအဝယ် ပြန်ကြည့်
* ဖွင့်ချိန် နဲ့ စစ်
* ဒေတာ များရင် စာမျက်နှာ ခွဲ လို့ရတယ်

---

## 📚 သင်ခန်းစာ

အသေးစိတ် တစ်ကြောင်းချင်း ရှင်းချက် နဲ့ ဥပမာ အတွက်:
**-> [positions_history - ဘယ်လို အလုပ်လုပ်လဲ](../HOW_IT_WORK/3.%20Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## မက်သဒ် လက်မှတ်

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

**တောင်းဆိုမှု စာ:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**ပြန်စာ:**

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

## 🔽 ထည့်သွင်းချက်

| ပါရာမီတာ | အမျိုးအစား | ဖော်ပြချက် |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type` | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, လိုအပ်) | position စီပုံ |
| `open_from` | `datetime` (ထည့်စရာ မလို) | ဖွင့်ချိန် စစ်ချက် အစ (UTC) |
| `open_to` | `datetime` (ထည့်စရာ မလို) | ဖွင့်ချိန် စစ်ချက် အဆုံး (UTC) |
| `page` | `int` (ထည့်စရာ မလို) | စာမျက်နှာ ခွဲ အတွက် စာမျက်နှာ နံပါတ် (မူလ 0) |
| `size` | `int` (ထည့်စရာ မလို) | စာမျက်နှာ တစ်ခု မှာ အရေအတွက် (မူလ 0 = အားလုံး) |
| `deadline` | `datetime` (ထည့်စရာ မလို) | gRPC ခေါ်မှု အတွက် deadline (UTC datetime) |
| `cancellation_event` | `asyncio.Event` (ထည့်စရာ မလို) | လုပ်ဆောင်ချက် ပယ်ဖျက်ဖို့ event |

**သုံးပုံ:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# လွန်ခဲ့တဲ့ ၇ ရက် ထဲ ဖွင့်ထားတဲ့ position ယူ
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

## ⬆️ ရလဒ် - `PositionsHistoryData`

| အကွက် | အမျိုးအစား | Python အမျိုးအစား | ဖော်ပြချက် |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]` | မှတ်တမ်း position မှတ်တမ်း စာရင်း |
| `total_count` | `int32` | `int` | စာမျက်နှာ အားလုံး ပေါင်း ကိုက်ညီတဲ့ position စုစုပေါင်း |
| `next_page_token` | `string` | `str` | နောက် စာမျက်နှာ အတွက် cursor (နောက်ဆုံး ဆိုရင် ဗလာ) |

**PositionHistoryInfo တစ်ခု ချင်း မှာ ပါတာ:**

| အကွက် | အမျိုးအစား | ဖော်ပြချက် |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index` | `int32` | ရလဒ် အစု ထဲ index |
| `position_ticket` | `uint64` | position ticket ID |
| `order_type` | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | order အမျိုးအစား (BUY၊ SELL စသဖြင့်) |
| `open_time` | `Timestamp` | position ဖွင့်ချိန် (server အချိန်) |
| `open_time_utc` | `Timestamp` | position ဖွင့်ချိန် (UTC) |
| `close_time` | `Timestamp` | position ပိတ်ချိန် (server အချိန်) |
| `close_time_utc` | `Timestamp` | position ပိတ်ချိန် (UTC) |
| `volume` | `double` | position ပမာဏ၊ lot နဲ့ |
| `open_price` | `double` | ဖွင့် ဈေး |
| `close_price` | `double` | ပိတ် ဈေး |
| `stop_loss` | `double` | SL အဆင့် |
| `take_profit` | `double` | TP အဆင့် |
| `market_value` | `double` | ဈေးကွက် တန်ဖိုး |
| `commission` | `double` | ကောက်ထားတဲ့ ကော်မရှင် |
| `fee` | `double` | ထပ်တိုး အခကြေး |
| `profit` | `double` | position အမြတ်/အရှုံး |
| `swap` | `double` | swap (rollover) |
| `comment` | `string` | မှတ်ချက် |
| `symbol` | `string` | symbol အမည် |
| `magic` | `int64` | magic နံပါတ် (EA မှတ်ပုံ) |

---

## 🧱 ဆက်စပ် enum (proto က)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | ဖွင့်ချိန် အလိုက် စီ၊ ငယ်ရာ က ကြီးရာ |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | ဖွင့်ချိန် အလိုက် စီ၊ ကြီးရာ က ငယ်ရာ |
| `AH_POSITION_TICKET_ASC` | 2 | ticket ID အလိုက် စီ၊ ငယ်ရာ က ကြီးရာ |
| `AH_POSITION_TICKET_DESC` | 3 | ticket ID အလိုက် စီ၊ ကြီးရာ က ငယ်ရာ |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto` မှာ သတ်မှတ်ထားတယ်။ order အမျိုးအစား ပြဖို့ `PositionHistoryInfo` မှာ သုံးတယ်။

| ကိန်းသေ | တန်ဖိုး | ဖော်ပြချက် |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | ဈေးကွက် BUY order |
| `AH_ORDER_TYPE_SELL` | 1 | ဈေးကွက် SELL order |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | စောင့်နေတဲ့ BUY LIMIT order |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | စောင့်နေတဲ့ SELL LIMIT order |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | စောင့်နေတဲ့ BUY STOP order |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | စောင့်နေတဲ့ SELL STOP order |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | စောင့်နေတဲ့ BUY STOP LIMIT order |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | စောင့်နေတဲ့ SELL STOP LIMIT order |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | ဆန့်ကျင် position နဲ့ ပိတ် |

**Python မှာ သုံးပုံ:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# BUY position တွေ စစ်ထုတ်
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"buy position: {pos.position_ticket}")
```

---

## 🧩 မှတ်ချက် နဲ့ အကြံ

* **ဖွင့်ချိန် နဲ့ စစ်:** `open_from` နဲ့ `open_to` က position ကို ဖွင့်ထားတဲ့ အချိန် နဲ့ စစ်တယ်၊ ပိတ်တဲ့ အချိန် နဲ့ မဟုတ်။
* **စာမျက်နှာ ခွဲ:** ဒေတာ များရင် `page` နဲ့ `size` သုံးပါ။ ရလဒ် အားလုံး လိုရင် `size=0` ထားပါ။
* **အလိုအလျောက် ပြန်ချိတ်:** ခဏတာ gRPC အမှား ကာကွယ်မှု ပါတယ်။
* **ချိတ်ဆက်မှု လိုတယ်:** အရင် `connect_by_host_port()` သို့မဟုတ် `connect_by_server_name()` ခေါ်ပါ။
* **တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်:** asyncio task အများအပြား က တစ်ပြိုင်တည်း ခေါ်လို့ ရတယ်။
* **UUID ကိုင်တွယ်ပုံ:** terminal instance UUID ကို မပေးရင် server က အလိုအလျောက် ထုတ်တယ်။ တိတိ ထိန်းချင်ရင် (ဥပမာ stream သုံးတဲ့ အခြေအနေ) constructor ကို `id_=uuid4()` ပေးပါ။

---

## 🔗 ဥပမာ

### 1) လွန်ခဲ့တဲ့ ရက် 30 က ပိတ်ပြီးသား position ယူခြင်း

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
        # လွန်ခဲ့တဲ့ ရက် 30
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"ပိတ်ပြီးသား position: {len(data.history_positions)}")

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

### 2) ပိတ်ပြီးသား position ကနေ အမြတ် စုစုပေါင်း တွက်ခြင်း

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """ပိတ်ပြီးသား position ကနေ အမြတ် စုစုပေါင်း တွက်တယ်။"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # အားလုံး ယူ
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"ပိတ်ပြီးသား position စာရင်း:")
    print(f"  position စုစုပေါင်း: {len(data.history_positions)}")
    print(f"  စုစုပေါင်း အမြတ်: ${total_profit:+.2f}")
    print(f"  commission: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  အသားတင် အမြတ်: ${net_profit:+.2f}")

    return net_profit

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) အနိုင်နှုန်း သုံးသပ်ခြင်း

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """ပိတ်ပြီးသား position ရဲ့ ရလဒ် ကို သုံးသပ်တယ်။"""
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

    print(f"\nposition သုံးသပ်ချက်:")
    print(f"  စုစုပေါင်း: {total}")
    print(f"  အနိုင်: {wins} ({win_rate:.1f}%)")
    print(f"  အရှုံး: {losses}")
    print(f"  ပျမ်းမျှ အနိုင်: ${avg_win:.2f}")
    print(f"  ပျမ်းမျှ အရှုံး: ${avg_loss:.2f}")
    print(f"  အမြတ် factor: {result['profit_factor']:.2f}")

    return result

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) အကောင်းဆုံး နဲ့ အဆိုးဆုံး position ယူခြင်း

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """အကောင်းဆုံး နဲ့ အဆိုးဆုံး position ယူတယ်။"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # အမြတ် အလိုက် စီ
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nအကောင်းဆုံး {limit} position:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nအဆိုးဆုံး {limit} position:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) symbol အလိုက် position ယူခြင်း

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """ပေးထားတဲ့ symbol ရဲ့ ပိတ်ပြီးသား position ယူတယ်။"""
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

    print(f"\n{symbol} ပိတ်ပြီးသား position: {len(symbol_positions)}")
    print(f"အမြတ် စုစုပေါင်း: ${total_profit:+.2f}")

    return symbol_positions

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) CSV ထုတ်ခြင်း

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """ပိတ်ပြီးသား position တွေ ကို CSV ထုတ်တယ်။"""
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

    print(f"[OK] {len(data.history_positions)} position ကို {filename} ထဲ ထုတ်ပြီး")

# သုံးပုံ:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## အသုံးများတဲ့ ပုံစံ

### နေ့စဉ် အမြတ် တွက်ခြင်း

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """ပိတ်ပြီးသား position ကနေ တစ်ရက် အမြတ် တွက်တယ်။"""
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

### စာမျက်နှာ ခွဲ နဲ့ position ယူခြင်း

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """စာမျက်နှာ ခွဲပြီး position အားလုံး ယူတယ်။"""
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

## 📚 နောက်ထပ် ကြည့်ရန်

* [order_history](./order_history.md) - မှတ်တမ်း order နဲ့ deal ယူခြင်း
* [opened_orders](./opened_orders.md) - လက်ရှိ ဖွင့်ထားတဲ့ position ယူခြင်း
* [positions_total](./positions_total.md) - ဖွင့်ထားတဲ့ position အရေအတွက် ယူခြင်း
