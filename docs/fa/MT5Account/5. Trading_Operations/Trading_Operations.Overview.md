# MT5Account - عملیات معاملاتی - مرور کلی

> اجرا، اصلاح و مدیریت معاملات: ارسال سفارش‌ها، بستن موقعیت‌ها، اعتبارسنجی درخواست‌ها، محاسبهٔ مارجین.

## 📁 چه چیزی اینجاست

### اجرای سفارش

* **[order_send](./order_send.md)** - ارسال سفارش‌های بازار یا معلق.
* **[order_close](./order_close.md)** - بستن موقعیت‌ها یا حذف سفارش‌های معلق.
* **[order_modify](./order_modify.md)** - اصلاح SL/TP، قیمت یا انقضا.

### اعتبارسنجی و محاسبهٔ سفارش

* **[order_check](./order_check.md)** - اعتبارسنجی سفارش‌ها پیش از اجرا.
* **[order_calc_margin](./order_calc_margin.md)** - محاسبهٔ مارجین لازم.
* **[order_calc_profit](./order_calc_profit.md)** - محاسبهٔ سود/زیان بالقوه.

---

## 📚 آموزش‌های گام‌به‌گام

**نکته:** همهٔ عملیات معاملاتی متدهای async هستند. برای مثال‌های مفصل، صفحهٔ هر متد را ببینید.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - مثال‌های اجرای سفارش
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - الگوهای بستن موقعیت
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - مثال‌های اصلاح SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - الگوهای اعتبارسنجی سفارش
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - مثال‌های محاسبهٔ مارجین
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - مثال‌های محاسبهٔ سود/زیان

---

## 🧭 به زبان ساده

* **order_send** -> **باز کردن موقعیت‌ها** یا ثبت سفارش‌های معلق (BUY، SELL، LIMIT، STOP).
* **order_close** -> **بستن موقعیت‌ها** به‌صورت کامل یا جزئی، یا حذف سفارش‌های معلق.
* **order_modify** -> **تغییر SL/TP** یا اصلاح پارامترهای سفارش معلق.
* **order_check** -> **اعتبارسنجی سفارش‌ها** پیش از ارسال (بررسی مارجین، پارامترها).
* **order_calc_margin** -> **محاسبهٔ مارجین** لازم برای معاملات برنامه‌ریزی‌شده.
* **order_calc_profit** -> **محاسبهٔ سود/زیان** برای معاملات برنامه‌ریزی‌شده (تحلیل ریسک/پاداش).

> قاعدهٔ سرانگشتی: **باز کردن** -> `order_send`؛ **بستن** -> `order_close`؛ **تنظیم** -> `order_modify`؛ **اعتبارسنجی** -> `order_check`؛ **برنامه‌ریزی مارجین** -> `order_calc_margin`؛ **برنامه‌ریزی سود** -> `order_calc_profit`.

---

## انتخاب سریع

| اگر نیاز دارید...                                   | استفاده                 | بازگشت                    | ورودی‌های کلیدی                          |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| باز کردن موقعیت بازار (BUY/SELL)                  | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| ثبت سفارش معلق (LIMIT/STOP)                 | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| بستن کامل موقعیت                        | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| بستن جزئی موقعیت                         | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| حذف سفارش معلق                             | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| افزودن/اصلاح Stop Loss یا Take Profit              | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| تغییر قیمت سفارش معلق                       | `order_modify`      | OrderModifyData            | ticket, price                       |
| اعتبارسنجی سفارش پیش از ارسال                    | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (in OrderCheckRequest)                    |
| محاسبهٔ مارجین برای معاملهٔ برنامه‌ریزی‌شده               | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| محاسبهٔ سود/زیان برای معاملهٔ برنامه‌ریزی‌شده          | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> نکته: هر متد یک شیء `request` دریافت می‌کند؛ مقادیر ستون آخر **فیلدهای درون آن request** هستند، نه آرگومان‌های جدای متد.

---

