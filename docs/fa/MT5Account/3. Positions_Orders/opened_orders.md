# دریافت سفارش‌ها و موقعیت‌های باز فعلی

> **درخواست:** تصویر لحظه‌ای کامل از همه سفارش‌ها و موقعیت‌های باز فعلی با جزئیات کامل.

**اطلاعات API:**

* **API سطح‌پایین:** `MT5Account.opened_orders(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.AccountHelper`
* **تعریف Proto:** `OpenedOrders` (تعریف‌شده در `mt5-term-api-account-helper.proto`)

### RPC

* **سرویس:** `mt5_term_api.AccountHelper`
* **متد:** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **کلاینت سطح‌پایین (تولیدشده):** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 فقط نکات ضروری

* **چیست.** دریافت جزئیات جامع همه سفارش‌های معلق و موقعیت‌های باز.
* **چرا به آن نیاز دارید.** مرور کلی کامل از وضعیت فعلی معاملات همراه با جزئیات کامل سفارش/موقعیت.
* **چه زمانی استفاده شود.** برای جزئیات کامل از این استفاده کنید. برای فقط تعداد از `positions_total()` و برای فقط شناسه‌های تیکت از `opened_orders_tickets()` استفاده کنید.

---

## 🎯 هدف

از آن برای دریافت اطلاعات مفصل درباره سفارش‌ها و موقعیت‌های فعلی استفاده کنید:

* دریافت همه سفارش‌های معلق (Buy Limit، Sell Stop و غیره)
* دریافت همه موقعیت‌های باز (Buy/Sell با P/L)
* پایش وضعیت فعلی معاملات
* پیاده‌سازی منطق مدیریت موقعیت
* نمایش سفارش‌ها/موقعیت‌های فعلی در رابط کاربری
* محاسبه کل اکسپوژر

---

## 📚 آموزش

