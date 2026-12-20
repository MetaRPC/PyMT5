# دریافت سفارش‌های تاریخی

> **درخواست:** داده‌های سفارش تاریخی در یک بازه زمانی مشخص با پشتیبانی از صفحه‌بندی.

**اطلاعات API:**

* **API سطح پایین:** `MT5Account.order_history(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `OrderHistory` (تعریف‌شده در `mt5-term-api-account-helper.proto`)
* **Enumها در این متد:** ۸ enum با مجموعاً ۶۶ ثابت (۱ ورودی، ۷ خروجی)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **کلاینت سطح پایین (تولیدشده):** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** سفارش‌ها و معاملات تاریخی را در یک بازه زمانی همراه با مرتب‌سازی و صفحه‌بندی دریافت می‌کند.
* **چرا به آن نیاز دارید.** تحلیل تاریخچه معاملات، محاسبه آمار، ممیزی سفارش‌ها.
* **چه زمانی استفاده کنید.** از این برای تاریخچه سفارش استفاده کنید. برای موقعیت‌های بسته‌شده از `positions_history()` استفاده کنید.

---

## 🎯 هدف

از آن برای بازیابی داده‌های معاملاتی تاریخی استفاده کنید:

* دریافت سفارش‌ها و معاملات گذشته در بازه تاریخ
* تحلیل عملکرد معاملاتی
* محاسبه آمار سود/زیان
* ممیزی فعالیت معاملاتی
* استخراج تاریخچه معاملات
* پشتیبانی از صفحه‌بندی برای مجموعه‌داده‌های بزرگ

---

## 📚 آموزش

برای توضیح تفصیلی خط‌به‌خط همراه با نمونه‌ها، ببینید:
**-> [order_history - نحوه کار](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## امضای متد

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

**پیام درخواست:**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**پیام پاسخ:**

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

## 🔽 ورودی

| پارامتر         | نوع                                  | توضیحات                                              |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (الزامی)                  | زمان شروع برای کوئری تاریخچه (زمان سرور)             |
| `to_dt`         | `datetime` (الزامی)                  | زمان پایان برای کوئری تاریخچه (زمان سرور)            |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | حالت مرتب‌سازی (بر اساس زمان یا شناسه تیکت)   |
| `page_number`   | `int` (اختیاری)                      | شماره صفحه برای صفحه‌بندی (پیش‌فرض ۰)                |
| `items_per_page`| `int` (اختیاری)                      | تعداد آیتم در هر صفحه (پیش‌فرض ۰ = همه)              |
| `deadline`      | `datetime` (اختیاری)                 | مهلت فراخوانی gRPC (زمان UTC)                        |
| `cancellation_event` | `asyncio.Event` (اختیاری)       | رویدادی برای لغو عملیات                              |

**استفاده:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# دریافت تاریخچه ۷ روز اخیر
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

## ⬆️ خروجی - `OrdersHistoryData`

| فیلد            | نوع                     | نوع Python            | توضیحات                                  |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | تعداد کل رکوردها (همه صفحات)             |
| `pageNumber`    | `int32`                 | `int`                 | شماره صفحه جاری                          |
| `itemsPerPage`  | `int32`                 | `int`                 | تعداد آیتم در هر صفحه                    |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | فهرست رکوردهای تاریخی سفارش/معامله       |
| `next_page_token` | `string`              | `str`                 | مکان‌نمای صفحه بعدی (در صورت آخر بودن خالی) |

**هر HistoryData شامل موارد زیر است:**

| فیلد            | نوع                | توضیحات                                              |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | اندیس در مجموعه نتایج                                 |
| `history_order` | `OrderHistoryData` | جزئیات سفارش (در صورت وجود)                          |
| `history_deal`  | `DealHistoryData`  | جزئیات معامله (در صورت وجود)                         |

**فیلدهای OrderHistoryData:**

- `ticket` (uint64) - شماره تیکت سفارش
- `setup_time` (Timestamp) - زمان ثبت سفارش
- `done_time` (Timestamp) - زمان اجرای سفارش
- `state` (BMT5_ENUM_ORDER_STATE) - وضعیت سفارش
- `price_current` (double) - نرخ جاری
- `price_open` (double) - نرخ باز شدن سفارش
- `stop_limit` (double) - نرخ stop limit
- `stop_loss` (double) - سطح stop loss
- `take_profit` (double) - سطح take profit
- `volume_current` (double) - حجم جاری
- `volume_initial` (double) - حجم اولیه
- `magic_number` (int64) - شناسه Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - نوع سفارش
- `time_expiration` (Timestamp) - زمان انقضای سفارش
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - نوع پر شدن
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - طول عمر سفارش
- `position_id` (uint64) - تیکت موقعیت
- `symbol` (string) - نام نماد
- `external_id` (string) - شناسه خارجی
- `comment` (string) - توضیح سفارش
- `account_login` (int64) - لاگین حساب
- `setup_time_utc` (Timestamp) - زمان ثبت سفارش (UTC)
- `done_time_utc` (Timestamp) - زمان اجرای سفارش (UTC)
- `time_expiration_utc` (Timestamp) - زمان انقضای سفارش (UTC)

**فیلدهای DealHistoryData:**

- `ticket` (uint64) - شماره تیکت معامله
- `profit` (double) - سود معامله
- `commission` (double) - کمیسیون
- `fee` (double) - هزینه اضافی
- `price` (double) - نرخ معامله
- `stop_loss` (double) - سطح stop loss در زمان معامله
- `take_profit` (double) - سطح take profit در زمان معامله
- `swap` (double) - swap
- `volume` (double) - حجم معامله
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - نوع ورود
- `time` (Timestamp) - زمان معامله
- `type` (BMT5_ENUM_DEAL_TYPE) - نوع معامله
- `reason` (BMT5_ENUM_DEAL_REASON) - دلیل معامله
- `position_id` (uint64) - شناسه موقعیت
- `comment` (string) - توضیح معامله
- `symbol` (string) - نام نماد
- `external_id` (string) - شناسه خارجی
- `account_login` (int64) - لاگین حساب
- `time_utc` (Timestamp) - زمان معامله (UTC)
- `order` (uint64) - تیکت سفارشی که معامله را ایجاد کرد
- `magic` (int64) - شماره magic مربوط به Expert Advisor

---

## 🧱 Enumهای مرتبط (از proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | مرتب‌سازی بر اساس زمان باز شدن صعودی |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | مرتب‌سازی بر اساس زمان باز شدن نزولی |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | مرتب‌سازی بر اساس زمان بسته شدن صعودی |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | مرتب‌سازی بر اساس زمان بسته شدن نزولی |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | مرتب‌سازی بر اساس شناسه تیکت صعودی |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | مرتب‌سازی بر اساس شناسه تیکت نزولی |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `OrderHistoryData` برای نشان دادن وضعیت سفارش استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | سفارش بررسی شده، اما هنوز توسط کارگزار پذیرفته نشده |
| `BMT5_ORDER_STATE_PLACED` | 1 | سفارش پذیرفته شد |
| `BMT5_ORDER_STATE_CANCELED` | 2 | سفارش توسط کلاینت لغو شد |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | سفارش به‌صورت جزئی اجرا شد |
| `BMT5_ORDER_STATE_FILLED` | 4 | سفارش به‌طور کامل اجرا شد |
| `BMT5_ORDER_STATE_REJECTED` | 5 | سفارش رد شد |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | سفارش منقضی شد |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | سفارش در حال ثبت است (قرار گرفتن در سیستم معاملاتی) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | سفارش در حال اصلاح است (تغییر پارامترهای آن) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | سفارش در حال حذف است (حذف از سیستم معاملاتی) |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی وضعیت سفارش در تاریخچه
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"سفارش {item.history_order.ticket} اجرا شد")
```

