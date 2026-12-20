# اصلاح سفارش یا موقعیت

> **درخواست:** اصلاح Stop Loss، Take Profit، قیمت یا انقضای یک سفارش/موقعیت.

**اطلاعات API:**

* **API پایتون:** `MT5Account.order_modify(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradingHelper`
* **تعریف Proto:** `OrderModify` (تعریف‌شده در `mt5-term-api-trading-helper.proto`)
* **enumها در این متد:** 1 enum با 4 ثابت (1 ورودی)

### RPC

* **سرویس:** `mt5_term_api.TradingHelper`
* **متد:** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 فقط نکات ضروری

* **چیست.** SL/TP، قیمت یا انقضای سفارش‌ها/موقعیت‌های موجود را اصلاح می‌کند.
* **چرا لازم است.** تنظیم سطوح مدیریت ریسک یا پارامترهای سفارش معلق.
* **تنظیم روی صفر.** برای حذف SL یا TP از 0 استفاده کنید.

---

## 🎯 هدف

برای این موارد از آن استفاده کنید:

* افزودن یا اصلاح سطوح Stop Loss
* افزودن یا اصلاح سطوح Take Profit
* تغییر قیمت سفارش‌های معلق
* به‌روزرسانی زمان‌های انقضای سفارش
* تنظیم trailing stopها
* حذف SL/TP (تنظیم روی 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        یک سفارش یا موقعیت موجود را به‌صورت async اصلاح می‌کند.

        Returns:
            OrderModifyData: پاسخ شامل اطلاعات به‌روزشدهٔ سفارش/معامله.
        """
```

**پیام درخواست:**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | درخواست اصلاح (فیلدهای بالا را ببینید)       |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

---

## ⬆️ خروجی

شیء `OrderModifyData` را برمی‌گرداند.

**فیلدهای OrderModifyData:**

| فیلد                         | نوع      | توضیح                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | کد بازگشتی (10009 = موفق)        |
| `returned_string_code`        | `string`  | کد بازگشتی رشته‌ای                   |
| `returned_code_description`   | `string`  | شرح کد بازگشتی           |
| `deal`                        | `uint64`  | تیکت معامله (در صورت اجرا)            |
| `order`                       | `uint64`  | تیکت سفارش                         |
| `volume`                      | `double`  | حجم                               |
| `price`                       | `double`  | قیمت اجرا                      |
| `bid`                         | `double`  | قیمت bid کنونی                    |
| `ask`                         | `double`  | قیمت ask کنونی                    |
| `comment`                     | `string`  | توضیح کارگزار                       |
| `request_id`                  | `uint64`  | شناسهٔ درخواست                           |
| `ret_code_external`           | `uint32`  | کد بازگشتی خارجی                 |

---

## 🧱 enumهای مرتبط (از proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

در `OrderModifyRequest` برای مشخص‌کردن نوع زمان انقضا استفاده می‌شود.

| نام ثابت                   | مقدار | توضیح                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | معتبر تا لغو                  |
| `TMT5_ORDER_TIME_DAY`           | 1     | معتبر تا پایان روز معاملاتی جاری        |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | معتبر تا تاریخ مشخص             |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | معتبر تا روز مشخص              |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# دسترسی به مقادیر enum
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---


## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[OrderModify - چگونه کار می‌کند](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **صفر برای حذف:** برای حذف `stop_loss=0` یا `take_profit=0` را تنظیم کنید.
* **حفظ یک سطح:** از آنجا که 0 سطح را حذف می‌کند، برای تغییر یکی و حفظ دیگری، مقدار کنونی سطحی را که می‌خواهید حفظ کنید دوباره ارسال کنید (آن را از `opened_orders().position_infos` بخوانید).
* **تیکت‌ها:** برای یک موقعیت از تیکت موقعیت و برای یک سفارش معلق از تیکت سفارش استفاده کنید. `deal` از `order_send` به‌خودی‌خود تیکت موقعیت نیست.
* **سفارش‌های معلق:** می‌توان قیمت و انقضای سفارش‌های معلق را اصلاح کرد.
* **موقعیت‌های بازار:** برای موقعیت‌های بازار فقط می‌توان SL/TP را اصلاح کرد.
* **حداقل فاصله:** کارگزار حداقل فاصله از قیمت کنونی را برای SL/TP الزامی می‌کند.
* **سطح freeze:** نمی‌توان سفارش‌های خیلی نزدیک به قیمت بازار را اصلاح کرد (تنظیم کارگزار).

---

## 🔗 نمونه‌های استفاده

### 1) افزودن Stop Loss به موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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
        # دریافت قیمت کنونی
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # تنظیم SL به میزان 50 pips زیر قیمت کنونی
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # اصلاح موقعیت برای افزودن SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 مقدار TP را حذف می‌کند (برای حفظ آن، مقدار کنونی‌اش را پاس دهید)
            price=0         # برای موقعیت‌های بازار استفاده نمی‌شود
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss افزوده شد در {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) اصلاح هم‌زمان SL و TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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
        # دریافت قیمت کنونی
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL/TP اصلاح شد!")
        print(f"  SL جدید: {new_sl:.5f}")
        print(f"  TP جدید: {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) حذف Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # برای حذف SL آن را روی 0 تنظیم کنید
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # حذف SL
            take_profit=0,   # 0 مقدار TP را حذف می‌کند (برای حفظ آن، مقدار کنونی‌اش را پاس دهید)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] Stop Loss حذف شد!")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) اصلاح قیمت سفارش معلق

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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
        # دریافت قیمت کنونی
        tick = await account.symbol_info_tick("EURUSD")
        current_bid = tick.bid

        # قیمت جدید BUY LIMIT (15 pips زیر قیمت کنونی)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # تیکت سفارش معلق
            stop_loss=0,
            take_profit=0,
            price=new_price  # قیمت ورود جدید
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] قیمت سفارش معلق به‌روز شد به {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) پیاده‌سازی trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # دریافت قیمت کنونی
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # محاسبهٔ SL جدید
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # فقط در صورتی به‌روزرسانی کنید که SL جدید بالاتر باشد (برای BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL به‌روز شد به {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # بررسی هر ثانیه

    except KeyboardInterrupt:
        print("\ntrailing stop متوقف شد")

    finally:
        await account.channel.close()

# trailing stop به میزان 30 pips پشت قیمت
asyncio.run(trailing_stop(123456, 30))
```

### 6) stop loss سربه‌سر

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # دریافت جزئیات موقعیت
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERROR] موقعیت #{ticket} پیدا نشد")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY، 1 = SELL

        # سود برحسب pips به جهت موقعیت بستگی دارد
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # انتقال SL به نقطهٔ سربه‌سر
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # تنظیم SL روی قیمت ورود
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL به قیمت ورود منتقل شد {entry_price:.5f}")
            print(f"  سود کنونی: {profit_pips:.1f} pips")
        else:
            print(f"[WAITING] سود {profit_pips:.1f} pips < ماشه {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# انتقال به سربه‌سر وقتی سود به 20 pips می‌رسد
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 همچنین ببینید

* [OrderSend](./order_send.md) - باز کردن موقعیت‌ها
* [OrderClose](./order_close.md) - بستن موقعیت‌ها
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - دریافت جزئیات موقعیت
