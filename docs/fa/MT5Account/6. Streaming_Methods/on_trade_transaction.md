# استریم رویدادهای تراکنش معامله

> **درخواست:** اشتراک در رویدادهای بی‌درنگ تراکنش معامله (ردپای تفصیلی حسابرسی).

**اطلاعات API:**

* **Python API:** `MT5Account.on_trade_transaction(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **تعریف Proto:** `OnTradeTransaction` (تعریف‌شده در `mt5-term-api-subscriptions.proto`)

### RPC

* **سرویس:** `mt5_term_api.SubscriptionService`
* **متد:** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **کلاینت سطح‌پایین (تولیدشده):** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        اشتراک در رویدادهای بی‌درنگ تراکنش معامله.

        Yields:
            OnTradeTransactionData: دادهٔ تراکنش معامله.
        """
```

**پیام درخواست:**

```protobuf
message OnTradeTransactionRequest {
  // بدون پارامتر - در همهٔ تراکنش‌های معامله مشترک می‌شود
}
```

## 💬 فقط نکات ضروری

* **چیست.** استریم بی‌درنگ رویدادهای تفصیلی تراکنش معامله (جامع‌ترین).
* **چرا لازم است.** ردپای کامل حسابرسی، ثبت تفصیلی تراکنش، تأیید معامله.
* **رویدادمحور.** به‌روزرسانی‌ها بلافاصله با هر رویداد تراکنش فعال می‌شوند.

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* ساخت لاگ‌های کامل حسابرسی معامله
* ردیابی چرخهٔ عمر تفصیلی تراکنش
* پایش تفصیلی تغییرات state سفارش
* تأیید اجرای معامله
* اشکال‌زدایی عملیات معاملاتی
* پیاده‌سازی منطق مبتنی بر تراکنش
* ساخت ژورنال‌های تفصیلی معامله

---

## 🔽 ورودی

| پارامتر              | نوع                            | توضیح                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو استریم (اختیاری)          |

---

## ⬆️ خروجی - Async Generator

یک async generator برمی‌گرداند که شیء‌های `OnTradeTransactionData` را yield می‌کند.

**فیلدهای OnTradeTransactionData:**

| فیلد                          | نوع                       | توضیح                                |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | نوع تراکنش                     |
| `trade_transaction`           | `MqlTradeTransaction`     | اطلاعات تفصیلی تراکنش     |
| `trade_request`               | `MqlTradeRequest`         | درخواست اصلی معامله               |
| `trade_result`                | `MqlTradeResult`          | نتیجهٔ اجرای معامله               |
| `account_info`                | `OnEventAccountInfo`      | state کنونی حساب                |
| `terminal_instance_guid_id`   | `str`                     | شناسهٔ نمونهٔ ترمینال         |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**enum نوع معامله (SUB_ENUM_DEAL_TYPE):**

| نام                                       | مقدار | توضیح                                |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | معاملهٔ خرید                             |
| `SUB_DEAL_TYPE_SELL`                      | 1     | معاملهٔ فروش                            |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | عملیات موجودی                    |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | عملیات اعتبار                   |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | هزینهٔ اضافی                    |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | اصلاح                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | پاداش                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | کمیسیون                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | کمیسیون روزانه                     |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | کمیسیون ماهانه                   |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | کمیسیون روزانهٔ نماینده               |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | کمیسیون ماهانهٔ نماینده             |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | نرخ بهره                        |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | معاملهٔ خرید لغوشده                    |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | معاملهٔ فروش لغوشده                   |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**enum ورود معامله (SUB_ENUM_DEAL_ENTRY):**

| نام                        | مقدار | توضیح                                |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | ورود به موقعیت                  |
| `SUB_DEAL_ENTRY_OUT`       | 1     | خروج از موقعیت                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | معکوس موقعیت                  |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | بستن با موقعیت مخالف           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**enum دلیل معامله (SUB_ENUM_DEAL_REASON):**

| نام                                   | مقدار | توضیح                                |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | معامله ثبت‌شده از ترمینال دسکتاپ    |
| `SUB_DEAL_REASON_MOBILE`              | 1     | معامله ثبت‌شده از اپ موبایل          |
| `SUB_DEAL_REASON_WEB`                 | 2     | معامله ثبت‌شده از ترمینال وب        |
| `SUB_DEAL_REASON_EXPERT`              | 3     | معامله ثبت‌شده توسط Expert Advisor        |
| `SUB_DEAL_REASON_SL`                  | 4     | معامله به‌دلیل فعال‌شدن Stop Loss     |
| `SUB_DEAL_REASON_TP`                  | 5     | معامله به‌دلیل فعال‌شدن Take Profit   |
| `SUB_DEAL_REASON_SO`                  | 6     | معامله به‌دلیل Stop Out                 |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | معامله به‌دلیل rollover                 |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | معامله به‌دلیل مارجین متغیر         |
| `SUB_DEAL_REASON_SPLIT`               | 9     | معامله به‌دلیل split                    |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | معامله به‌دلیل اقدام شرکتی         |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | موقعیت از ترمینال دسکتاپ       |
| `SUB_POSITION_REASON_MOBILE`   | 2     | موقعیت از اپ موبایل             |
| `SUB_POSITION_REASON_WEB`      | 3     | موقعیت از ترمینال وب           |
| `SUB_POSITION_REASON_EXPERT`   | 4     | موقعیت از Expert Advisor         |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**فیلدهای MqlTradeTransaction (فهرست جزئی):**

