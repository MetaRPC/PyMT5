# بررسی اعتبار سفارش

> **درخواست:** اعتبارسنجی اینکه آیا یک درخواست معامله می‌تواند تحت شرایط کنونی بازار اجرا شود.

**اطلاعات API:**

* **API پایتون:** `MT5Account.order_check(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradeFunctions`
* **تعریف Proto:** `OrderCheck` (تعریف‌شده در `mt5-term-api-trade-functions.proto`)
* **enumها در این متد:** 4 enum با 23 ثابت (4 ورودی)

### RPC

* **سرویس:** `mt5_term_api.TradeFunctions`
* **متد:** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 فقط نکات ضروری

* **چیست.** درخواست‌های معامله را پیش از اجرا اعتبارسنجی می‌کند.
* **چرا لازم است.** بررسی اینکه حساب مارجین کافی دارد و اعتبارسنجی پارامترهای سفارش.
* **پیش از ارسال استفاده کنید.** همیشه پیش از ارسال، سفارش‌ها را بررسی کنید تا از رد شدن جلوگیری شود.

---

## 🎯 هدف

برای این موارد از آن استفاده کنید:

* تأیید مارجین کافی پیش از باز کردن موقعیت‌ها
* اعتبارسنجی پارامترهای سفارش (price، volume، SL/TP)
* بررسی محدودیت‌های کارگزار
* محاسبهٔ نیازمندی‌های مارجین
* تخمین تغییرات موجودی/Equity
* جلوگیری از رد شدن سفارش‌ها


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        بررسی می‌کند که آیا یک درخواست معامله می‌تواند با موفقیت اجرا شود.

        Returns:
            OrderCheckData: نتیجهٔ بررسی درخواست معامله.
        """
```

**پیام درخواست:**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | درخواست معامله برای اعتبارسنجی                     |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

---

## ⬆️ خروجی

شیء `OrderCheckData` را با نتایج اعتبارسنجی برمی‌گرداند.

**فیلدهای OrderCheckData:**

| فیلد                    | نوع                          | توضیح                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | ساختار نتیجهٔ اعتبارسنجی          |

**فیلدهای MrpcMqlTradeCheckResult:**

| فیلد                | نوع      | توضیح                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | کد بازگشتی (0 = موفق)            |
| `balance_after_deal` | `double`  | موجودی پس از اجرای سفارش        |
| `equity_after_deal`  | `double`  | Equity پس از اجرای سفارش         |
| `profit`             | `double`  | سود/زیان تخمینی                |
| `margin`             | `double`  | مارجین لازم                      |
| `free_margin`        | `double`  | مارجین آزاد پس از سفارش              |
| `margin_level`       | `double`  | درصد سطح مارجین              |
| `comment`            | `string`  | توضیح یا شرح خطا         |

---

## 🧱 enumهای مرتبط (از proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

در `MrpcMqlTradeRequest` برای مشخص‌کردن نوع عملیات معامله استفاده می‌شود.

| نام ثابت           | مقدار | توضیح                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | ثبت سفارش بازار                   |
| `TRADE_ACTION_PENDING`  | 1     | ثبت سفارش معلق                  |
| `TRADE_ACTION_SLTP`     | 2     | اصلاح SL/TP                         |
| `TRADE_ACTION_MODIFY`   | 3     | اصلاح سفارش                         |
| `TRADE_ACTION_REMOVE`   | 4     | حذف سفارش                           |
| `TRADE_ACTION_CLOSE_BY` | 5     | بستن با موقعیت مخالف           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# دسترسی به مقادیر enum
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

در `MrpcMqlTradeRequest` برای مشخص‌کردن نوع سفارش استفاده می‌شود.

| نام ثابت                  | مقدار | توضیح                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | سفارش خرید بازار                     |
| `ORDER_TYPE_TF_SELL`           | 1     | سفارش فروش بازار                    |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | سفارش معلق buy limit              |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | سفارش معلق sell limit             |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | سفارش معلق buy stop               |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | سفارش معلق sell stop              |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | سفارش معلق buy stop limit         |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | سفارش معلق sell stop limit        |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | بستن با موقعیت مخالف           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# دسترسی به مقادیر enum
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

در `MrpcMqlTradeRequest` برای مشخص‌کردن حالت پرکردن سفارش استفاده می‌شود.

| نام ثابت           | مقدار | توضیح                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | اجرای حجم در دسترس، باقی‌مانده در سیستم باقی می‌ماند                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# دسترسی به مقادیر enum
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

در `MrpcMqlTradeRequest` برای مشخص‌کردن طول عمر سفارش استفاده می‌شود.

| نام ثابت              | مقدار | توضیح                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | معتبر تا لغو                  |
| `ORDER_TIME_DAY`           | 1     | معتبر تا پایان روز معاملاتی جاری        |
| `ORDER_TIME_SPECIFIED`     | 2     | معتبر تا تاریخ و زمان مشخص             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | معتبر تا روز مشخص              |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# دسترسی به مقادیر enum
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[OrderCheck - چگونه کار می‌کند](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **بدون اجرا:** این متد سفارش را اجرا نمی‌کند، فقط آن را اعتبارسنجی می‌کند.
* **ساختار تودرتو:** درخواست از `OrderCheckRequest` استفاده می‌کند که شامل `MrpcMqlTradeRequest` است.
* **بررسی مارجین:** مارجین لازم و مارجین آزاد پس از سفارش را برمی‌گرداند.
* **کد بازگشتی:** فیلد `returned_code` را بررسی کنید (0 = موفق).
* **بهترین روش:** همیشه پیش از ارسال بررسی کنید، به‌ویژه برای حجم‌های بزرگ.
* **تضمین اجرا نیست:** یک بررسی موفق، پرشدن سفارش را تضمین نمی‌کند؛ شرایط بازار (price، spread، margin) می‌تواند پیش از `order_send` تغییر کند.

---

## 🔗 نمونه‌های استفاده

### 1) اعتبارسنجی پایهٔ سفارش

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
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
        # ساخت درخواست بررسی سفارش
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # بررسی اعتبار سفارش
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = معتبر
            print(f"[VALID] سفارش می‌تواند اجرا شود!")
            print(f"  مارجین لازم: ${result.mql_trade_check_result.margin:.2f}")
            print(f"  مارجین آزاد پس از: ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  موجودی پس از: ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALID] سفارش نمی‌تواند اجرا شود!")
            print(f"  کد: {result.mql_trade_check_result.returned_code}")
            print(f"  توضیح: {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) الگوی بررسی و ارسال

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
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
        # ساخت درخواست بررسی سفارش
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # ابتدا سفارش را بررسی کنید
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[CHECK PASSED] سفارش معتبر است")
            print(f"  مارجین: ${check_result.mql_trade_check_result.margin:.2f}")

            # حالا سفارش را به‌عنوان سفارش بازار ارسال کنید.
            # OrderSendRequest تخت است (بدون mql_trade_request) و در trading_helper قرار دارد.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] سفارش اجرا شد!")
                print(f"  معامله: #{send_result.deal}")
                print(f"  قیمت: {send_result.price}")
            else:
                print(f"[FAILED] {send_result.returned_code_description}")
        else:
            print(f"[CHECK FAILED] نمی‌توان سفارش را ارسال کرد")
            print(f"  دلیل: {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) بررسی چند حجم

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("در حال بررسی حجم‌ها برای EURUSD BUY:")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"مارجین: ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"آزاد: ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[FAIL] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) یافتن بیشینهٔ حجم

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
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
        max_volume = 0.01
        step = 0.01

        # جستجوی دودویی برای بیشینهٔ حجم
        current = 0.01

        while current <= 10.0:  # بررسی حداکثر تا 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RESULT] بیشینهٔ حجم: {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) محاسبه‌گر استفاده از مارجین

> **نکته:** مارجین لازم حداکثر زیان معامله نیست. این **استفاده از مارجین** را اندازه می‌گیرد، نه ریسک؛ برای ریسک واقعی (زیان تا SL) از `order_calc_profit` استفاده کنید.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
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
        # دریافت موجودی کنونی
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # بررسی سفارش
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[MARGIN USAGE]")
            print(f"  حجم: {volume:.2f} lots")
            print(f"  موجودی کنونی: ${current_balance:,.2f}")
            print(f"  مارجین لازم: ${margin_required:,.2f}")
            print(f"  استفاده از مارجین: {margin_use_percent:.2f}% از موجودی")
            print(f"  مارجین آزاد پس از: ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERROR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) اعتبارسنجی سفارش پیش از معاملهٔ خودکار

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """اعتبارسنجی سفارش پیش از اجرا"""

        # بررسی سفارش
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # بررسی آستانهٔ مارجین آزاد (مثلاً حداقل 30%)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'مارجین آزاد ناکافی (< 30%)'
            }

        # اجرای سفارش. OrderSendRequest تخت است (بدون mql_trade_request) و در
        # trading_helper قرار دارد؛ فیلدهای اعتبارسنجی‌شده را نگاشت کنید (انواع سفارش TF
        # و TMT5 مقادیر عددی یکسانی دارند، پس order_type -> operation امن است).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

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

    validator = OrderValidator(account)

    try:
        # ساخت درخواست معامله
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCESS] معامله: #{result['deal']}, قیمت: {result['price']}")
        else:
            print(f"[FAILED] مرحله: {result['stage']}, خطا: {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 همچنین ببینید

* [OrderSend](./order_send.md) - ارسال سفارش‌ها پس از اعتبارسنجی
* [OrderCalcMargin](./order_calc_margin.md) - فقط محاسبهٔ مارجین
* [OrderCalcProfit](./order_calc_profit.md) - محاسبهٔ سود/زیان بالقوه
* [AccountSummary](../1.%20Account_Information/account_summary.md) - دریافت موجودی/مارجین حساب
