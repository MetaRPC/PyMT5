# استریم رویدادهای معامله

> **درخواست:** اشتراک در همهٔ رویدادهای مرتبط با معامله: سفارش‌ها، معاملات، موقعیت‌ها.

**اطلاعات API:**

* **Python API:** `MT5Account.on_trade(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **تعریف Proto:** `OnTrade` (تعریف‌شده در `mt5-term-api-subscriptions.proto`)

### RPC

* **سرویس:** `mt5_term_api.SubscriptionService`
* **متد:** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **کلاینت سطح‌پایین (تولیدشده):** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        اشتراک در همهٔ رویدادهای مرتبط با معامله: سفارش‌ها، معاملات، موقعیت‌ها.

        Yields:
            OnTradeData: دادهٔ رویداد معامله.
        """
```

**پیام درخواست:**

```protobuf
message OnTradeRequest {
  // بدون پارامتر - در همهٔ رویدادهای معامله مشترک می‌شود
}
```

## 💬 فقط نکات ضروری

* **چیست.** استریم بی‌درنگ همهٔ فعالیت معاملاتی حساب.
* **چرا لازم است.** پایش معاملات، تشخیص تغییرات موقعیت، ردیابی اجرای سفارش.
* **رویدادمحور.** به‌روزرسانی‌ها بلافاصله هنگام رخ‌دادن رویدادهای معاملاتی فعال می‌شوند.

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* پایش همهٔ فعالیت معاملاتی به‌صورت بی‌درنگ
* تشخیص هنگام بازشدن یا بسته‌شدن موقعیت‌ها
* ردیابی چرخهٔ عمر سفارش معلق
* ساخت سیستم‌های ثبت رویداد معامله
* پیاده‌سازی اعلان‌های معامله
* همگام‌سازی state محلی با MT5


---

## 🔽 ورودی

| پارامتر              | نوع                            | توضیح                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو استریم (اختیاری)          |

---

## ⬆️ خروجی - Async Generator

یک async generator برمی‌گرداند که شیء‌های `OnTradeData` را yield می‌کند.

**فیلدهای OnTradeData:**

| فیلد                          | نوع                       | توضیح                                |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | نوع رویداد                           |
| `event_data`                  | `OnTradeEventData`        | اطلاعات تفصیلی رویداد           |
| `account_info`                | `OnEventAccountInfo`      | state کنونی حساب                |
| `terminal_instance_guid_id`   | `str`                     | شناسهٔ نمونهٔ ترمینال         |

**فیلدهای OnTradeEventData (همه repeated/فهرست هستند):**

| فیلد                          | نوع                               | توضیح                                |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | سفارش‌های معلق جدید ایجادشده           |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | سفارش‌های معلق حذف‌شده               |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| سفارش‌های با تغییر state            |
| `new_positions`               | `repeated OnTradePositionInfo`    | موقعیت‌های جدید بازشده                 |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | موقعیت‌های بسته‌شده                 |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | موقعیت‌های تغییریافته                   |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| سفارش‌های تاریخی جدید                |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| سفارش‌های تاریخی حذف‌شده            |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| سفارش‌های تاریخی به‌روزشده          |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | معاملات جدید در تاریخچه                 |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | معاملات حذف‌شده از تاریخچه           |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| معاملات به‌روزشده در تاریخچه            |

**ساختار و کاربرد ENUMها:**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Event group type
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Uses: SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Uses: SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Uses: SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**enum نوع گروه رویداد (MT5_SUB_ENUM_EVENT_GROUP_TYPE):**

در فیلد `OnTradeData.type` استفاده می‌شود:

| نام            | مقدار | توضیح                                |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | رویداد سود سفارش                   |
| `OrderUpdate`  | 1     | رویداد به‌روزرسانی سفارش                   |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**enumهای استفاده‌شده در ساختارهای تودرتو:**

enumهای زیر توسط انواع پیام تودرتوی داخل `OnTradeEventData` استفاده می‌شوند:

| ساختار تودرتو                 | استفاده‌شده در فیلدها                              | enumهای استفاده‌شده                                                                                            |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**enum نوع موقعیت (SUB_ENUM_POSITION_TYPE):**

| نام                        | مقدار | توضیح                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | موقعیت خرید                         |
| `SUB_POSITION_TYPE_SELL`   | 1     | موقعیت فروش                        |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**enum دلیل موقعیت (SUB_ENUM_POSITION_REASON):**

| نام                            | مقدار | توضیح                                |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | موقعیت بازشده از ترمینال دسکتاپ|
| `SUB_POSITION_REASON_MOBILE`   | 1     | موقعیت بازشده از اپ موبایل      |
| `SUB_POSITION_REASON_WEB`      | 2     | موقعیت بازشده از ترمینال وب    |
| `SUB_POSITION_REASON_EXPERT`   | 3     | موقعیت بازشده توسط Expert Advisor    |
| `SUB_POSITION_REASON_SL`       | 4     | موقعیت بسته‌شده توسط Stop Loss         |
| `SUB_POSITION_REASON_TP`       | 5     | موقعیت بسته‌شده توسط Take Profit       |
| `SUB_POSITION_REASON_SO`       | 6     | موقعیت بسته‌شده توسط Stop Out         |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**enum نوع سفارش (SUB_ENUM_ORDER_TYPE):**

| نام                               | مقدار | توضیح                                |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | سفارش BUY در بازار                     |
| `SUB_ORDER_TYPE_SELL`             | 1     | سفارش SELL در بازار                    |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | سفارش معلق BUY LIMIT              |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | سفارش معلق SELL LIMIT             |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | سفارش معلق BUY STOP               |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | سفارش معلق SELL STOP              |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | سفارش معلق BUY STOP LIMIT         |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | سفارش معلق SELL STOP LIMIT        |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | بستن با موقعیت مخالف           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**enum state سفارش (SUB_ENUM_ORDER_STATE):**

| نام                               | مقدار | توضیح                                |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | سفارش بررسی شد، اما هنوز پذیرفته نشده  |
| `SUB_ORDER_STATE_PLACED`          | 1     | سفارش پذیرفته شد                       |
| `SUB_ORDER_STATE_CANCELED`        | 2     | سفارش توسط کلاینت لغو شد             |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | سفارش به‌طور جزئی اجرا شد             |
| `SUB_ORDER_STATE_FILLED`          | 4     | سفارش به‌طور کامل اجرا شد                 |
| `SUB_ORDER_STATE_REJECTED`        | 5     | سفارش رد شد                       |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | سفارش منقضی شد                        |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | سفارش در حال ثبت               |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | سفارش در حال تغییر                 |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | سفارش در حال حذف                  |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**enum نوع معامله (SUB_ENUM_DEAL_TYPE):**

| نام                                   | مقدار | توضیح                                |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | معاملهٔ خرید                             |
| `SUB_DEAL_TYPE_SELL`                  | 1     | معاملهٔ فروش                            |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | عملیات موجودی                    |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | عملیات اعتبار                   |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | هزینهٔ اضافی                    |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | اصلاح                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | پاداش                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | کمیسیون                           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**enum نوع زمان سفارش (SUB_ENUM_ORDER_TYPE_TIME):**

| نام                            | مقدار | توضیح                                |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | معتبر تا لغو                     |
| `SUB_ORDER_TIME_DAY`           | 1     | معتبر تا پایان روز معاملاتی جاری        |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | معتبر تا تاریخ مشخص             |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | معتبر تا روز مشخص              |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**enum نوع پرشدن سفارش (SUB_ENUM_ORDER_TYPE_FILLING):**

| نام                          | مقدار | توضیح                                |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**enum دلیل سفارش (SUB_ENUM_ORDER_REASON):**

