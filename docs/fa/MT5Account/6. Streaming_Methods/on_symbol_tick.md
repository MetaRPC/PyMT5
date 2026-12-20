# استریم تیک‌های بی‌درنگ نماد

> **درخواست:** اشتراک در دادهٔ تیک بی‌درنگ برای نمادهای مشخص.

**اطلاعات API:**

* **Python API:** `MT5Account.on_symbol_tick(...)` (تعریف‌شده در `package/MetaRpcMT5/mt5_account.py`)
* **gRPC service:** `mt5_term_api.SubscriptionService`
* **تعریف Proto:** `OnSymbolTick` (تعریف‌شده در `mt5-term-api-subscriptions.proto`)

### RPC

* **سرویس:** `mt5_term_api.SubscriptionService`
* **متد:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **کلاینت سطح‌پایین (تولیدشده):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 فقط نکات ضروری

* **چیست.** استریم بی‌درنگ تیک‌های قیمت برای نمادهای مشخص.
* **چرا لازم است.** پایش قیمت‌های زنده، پیاده‌سازی استراتژی‌های مبتنی بر تیک، ردیابی حرکات بازار.
* **فرکانس بالا.** می‌تواند در معاملات فعال به‌روزرسانی‌های زیادی در ثانیه تولید کند.

---

## 🎯 هدف

از آن برای این موارد استفاده کنید:

* پایش تغییرات قیمت بی‌درنگ برای نمادها
* پیاده‌سازی استراتژی‌های معاملاتی مبتنی بر تیک
* ردیابی bid/ask spread به‌صورت بی‌درنگ
* ساخت داشبوردهای قیمت زنده
* تشخیص فوری حرکات قیمت
* جمع‌آوری دادهٔ تیک برای تحلیل


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        اشتراک در دادهٔ تیک بی‌درنگ برای نمادهای مشخص.

        Yields:
            OnSymbolTickData: استریم async از پاسخ‌های دادهٔ تیک.
        """
```

**پیام درخواست:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // فهرست نمادها برای اشتراک
}
```

---

## 🔽 ورودی

| پارامتر              | نوع                            | توضیح                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | نام نمادها برای اشتراک (مثلاً ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | رویداد برای لغو استریم (اختیاری)          |

---

## ⬆️ خروجی - Async Generator

یک async generator برمی‌گرداند که شیء‌های `OnSymbolTickData` را yield می‌کند.

**فیلدهای OnSymbolTickData:**

| فیلد                          | نوع                       | توضیح                                |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | دادهٔ تیک (پایین را ببینید)                |
| `terminal_instance_guid_id`   | `str`                     | شناسهٔ نمونهٔ ترمینال         |

**فیلدهای MrpcSubscriptionMqlTick:**

| فیلد          | نوع                           | توضیح                                    |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | نام نماد                              |
| `time`        | `google.protobuf.Timestamp`   | زمان آخرین به‌روزرسانی قیمت                |
| `time_msc`    | `int64`                       | زمان آخرین به‌روزرسانی قیمت (میلی‌ثانیه) |
| `bid`         | `float64`| قیمت Bid کنونی                        |
| `ask`         | `float64`| قیمت Ask کنونی                        |
| `last`        | `float64`| قیمت آخرین معامله (Last)                |
| `volume`      | `uint64` | حجم برای قیمت Last کنونی        |
| `volume_real` | `float64`| حجم برای قیمت Last کنونی (واقعی) |
| `flags`       | `uint32` | فلگ‌های تیک (نشانهٔ buy/sell)         |


---

## 📚 آموزش

برای توضیح تفصیلی خط‌به‌خط همراه با مثال، ببینید:
**[OnSymbolTick - نحوهٔ کار](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 نکات و ترفندها

* **اتصال مجدد خودکار:** همهٔ متدهای استریم `MT5Account` در برابر خطاهای گذرای gRPC محافظت داخلی دارند و از طریق `execute_stream_with_reconnect` به‌صورت خودکار اتصال مجدد برقرار می‌کنند.
* **async generator:** متد یک async generator برمی‌گرداند - برای مصرف داده از `async for` استفاده کنید.
* **چند نماد:** می‌توانید در یک استریم واحد در چند نماد مشترک شوید.
* **لغو:** یک `asyncio.Event` پاس دهید و `event.set()` را فراخوانی کنید تا استریم به‌آرامی متوقف شود.
* **فرکانس بالا:** استریم‌های تیک می‌توانند فرکانس بسیار بالایی داشته باشند - از کارآمدبودن پردازش خود مطمئن شوید.
* **مدیریت resource:** پس از اتمام همیشه استریم‌ها را لغو کنید تا resourceها آزاد شوند.
* **مدیریت خطا:** خطاها به‌صورت exception پرتاب می‌شوند - برای مدیریت خطا آن‌ها را در try/except بپیچید.
* **مدیریت UUID:** اگر UUID نمونهٔ ترمینال ارائه نشود، به‌صورت خودکار توسط سرور تولید می‌شود. 
  برای کنترل صریح (مثلاً در سناریوهای استریم)، `id_=uuid4()` را به constructor پاس دهید.

---

## 🔗 نمونه‌های استفاده

### 1) پایش تیک‌های زنده برای EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # اشتراک در تیک‌های EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}، Ask={tick.ask:.5f}، "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("توقف استریم تیک...")

    finally:
        await account.channel.close()

# اجرا
asyncio.run(monitor_ticks())
```

### 2) پایش چند نماد با لغو

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ساخت رویداد لغو
    cancel_event = asyncio.Event()

    # توقف پس از 30 ثانیه
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nتوقف استریم...")

    try:
        # شروع task لغو خودکار
        cancel_task = asyncio.create_task(auto_cancel())

        # اشتراک در چند نماد
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # برای جفت‌های 4-رقمی

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}، Ask={tick.ask:.5f}، "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) ردیابی آمار bid-ask spread

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ذخیرهٔ آمار
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # توقف پس از 60 ثانیه
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # چاپ آمار
        print("\n=== آمار Spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  تیک‌های دریافتی: {len(spread_list)}")
            print(f"  میانگین spread: {avg_spread * 10000:.1f} pips")
            print(f"  کمینه spread: {min_spread * 10000:.1f} pips")
            print(f"  بیشینه spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) سیستم هشدار قیمت

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # تنظیم هشدارهای قیمت
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # بررسی آستانهٔ بالا
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"بالاتر از {alerts[symbol]['above']:.5f} است")
                    triggered.add(alert_key)

            # بررسی آستانهٔ پایین
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] {symbol} bid {tick.bid:.5f} "
                          f"پایین‌تر از {alerts[symbol]['below']:.5f} است")
                    triggered.add(alert_key)

            # توقف اگر همهٔ هشدارها فعال شدند
            if len(triggered) == len(alerts) * 2:
                print("\nهمهٔ هشدارها فعال شدند. توقف...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) ثبت‌کنندهٔ تیک بی‌درنگ در CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # توقف پس از 5 دقیقه
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # بازکردن فایل CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # نوشتن در CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count} تیک ثبت شد...")
                    csvfile.flush()  # تخلیه به دیسک

        await stop_task
        print(f"\nمجموع تیک‌های ثبت‌شده: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) پایش هم‌زمان تیک با taskها

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """پردازش تیک‌های EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # محدودسازی خروجی

async def process_gbpusd_ticks(account):
    """پردازش تیک‌های GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # محدودسازی خروجی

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

    try:
        # اجرای هم‌زمان چند استریم
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nتوقف استریم‌ها...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 همچنین ببینید

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - دریافت عکس‌برداری تیک کنونی (یک‌باره)
* [OnTrade](./on_trade.md) - استریم رویدادهای معامله
* [OnPositionProfit](./on_position_profit.md) - استریم به‌روزرسانی‌های سود موقعیت