برای توضیح مفصل خط‌به‌خط همراه با نمونه‌ها، ببینید:
**-> [opened_orders - چگونه کار می‌کند](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## امضای متد

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**پیام درخواست:**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**پیام پاسخ:**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 ورودی

| پارامتر       | نوع                               | توضیحات                                                 |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | حالت مرتب‌سازی سفارش‌ها (بر اساس زمان یا شناسه تیکت) |
| `deadline`    | `datetime` (اختیاری)              | مهلت زمانی برای فراخوانی gRPC (datetime به‌صورت UTC)    |
| `cancellation_event` | `asyncio.Event` (اختیاری)  | رویداد لغو عملیات                                 |

**گزینه‌های Deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# با حالت مرتب‌سازی و deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# مرتب‌سازی پیش‌فرض (بر اساس زمان باز شدن صعودی)
data = await account.opened_orders()
```

---

## ⬆️ خروجی - `OpenedOrdersData`

| فیلد              | نوع                         | نوع Python                | توضیحات                                  |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | لیست سفارش‌های معلق                       |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | لیست موقعیت‌های باز                       |

**مقدار بازگشتی:** این متد شیء `OpenedOrdersData` را بازمی‌گرداند که هر دو لیست به‌صورت ویژگی (attribute) قابل دسترسی هستند.

### `OpenedOrderInfo` (آیتم `opened_orders`) — سفارش معلق

| فیلد                   | نوع                           | توضیحات                                                |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | اندیس صفر-مبنا در لیست نتیجه                            |
| `ticket`               | `uint64`                      | تیکت سفارش (شناسه یکتا)                                 |
| `price_current`        | `double`                      | قیمت فعلی بازار                                         |
| `price_open`           | `double`                      | قیمت درخواستی/باز شدن سفارش                             |
| `stop_limit`           | `double`                      | قیمت فعال‌سازی stop-limit                               |
| `stop_loss`            | `double`                      | قیمت Stop Loss                                          |
| `take_profit`          | `double`                      | قیمت Take Profit                                        |
| `volume_current`       | `double`                      | حجم باقی‌مانده (پرنشده) به lots                         |
| `volume_initial`       | `double`                      | حجم اولیه به lots                                       |
| `magic_number`         | `int64`                       | magic number مربوط به Expert Advisor                   |
| `reason`               | `int32`                       | کد دلیل ایجاد سفارش                                     |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | نوع سفارش (buy/sell/limit/stop/…)                      |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | وضعیت سفارش (placed/filled/…)                          |
| `time_expiration`      | `Timestamp`                   | زمان انقضا (زمان سرور)                                  |
| `time_setup`           | `Timestamp`                   | زمان ثبت (زمان سرور)                                    |
| `time_done`            | `Timestamp`                   | زمان اجرا/لغو (زمان سرور)                               |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| سیاست پر کردن                                          |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | سیاست انقضا                                            |
| `position_id`          | `int64`                       | شناسه موقعیتی که این سفارش به آن تعلق دارد              |
| `position_by_id`       | `int64`                       | شناسه موقعیت مقابل (برای close-by)                      |
| `symbol`               | `string`                      | نماد معاملاتی                                          |
| `external_id`          | `string`                      | شناسه خارجی سمت کارگزار                                 |
| `comment`              | `string`                      | توضیح سفارش                                            |
| `account_login`        | `int64`                       | لاگین حساب (مالک)                                      |
| `time_expiration_utc`  | `Timestamp`                   | زمان انقضا (UTC)                                        |
| `time_setup_utc`       | `Timestamp`                   | زمان ثبت (UTC)                                          |
| `time_done_utc`        | `Timestamp`                   | زمان اجرا/لغو (UTC)                                     |

### `PositionInfo` (آیتم `position_infos`) — موقعیت باز

| فیلد                    | نوع                         | توضیحات                                     |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | اندیس صفر-مبنا در لیست نتیجه                 |
| `ticket`                | `uint64`                    | تیکت موقعیت (شناسه یکتا)                     |
| `open_time`             | `Timestamp`                 | زمان باز شدن موقعیت (زمان سرور)              |
| `volume`                | `double`                    | حجم موقعیت به lots                           |
| `price_open`            | `double`                    | قیمت باز شدن                                 |
| `stop_loss`             | `double`                    | قیمت Stop Loss                              |
| `take_profit`           | `double`                    | قیمت Take Profit                            |
| `price_current`         | `double`                    | قیمت فعلی بازار                             |
| `swap`                  | `double`                    | swap انباشته                                |
| `profit`                | `double`                    | سود/زیان شناور فعلی                          |
| `last_update_time`      | `Timestamp`                 | زمان آخرین به‌روزرسانی (زمان سرور)           |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | نوع موقعیت (buy/sell)                        |
| `magic_number`          | `int64`                     | magic number مربوط به Expert Advisor        |
| `identifier`            | `int64`                     | شناسه موقعیت                                 |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | دلیل باز شدن موقعیت                          |
| `symbol`                | `string`                    | نماد معاملاتی                               |
| `comment`               | `string`                    | توضیح موقعیت                                 |
| `external_id`           | `string`                    | شناسه خارجی سمت کارگزار                      |
| `position_commission`   | `double`                    | کمیسیون موقعیت                               |
| `account_login`         | `int64`                     | لاگین حساب (مالک)                            |
| `open_time_utc`         | `Timestamp`                 | زمان باز شدن موقعیت (UTC)                    |
| `last_update_time_utc`  | `Timestamp`                 | زمان آخرین به‌روزرسانی (UTC)                 |

---

## 🧱 enumهای مرتبط (از proto)

> **نکته:** در کد Python، می‌توانید از enum موجود در ماژول account_helper_pb2 استفاده کنید. این متد از **7 enum** با **40 ثابت در مجموع** استفاده می‌کند.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | مرتب‌سازی بر اساس زمان باز شدن (قدیمی‌ترین ابتدا) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | مرتب‌سازی بر اساس زمان باز شدن (جدیدترین ابتدا) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | مرتب‌سازی بر اساس شناسه تیکت (صعودی) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | مرتب‌سازی بر اساس شناسه تیکت (نزولی) |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (برای فیلد `OpenedOrderInfo.type`)

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | سفارش Buy بازار (موقعیت long) |
| `BMT5_ORDER_TYPE_SELL` | 1 | سفارش Sell بازار (موقعیت short) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | سفارش معلق Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | سفارش معلق Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | سفارش معلق Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | سفارش معلق Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | سفارش Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | سفارش Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | سفارش برای بستن با موقعیت مقابل |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع سفارش
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"سفارش Buy Limit: {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (برای فیلد `OpenedOrderInfo.state`)

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | سفارش بررسی شده، اما هنوز توسط کارگزار پذیرفته نشده است |
| `BMT5_ORDER_STATE_PLACED` | 1 | سفارش پذیرفته شد |
| `BMT5_ORDER_STATE_CANCELED` | 2 | سفارش توسط کلاینت لغو شد |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | سفارش به‌صورت جزئی اجرا شد |
| `BMT5_ORDER_STATE_FILLED` | 4 | سفارش به‌طور کامل اجرا شد |
| `BMT5_ORDER_STATE_REJECTED` | 5 | سفارش رد شد |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | سفارش منقضی شد |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | سفارش در حال ثبت است (در حال قرار گرفتن در سیستم معاملاتی) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | سفارش در حال اصلاح است (تغییر پارامترها) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | سفارش در حال حذف است (حذف از سیستم معاملاتی) |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی وضعیت سفارش
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"سفارش {order.ticket} فعال است")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (برای فیلد `OpenedOrderInfo.type_filling`)

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - پر کردن کامل یا لغو |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - پر کردن حجم موجود |
| `BMT5_ORDER_FILLING_RETURN` | 2 | حالت اجرای Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - قرار دادن سفارش در دفتر |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع پر کردن
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"سفارش {order.ticket} از Fill-or-Kill استفاده می‌کند")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (برای فیلد `OpenedOrderInfo.type_time`)

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled (معتبر تا زمان لغو) |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (تا پایان روز) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified (معتبر تا زمان مشخص‌شده) |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (تا پایان روز مشخص‌شده) |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع زمان
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"سفارش {order.ticket} از نوع GTC است")
```

### `BMT5_ENUM_POSITION_TYPE` (برای فیلد `PositionInfo.type`)

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | موقعیت Buy (long) |
| `BMT5_POSITION_TYPE_SELL` | 1 | موقعیت Sell (short) |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی نوع موقعیت
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"موقعیت long: {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (برای فیلد `PositionInfo.reason`)

تعریف‌شده در `mt5-term-api-account-helper.proto`.

| ثابت | مقدار | توضیحات |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | موقعیت به‌صورت دستی توسط کلاینت باز شد |
| `BMT5_POSITION_REASON_MOBILE` | 1 | موقعیت از طریق اپلیکیشن موبایل باز شد |
| `BMT5_POSITION_REASON_WEB` | 2 | موقعیت از طریق پلتفرم وب باز شد |
| `BMT5_POSITION_REASON_EXPERT` | 3 | موقعیت توسط Expert Advisor باز شد |
| `ORDER_REASON_SL` | 4 | موقعیت توسط Stop Loss بسته شد |
| `ORDER_REASON_TP` | 5 | موقعیت توسط Take Profit بسته شد |
| `ORDER_REASON_SO` | 6 | موقعیت توسط Stop Out بسته شد |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# بررسی دلیل موقعیت
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"موقعیت {pos.ticket} توسط EA باز شد")
```

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همه متدهای `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی دارند و از طریق `execute_with_reconnect` به‌صورت خودکار دوباره متصل می‌شوند.
* **تایم‌اوت پیش‌فرض:** اگر `deadline` برابر `None` باشد، متد به‌طور نامحدود (یا تا زمان تایم‌اوت سرور) منتظر می‌ماند.
* **دو لیست مجزا:** سفارش‌ها و موقعیت‌ها در لیست‌های جداگانه بازگردانده می‌شوند - هر دو را بررسی کنید.
* **نیاز به اتصال:** پیش از استفاده از این متد باید `connect_by_host_port()` یا `connect_by_server_name()` را فراخوانی کنید.
* **جزئیات کامل:** این متد اطلاعات کامل سفارش/موقعیت را بازمی‌گرداند - برای payload سبک‌تر از `opened_orders_tickets()` استفاده کنید.
* **ایمنی در برابر thread:** همه متدهای async را می‌توان به‌صورت هم‌زمان از چندین تسک asyncio فراخوانی کرد.
* **مدیریت UUID:** اگر UUID نمونه ترمینال ارائه نشود، به‌صورت خودکار توسط سرور تولید می‌شود. برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به سازنده (constructor) پاس دهید.

