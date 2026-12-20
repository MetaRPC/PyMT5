# راهنمای استریم و مدیریت اشتراک gRPC

> **راهنمای کامل** برای کار با اشتراک‌های بلادرنگ در PyMT5

این سند موارد زیر را پوشش می‌دهد:

- ✅ **نحوه اشتراک صحیح** در استریم‌های داده بازار
- ✅ **نحوه توقف اشتراک‌ها** بدون نشت resource
- ✅ **الگوهای رایج** از ساده تا پیشرفته
- ✅ **معماری** و مکانیزم‌های ایمنی داخلی
- ✅ **عیب‌یابی** و بهترین شیوه‌ها

---

## فهرست مطالب

1. [شروع سریع - اشتراک ساده](#quick-start-simple-subscription)
2. [متدهای استریم در دسترس](#available-streaming-methods)
3. [الگوهای کامل (ساده → پیشرفته)](#complete-patterns-simple-advanced)
4. [مشکل: چرا استریم‌ها به مدیریت نیاز دارند](#problem-why-streams-need-management)
5. [راه‌حل‌ها و بهترین شیوه‌ها](#solutions-and-best-practices)
6. [مثال‌های پیشرفته با Enumها](#advanced-examples-with-enums)
7. [چندین استریم همزمان](#multiple-concurrent-streams)
8. [معماری و ایمنی](#architecture-notes)
9. [عیب‌یابی](#troubleshooting-and-async-task-leaks)

---

## شروع سریع - اشتراک ساده

### 1️⃣ ساده‌ترین الگو (تایم‌اوت خودکار)

**از asyncio.wait_for استفاده کنید** - پس از اتمام زمان خودکار متوقف می‌شود:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # راه‌اندازی اتصال
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ استریم به مدت 10 ثانیه - خودکار متوقف می‌شود!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("استریم به پایان رسید")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(main())
```

**چه زمانی استفاده شود:** مثال‌های سریع، تست، جلسات نظارت کوتاه

---

### 2️⃣ الگوی کنترل دستی

**برای کنترل کامل** - شما تصمیم می‌گیرید چه زمانی متوقف شود:

```python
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

    # ✅ ساخت رویداد لغو
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"نرخ: {tick.bid:.5f}")

    # شروع نظارت در پس‌زمینه
    monitor_task = asyncio.create_task(monitor_prices())

    # ... کارهای دیگر انجام بده ...

    # توقف در صورت نیاز
    await asyncio.sleep(5)
    cancel_event.set()  # سیگنال توقف به استریم
    await asyncio.sleep(0.5)  # به استریم زمان پاکسازی بده

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(main())
```

**چه زمانی استفاده شود:** نظارت بلندمدت، سرویس‌های پس‌زمینه، برنامه‌های تولیدی

---

## متدهای استریم در دسترس

### MT5Account (استریم‌های سطح‌پایین)

همه متدهای استریم **مولدهای async** بازمی‌گردانند که objectهای داده yield می‌کنند.

| متد | توضیح | بازمی‌گرداند (مولد async) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | tickهای نرخ بلادرنگ برای نمادها | `OnSymbolTickData` |
| `on_trade()` | رویدادهای معامله (سفارش‌های اجراشده، تغییریافته و غیره) | `OnTradeData` |
| `on_position_profit()` | به‌روزرسانی‌های P&L موقعیت | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | تیکت‌های سفارش/موقعیت | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | رویدادهای تراکنش معامله سطح‌پایین | `OnTradeTransactionData` |

**همه از پارامتر `cancellation_event` برای توقف نرم پشتیبانی می‌کنند!**

**مستندات:**

- [مرور کلی متدهای استریم](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**مثال‌ها:**

- `examples/1_lowlevel/03_streaming_methods.py` - مثال‌های استریم سطح‌پایین

- `examples/2_service/05_service_streaming.py` - مثال‌های استریم سطح میانی

---

## الگوهای کامل (ساده → پیشرفته)

### الگوی 1: مثال سریع (5-10 ثانیه)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ تایم‌اوت خودکار - عالی برای تست
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(quick_stream_example())
# پس از 5 tick یا 10 ثانیه خودکار متوقف می‌شود ✅
```

---

### الگوی 2: استریم محدودشده به رویداد

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"حداکثر رویدادها ({max_events}) رسید - در حال توقف")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # منتظر پاکسازی نرم بمان
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(event_limited_streaming())
```

---

### الگوی 3: توقف مبتنی بر شرط

```python
async def condition_based_stop():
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

    try:
        # ✅ وقتی شرط خاص برقرار شد متوقف شو
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"نرخ: {tick.bid:.5f}")

            # اگر نرخ از آستانه عبور کرد متوقف شو
            if tick.bid > 1.10000:
                print("نرخ هدف رسید!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(condition_based_stop())
```

---

### الگوی 4: سرویس پس‌زمینه با کنترل دستی

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """شروع نظارت در پس‌زمینه"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """حلقه نظارت داخلی"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """پردازش هر tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # منطق شما اینجا...

    async def stop(self):
        """توقف نرم نظارت"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # زمان برای پاکسازی بده
            await self.task

# استفاده:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("در حال نظارت... برای توقف Ctrl+C را فشار دهید")
    await asyncio.sleep(30)  # نظارت به مدت 30 ثانیه

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(main())
```

---

## مشکل: چرا استریم‌ها به مدیریت نیاز دارند

هنگام کار با استریم gRPC در PyMT5، درک چرخه حیات استریم حیاتی است:

**اشتراک‌های استریم** (`on_symbol_tick`, `on_trade` و غیره) **تسک‌های async فعال با اتصالات شبکه** هستند که تا زمانی که صراحتاً متوقف نشوند به اجرا ادامه می‌دهند.

---

## توضیح مشکل

### بدون پاکسازی صحیح چه اتفاقی می‌افتد

```python
# ❌ بد: استریم برای همیشه در حال اجرا می‌ماند
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ مشکل: استریم هنوز در پس‌زمینه در حال اجراست!
                   # ❌ مشکل: اتصال gRPC بسته نشده!

    # ❌ استریم به مصرف resourceها ادامه می‌دهد
    # ❌ اتصال شبکه باز می‌ماند
    # ❌ حافظه به‌تدریج انباشته می‌شود
```

**نتیجه:**

- تسک async پس‌زمینه به مصرف resourceها ادامه می‌دهد
- ترمینال MT5 به ارسال به‌روزرسانی‌ها ادامه می‌دهد
- **نشت تسک async** - تسک‌ها در event loop انباشته می‌شوند
- اتصال شبکه باز می‌ماند
- چندین استریم رهاشده = **نشت جدی resource**

---

## راه‌حل‌ها و بهترین شیوه‌ها

## راه‌حل 1: همیشه از cancellation_event استفاده کنید ✅

### الگوی 1: cancellation_event را زود بسازید

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ حیاتی: ساخت رویداد لغو
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ به استریم پاس بده
        ):
            tick = tick_data.symbol_tick
            print(f"نرخ: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ درست: سیگنال توقف
                break

    finally:
        # ✅ حیاتی: به استریم زمان پاکسازی بده
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(proper_cancellation())
```

### الگوی 2: تایم‌اوت با asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"نرخ: {tick_data.symbol_tick.bid:.5f}")

        # ✅ پس از 30 ثانیه خودکار متوقف می‌شود
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("استریم به تایم‌اوت رسید")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(timeout_pattern())
```

---

## راه‌حل 2: همیشه در بلاک finally پاکسازی کنید ✅

**حیاتی:** همیشه قطع اتصال کنید و منتظر پاکسازی استریم بمانید

### ✅ درست - پاکسازی صحیح

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # پردازش داده...
            pass

    finally:
        # ✅ حیاتی: توالی پاکسازی صحیح
        # گام 1: سیگنال توقف به همه استریم‌ها
        cancel_event.set()

        # گام 2: منتظر پاکسازی نرم بمان (0.5-1.0 ثانیه)
        await asyncio.sleep(0.5)

        # گام 3: بستن کانال gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(proper_cleanup())
```

---

## اشتباهات رایج استریم

### ❌ اشتباه 1: بدون رویداد لغو

```python
# ❌ اشتباه: راهی برای توقف نرم استریم وجود ندارد
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # اگر بخواهید متوقف کنید - نمی‌توانید به‌صورت نرم متوقف کنید!
```

**اصلاح:**
```python
# ✅ درست: می‌توان هر زمان به‌صورت نرم متوقف کرد
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # اکنون می‌توان برای توقف cancel_event.set() را فراخوانی کرد
```

---

### ❌ اشتباه 2: break بدون پاکسازی

```python
# ❌ اشتباه: break resourceها را پاکسازی نمی‌کند
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ استریم هنوز در حال اجراست!

    # ❌ بدون پاکسازی - resourceها نشت می‌کنند!
```

**اصلاح:**
```python
# ✅ درست: پاکسازی صحیح در finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ زمان پاکسازی
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")
```

---

### ❌ اشتباه 3: بدون قطع اتصال

```python
# ❌ اشتباه: کانال هرگز بسته نمی‌شود
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # پردازش...
        pass

    # ❌ فراموش شد قطع اتصال کنید - نشت اتصال!
```

**اصلاح:**
```python
# ✅ درست: همیشه در finally قطع اتصال کنید
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # پردازش...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ حیاتی: کانال gRPC را می‌بندد
```

---

## مثال‌های پیشرفته با Enumها

### مثال 1: فیلتر رویدادهای معامله بر اساس نوع

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    نظارت بر رویدادهای معامله و فیلتر بر اساس نوع با استفاده از enumهای پروتوباف.
    نشان می‌دهد چگونه با SUB_ENUM_TRADE_TRANSACTION_TYPE کار کنیم.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ استفاده از enumهای پروتوباف برای فیلتر
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("نظارت بر تراکنش‌های معامله (فیلترشده بر اساس نوع)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ فیلتر بر اساس نوع تراکنش با استفاده از enumها
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(filter_trade_events())
```

---

### مثال 2: مرتب‌سازی و فیلتر موقعیت‌ها بر اساس سود

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    نظارت بر سود موقعیت‌ها و مرتب‌سازی بر اساس P&L.
    پردازش پیشرفته داده با استریم را نشان می‌دهد.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("نظارت بر موقعیت‌ها (مرتب‌شده بر اساس سود)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ جمع‌آوری همه موقعیت‌های به‌روزشده
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ مرتب‌سازی بر اساس سود (نزولی - برنده‌ها اول)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] کل موقعیت‌ها: {len(positions_sorted)}")
            print(f"{'نماد':<10} {'Ticket':<10} {'سود':<12} {'وضعیت':<10}")
            print("-" * 60)

            # ✅ نمایش 5 برنده برتر و 5 بازنده برتر
            for pos in positions_sorted[:5]:  # 5 برنده برتر
                status = "✅ سود" if pos.profit > 0 else "❌ زیان"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... موقعیت‌های میانی حذف شدند ...")

            for pos in positions_sorted[-5:]:  # 5 بازنده برتر
                status = "✅ سود" if pos.profit > 0 else "❌ زیان"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ محاسبه آمار
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"کل P&L: {total_profit:+.2f} | برنده‌ها: {winners} | بازنده‌ها: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### مثال 3: فیلتر سفارش‌ها بر اساس state و نوع

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    نظارت بر رویدادهای معامله و فیلتر سفارش‌ها بر اساس state و نوع.
    فیلتر پیچیده با استفاده از چند enum را نشان می‌دهد.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ تعریف مقادیر enum برای فیلتر
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("نظارت بر سفارش‌های معلق (فیلترشده بر اساس state)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ پردازش سفارش‌های جدید - فقط فیلتر سفارش‌های limit معلق
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ پردازش سفارش‌های تغییر state داده - فقط filled یا cancelled را نمایش بده
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] سفارش #{current.ticket} filled شد: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] سفارش #{current.ticket} cancelled شد: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(filter_orders_by_state())
```

---

### مثال 4: تجمیع tick چند-نمادی با مرتب‌سازی

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    تجمیع tickها از چند نماد و مرتب‌سازی بر اساس spread.
    پردازش پیشرفته داده با چند نماد را نشان می‌دهد.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ ردیابی آخرین tick برای هر نماد
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"نظارت بر {len(symbols)} نماد، مرتب‌سازی بر اساس spread...")
        print("-" * 80)

        update_interval = 5  # نمایش نتایج مرتب‌شده هر 5 tick
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ به‌روزرسانی آخرین tick برای نماد
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ هر N tick، خلاصه مرتب‌شده را نمایش بده
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] خلاصه Tick (مرتب‌شده بر اساس spread):")
                print("-" * 80)
                print(f"{'رتبه':<6} {'نماد':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ محاسبه spreadها و مرتب‌سازی
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # مرتب‌سازی بر اساس spread (صعودی - تنگ‌ترین اول)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ نمایش نتایج مرتب‌شده
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # برای جفت‌های 4-رقمی
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"کل tickهای دریافتی: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## چندین استریم همزمان

### مثال: اجرای همزمان چند استریم

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    اجرای همزمان چند متد استریم.
    مدیریت صحیح چند استریم را نشان می‌دهد.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ یک رویداد لغو واحد برای همه استریم‌ها
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """نظارت بر داده tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """نظارت بر رویدادهای معامله"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] رویداد دریافت شد: {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """نظارت بر سود موقعیت‌ها"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} موقعیت به‌روز شد")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """توقف خودکار پس از مدت"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] توقف خودکار پس از {duration} ثانیه...")
        cancel_event.set()

    try:
        print("شروع چندین استریم همزمان...")
        print("-" * 60)

        # ✅ اجرای همزمان همه استریم‌ها
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # توقف همه پس از 30 ثانیه
        )

    finally:
        # ✅ اطمینان از تنظیم رویداد لغو
        cancel_event.set()

        # ✅ منتظر پاکسازی همه استریم‌ها بمان
        await asyncio.sleep(0.5)

        # ✅ قطع اتصال (کانال را می‌بندد)
        try:
            await account.disconnect()
            print("[DONE] همه استریم‌ها به‌صورت نرم متوقف شدند")
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## نکات معماری

### نحوه کار استریم Python در MT5Account

**🔑 درک حیاتی:**

**همه متدهای استریم** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) داخلی از **همان مکانیزم پنهان** استفاده می‌کنند: `execute_stream_with_reconnect`.

به همین دلیل:
- رفتار حلقه while برای **همه** عملیات استریم اعمال می‌شود
- مکانیزم `cancellation_event` برای **همه** متدهای استریم لازم است
- قوانین پاکسازی resource برای همه عملیات استریم **یکسان** است

**کاربران این را مستقیماً نمی‌بینند** - وقتی `account.on_symbol_tick()` را فراخوانی می‌کنید، داخلی `execute_stream_with_reconnect` را فراخوانی می‌کند که حاوی حلقه اتصال مجدد بی‌نهایت است.

**جریان داده:**

```
کد کاربر (حلقه async for)
    ↓
مولد async (داده yield می‌کند)
    ↓
execute_stream_with_reconnect (تسک async پس‌زمینه)
    ↓
gRPC ClientStream
    ↓
شبکه (به ترمینال MT5)
```

**انتشار لغو:**
```
کد کاربر → cancellation_event → مولد async → فراخوانی gRPC → شبکه
```

**وقتی cancellation_event را تنظیم می‌کنید:**

1. کاربر `cancel_event.set()` را در کد خود فراخوانی می‌کند
2. حلقه while شرط را در تکرار بعدی بررسی می‌کند:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # پس از .set() → هر دو شرط False → حلقه متوقف می‌شود
   ```
3. تکرار جاری به پایان می‌رسد (async for آخرین داده را yield می‌کند)
4. بلاک `finally` اجرا می‌شود → `stream.cancel()` استریم gRPC را می‌بندد ✅
5. حلقه break می‌شود (استریم جدیدی ساخته نمی‌شود)
6. اتصال شبکه بسته می‌شود
7. resourceها آزاد می‌شوند ✅

**بینش کلیدی:** حلقه while `cancellation_event.is_set()` را **در هر تکرار** بررسی می‌کند. فراخوانی `.set()` باعث می‌شود حلقه پس از پایان استریم جاری خارج شود.

### مکانیزم پاکسازی MT5Account

⚠️ **مهم:** این مکانیزم **داخلی همه متدهای استریم** است. وقتی هر متد استریمی (`on_symbol_tick`, `on_trade` و غیره) را فراخوانی می‌کنید، در واقع در پشت‌صحنه از `execute_stream_with_reconnect` استفاده می‌کنید.

متد `execute_stream_with_reconnect` منطق اتصال مجدد داخلی با پاکسازی خودکار استریم دارد:

```python
# در MT5Account (ساختار واقعی)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ حیاتی: حلقه اتصال مجدد بی‌نهایت
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # yield داده به کاربر
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # error شبکه → تلاش برای اتصال مجدد
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ همیشه استریم gRPC جاری را می‌بندد

        # منطق اتصال مجدد
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ حلقه ادامه می‌یابد → استریم جدید می‌سازد
        else:
            break  # فقط اینجا خروج
```

**این یعنی چه:**

✅ **چه کاری انجام می‌دهد:**
- استریم gRPC جاری را خودکار می‌بندد (در بلاک `finally`)
- errorهای شبکه را با اتصال مجدد خودکار مدیریت می‌کند
- resourceها را برای هر استریم مجزا پاکسازی می‌کند

⚠️ **چه کاری انجام نمی‌دهد:**
- **توقف حلقه اتصال مجدد** بدون `cancellation_event`
- **جلوگیری از ساخت استریم‌های جدید**

**درک حیاتی:**

```python
# ❌ بدون cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # بدون cancellation_event!
    if count >= 10:
        break  # کاربر break می‌کند → استریم جاری بسته می‌شود ✅
                # اما حلقه while ادامه می‌یابد → استریم جدید می‌سازد ❌
                # → نشت: استریم یتیم به اجرا ادامه می‌دهد

# ✅ با cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # حلقه while را متوقف می‌کند ✅
        break               # استریم جاری بسته می‌شود ✅
                            # → تمیز: استریم جدیدی ساخته نمی‌شود
```

**نتیجه نهایی:**

- ✅ `stream.cancel()` استریم **جاری** را پاکسازی می‌کند
- ❌ **فقط** `cancellation_event.set()` **حلقه while اتصال مجدد** را متوقف می‌کند
- 🔑 **نحوه کار**: `while cancellation_event is None or not cancellation_event.is_set()` در هر تکرار بررسی می‌کند
- 🔴 **بدون cancellation_event** → شرط while همیشه True است → حلقه برای همیشه اجرا می‌شود → **نشت**
- 🔴 **با cancellation_event اما بدون .set()** → شرط while True می‌ماند → حلقه برای همیشه اجرا می‌شود → **نشت**
- ✅ **با cancellation_event.set()** → شرط while به False تبدیل می‌شود → حلقه متوقف می‌شود → **تمیز**
- ✅ **باید `disconnect()` را فراخوانی کنید** تا اتصال gRPC آزاد شود (کانال را می‌بندد)

---

## توصیه‌ها

### ✅ انجام دهید:

1. **همیشه از `cancellation_event` استفاده کنید** با متدهای استریم
2. **همیشه `cancel_event.set()` را فراخوانی کنید** پیش از خروج
3. **همیشه از بلاک‌های `try/finally` استفاده کنید** برای پاکسازی
4. **همیشه 0.5-1.0 ثانیه صبر کنید** پس از تنظیم cancellation_event
5. **همیشه در بلاک finally قطع اتصال کنید**: `await account.disconnect()`
6. **از `asyncio.wait_for()` استفاده کنید** برای تایم‌اوت‌های خودکار
7. **از `asyncio.gather()` استفاده کنید** برای اجرای همزمان چند استریم

### ❌ انجام ندهید:

1. **هرگز استریم را بدون cancellation_event شروع نکنید**
2. **هرگز بدون تنظیم cancellation_event از حلقه break نکنید**
3. **هرگز بلاک finally را با کد پاکسازی فراموش نکنید**
4. **هرگز دوره انتظار را پس از لغو نادیده نگیرید**
5. **هرگز کانال را پس از استریم باز نگذارید**
6. **هرگز استثناهای استریم‌ها را نادیده نگیرید**

---

## عیب‌یابی و نشت تسک async

### بررسی نشت تسک

```python
import asyncio

async def check_task_leaks():
    # پیش از استریم
    before = len(asyncio.all_tasks())
    print(f"تسک‌ها پیش از شروع: {before}")

    # کد استریم شما اینجا...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  هشدار قطع اتصال: {e}")

    # پس از استریم (کمی برای پاکسازی صبر کن)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"تسک‌ها پس از پایان: {after}")
    print(f"تسک‌های نشت‌کرده: {after - before}")
    # اگر درست پاکسازی شده باشد باید 0-1 باشد

asyncio.run(check_task_leaks())
```

### دیباگ تسک‌های معلق

```python
import asyncio

async def debug_pending_tasks():
    # دریافت همه تسک‌ها
    tasks = asyncio.all_tasks()

    print(f"کل تسک‌های معلق: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"تسک {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  هنوز در حال اجراست!")
        print()
```

### الگوهای رایج نشت

1. **عدم استفاده از cancellation_event:**
   ```python
   # ❌ نشت: استریم هرگز متوقف نمی‌شود
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # پارامتر cancellation_event فراموش شد
       pass
   ```

2. **عدم تنظیم cancellation_event:**
   ```python
   # ❌ نشت: استریم پس از break به اجرا ادامه می‌دهد
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # cancel_event.set() فراموش شد
   ```

3. **عدم بستن کانال:**
   ```python
   # ❌ نشت: اتصال باز می‌ماند
   cancel_event.set()
   await asyncio.sleep(0.5)
   # await account.disconnect() فراموش شد
   ```

---

## همچنین ببینید

* **[مرور کلی متدهای استریم](../MT5Account/MT5Account.Master.Overview.md)** - مستندات کامل متدهای استریم
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - مرجع استریم tick
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - مرجع رویدادهای معامله
* **[مستندات Python asyncio](https://docs.python.org/3/library/asyncio.html)** - راهنمای رسمی asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - راهنمای رسمی gRPC Python

---

**به یاد داشته باشید:** استریم‌ها ابزارهای قدرتمندی برای داده بازار بلادرنگ هستند، اما به مدیریت صحیح چرخه حیات نیاز دارند. بر cancellation_event مسلط شوید، همیشه در بلاک‌های finally پاکسازی کنید، و کد استریم شما قوی و بدون نشت خواهد بود. استریم خوشی داشته باشید! 🚀
