# ارسال سفارش بازار یا معلق

> **درخواست:** ارسال یک سفارش بازار یا معلق به سرور معاملاتی.

**اطلاعات API:**

* **API پایتون:** `MT5Account.order_send(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **سرویس gRPC:** `mt5_term_api.TradingHelper`
* **تعریف Proto:** `OrderSend` (تعریف‌شده در `mt5-term-api-trading-helper.proto`)
* **enumها در این متد:** 2 enum با 13 ثابت (2 ورودی)

### RPC

* **سرویس:** `mt5_term_api.TradingHelper`
* **متد:** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **کلاینت سطح‌پایین (تولیدشده):** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 فقط نکات ضروری

* **چیست.** سفارش‌های بازار یا معلق را به سرور معاملاتی MT5 ارسال می‌کند.
* **چرا لازم است.** متد اصلی برای باز کردن موقعیت‌ها و ثبت سفارش‌های معلق.
* **کد موفقیت.** کد بازگشتی 10009 به معنای موفقیت است.

---

## 🎯 هدف

برای این موارد از آن استفاده کنید:

* باز کردن موقعیت‌های بازار (BUY یا SELL)
* ثبت سفارش‌های معلق (LIMIT، STOP، STOP_LIMIT)
* تنظیم سطوح Stop Loss و Take Profit
* مشخص‌کردن انقضای سفارش
* افزودن توضیح سفارش و magic number

---

## 📚 آموزش

برای توضیح خط‌به‌خط مفصل همراه با مثال‌ها، ببینید:
**[OrderSend - چگونه کار می‌کند](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        یک سفارش بازار یا معلق را به‌صورت async به سرور معاملاتی ارسال می‌کند.

        Returns:
            OrderSendData: پاسخ همراه با دادهٔ تأیید معامله/سفارش.
        """
```

**پیام درخواست:**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 ورودی

| پارامتر            | نوع                           | توضیح                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | درخواست سفارش (فیلدهای بالا را ببینید)              |
| `deadline`           | `Optional[datetime]`           | مهلت برای عملیات (اختیاری)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو درخواست (اختیاری)        |

---

## ⬆️ خروجی

شیء `OrderSendData` را برمی‌گرداند.

**فیلدهای OrderSendData:**

| فیلد                         | نوع      | توضیح                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | کد بازگشتی (10009 = موفق)        |
| `deal`                        | `uint32`  | تیکت معامله (برای سفارش‌های بازار)      |
| `order`                       | `uint32`  | تیکت سفارش (برای سفارش‌های معلق)    |
| `volume`                      | `double`  | حجم اجراشده                      |
| `price`                       | `double`  | قیمت اجرا                      |
| `bid`                         | `double`  | قیمت Bid کنونی                    |
| `ask`                         | `double`  | قیمت Ask کنونی                    |
| `comment`                     | `string`  | توضیح کارگزار                       |
| `request_id`                  | `uint32`  | شناسهٔ درخواست                           |
| `ret_code_external`           | `uint64`  | کد بازگشتی خارجی                 |
| `returned_string_code`        | `string`  | کد بازگشتی رشته‌ای                   |
| `returned_code_description`   | `string`  | شرح کد بازگشتی           |

---

## 🧱 enumهای مرتبط (از proto)

### `TMT5_ENUM_ORDER_TYPE`

در `OrderSendRequest` برای مشخص‌کردن نوع سفارش استفاده می‌شود.

| نام ثابت                     | مقدار | توضیح                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | سفارش خرید بازار                     |
| `TMT5_ORDER_TYPE_SELL`            | 1     | سفارش فروش بازار                    |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | سفارش معلق buy limit              |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | سفارش معلق sell limit             |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | سفارش معلق buy stop               |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | سفارش معلق sell stop              |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | سفارش معلق buy stop limit         |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | سفارش معلق sell stop limit        |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | بستن با موقعیت مقابل           |

**استفاده:**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# دسترسی به مقادیر enum
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

