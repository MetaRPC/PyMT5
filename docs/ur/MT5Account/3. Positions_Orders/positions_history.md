# تاریخی بند پوزیشن حاصل کریں۔

> **درخواست:** تاریخی بند پوزیشنیں ایک وقت کی حد کے اندر ترتیب دینے اور صفحہ بندی کی حمایت کے ساتھ۔

**API کی معلومات:**

* **کم سطح کا API:** `MT5Account.positions_history(...)` (`package/MetaRpcMT5/mt5_account.py` میں بیان کیا گیا ہے)
* **gRPC سروس:** `mt5_term_api.AccountHelper`
* **Proto تعریف:** `PositionsHistory` (`mt5-term-api-account-helper.proto` میں بیان کردہ)
* **اس میتھڈ میں Enums:** 2 enums کے ساتھ 13 کل مستقل (1 ان پٹ، 1 آؤٹ پٹ)

### RPC

* **سروس:** `mt5_term_api.AccountHelper`
* **میتھڈ:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **کم سطح کا کلائنٹ (جنریٹڈ):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 اہم نکات

* **یہ کیا ہے۔** تاریخی بند پوزیشنز کو کھلے وقت کی حد سے فلٹر کریں۔
* **آپ کو کیوں چاہیے.** تجارتی کارکردگی کا تجزیہ کریں، بند پوزیشنز کے اعدادوشمار کا حساب لگائیں۔
* **کب استعمال کریں.** اسے بند جگہوں کے لیے استعمال کریں۔ آرڈر/ڈیل ہسٹری کے لیے `order_history()` استعمال کریں۔

---

## 🎯 مقصد

تاریخی بند پوزیشنز کو بازیافت کرنے کے لیے اسے استعمال کریں:

* تاریخ کی حد کے اندر بند پوزیشنیں حاصل کریں۔
* پوزیشن کی کارکردگی کا تجزیہ کریں۔
* پوزیشن کے لحاظ سے منافع/نقصان کا حساب لگائیں۔
* بند تجارت کا جائزہ لیں۔
* کھلے وقت کے مطابق فلٹر کریں۔
* بڑے ڈیٹاسیٹس کے لیے صفحہ بندی کی حمایت

---

## 📚 ٹیوٹوریل

مثالوں کے ساتھ تفصیلی وضاحت کے لیے دیکھیں:
**-> [پوزیشنز_ہسٹری - یہ کیسے کام کرتا ہے](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## میتھڈ کا دستخط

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

**درخواست کا پیغام:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}


```

**جواب کا پیغام:**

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

## 🔽 Input

| Parameter | Type | Description |
| --------------- | -------------------------------------------------------- | ------------------------------------------------------------------ |
| `sort_type` | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum، مطلوبہ) | عہدوں کے لیے ترتیب موڈ |
| `کھلے_سے` | `Optional[datetime]` | اوپن ٹائم فلٹر کا آغاز (UTC) |
| `کھلے_سے` | `Optional[datetime]` | اوپن ٹائم فلٹر کا اختتام (UTC) |
| `صفحہ` | `int` (اختیاری) | صفحہ بندی کے لیے صفحہ نمبر (پہلے سے طے شدہ 0) |
| `سائز` | `int` (اختیاری) | آئٹمز فی صفحہ (پہلے سے طے شدہ 0 = تمام) |
| `deadline` | `Optional[datetime]` | gRPC کال کے لیے آخری تاریخ (UTC ڈیٹ ٹائم) |
| `cancellation_event` | `Optional[asyncio.Event]` | آپریشن منسوخ کرنے کا واقعہ |

**استعمال:**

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

## ⬆️ Output - `PositionsHistory Data`

| Field | Type | Python Type | Description |
| ------------------- | ------------------------------------------- | ----------------------------------------- | ------------------------------------------- |
| `تاریخ_پوزیشنز` | `بار بار پوزیشن کی تاریخ کی معلومات` | فہرست [PositionHistoryInfo]` | تاریخی پوزیشن ریکارڈز کی فہرست |
| `arrayTotal` | `int32` | `int` | تمام صفحات پر کل مماثل پوزیشنیں |
| `اگلا_صفحہ_ٹوکن` | `string` | `str` | اگلے صفحے کے لیے کرسر (اگر آخری ہو تو خالی) |

**ہر PositionHistoryInfo پر مشتمل ہے:**