## ℹ️ ارجاع‌های متقابل و نکات ریز

* **کدهای بازگشتی:** همیشه برای موفقیت `returned_code == 10009` را بررسی کنید (order_send/close)، و برای متدهای اعتبارسنجی `== 0`.
* **متدهای async:** همهٔ عملیات معاملاتی async هستند - از `await` استفاده کنید.
* **اتصال مجدد خودکار:** همهٔ متدها اتصال مجدد داخلی از طریق `execute_with_reconnect` دارند.
* **Volume = 0:** در `order_close`، volume=0 یعنی بستن کل موقعیت.
* **تیکت‌ها:** `order_send` مقادیر `deal` (شناسهٔ معامله) و `order` (تیکت سفارش) را برمی‌گرداند؛ **هیچ‌کدام به‌صورت خودکار تیکت موقعیت نیستند**. برای اصلاح یا بستن یک موقعیت، `ticket` آن را از `opened_orders().position_infos` بگیرید.
* **slippage:** برای سفارش‌های بازار slippage مناسب قرار دهید (مثلاً 20 points).
* **SL/TP = 0:** در `order_modify`، برای حذف SL یا TP از 0 استفاده کنید.
* **بررسی پیش از ارسال:** برای سفارش‌های بزرگ همیشه پیش از `order_send` از `order_check` استفاده کنید.
* **محاسبهٔ مارجین:** `order_check` شامل مارجین است، `order_calc_margin` فقط مارجین را محاسبه می‌کند.
* **محاسبهٔ سود:** `order_calc_profit` سود/زیان بالقوه را برای تحلیل ریسک/پاداش محاسبه می‌کند.
* **سطح freeze:** نمی‌توان سفارش‌های بسیار نزدیک به قیمت بازار را اصلاح کرد (تنظیم کارگزار).
* **حداقل فاصله:** کارگزار حداقل فاصله از قیمت کنونی را برای SL/TP اعمال می‌کند.

---

## 🟢 قطعه‌کدهای کمینه

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# ارسال سفارش BUY بازار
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] معامله: #{result.deal}, قیمت: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# بستن موقعیت
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # بستن کل
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] موقعیت بسته شد")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# اصلاح Stop Loss
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 مقدار TP را حذف می‌کند؛ برای حفظ آن، مقدار کنونی را پاس دهید
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL به {new_sl} اصلاح شد")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# بررسی سفارش پیش از ارسال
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # ساخت درخواست معامله
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # ابتدا بررسی کنید
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] مارجین: ${check_result.mql_trade_check_result.margin:.2f}")

            # ارسال سفارش
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] معامله: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# محاسبهٔ مارجین
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"مارجین لازم: ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# گردش‌کار کامل معاملاتی
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. محاسبهٔ مارجین
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] مارجین: ${margin_result.margin:.2f}")

        # 2. بررسی سفارش
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] بررسی ناموفق بود: {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] سفارش معتبر است، مارجین آزاد پس از: ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. ارسال سفارش
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] ارسال ناموفق بود: {send_result.returned_code_description}")
            return

        print(f"[3] سفارش ارسال شد! معامله: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. اصلاح برای افزودن SL/TP
        await asyncio.sleep(1)  # کمی صبر کنید


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP افزوده شد: SL={sl:.5f}, TP={tp:.5f}")

        # 5. بعداً... بستن موقعیت
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] موقعیت بسته شد")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# عملیات دسته‌ای
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # باز کردن چند موقعیت

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # صبر کنید...
        await asyncio.sleep(10)

        # بستن همهٔ موقعیت‌ها
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 همچنین ببینید

* **موقعیت‌ها:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - دریافت موقعیت‌های کنونی
* **تاریخچه:** [order_history](../3.%20Positions_Orders/order_history.md) - دریافت تاریخچهٔ سفارش
* **حساب:** [account_summary](../1.%20Account_Information/account_summary.md) - دریافت وضعیت حساب
* **قیمت‌ها:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - دریافت قیمت‌های کنونی