---

## 🔗 نمونه‌های استفاده

### 1) دریافت همه سفارش‌ها و موقعیت‌های باز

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
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"سفارش‌های معلق: {len(data.opened_orders)}")
        print(f"موقعیت‌های باز: {len(data.position_infos)}")

        # نمایش موقعیت‌ها
        for pos in data.position_infos:
            print(f"موقعیت #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # نمایش سفارش‌ها
        for order in data.opened_orders:
            print(f"سفارش #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) شمارش جداگانه سفارش‌ها و موقعیت‌ها

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """دریافت خلاصه سفارش‌ها و موقعیت‌های باز"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] سفارش‌های معلق: {summary['orders_count']}")
    print(f"[OK] موقعیت‌های باز: {summary['positions_count']}")
    print(f"[OK] مجموع: {summary['total_count']}")

    return summary

# استفاده:
summary = await get_opened_summary(account)
```

### 3) محاسبه کل P/L شناور

```python
async def get_total_profit(account: MT5Account) -> float:
    """محاسبه کل سود/زیان شناور از همه موقعیت‌ها"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"کل P/L شناور: ${total_profit:+.2f}")
    return total_profit

# استفاده:
profit = await get_total_profit(account)
if profit < 0:
    print(f"[WARNING] حساب در زیان است: ${profit:.2f}")
```

### 4) یافتن موقعیت‌ها بر اساس نماد

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """دریافت همه موقعیت‌های باز برای نماد مشخص"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] تعداد {len(positions)} موقعیت برای {symbol} یافت شد")
    return positions

# استفاده:
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) نمایش موقعیت‌ها همراه با جزئیات

```python
async def display_positions(account: MT5Account):
    """نمایش همه موقعیت‌ها با خروجی قالب‌بندی‌شده"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] هیچ موقعیت بازی وجود ندارد")
        return

    print(f"\n{'='*80}")
    print(f"موقعیت‌های باز ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'تیکت':<12} {'نماد':<10} {'حجم':<8} {'قیمت':<10} {'فعلی':<10} {'سود':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'مجموع:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# استفاده:
await display_positions(account)
```

### 6) پایش سفارش‌ها/موقعیت‌های جدید

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """پایش تغییرات در سفارش‌ها/موقعیت‌ها"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # جمع‌آوری همه تیکت‌های فعلی
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # شناسایی موارد جدید
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] {item_type} جدید: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] {item_type} بسته‌شده: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# استفاده:
# await monitor_opened(account, interval=5.0)
```

### 7) دریافت موقعیت‌ها مرتب‌شده بر اساس سود

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """دریافت موقعیت‌ها با بدترین عملکرد"""
    data = await account.opened_orders()

    # مرتب‌سازی بر اساس سود (بدترین ابتدا)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\nبدترین {limit} موقعیت:")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# استفاده:
worst = await get_worst_positions(account, limit=5)
```

### 8) بررسی اینکه نماد موقعیت باز دارد

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """بررسی اینکه نماد موقعیت باز دارد"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] موقعیت برای {symbol} یافت شد")
    else:
        print(f"[INFO] موقعیتی برای {symbol} وجود ندارد")

    return has_pos

# استفاده:
if not await has_position_for_symbol(account, "EURUSD"):
    print("می‌توان موقعیت جدید EURUSD باز کرد")
```

---

## الگوهای رایج

### جستجوی سریع موقعیت

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """یافتن موقعیت مشخص بر اساس تیکت"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### محاسبه اکسپوژر بر اساس نماد

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """محاسبه کل حجم به‌ازای هر نماد"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 همچنین ببینید

* [positions_total](./positions_total.md) - دریافت فقط تعداد (سریع‌تر)
* [opened_orders_tickets](./opened_orders_tickets.md) - دریافت فقط شناسه‌های تیکت
* [positions_history](./positions_history.md) - دریافت موقعیت‌های بسته‌شده تاریخی
* [order_history](./order_history.md) - دریافت سفارش‌های تاریخی