| فیلد                       | نوع      | توضیح                                    |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | شمارهٔ تیکت معامله                       |
| `order_ticket`             | `uint64` | شمارهٔ تیکت سفارش                      |
| `symbol`                   | `string` | نماد معاملاتی                           |
| `type`                     | `enum`   | نوع تراکنش                         |
| `order_type`               | `enum`   | نوع سفارش (market، limit، stop و غیره)   |
| `order_state`              | `enum`   | state سفارش (started، placed و غیره)      |
| `deal_type`                | `enum`   | نوع معامله (buy، sell)                    |
| `order_time_type`          | `enum`   | نوع زمان سفارش (GTC، DAY و غیره)         |
| `price`                    | `double` | قیمت                                    |
| `price_stop_loss`          | `double` | قیمت stop loss                          |
| `price_take_profit`        | `double` | قیمت take profit                        |
| `volume`                   | `double` | حجم                                   |
| `position_ticket`          | `uint64` | تیکت موقعیت                          |

**فیلدهای MqlTradeRequest:**

| فیلد          | نوع      | توضیح                                    |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | نوع عملیات معامله                     |
| `magic`       | `uint64` | شناسهٔ Expert Advisor                        |
| `order`       | `uint64` | تیکت سفارش                             |
| `symbol`      | `string` | نماد معاملاتی                           |
| `volume`      | `double` | حجم درخواستی                         |
| `price`       | `double` | قیمت                                    |

**فیلدهای MqlTradeResult:**

| فیلد                           | نوع      | توضیح                                    |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | کد بازگشت داخلی                     |
| `trade_return_code`            | `uint32` | کد بازگشت عملیات                    |
| `deal_ticket`                  | `uint64` | تیکت معامله                              |
| `order_ticket`                 | `uint64` | تیکت سفارش                             |
| `deal_volume`                  | `double` | حجم معامله                              |
| `deal_price`                   | `double` | قیمت معامله                               |
| `current_bid`                  | `double` | قیمت Bid کنونی                        |
| `current_ask`                  | `double` | قیمت Ask کنونی                        |
| `broker_comment_to_operation`  | `string` | توضیح کارگزار                           |
| `terminal_dispatch_request_id` | `uint32` | شناسهٔ درخواست ترمینال                      |
| `return_code_external`         | `int32`  | کد بازگشت خارجی (کارگزار)            |

---


## 📚 آموزش