| نام                          | مقدار | توضیح                                |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | سفارش ثبت‌شده از ترمینال دسکتاپ   |
| `SUB_ORDER_REASON_MOBILE`    | 2     | سفارش ثبت‌شده از اپ موبایل         |
| `SUB_ORDER_REASON_WEB`       | 3     | سفارش ثبت‌شده از ترمینال وب       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | سفارش ثبت‌شده توسط Expert Advisor       |
| `SUB_ORDER_REASON_SL`        | 5     | سفارش فعال‌شده توسط Stop Loss         |
| `SUB_ORDER_REASON_TP`        | 6     | سفارش فعال‌شده توسط Take Profit       |
| `SUB_ORDER_REASON_SO`        | 7     | سفارش فعال‌شده توسط Stop Out          |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**enum نوع ورود معامله (SUB_ENUM_DEAL_ENTRY):**

| نام                        | مقدار | توضیح                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ورود به بازار                    |
| `SUB_DEAL_ENTRY_OUT`       | 1     | خروج از بازار                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | معکوس                              |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | بستن با موقعیت مخالف           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**enum دلیل معامله (SUB_ENUM_DEAL_REASON):**

| نام                                  | مقدار | توضیح                                |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | معامله از ترمینال دسکتاپ           |
| `SUB_DEAL_REASON_MOBILE`             | 1     | معامله از اپ موبایل                 |
| `SUB_DEAL_REASON_WEB`                | 2     | معامله از ترمینال وب               |
| `SUB_DEAL_REASON_EXPERT`             | 3     | معامله توسط Expert Advisor               |
| `SUB_DEAL_REASON_SL`                 | 4     | معامله توسط Stop Loss                    |
| `SUB_DEAL_REASON_TP`                 | 5     | معامله توسط Take Profit                  |
| `SUB_DEAL_REASON_SO`                 | 6     | معامله توسط Stop Out                     |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | معامله توسط rollover                     |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | معامله توسط مارجین متغیر             |
| `SUB_DEAL_REASON_SPLIT`              | 9     | معامله توسط split                        |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | معامله توسط اقدام شرکتی             |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 آموزش

