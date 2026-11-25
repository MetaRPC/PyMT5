# بث بيانات الأسعار الفورية للرموز

> **الطلب:** الاشتراك في بيانات tick الفورية للرموز المحددة.

**معلومات API:**

* **واجهة Python:** `MT5Account.on_symbol_tick(...)` (المعرّف في `package/MetaRpcMT5/mt5_account.py`)
* **خدمة gRPC:** `mt5_term_api.SubscriptionService`
* **تعريف Proto:** `OnSymbolTick` (المعرّف في `mt5-term-api-subscriptions.proto`)

### استدعاء RPC

* **الخدمة:** `mt5_term_api.SubscriptionService`
* **الطريقة:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **عميل المستوى المنخفض (المولّد):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 الخلاصة

* **ما هي؟** بث فوري لبيانات الأسعار للرموز المحددة.
* **لماذا تحتاج إليها؟** لمراقبة الأسعار المباشرة وتطبيق استراتيجيات تعتمد على بيانات tick وتتبع تحركات السوق.
* **تردد عالٍ.** قد تنتج تحديثات كثيرة في الثانية أثناء نشاط التداول.

---

## 🎯 الغرض

استخدمها من أجل:

* مراقبة تغيرات أسعار الرموز في الوقت الفعلي
* تطبيق استراتيجيات تداول تعتمد على بيانات tick
* تتبع فروق أسعار العرض والطلب في الوقت الفعلي
* إنشاء لوحات متابعة للأسعار المباشرة
* اكتشاف تحركات الأسعار فورًا
* جمع بيانات tick لتحليلها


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
        تشترك في بيانات tick الفورية للرموز المحددة.

        تُنتج:
            OnSymbolTickData: تدفق غير متزامن لاستجابات بيانات tick.
        """
```

**رسالة الطلب:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // قائمة الرموز المراد الاشتراك فيها
}
```

---

## 🔽 المدخلات

| المعامل              | النوع                          | الوصف                                           |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | أسماء الرموز المراد الاشتراك فيها (مثل ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | حدث لإلغاء البث (اختياري)                      |

---

## ⬆️ المخرجات — مولّد غير متزامن

تعيد مولّدًا غير متزامن ينتج كائنات `OnSymbolTickData`.

**حقول `OnSymbolTickData`:**

| الحقل                         | النوع                     | الوصف                                 |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | بيانات tick (انظر أدناه)              |
| `terminal_instance_guid_id`   | `str`                     | معرّف مثيل الطرفية                    |

**حقول `MrpcSubscriptionMqlTick`:**

| الحقل         | النوع                         | الوصف                                     |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | اسم الرمز                                 |
| `time`        | `google.protobuf.Timestamp`   | وقت آخر تحديث للسعر                      |
| `time_msc`    | `int64`                       | وقت آخر تحديث للسعر (بالمللي ثانية)       |
| `bid`         | `float64`| سعر العرض الحالي                         |
| `ask`         | `float64`| سعر الطلب الحالي                         |
| `last`        | `float64`| سعر آخر صفقة (Last)                      |
| `volume`      | `uint64` | الحجم المرتبط بآخر سعر                   |
| `volume_real` | `float64`| الحجم الفعلي المرتبط بآخر سعر            |
| `flags`       | `uint32` | أعلام tick (إشارة شراء أو بيع)           |


---

## 📚 الشرح

للاطلاع على شرح تفصيلي سطرًا بسطر مع أمثلة، راجع:
**[OnSymbolTick - آلية العمل](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 ملاحظات ونصائح

* **إعادة الاتصال تلقائيًا:** تتضمن جميع طرق البث في `MT5Account` حماية من أخطاء gRPC المؤقتة وإعادة اتصال تلقائية عبر `execute_stream_with_reconnect`.
* **مولّد غير متزامن:** تعيد الطريقة مولّدًا غير متزامن؛ استخدم `async for` لاستهلاك البيانات.
* **رموز متعددة:** يمكنك الاشتراك في عدة رموز ضمن تدفق واحد.
* **الإلغاء:** مرّر `asyncio.Event` واستدعِ `event.set()` لإيقاف التدفق بسلاسة.
* **تردد عالٍ:** قد يكون بث tick عالي التردد جدًا؛ احرص على كفاءة المعالجة.
* **إدارة الموارد:** ألغِ التدفقات دائمًا عند الانتهاء لتحرير الموارد.
* **معالجة الأخطاء:** تُرفع الأخطاء كاستثناءات؛ عالجها باستخدام `try/except`.
* **معالجة UUID:** ينشئ الخادم UUID لمثيل الطرفية تلقائيًا إذا لم يتم توفيره. 
  للتحكم الصريح (مثلًا في سيناريوهات البث)، مرّر `id_=uuid4()` إلى المُنشئ.

---

## 🔗 أمثلة الاستخدام

### 1) مراقبة بيانات tick المباشرة للرمز EURUSD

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
        # الاشتراك في بيانات tick للرمز EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: سعر العرض={tick.bid:.5f}، سعر الطلب={tick.ask:.5f}، "
                  f"فرق السعر={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("جارٍ إيقاف تدفق بيانات tick...")

    finally:
        await account.channel.close()

# تشغيل
asyncio.run(monitor_ticks())
```

### 2) مراقبة عدة رموز مع إمكانية الإلغاء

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

    # إنشاء حدث للإلغاء
    cancel_event = asyncio.Event()

    # الإيقاف بعد 30 ثانية
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nجارٍ إيقاف التدفق...")

    try:
        # بدء مهمة الإلغاء التلقائي
        cancel_task = asyncio.create_task(auto_cancel())

        # الاشتراك في عدة رموز
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # لأزواج العملات ذات 4 خانات عشرية

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"سعر العرض={tick.bid:.5f}، سعر الطلب={tick.ask:.5f}، "
                  f"فرق السعر={spread_pips:.1f} نقطة")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) تتبع إحصاءات فرق العرض والطلب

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

    # تخزين الإحصاءات
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # الإيقاف بعد 60 ثانية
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

        # طباعة الإحصاءات
        print("\n=== إحصاءات فرق السعر ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  عدد بيانات tick المستلمة: {len(spread_list)}")
            print(f"  متوسط فرق السعر: {avg_spread * 10000:.1f} نقطة")
            print(f"  أقل فرق للسعر: {min_spread * 10000:.1f} نقطة")
            print(f"  أكبر فرق للسعر: {max_spread * 10000:.1f} نقطة")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) نظام تنبيهات الأسعار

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

    # تعيين تنبيهات الأسعار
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

            # التحقق من تجاوز الحد الأعلى
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[تنبيه] {symbol} سعر العرض {tick.bid:.5f} "
                          f"تجاوز الحد الأعلى {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # التحقق من النزول دون الحد الأدنى
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[تنبيه] {symbol} سعر العرض {tick.bid:.5f} "
                          f"دون الحد الأدنى {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # الإيقاف عند تفعيل جميع التنبيهات
            if len(triggered) == len(alerts) * 2:
                print("\nتم تفعيل جميع التنبيهات. جارٍ الإيقاف...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) تسجيل بيانات tick الفورية في CSV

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

    # الإيقاف بعد 5 دقائق
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # فتح ملف CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['الوقت', 'الرمز', 'العرض', 'الطلب', 'آخر سعر', 'الحجم'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # الكتابة في ملف CSV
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
                    print(f"تم تسجيل {tick_count} من بيانات tick...")
                    csvfile.flush()  # كتابة البيانات إلى القرص

        await stop_task
        print(f"\nإجمالي بيانات tick المسجلة: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) مراقبة بيانات tick بالتزامن باستخدام المهام

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """معالجة بيانات tick للرمز EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # تقليل معدل عرض النتائج

async def process_gbpusd_ticks(account):
    """معالجة بيانات tick للرمز GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # تقليل معدل عرض النتائج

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
        # تشغيل multiple streams concurrently
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف التدفقات...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 انظر أيضًا

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) — الحصول على لقطة لبيانات tick الحالية (مرة واحدة)
* [OnTrade](./on_trade.md) — بث أحداث التداول
* [OnPositionProfit](./on_position_profit.md) — بث تحديثات أرباح المراكز