برای توضیح تفصیلی خط‌به‌خط همراه با مثال، ببینید:
**[OnTradeTransaction - نحوهٔ کار](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای استریم `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی دارند و از طریق `execute_stream_with_reconnect` به‌صورت خودکار اتصال مجدد برقرار می‌کنند.
* **async generator:** متد یک async generator برمی‌گرداند - برای مصرف داده از `async for` استفاده کنید.
* **مفصل‌ترین:** این جامع‌ترین استریم تراکنش است - شامل دادهٔ کامل درخواست/نتیجه.
* **بدون پارامتر:** به‌صورت خودکار در همهٔ تراکنش‌های معامله مشترک می‌شود.
* **رویدادمحور:** به‌روزرسانی‌ها بلافاصله هنگام رخ‌دادن تراکنش‌ها می‌رسند (نه دوره‌ای).
* **چرخهٔ عمر کامل:** ثبت، تغییر، اجرا و لغو سفارش را ردیابی می‌کند.
* **شامل شکست‌ها:** رویدادها را برای تراکنش‌های موفق و ناموفق دریافت می‌کند.
* **پرمصرف در resource:** مفصل‌ترین استریم - اگر به این سطح از جزئیات نیاز ندارید از `on_trade` استفاده کنید.

---

## 🔗 نمونه‌های استفاده

### 1) پایشگر پایهٔ تراکنش

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[TRANSACTION EVENT]")
            print(f"   نوع: {tx.type}")
            print(f"   نماد: {tx.symbol}")
            print(f"   سفارش: #{tx.order_ticket}")
            print(f"   معامله: #{tx.deal_ticket}")
            print(f"   موقعیت: #{tx.position_ticket}")
            print(f"   قیمت: {tx.price}")
            print(f"   حجم: {tx.volume}")
            print(f"   state سفارش: {tx.order_state}")

            # نمایش درخواست در صورت وجود
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   درخواست:")
                print(f"     نماد: {req.symbol}")
                print(f"     حجم: {req.volume}")
                print(f"     قیمت: {req.price}")

            # نمایش نتیجه در صورت وجود
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   نتیجه:")
                print(f"     کد بازگشت: {res.trade_return_code}")
                print(f"     توضیح: {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nتوقف پایشگر تراکنش...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) لاگ کامل حسابرسی تراکنش

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # نوشتن در لاگ حسابرسی
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] تراکنش ثبت شد: "
                      f"سفارش #{tx.order_ticket}، معامله #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nتوقف لاگ حسابرسی...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) ردیاب چرخهٔ عمر سفارش

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> فهرست stateها

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # ردیابی تغییرات state سفارش
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] سفارش #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. state: {state['state']}، "
                          f"نوع: {state['type']}، "
                          f"قیمت: {state['price']}")

    except KeyboardInterrupt:
        print("\nتوقف ردیاب چرخهٔ عمر...")
        print(f"\n{len(order_states)} سفارش ردیابی شد")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) پایشگر تراکنش ناموفق

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # بررسی تراکنش‌های ناموفق
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # نه DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[FAILED TRANSACTION #{failed_count}]")
                print(f"   کد بازگشت: {res.trade_return_code}")
                print(f"   توضیح: {res.broker_comment_to_operation}")
                print(f"   نماد: {tx.symbol}")
                print(f"   سفارش: #{tx.order_ticket}")
                print(f"   حجم درخواستی: {tx.volume}")
                print(f"   قیمت: {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   درخواست اصلی:")
                    print(f"     عملیات: {req.action}")
                    print(f"     نماد: {req.symbol}")
                    print(f"     حجم: {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nتوقف پایشگر. مجموع ناموفق: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) جمع‌آورندهٔ آمار تراکنش

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # بررسی موفقیت/شکست
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # چاپ آمار
        print("\n" + "=" * 70)
        print("گزارش آمار تراکنش")
        print("=" * 70)
        print(f"مجموع تراکنش‌ها:  {stats['total_transactions']:>6,}")
        print(f"موفق:          {stats['successful']:>6,}")
        print(f"ناموفق:              {stats['failed']:>6,}")

        print("\nبر اساس نوع:")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  نوع {tx_type}: {count:>6,}")

        print("\nبر اساس state:")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  state {state}: {count:>6,}")

        print("\nبر اساس نماد:")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol}: {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# جمع‌آوری آمار به مدت 5 دقیقه
asyncio.run(collect_transaction_stats(300))
```

### 6) ژورنال بی‌درنگ معامله

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # ساخت ورودی ژورنال
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # افزودن اطلاعات نتیجه در صورت وجود
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # افزودن موجودی حساب
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # نمایش ورودی
            print(f"\n{'=' * 70}")
            print(f"ورودی ژورنال #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"زمان:       {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"نماد:     {entry['symbol']}")
            print(f"نوع:       {entry['type']}")
            print(f"سفارش:      #{entry['order_ticket']}")
            print(f"معامله:       #{entry['deal_ticket']}")
            print(f"موقعیت:   #{entry['position_ticket']}")
            print(f"قیمت:      {entry['price']}")
            print(f"حجم:     {entry['volume']}")
            print(f"SL:         {entry['sl']}")
            print(f"TP:         {entry['tp']}")
            print(f"state:      {entry['order_state']}")

            if 'balance' in entry:
                print(f"موجودی:    ${entry['balance']:.2f}")
                print(f"Equity:     ${entry['equity']:.2f}")

            # ذخیرهٔ دوره‌ای ژورنال
            if len(journal_entries) % 10 == 0:
                print(f"\n[SAVED] {len(journal_entries)} ورودی در ژورنال")

    except KeyboardInterrupt:
        print(f"\n\nتوقف ژورنال. مجموع ورودی‌ها: {len(journal_entries)}")

        # صدور ژورنال
        with open('trade_journal.txt', 'w') as f:
            f.write("ژورنال معامله\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"ورودی #{i}\n")
                f.write(f"  زمان: {entry['timestamp']}\n")
                f.write(f"  نماد: {entry['symbol']}\n")
                f.write(f"  سفارش: #{entry['order_ticket']}\n")
                f.write(f"  قیمت: {entry['price']}\n")
                f.write("\n")

        print(f"ژورنال به trade_journal.txt صادر شد")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 همچنین ببینید

* [OnTrade](./on_trade.md) - استریم ساده‌تر رویداد معامله (کم‌جزئیات‌تر)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - ارسال سفارش‌های معامله
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - تأیید سفارش پیش از ارسال
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - دریافت سفارش‌های تاریخی