برای توضیح تفصیلی خط‌به‌خط همراه با مثال، ببینید:
**[OnTrade - نحوهٔ کار](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای استریم `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی دارند و از طریق `execute_stream_with_reconnect` به‌صورت خودکار اتصال مجدد برقرار می‌کنند.
* **async generator:** متد یک async generator برمی‌گرداند - برای مصرف داده از `async for` استفاده کنید.
* **بدون پارامتر:** این استریم به‌صورت خودکار در همهٔ رویدادهای معامله مشترک می‌شود.
* **جامع:** سفارش‌ها، موقعیت‌ها و معاملات را ردیابی می‌کند (هم فعال و هم تاریخی).
* **رویدادمحور:** به‌روزرسانی‌ها بلافاصله هنگام رخ‌دادن رویدادها می‌رسند (نه دوره‌ای).
* **چند فهرست:** هر به‌روزرسانی ممکن است هم‌زمان شامل چند نوع رویداد باشد.
* **مدیریت resource:** پس از اتمام همیشه استریم‌ها را لغو کنید تا resourceها آزاد شوند.

---

## 🔗 نمونه‌های استفاده

### 1) پایش همهٔ رویدادهای معامله

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # موقعیت‌های جدید
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NEW POSITION] #{pos.index}")

            # موقعیت‌های بسته‌شده
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[CLOSED POSITION] #{pos.index}")

            # موقعیت‌های به‌روزشده
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[UPDATED POSITION] #{pos.index}")

            # سفارش‌های معلق جدید
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NEW ORDER] #{order.index}")

            # سفارش‌های معلق حذف‌شده
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[REMOVED ORDER] #{order.index}")

            # اطلاعات حساب
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[ACCOUNT] موجودی: ${acc.balance:.2f}، "
                      f"Equity: ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("توقف پایشگر معامله...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) ثبت‌کنندهٔ رویداد معامله

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # ثبت موقعیت‌های جدید
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | شاخص: {pos.index}")

            # ثبت موقعیت‌های بسته‌شده
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | شاخص: {pos.index}")

            # ثبت موقعیت‌های به‌روزشده
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | شاخص: {pos.index}")

            # ثبت سفارش‌های معلق جدید
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | شاخص: {order.index}")

            # ثبت تغییرات state سفارش
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | شاخص: {order.index}")

            # ثبت معاملات جدید
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | شاخص: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- مجموع رویدادهای ثبت‌شده: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nتوقف ثبت‌کننده. مجموع رویدادها: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) ردیاب بازشدن/بسته‌شدن موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # ردیابی موقعیت‌های جدید
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OPENED] موقعیت #{pos.index}")
                print(f"   فعال: {len(active_positions)}، "
                      f"مجموع بازشده: {total_opened}")

            # ردیابی موقعیت‌های بسته‌شده
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[CLOSED] موقعیت #{pos.index}")
                print(f"   فعال: {len(active_positions)}، "
                      f"مجموع بسته‌شده: {total_closed}")

            # نمایش وضعیت کنونی
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] وضعیت کنونی:")
                print(f"   موقعیت‌های فعال: {len(active_positions)}")
                print(f"   مجموع بازشده: {total_opened}")
                print(f"   مجموع بسته‌شده: {total_closed}")
                print(f"   نرخ برد: "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nتوقف ردیاب...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) اعلان‌های بی‌درنگ معامله

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # اعلان هنگام موقعیت‌های جدید
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} موقعیت باز شد")

                if trade_data.account_info:
                    print(f"   موجودی کنونی: ${trade_data.account_info.balance:.2f}")
                    print(f"   Equity کنونی: ${trade_data.account_info.equity:.2f}")

            # اعلان هنگام موقعیت‌های بسته‌شده
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} موقعیت بسته شد")

                if trade_data.account_info:
                    print(f"   موجودی کنونی: ${trade_data.account_info.balance:.2f}")
                    print(f"   سود کل: ${trade_data.account_info.profit:.2f}")

            # اعلان هنگام سفارش‌های معلق
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} سفارش معلق ایجاد شد")

            # اعلان هنگام اجرای سفارش
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} سفارش معلق اجرا/لغو شد")

    except KeyboardInterrupt:
        print("\nتوقف اعلان‌ها...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) جمع‌آورندهٔ آمار معامله

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # چاپ آمار نهایی
        print("\n" + "=" * 60)
        print("گزارش آمار معامله")
        print("=" * 60)
        print(f"موقعیت‌های بازشده:     {stats['positions_opened']:>6,}")
        print(f"موقعیت‌های بسته‌شده:     {stats['positions_closed']:>6,}")
        print(f"موقعیت‌های تغییریافته:   {stats['positions_modified']:>6,}")
        print(f"سفارش‌های ایجادشده:       {stats['orders_created']:>6,}")
        print(f"سفارش‌های حذف‌شده:       {stats['orders_removed']:>6,}")
        print(f"معاملات اجراشده:       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# جمع‌آوری آمار به مدت 5 دقیقه
asyncio.run(collect_trade_statistics(300))
```

### 6) همگام‌ساز بی‌درنگ معامله

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> دادهٔ موقعیت
        self.orders = {}     # index -> دادهٔ سفارش

    async def sync_trades(self, account):
        """همگام‌سازی state محلی با حساب MT5"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # همگام‌سازی موقعیت‌ها
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] موقعیت #{pos.index} افزوده شد")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] موقعیت #{pos.index} حذف شد")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # به‌روزرسانی دادهٔ موقعیت
                    print(f"[SYNC] موقعیت #{pos.index} به‌روز شد")

            # همگام‌سازی سفارش‌ها
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] سفارش #{order.index} افزوده شد")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] سفارش #{order.index} حذف شد")

            # نمایش وضعیت کنونی
            print(f"\n[STATE] state محلی: {len(self.positions)} موقعیت، "
                  f"{len(self.orders)} سفارش\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nتوقف همگام‌ساز...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 همچنین ببینید

* [OnTradeTransaction](./on_trade_transaction.md) - رویدادهای تراکنش تفصیلی‌تر
* [OnPositionProfit](./on_position_profit.md) - استریم به‌روزرسانی‌های سود موقعیت
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - دریافت عکس‌برداری موقعیت‌های کنونی
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - دریافت سفارش‌های تاریخی
