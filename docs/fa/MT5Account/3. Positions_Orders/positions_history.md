# دریافت موقعیت‌های بسته‌شده تاریخی

> **درخواست:** موقعیت‌های بسته‌شده تاریخی در یک بازه زمانی با پشتیبانی از مرتب‌سازی و صفحه‌بندی.

**اطلاعات API:**

* **API سطح پایین:** `MT5Account.positions_history(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `PositionsHistory` (تعریف‌شده در `mt5-term-api-account-helper.proto`)
* **Enumها در این متد:** ۲ enum با مجموعاً ۱۳ ثابت (۱ ورودی، ۱ خروجی)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **کلاینت سطح پایین (تولیدشده):** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** موقعیت‌های بسته‌شده تاریخی را که بر اساس بازه زمان باز شدن فیلتر شده‌اند دریافت می‌کند.
* **چرا به آن نیاز دارید.** تحلیل عملکرد معاملاتی، محاسبه آمار روی موقعیت‌های بسته‌شده.
* **چه زمانی استفاده کنید.** از این برای موقعیت‌های بسته‌شده استفاده کنید. برای تاریخچه سفارش/معامله از `order_history()` استفاده کنید.

---

## 🎯 هدف

از آن برای بازیابی موقعیت‌های بسته‌شده تاریخی استفاده کنید:

* دریافت موقعیت‌های بسته‌شده در بازه تاریخ
* تحلیل عملکرد موقعیت
* محاسبه سود/زیان بر اساس موقعیت
* مرور معاملات بسته‌شده
* فیلتر بر اساس زمان باز شدن
* پشتیبانی از صفحه‌بندی برای مجموعه‌داده‌های بزرگ

---

## 📚 آموزش

برای توضیح تفصیلی خط‌به‌خط همراه با نمونه‌ها، ببینید:
**-> [positions_history - نحوه کار](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## امضای متد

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

**پیام درخواست:**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**پیام پاسخ:**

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

## 🔽 ورودی

| پارامتر         | نوع                                         | توضیحات                                              |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum، الزامی) | حالت مرتب‌سازی برای موقعیت‌ها            |
| `open_from`     | `datetime` (اختیاری)                        | شروع فیلتر زمان باز شدن (UTC)                        |
| `open_to`       | `datetime` (اختیاری)                        | پایان فیلتر زمان باز شدن (UTC)                       |
| `page`          | `int` (اختیاری)                             | شماره صفحه برای صفحه‌بندی (پیش‌فرض ۰)                |
| `size`          | `int` (اختیاری)                             | تعداد آیتم در هر صفحه (پیش‌فرض ۰ = همه)             |
| `deadline`      | `datetime` (اختیاری)                        | مهلت فراخوانی gRPC (زمان UTC)                        |
| `cancellation_event` | `asyncio.Event` (اختیاری)              | رویدادی برای لغو عملیات                              |

**استفاده:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت موقعیت‌های باز شده در ۷ روز اخیر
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

## ⬆️ خروجی - `PositionsHistoryData`

| فیلد                | نوع                            | نوع Python                   | توضیحات                                  |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | فهرست رکوردهای موقعیت تاریخی              |
| `total_count`       | `int32`                        | `int`                        | کل موقعیت‌های منطبق در همه صفحات         |
| `next_page_token`   | `string`                       | `str`                        | مکان‌نمای صفحه بعدی (در صورت آخر بودن خالی) |

**هر PositionHistoryInfo شامل موارد زیر است:**

| فیلد               | نوع                | توضیحات                                              |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | اندیس در مجموعه نتایج                                 |
| `position_ticket`  | `uint64`           | شناسه تیکت موقعیت                                     |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | نوع سفارش (BUY، SELL و غیره)           |
| `open_time`        | `Timestamp`        | زمان باز شدن موقعیت (زمان سرور)                      |
| `open_time_utc`    | `Timestamp`        | زمان باز شدن موقعیت (UTC)                            |
| `close_time`       | `Timestamp`        | زمان بسته شدن موقعیت (زمان سرور)                     |
| `close_time_utc`   | `Timestamp`        | زمان بسته شدن موقعیت (UTC)                           |
| `volume`           | `double`           | حجم موقعیت بر حسب lots                               |
| `open_price`       | `double`           | نرخ باز شدن                                          |
| `close_price`      | `double`           | نرخ بسته شدن                                         |
| `stop_loss`        | `double`           | سطح stop loss                                        |
| `take_profit`      | `double`           | سطح take profit                                      |
| `market_value`     | `double`           | ارزش بازار                                           |
| `commission`       | `double`           | کمیسیون دریافت‌شده                                   |
| `fee`              | `double`           | هزینه‌های اضافی                                      |
| `profit`           | `double`           | سود/زیان موقعیت                                      |
| `swap`             | `double`           | swap (rollover)                                      |
| `comment`          | `string`           | توضیح                                                |
| `symbol`           | `string`           | نام نماد                                             |
| `magic`            | `int64`            | شماره magic (شناسه EA)                              |

---

## 🧱 Enumهای مرتبط (از proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | مرتب‌سازی بر اساس زمان باز شدن صعودی |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | مرتب‌سازی بر اساس زمان باز شدن نزولی |
| `AH_POSITION_TICKET_ASC` | 2 | مرتب‌سازی بر اساس شناسه تیکت صعودی |
| `AH_POSITION_TICKET_DESC` | 3 | مرتب‌سازی بر اساس شناسه تیکت نزولی |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `PositionHistoryInfo` برای نشان دادن نوع سفارش استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | سفارش Market Buy |
| `AH_ORDER_TYPE_SELL` | 1 | سفارش Market Sell |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | سفارش معلق Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | سفارش معلق Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | سفارش معلق Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | سفارش معلق Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سفارش معلق Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | سفارش معلق Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | بستن توسط موقعیت مخالف |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# فیلتر کردن موقعیت‌های خرید
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"موقعیت خرید: {pos.position_ticket}")
```