در `OrderSendRequest` برای مشخص‌کردن طول عمر سفارش استفاده می‌شود.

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

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای `MT5Account` در برابر خطاهای گذرای gRPC با اتصال مجدد خودکار از طریق `execute_with_reconnect` محافظت داخلی دارند.
* **کد بازگشتی:** همیشه `returned_code == 10009` را برای تأیید موفقیت بررسی کنید.
* **بازار در برابر معلق:** برای سفارش‌های بازار از operation 0 (BUY) یا 1 (SELL) و برای سفارش‌های معلق از کدهای دیگر استفاده کنید.
* **Slippage:** برای سفارش‌های بازار slippage مناسب تنظیم کنید تا امکان حرکت قیمت فراهم شود.
* **حجم:** حجم برحسب lots مشخص می‌شود (مثلاً 0.01 = 1 micro lot).
* **SL/TP:** می‌توان آن را هنگام ثبت سفارش تنظیم کرد یا بعداً اصلاح کرد.
* **Magic number:** از `expert_id` برای شناسایی سفارش‌های EA خود استفاده کنید.
* **نتیجه (deal/order):** `order_send` مقادیر `deal` (شناسهٔ معامله) و `order` (تیکت سفارش معلق) را برمی‌گرداند. برای اصلاح یا بستن **موقعیت** حاصل، از `deal` به‌عنوان تیکت موقعیت استفاده نکنید: تیکت را از `opened_orders().position_infos` بگیرید.
* **اعتبارسنجی:** پیش از ارسال، از `order_check` برای اعتبارسنجی سفارش استفاده کنید.

---

## 🔗 نمونه‌های استفاده

### 1) ارسال سفارش خرید بازار (BUY)

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # ساخت درخواست سفارش خرید بازار
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 برای سفارش‌های بازار
            slippage=20,  # حداکثر 20 points slippage
            stop_loss=0,  # بدون SL
            take_profit=0,  # بدون TP
            comment="Market BUY",
            expert_id=12345
        )

        # ارسال سفارش
        result = await account.order_send(request)

        # بررسی نتیجه
        if result.returned_code == 10009:
            print(f"[SUCCESS] سفارش اجرا شد!")
            print(f"  Deal: #{result.deal}")
            print(f"  حجم: {result.volume}")
            print(f"  قیمت: {result.price}")
            print(f"  Bid: {result.bid}, Ask: {result.ask}")
        else:
            print(f"[FAILED] کد: {result.returned_code}")
            print(f"  شرح: {result.returned_code_description}")
            print(f"  توضیح: {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) ارسال سفارش بازار با SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # ابتدا قیمت کنونی را دریافت کنید
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # محاسبهٔ سطوح SL/TP (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips پایین‌تر
        tp_price = current_ask + (50 * pip_size)  # 50 pips بالاتر

        # ساخت سفارش BUY با SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] سفارش با SL/TP اجرا شد!")
            print(f"  ورود: {result.price:.5f}")
            print(f"  SL: {sl_price:.5f}")
            print(f"  TP: {tp_price:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) ثبت سفارش معلق BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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

        # ثبت BUY LIMIT به میزان 20 pips زیر قیمت کنونی
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # ساخت سفارش BUY LIMIT
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # برای سفارش‌های معلق استفاده نمی‌شود
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] سفارش BUY LIMIT ثبت شد!")
            print(f"  Order: #{result.order}")
            print(f"  قیمت: {limit_price:.5f}")
            print(f"  کنونی: {current_bid:.5f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) ثبت سفارش BUY STOP با انقضا

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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

        current_ask = tick.ask

        # ثبت BUY STOP به میزان 20 pips بالای قیمت کنونی
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # تنظیم انقضا به 1 ساعت بعد از اکنون
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # ساخت سفارش BUY STOP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] سفارش BUY STOP ثبت شد!")
            print(f"  Order: #{result.order}")
            print(f"  قیمت: {stop_price:.5f}")
            print(f"  انقضا: {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) چند سفارش با مدیریت خطا

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[FAIL] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERROR] {symbol}: {e}")

        print(f"\n[SUMMARY] موفق: {successful}، ناموفق: {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) سفارش با منطق تلاش مجدد

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # ثانیه

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[ATTEMPT {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCESS] سفارش در تلاش {attempt} اجرا شد!")
                print(f"  Deal: #{result.deal}")
                print(f"  قیمت: {result.price}")
                break
            else:
                print(f"[FAILED] کد: {result.returned_code}")
                print(f"  شرح: {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  تلاش مجدد در {retry_delay} ثانیه...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  حداکثر تلاش‌ها انجام شد. متوقف می‌شود.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 همچنین ببینید

* [OrderCheck](./order_check.md) - اعتبارسنجی سفارش پیش از ارسال
* [OrderModify](./order_modify.md) - اصلاح سفارش‌های موجود
* [OrderClose](./order_close.md) - بستن موقعیت‌ها
* [OrderCalcMargin](./order_calc_margin.md) - محاسبهٔ مارجین لازم
* [OrderCalcProfit](./order_calc_profit.md) - محاسبهٔ سود/زیان بالقوه
