# بستن موقعیت یا سفارش

> **درخواست:** بستن یک موقعیت بازار یا حذف یک سفارش معلق.

**اطلاعات API:**

* **API پایتون:** `MT5Account.order_close(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradingHelper`
* **تعریف Proto:** `OrderClose` (تعریف‌شده در `mt5-term-api-trading-helper.proto`)
* **enumها در این متد:** 1 enum با 3 ثابت (1 خروجی)

### RPC

* **سرویس:** `mt5_term_api.TradingHelper`
* **متد:** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 فقط نکات ضروری

* **چیست.** موقعیت‌های بازار را می‌بندد یا سفارش‌های معلق را حذف می‌کند.
* **چرا لازم است.** خروج از موقعیت‌ها یا لغو سفارش‌های معلق.
* **بستن جزئی.** برای بستن جزئی volume < حجم موقعیت تنظیم کنید، یا 0 برای بستن همه.

---

## 🎯 هدف

برای این موارد از آن استفاده کنید:

* بستن کامل یا جزئی موقعیت‌های بازار
* حذف سفارش‌های معلق
* خروج سریع از موقعیت‌های زیان‌ده
* برداشت سود از موقعیت‌های سودده
* لغو سفارش‌های معلق پرنشده


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        یک سفارش بازار یا معلق را به‌صورت async می‌بندد.

        Returns:
            OrderCloseData: نتیجهٔ بستن و کدهای بازگشتی.
        """
```

**پیام درخواست:**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | درخواست بستن (فیلدهای بالا را ببینید)              |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

---

## ⬆️ خروجی

شیء `OrderCloseData` را برمی‌گرداند.

**فیلدهای OrderCloseData:**

| فیلد                         | نوع      | توضیح                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | کد بازگشتی (10009 = موفق)        |
| `returned_string_code`        | `string`  | کد بازگشتی رشته‌ای                   |
| `returned_code_description`   | `string`  | شرح کد بازگشتی           |
| `close_mode`                  | `int32`   | حالت بستن استفاده‌شده                      |

---

## 🧱 enumهای مرتبط (از proto)

### `MRPC_ORDER_CLOSE_MODE`

در `OrderCloseData` برای مشخص‌کردن حالت بستن استفاده می‌شود.

| نام ثابت                      | مقدار | توضیح                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | بستن کامل موقعیت                  |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | بستن جزئی موقعیت               |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | حذف سفارش معلق                 |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# دسترسی به مقادیر enum
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[OrderClose - چگونه کار می‌کند](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **کد بازگشتی:** همیشه برای تأیید موفقیت `returned_code == 10009` را بررسی کنید.
* **بستن همه:** برای بستن کل موقعیت `volume = 0` را تنظیم کنید.
* **بستن جزئی:** برای بستن جزئی `volume` را روی مقدار مشخص تنظیم کنید.
* **Slippage:** برای موقعیت‌های بازار slippage مناسب تنظیم کنید تا حرکت قیمت مجاز باشد.
* **سفارش‌های معلق:** هنگام بستن سفارش‌های معلق، slippage نادیده گرفته می‌شود.
* **شمارهٔ تیکت:** برای بستن یک **موقعیت**، از تیکت موقعیت استفاده کنید (`opened_orders().position_infos`)؛ برای حذف یک **سفارش معلق**، از تیکت سفارش (`opened_orders().opened_orders`). این همان `deal` از `order_send` نیست.
  
---

## 🔗 نمونه‌های استفاده

### 1) بستن کل موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # بستن موقعیت با تیکت 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = بستن همه
            slippage=20  # حداکثر 20 points slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] موقعیت بسته شد!")
            print(f"  حالت: {result.close_mode}")
        else:
            print(f"[FAILED] کد: {result.returned_code}")
            print(f"  شرح: {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) بستن همهٔ موقعیت‌های باز

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # دریافت همهٔ موقعیت‌های باز
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # بستن هر موقعیت
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # بستن همه
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[CLOSED] موقعیت #{position.ticket}")
            else:
                failed_count += 1
                print(f"[FAILED] موقعیت #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[SUMMARY] بسته‌شده: {closed_count}, ناموفق: {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) بستن جزئی موقعیت

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # بستن نیمی از یک موقعیت 0.10 lot
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # بستن 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] بستن جزئی اجرا شد!")
            print(f"  حجم بسته‌شده: 0.05 lots")
            print(f"  باقی‌مانده: 0.05 lots")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) حذف سفارش معلق

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # حذف سفارش معلق
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # slippage برای سفارش‌های معلق استفاده نمی‌شود
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] سفارش معلق حذف شد!")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) بستن موقعیت‌ها بر اساس نماد

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # دریافت همهٔ موقعیت‌های باز
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # بستن موقعیت‌های یک نماد مشخص
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[CLOSED] موقعیت {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[FAILED] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] بسته‌شده: {len(closed)}, ناموفق: {len(failed)}")

    finally:
        await account.channel.close()

# بستن همهٔ موقعیت‌های EURUSD
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) بستن با تلاش مجدد و مدیریت خطا

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")
            # پیش از ارسال (مجدد) بستن، تأیید کنید که موقعیت هنوز باز است
            # (در برابر تیکت از‌قبل‌بسته‌شده یا کهنه محافظت می‌کند).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] موقعیت #{ticket} دیگر باز نیست؛ چیزی برای بستن نیست.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # مجاز کردن slippage بالاتر برای تلاش‌های مجدد
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCESS] موقعیت در تلاش {attempt} بسته شد!")
                    return True
                else:
                    print(f"[FAILED] کد: {result.returned_code}")
                    print(f"  شرح: {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  تلاش مجدد تا 1 ثانیه...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERROR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[GIVING UP] بستن موقعیت پس از {max_retries} تلاش ناموفق بود")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 همچنین ببینید

* [OrderSend](./order_send.md) - باز کردن موقعیت‌ها
* [OrderModify](./order_modify.md) - اصلاح موقعیت‌ها/سفارش‌ها
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - دریافت موقعیت‌های باز