| Field | Type | Description |
| ------------------ | ------------------ | ------------------------------------------------------------------ |
| `انڈیکس` | `int32` | نتیجہ سیٹ میں انڈیکس |
| `پوزیشن_ٹکٹ` | `uint64` | پوزیشن ٹکٹ ID |
| `order_type` | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | آرڈر کی قسم (خریدنا، بیچنا، وغیرہ) |
| `کھلے_وقت` | `ٹائم سٹیمپ` | پوزیشن اوپن ٹائم (سرور ٹائم) |
| `open_time_utc` | `ٹائم سٹیمپ` | پوزیشن اوپن ٹائم (UTC) |
| `close_time` | `ٹائم سٹیمپ` | پوزیشن بند ہونے کا وقت (سرور کا وقت) |
| `close_time_utc` | `ٹائم سٹیمپ` | پوزیشن کلوز ٹائم (UTC) |
| `حجم` | `double` | لاٹ میں پوزیشن والیوم |
| `کھلی_قیمت` | `double` | کھلی قیمت |
| `close_price` | `double` | بند قیمت |
| `سٹاپ_لوس` | `double` | نقصان کی سطح کو روکیں |
| `ٹیک_منافع` | `double` | منافع کی سطح لے لو |
| `مارکیٹ_ویلیو` | `double` | مارکیٹ ویلیو |
| `کمیشن` | `double` | کمیشن چارج |
| 'فیس' | `double` | اضافی فیس |
| `منافع` | `double` | پوزیشن منافع/نقصان |
| 'swap' | `double` | تبادلہ (رول اوور) |
| `تبصرہ` | `string` | تبصرہ |
| `سمبل` | `string` | سمبل کا نام |
| `جادو` | `int64` | میجک نمبر (EA شناخت کنندہ) |

---

## 🧱 متعلقہ enums (Proto سے)### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | کھلے وقت کے صعودی کے لحاظ سے ترتیب دیں |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | کھلے وقت کے نزول کے لحاظ سے ترتیب دیں |
| `AH_POSITION_TICKET_ASC` | 2 | ٹکٹ ID کے لحاظ سے ترتیب دیں صعودی |
| `AH_POSITION_TICKET_DESC` | 3 | نزولی ٹکٹ ID کے لحاظ سے ترتیب دیں |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

`mt5-term-api-account-helper.proto` میں بیان کیا گیا ہے۔ آرڈر کی قسم بتانے کے لیے `PositionHistoryInfo` میں استعمال کیا جاتا ہے۔

| مستقل | قدر | تفصیل |
|------------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | مارکیٹ خرید آرڈر |
| `AH_ORDER_TYPE_SELL` | 1 | مارکیٹ سیل آرڈر |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | خرید کی حد pending آرڈر |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | فروخت کی حد pending آرڈر |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | سٹاپ پینڈنگ آرڈر خریدیں |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | فروخت سٹاپ pending آرڈر |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | خرید سٹاپ کی حد pending آرڈر |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | فروخت روکنے کی حد pending آرڈر |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | مخالف پوزیشن سے بند |

**استعمال:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filter buy positions
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Buy position: {pos.position_ticket}")

```

---

## 🧩 نوٹس اور ٹپس

* **کھلے وقت کے لحاظ سے فلٹر کریں:** 'اوپن_فرم' اور 'اوپن_ٹو' فلٹر پوزیشنز اس حساب سے کہ وہ کب کھولے گئے، بند نہیں ہوئے۔
* **صفحہ بندی:** بڑے ڈیٹا سیٹس کے لیے `صفحہ` اور `سائز` استعمال کریں۔ تمام نتائج حاصل کرنے کے لیے `سائز=0` سیٹ کریں۔
* **خودکار دوبارہ کنکشن:** عارضی gRPC غلطیوں کے خلاف بلٹ ان تحفظ۔
* **کنکشن درکار ہے:** پہلے `connect_by_host_port()` یا `connect_by_server_name()` کو کال کریں۔
* **تھریڈ سیفٹی:** ایک سے زیادہ asyncio کاموں سے بیک وقت کال کرنا محفوظ ہے۔
* **UUID ہینڈلنگ:** ٹرمینل مثال UUID سرور کے ذریعہ خود کار طریقے سے تیار کیا جاتا ہے اگر فراہم نہیں کیا جاتا ہے۔ واضح کنٹرول کے لیے (مثلاً، سلسلہ بندی کے منظرناموں میں)، کنسٹرکٹر کو `id_=uuid4()` پاس کریں۔

---

## 🔗 استعمال کی مثالیں۔

### 1) آخری 30 دنوں کی بند پوزیشنیں حاصل کریں.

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

### 2) بند پوزیشنز سے کل منافع کا حساب لگائیں.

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

### 3) جیت کی شرح کا تجزیہ کریں.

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

### 4) بہترین اور بدترین پوزیشن حاصل کریں.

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

### 5) نشان کے ذریعہ پوزیشن حاصل کریں.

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

### 6) CSV میں برآمد کریں.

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

## مشترکہ پیٹرن

### روزانہ منافع کا حساب لگائیں.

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

### صفحہ بندی کے ساتھ پوزیشن حاصل کریں.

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

## 📚 یہ بھی دیکھیں

* [order_history](./order_history.md) - تاریخی آرڈرز اور سودے حاصل کریں
* [opened_orders](./opened_orders.md) - فی الحال کھلی پوزیشنیں حاصل کریں
* [positions_total](./positions_total.md) - کھلی پوزیشنز کی گنتی حاصل کریں