---

## 🧩 نکات و ترفندها

* **فیلتر بر اساس زمان باز شدن:** `open_from` و `open_to` موقعیت‌ها را بر اساس زمان باز شدن آنها فیلتر می‌کنند، نه زمان بسته شدن.
* **صفحه‌بندی:** برای مجموعه‌داده‌های بزرگ از `page` و `size` استفاده کنید. برای دریافت همه نتایج `size=0` قرار دهید.
* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC.
* **نیاز به اتصال:** ابتدا `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **ایمنی ریسه:** فراخوانی همزمان از چند تسک asyncio ایمن است.
* **مدیریت UUID:** UUID نمونه ترمینال در صورت عدم ارائه به‌طور خودکار توسط سرور تولید می‌شود. برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به سازنده پاس دهید.

---

## 🔗 نمونه‌های استفاده

### ۱) دریافت موقعیت‌های بسته‌شده ۳۰ روز اخیر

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
        # ۳۰ روز اخیر
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"موقعیت‌های بسته‌شده: {len(data.history_positions)}")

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

### ۲) محاسبه سود کل از موقعیت‌های بسته‌شده

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """محاسبه سود کل از موقعیت‌های بسته‌شده"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # دریافت همه
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"آمار موقعیت‌های بسته‌شده:")
    print(f"  کل موقعیت‌ها: {len(data.history_positions)}")
    print(f"  سود ناخالص: ${total_profit:+.2f}")
    print(f"  کمیسیون: ${total_commission:.2f}")
    print(f"  Swap: ${total_swap:+.2f}")
    print(f"  سود خالص: ${net_profit:+.2f}")

    return net_profit

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### ۳) تحلیل نرخ برد

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """تحلیل عملکرد موقعیت‌های بسته‌شده"""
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

    print(f"\nتحلیل موقعیت:")
    print(f"  کل: {total}")
    print(f"  برنده‌ها: {wins} ({win_rate:.1f}%)")
    print(f"  بازنده‌ها: {losses}")
    print(f"  میانگین برد: ${avg_win:.2f}")
    print(f"  میانگین باخت: ${avg_loss:.2f}")
    print(f"  Profit Factor: {result['profit_factor']:.2f}")

    return result

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### ۴) دریافت بهترین و بدترین موقعیت‌ها

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """دریافت موقعیت‌های با بهترین و بدترین عملکرد"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # مرتب‌سازی بر اساس سود
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\nبهترین {limit} موقعیت:")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\nبدترین {limit} موقعیت:")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### ۵) دریافت موقعیت‌ها بر اساس نماد

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """دریافت موقعیت‌های بسته‌شده برای یک نماد خاص"""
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

    print(f"\n{symbol} موقعیت‌های بسته‌شده: {len(symbol_positions)}")
    print(f"سود کل: ${total_profit:+.2f}")

    return symbol_positions

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### ۶) استخراج به CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """استخراج موقعیت‌های بسته‌شده به CSV"""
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

    print(f"[OK] {len(data.history_positions)} موقعیت به {filename} استخراج شد")

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## الگوهای رایج

### محاسبه سود روزانه

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """محاسبه سود در هر روز از موقعیت‌های بسته‌شده"""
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

### دریافت موقعیت‌ها با صفحه‌بندی

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """دریافت همه موقعیت‌ها با استفاده از صفحه‌بندی"""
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

## 📚 همچنین ببینید

* [order_history](./order_history.md) - دریافت سفارش‌ها و معاملات تاریخی
* [opened_orders](./opened_orders.md) - دریافت موقعیت‌های باز کنونی
* [positions_total](./positions_total.md) - دریافت تعداد موقعیت‌های باز
