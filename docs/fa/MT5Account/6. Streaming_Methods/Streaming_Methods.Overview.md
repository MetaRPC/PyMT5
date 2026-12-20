# MT5Account - متدهای استریم - مرور کلی

> استریم‌های بی‌درنگ: تیک‌ها، معاملات، به‌روزرسانی‌های سود، لاگ تراکنش. از این صفحه برای انتخاب API مناسب برای اشتراک‌های بی‌درنگ استفاده کنید.

## 📁 چه چیزی اینجاست

### به‌روزرسانی‌های بی‌درنگ قیمت

* **[on_symbol_tick](./on_symbol_tick.md)** - استریم تیک بی‌درنگ برای نمادها.

### رویدادهای معاملاتی

* **[on_trade](./on_trade.md)** - تغییرات موقعیت/سفارش (باز شدن، بسته شدن، اصلاح).
* **[on_trade_transaction](./on_trade_transaction.md)** - لاگ تراکنش مفصل (ردگیری کامل ممیزی).

### پایش موقعیت

* **[on_position_profit](./on_position_profit.md)** - به‌روزرسانی‌های دوره‌ای سود/زیان.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - فهرست‌های دوره‌ای تیکت (سبک).

---

## 📚 آموزش‌های گام‌به‌گام

**نکته:** متدهای استریم APIهای مبتنی بر async generator هستند. برای مثال‌های مفصل الگوهای asyncio و مدیریت رویداد، صفحهٔ هر متد را ببینید.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - مثال‌های مفصل استریم تیک
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - الگوهای پایش رویداد معاملاتی
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - مثال‌های لاگ‌گیری تراکنش
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - الگوهای پایش P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - مثال‌های ردگیری تیکت

---

## 🧭 به زبان ساده

* **on_symbol_tick** -> **استریم قیمت‌های زنده** برای نمادها (به‌روزرسانی bid، ask، volume).
* **on_trade** -> **پایش رویدادهای معاملاتی** (باز/بسته/اصلاح‌شدن موقعیت).
* **on_trade_transaction** -> **لاگ ممیزی مفصل** از همهٔ عملیات معاملاتی.
* **on_position_profit** -> **به‌روزرسانی‌های دوره‌ای P/L** برای موقعیت‌های باز.
* **on_positions_and_pending_orders_tickets** -> **فهرست‌های دوره‌ای تیکت** (پایش سبک).

> قاعدهٔ سرانگشتی: به **قیمت‌های زنده** نیاز دارید -> `on_symbol_tick`؛ به **اعلان‌های معامله** نیاز دارید -> `on_trade`؛ به **ممیزی مفصل** نیاز دارید -> `on_trade_transaction`؛ به **پایش P/L** نیاز دارید -> `on_position_profit`.

---

## انتخاب سریع

| اگر نیاز دارید...                                   | استفاده                                         | بازگشت (استریم async)             | ورودی‌های کلیدی                          |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| تیک‌های بی‌درنگ قیمت                            | `on_symbol_tick`                            | OnSymbolTickData                   | فهرست نام نمادها                |
| اعلان‌های رویداد معاملاتی                        | `on_trade`                                  | OnTradeData                        | *(هیچ)*                            |
| لاگ ممیزی مفصل تراکنش                   | `on_trade_transaction`                      | OnTradeTransactionData             | *(هیچ)*                            |
| به‌روزرسانی‌های بی‌درنگ سود/زیان                    | `on_position_profit`                        | OnPositionProfitData               | بازه (ms)، پرچم ignore_empty    |
| تغییرات بی‌درنگ فهرست تیکت                    | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | بازه (ms)                   |

---

## ℹ️ ارجاع‌های متقابل و نکات ریز

* **استریم = async generator** - متدها async generator برمی‌گردانند، برای مصرف داده از `async for` استفاده کنید.
* **لغو** - از `asyncio.Event` استفاده کنید و `event.set()` را فراخوانی کنید تا استریم‌ها به‌آرامی متوقف شوند.
* **async generator (نه `await`)** - متدهای استریم async generator برمی‌گردانند و با `async for` مصرف می‌شوند، نه با فراخوانی ساده با `await`.
* **on_symbol_tick** - فرکانس بالا، می‌تواند چندین به‌روزرسانی در ثانیه تولید کند.
* **on_trade** - با هر رویداد معاملاتی فعال می‌شود (باز، بسته، اصلاح، حذف).
* **on_trade_transaction** - مفصل‌ترین، شامل همهٔ انواع و حالت‌های تراکنش.
* **on_position_profit** - به‌روزرسانی‌های دوره‌ای در بازه‌های مشخص (مثلاً هر 500ms).
* **مدیریت منابع** - همیشه پس از اتمام، استریم‌ها را لغو کنید تا اتصال‌ها بسته و منابع آزاد شوند.
* **مدیریت خطا** - خطاها به‌صورت exception پرتاب می‌شوند - برای مدیریت خطا آن‌ها را در try/except بپیچید.
* **اتصال مجدد خودکار** - همهٔ استریم‌ها اتصال مجدد داخلی از طریق `execute_stream_with_reconnect` دارند.

---

## 🟢 قطعه‌کدهای کمینه

```python
import asyncio
from MetaRpcMT5 import MT5Account

# استریم تیک‌های زنده برای EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("در حال توقف...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# پایش رویدادهای معاملاتی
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

            if event.new_positions:
                print(f"موقعیت‌های جدید: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"موقعیت‌های بسته‌شده: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# پایش سود/زیان موقعیت
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# پایش تیکت‌های موقعیت
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"موقعیت‌های باز: {len(update.position_tickets)}")
            print(f"سفارش‌های معلق: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# لاگ تراکنش مفصل
async def transaction_log():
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
            print(f"تراکنش: سفارش #{tx.order_ticket}, "
                  f"معامله #{tx.deal_ticket}, حالت: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# چند استریم با لغو
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] رویداد دریافت شد")

    try:
        # اجرای همزمان چند استریم
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # توقف همه پس از 30 ثانیه
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# استفاده از رویداد لغو برای خاموشی به‌آرامی
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """منتظر Ctrl+C بماند و لغو را فعال کند"""
        try:
            await asyncio.Event().wait()  # انتظار همیشگی
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # ساخت task برای مدیریت وقفهٔ صفحه‌کلید
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # استریم با پشتیبانی از لغو
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nتوقف به‌آرامی استریم...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 همچنین ببینید

* **اطلاعات حساب:** [account_summary](../1.%20Account_Information/account_summary.md) - دریافت وضعیت کنونی حساب
* **موقعیت‌ها:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - دریافت عکس لحظه‌ای موقعیت‌های کنونی
* **اطلاعات نماد:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - دریافت عکس لحظه‌ای قیمت کنونی