### `BMT5_ENUM_ORDER_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `OrderHistoryData` برای نشان دادن نوع سفارش استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | سفارش Market Buy |
| `BMT5_ORDER_TYPE_SELL` | 1 | سفارش Market Sell |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | سفارش معلق Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | سفارش معلق Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | سفارش معلق Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | سفارش معلق Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سفارش معلق Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | سفارش معلق Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | بستن توسط موقعیت مخالف |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# فیلتر کردن سفارش‌های خرید
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"سفارش خرید: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `OrderHistoryData` برای نشان دادن نوع پر شدن سفارش استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع پر شدن
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"سفارش FOK: {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `OrderHistoryData` برای نشان دادن طول عمر سفارش استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | معتبر تا لغو |
| `BMT5_ORDER_TIME_DAY` | 1 | معتبر تا پایان روز معاملاتی جاری |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | معتبر تا تاریخ مشخص |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | معتبر تا روز مشخص |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع زمان
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"سفارش GTC: {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `DealHistoryData` برای نشان دادن نوع ورود معامله استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | ورود به |
| `BMT5_DEAL_ENTRY_OUT` | 1 | خروج از |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | معکوس |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | بستن توسط |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع ورود معامله
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"معامله ورود به: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `DealHistoryData` برای نشان دادن نوع معامله استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | خرید |
| `BMT5_DEAL_TYPE_SELL` | 1 | فروش |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | موجودی |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | اعتبار |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | هزینه اضافی |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | اصلاح |
| `BMT5_DEAL_TYPE_BONUS` | 6 | پاداش |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | کمیسیون اضافی |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | کمیسیون روزانه |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | کمیسیون ماهانه |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | کمیسیون روزانه نماینده |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | کمیسیون ماهانه نماینده |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | نرخ بهره |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | معامله خرید لغوشده |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | معامله فروش لغوشده |
| `BMT5_DEAL_DIVIDEND` | 15 | سود سهام |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | سود سهام با اعتبار مالیاتی |
| `BMT5_DEAL_TAX` | 17 | مالیات |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# فیلتر کردن معاملات خرید/فروش
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"معامله خرید: {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"عملیات موجودی: {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

تعریف‌شده در `mt5-term-api-account-helper.proto`. در `DealHistoryData` برای نشان دادن دلیل معامله استفاده می‌شود.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | معامله به‌صورت دستی انجام شد |
| `BMT5_DEAL_REASON_MOBILE` | 1 | معامله از موبایل انجام شد |
| `BMT5_DEAL_REASON_WEB` | 2 | معامله از وب انجام شد |
| `BMT5_DEAL_REASON_EXPERT` | 3 | معامله توسط expert انجام شد |
| `BMT5_DEAL_REASON_SL` | 4 | معامله به دلیل Stop Loss انجام شد |
| `BMT5_DEAL_REASON_TP` | 5 | معامله به دلیل Take Profit انجام شد |
| `BMT5_DEAL_REASON_SO` | 6 | معامله به دلیل Stop Out انجام شد |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | معامله به دلیل rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | معامله به دلیل variation margin |
| `BMT5_DEAL_REASON_SPLIT` | 9 | معامله به دلیل split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | معامله به دلیل اقدام شرکتی |

**استفاده:**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی دلیل معامله
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"معامله Stop Loss: {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"معامله EA: {item.history_deal.ticket}")
```

---

## 🧩 نکات و ترفندها

* **زمان سرور:** پارامترهای `from_dt` و `to_dt` از زمان سرور استفاده می‌کنند، نه UTC.
* **صفحه‌بندی:** برای مجموعه‌داده‌های بزرگ از `page_number` و `items_per_page` استفاده کنید. برای دریافت همه نتایج `items_per_page=0` قرار دهید.
* **تعداد کل:** فیلد `arrayTotal` تعداد کل رکوردها در همه صفحات را نشان می‌دهد.
* **اتصال مجدد خودکار:** محافظت داخلی در برابر خطاهای گذرای gRPC.
* **نیاز به اتصال:** ابتدا `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **ایمنی ریسه:** فراخوانی همزمان از چند تسک asyncio ایمن است.
* **مدیریت UUID:** UUID نمونه ترمینال در صورت عدم ارائه به‌طور خودکار توسط سرور تولید می‌شود.
  برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به سازنده پاس دهید.
  
---

## 🔗 نمونه‌های استفاده

### ۱) دریافت تاریخچه ۷ روز اخیر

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
        # ۷ روز اخیر
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"تعداد کل رکوردها: {data.arrayTotal}")
        print(f"بازگشت‌داده‌شده: {len(data.history_data)} رکورد")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"معامله #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### ۲) دریافت تاریخچه با صفحه‌بندی

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """دریافت همه رکوردهای تاریخچه با استفاده از صفحه‌بندی"""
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

        print(f"[OK] صفحه {page + 1}: {len(data.history_data)} رکورد")

        all_records.extend(data.history_data)

        # بررسی اینکه آیا همه رکوردها را گرفته‌ایم
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] کل رکوردهای بازیابی‌شده: {len(all_records)}")
    return all_records

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### ۳) محاسبه سود کل برای یک دوره

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """محاسبه سود کل برای یک بازه زمانی"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # دریافت همه
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"سود کل ({from_dt.date()} تا {to_dt.date()}): ${total_profit:+.2f}")
    return total_profit

# استفاده:
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### ۴) دریافت تاریخچه معاملات امروز

```python
async def get_today_history(account: MT5Account):
    """دریافت همه معاملات امروز"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nفعالیت معاملاتی امروز:")
    print(f"تعداد کل رکوردها: {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# استفاده:
await get_today_history(account)
```

### ۵) استخراج تاریخچه به CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """استخراج تاریخچه سفارش به فایل CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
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

    print(f"[OK] {data.arrayTotal} رکورد به {filename} استخراج شد")

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### ۶) دریافت معاملات برنده در برابر بازنده

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """تحلیل معاملات برنده در برابر بازنده"""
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

    print(f"\nآمار معاملات:")
    print(f"  کل معاملات: {total_trades}")
    print(f"  برنده‌ها: {wins} ({win_rate:.1f}%)")
    print(f"  بازنده‌ها: {losses}")
    print(f"  سود برنده‌ها: ${total_win_profit:.2f}")
    print(f"  سود بازنده‌ها: ${total_loss_profit:.2f}")
    print(f"  سود خالص: ${result['net_profit']:+.2f}")

    return result

# استفاده:
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## الگوهای رایج

### دریافت تاریخچه برای یک نماد خاص

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """فیلتر کردن تاریخچه بر اساس نماد"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### محاسبه سود روزانه

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """محاسبه سود در هر روز"""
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

## 📚 همچنین ببینید

* [positions_history](./positions_history.md) - دریافت موقعیت‌های بسته‌شده تاریخی
* [opened_orders](./opened_orders.md) - دریافت سفارش‌های باز کنونی
* [positions_total](./positions_total.md) - دریافت تعداد موقعیت‌های باز
