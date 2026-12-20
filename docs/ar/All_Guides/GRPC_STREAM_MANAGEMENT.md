# دليل إدارة البث والاشتراكات في gRPC

> **دليل شامل** للتعامل مع الاشتراكات الفورية في PyMT5

يتناول هذا المستند ما يلي:

- ✅ **كيفية الاشتراك بشكل صحيح** في تدفقات بيانات السوق
- ✅ **كيفية إيقاف الاشتراكات** دون تسرب للموارد
- ✅ **الأنماط الشائعة** من البسيط إلى المتقدم
- ✅ **البنية** وآليات الأمان المضمنة
- ✅ **استكشاف الأخطاء وإصلاحها** وأفضل الممارسات

---

## جدول المحتويات

1. [بدء سريع — اشتراك بسيط](#quick-start-simple-subscription)
2. [طرائق البث المتاحة](#available-streaming-methods)
3. [أنماط كاملة (من البسيط إلى المتقدم)](#complete-patterns-simple-advanced)
4. [المشكلة: لماذا يجب إدارة التدفقات؟](#problem-why-streams-need-management)
5. [الحلول وأفضل الممارسات](#solutions-and-best-practices)
6. [أمثلة متقدمة باستخدام ENUMs](#advanced-examples-with-enums)
7. [تدفقات متعددة متزامنة](#multiple-concurrent-streams)
8. [البنية والأمان](#architecture-notes)
9. [استكشاف الأخطاء وإصلاحها](#troubleshooting-and-async-task-leaks)

---

## بدء سريع — اشتراك بسيط <a id="quick-start-simple-subscription"></a>

### 1️⃣ أبسط نمط (انتهاء المهلة تلقائيًا)

**استخدم `asyncio.wait_for`** لإيقاف التدفق تلقائيًا عند انتهاء المهلة:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # إعداد الاتصال
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ استقبل التدفق لمدة 10 ثوانٍ — سيتوقف تلقائيًا!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: سعر Bid={tick.bid:.5f}، سعر Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("انتهى التدفق")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(main())
```

**متى تستخدمه:** للأمثلة السريعة والاختبار وجلسات المراقبة القصيرة.

---

### 2️⃣ نمط التحكم اليدوي

**للتحكم الكامل** — تحدد بنفسك وقت الإيقاف.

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

    # ✅ أنشئ حدث الإلغاء
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"السعر: {tick.bid:.5f}")

    # ابدأ المراقبة في الخلفية
    monitor_task = asyncio.create_task(monitor_prices())

    # ... نفّذ أعمالًا أخرى ...

    # أوقفه عند الحاجة
    await asyncio.sleep(5)
    cancel_event.set()  # Signal stream to stop
    await asyncio.sleep(0.5)  # Give stream time to cleanup

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(main())
```

**متى تستخدمه:** للمراقبة طويلة الأمد والخدمات الخلفية والتطبيقات الإنتاجية.

---

## طرائق البث المتاحة <a id="available-streaming-methods"></a>

### MT5Account (تدفقات منخفضة المستوى)

تعيد جميع طرائق البث **مولدات غير متزامنة** تنتج كائنات البيانات.

| الطريقة | الوصف | القيمة المعادة (مولد غير متزامن) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | تحديثات الأسعار الفورية للرموز | `OnSymbolTickData` |
| `on_trade()` | أحداث التداول (تنفيذ الأوامر أو تعديلها وغيرها) | `OnTradeData` |
| `on_position_profit()` | تحديثات ربح وخسارة المركز | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | تذاكر الأوامر والمراكز | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | أحداث معاملات التداول منخفضة المستوى | `OnTradeTransactionData` |

**تدعم جميعها الوسيط `cancellation_event` للإيقاف المنظم.**

**التوثيق:**

- [نظرة عامة على طرائق البث](../MT5Account/MT5Account.Master.Overview.md)
- [مرجع `on_symbol_tick`](../MT5Account/MT5Account.Master.Overview.md)
- [مرجع `on_trade`](../MT5Account/MT5Account.Master.Overview.md)

**أمثلة:**

- `examples/1_lowlevel/03_streaming_methods.py` — أمثلة البث منخفض المستوى

- `examples/2_service/05_service_streaming.py` — أمثلة البث متوسط المستوى

---

## أنماط كاملة (من البسيط إلى المتقدم) <a id="complete-patterns-simple-advanced"></a>

### النمط 1: مثال سريع (5 إلى 10 ثوانٍ)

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
        # ✅ انتهاء المهلة تلقائيًا — مناسب للاختبار
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"القراءة #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(quick_stream_example())
# يتوقف تلقائيًا بعد 5 ticks أو 10 ثوانٍ ✅
```

---

### النمط 2: بث محدود بعدد الأحداث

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
                print(f"تم بلوغ الحد الأقصى للأحداث ({max_events}) — جارٍ الإيقاف")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Wait for graceful cleanup
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(event_limited_streaming())
```

---

### النمط 3: الإيقاف بناءً على شرط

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
        # ✅ أوقف التدفق عند تحقق شرط محدد
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"السعر: {tick.bid:.5f}")

            # أوقف التدفق إذا تجاوز السعر الحد المحدد
            if tick.bid > 1.10000:
                print("تم بلوغ السعر المستهدف!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(condition_based_stop())
```

---

### النمط 4: خدمة خلفية مع تحكم يدوي

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Start monitoring in background"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Internal monitoring loop"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Process each tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # أضف منطقك هنا...

    async def stop(self):
        """Stop monitoring gracefully"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Give time to cleanup
            await self.task

# الاستخدام:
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

    print("جارٍ الرصد... اضغط Ctrl+C للإيقاف")
    await asyncio.sleep(30)  # Monitor for 30 seconds

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(main())
```

---

## المشكلة: لماذا يجب إدارة التدفقات؟ <a id="problem-why-streams-need-management"></a>

عند استخدام بث gRPC في PyMT5، من الضروري فهم دورة حياة التدفق:

**اشتراكات التدفق** (`on_symbol_tick` و`on_trade` وغيرها) هي **مهام غير متزامنة نشطة ذات اتصالات شبكية** وتستمر في العمل حتى توقفها صراحةً.

---

## شرح المشكلة

### ما الذي يحدث عند غياب التنظيف الصحيح؟

```python
# ❌ خطأ: يستمر التدفق في العمل إلى الأبد
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"السعر: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Stream still running in background!
                   # ❌ المشكلة: لم يُغلق اتصال gRPC!

    # ❌ يستمر التدفق في استهلاك الموارد
    # ❌ يبقى اتصال الشبكة مفتوحًا
    # ❌ تتراكم الذاكرة تدريجيًا
```

**النتيجة:**

- تستمر المهمة غير المتزامنة في الخلفية باستهلاك الموارد
- تواصل منصة MT5 إرسال التحديثات
- **تسرّب المهام غير المتزامنة** — تتراكم المهام في حلقة الأحداث
- يبقى اتصال الشبكة مفتوحًا
- تؤدي التدفقات المتروكة المتعددة إلى **تسرّب خطير للموارد**

---

## الحلول وأفضل الممارسات <a id="solutions-and-best-practices"></a>

## الحل 1: استخدم `cancellation_event` دائمًا ✅

### النمط 1: أنشئ `cancellation_event` مبكرًا

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ مهم جدًا: أنشئ حدث الإلغاء
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Pass to stream
        ):
            tick = tick_data.symbol_tick
            print(f"السعر: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRECT: Signal to stop
                break

    finally:
        # ✅ مهم جدًا: امنح التدفق وقتًا للتنظيف
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(proper_cancellation())
```

### النمط 2: تحديد مهلة باستخدام `asyncio.wait_for`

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
                print(f"السعر: {tick_data.symbol_tick.bid:.5f}")

        # ✅ يتوقف تلقائيًا بعد 30 ثانية
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("انتهى التدفق بسبب بلوغ المهلة")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(timeout_pattern())
```

---

## الحل 2: نفّذ التنظيف دائمًا داخل كتلة `finally` ✅

**مهم جدًا:** افصل الاتصال دائمًا وانتظر اكتمال تنظيف التدفق.

### ✅ صحيح — التنظيف السليم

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
            # عالج البيانات...
            pass

    finally:
        # ✅ مهم جدًا: اتبع تسلسل التنظيف الصحيح
        # الخطوة 1: أرسل إشارة إيقاف إلى جميع التدفقات
        cancel_event.set()

        # الخطوة 2: انتظر اكتمال التنظيف المنظم (من 0.5 إلى 1.0 ثانية)
        await asyncio.sleep(0.5)

        # الخطوة 3: أغلق قناة gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(proper_cleanup())
```

---

## أخطاء شائعة في البث

### ❌ الخطأ 1: عدم استخدام حدث الإلغاء

```python
# ❌ خطأ: لا توجد طريقة لإيقاف التدفق بشكل منظم
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # إذا أردت التوقف، فلن تتمكن من الإيقاف المنظم بهذه الطريقة!
```

**التصحيح:**
```python
# ✅ صحيح: يمكن إيقاف التدفق بشكل منظم في أي وقت
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # يمكنك الآن استدعاء cancel_event.set() للإيقاف
```

---

### ❌ الخطأ 2: الخروج من الحلقة دون تنظيف

```python
# ❌ خطأ: الخروج من الحلقة لا ينظف الموارد
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Stream still running!

    # ❌ لا يوجد تنظيف — تتسرب الموارد!
```

**التصحيح:**
```python
# ✅ صحيح: تنظيف سليم داخل finally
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
        await asyncio.sleep(0.5)  # ✅ Cleanup time
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")
```

---

### ❌ الخطأ 3: عدم فصل الاتصال

```python
# ❌ خطأ: لا تُغلق القناة مطلقًا
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # عالج البيانات...
        pass

    # ❌ نسيت قطع الاتصال — يؤدي ذلك إلى تسرب الاتصال!
```

**التصحيح:**
```python
# ✅ صحيح: افصل الاتصال دائمًا داخل finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # عالج البيانات...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRITICAL: closes the gRPC channel
```

---

## أمثلة متقدمة باستخدام ENUMs <a id="advanced-examples-with-enums"></a>

### المثال 1: تصفية أحداث التداول حسب النوع

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitor trade events and filter by type using protobuf enums.
    Shows how to work with SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ استخدم ENUMs الخاصة بـ protobuf للتصفية
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("جارٍ رصد معاملات التداول (مصفاة حسب النوع)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ صفِّ حسب نوع المعاملة باستخدام ENUMs
                if tx.type == ORDER_ADD:
                    print(f"[أمر جديد] التذكرة={tx.order_ticket}، الرمز={tx.symbol}، "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[حُذف الأمر] التذكرة={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[صفقة جديدة] الصفقة={tx.deal_ticket}، الأمر={tx.order_ticket}، "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(filter_trade_events())
```

---

### المثال 2: ترتيب المراكز وتصفيتها حسب الربح

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitor position profits and sort by P&L.
    Shows advanced data processing with streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("جارٍ رصد المراكز (مرتبة حسب الربح)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ اجمع بيانات جميع المراكز المحدّثة
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ رتّب حسب الربح تنازليًا لعرض المراكز الرابحة أولًا
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[تحديث] إجمالي المراكز: {len(positions_sorted)}")
            print(f"{'الرمز':<10} {'التذكرة':<10} {'الربح':<12} {'الحالة':<10}")
            print("-" * 60)

            # ✅ اعرض أفضل 5 مراكز ربحًا وأسوأ 5 مراكز خسارةً
            for pos in positions_sorted[:5]:  # Top 5 winners
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... تم إخفاء المراكز الوسطى ...")

            for pos in positions_sorted[-5:]:  # Top 5 losers
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ احسب الإحصاءات
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"إجمالي الربح والخسارة: {total_profit:+.2f} | الرابحة: {winners} | الخاسرة: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### المثال 3: تصفية الأوامر حسب الحالة والنوع

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitor trade events and filter orders by state and type.
    Shows complex filtering using multiple enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ عرّف قيم ENUM اللازمة للتصفية
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("جارٍ رصد الأوامر المعلقة (مصفاة حسب الحالة)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ عالج الأوامر الجديدة وصفِّ أوامر الحد المعلّقة فقط
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[أمر معلّق جديد] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ عالج الأوامر التي تغيرت حالتها واعرض المنفذة أو الملغاة فقط
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[نُفذ] تم تنفيذ الأمر #{current.ticket}: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[أُلغي] تم إلغاء الأمر #{current.ticket}: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(filter_orders_by_state())
```

---

### المثال 4: تجميع ticks لعدة رموز مع الترتيب

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Aggregate ticks from multiple symbols and sort by spread.
    Shows advanced data processing with multiple symbols.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ تتبّع أحدث tick لكل رمز
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"جارٍ رصد {len(symbols)} رمزًا وترتيبها حسب فرق السعر...")
        print("-" * 80)

        update_interval = 5  # Print sorted results every 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ حدّث أحدث tick للرمز
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ اعرض ملخصًا مرتبًا كل N من ticks
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] ملخص ticks (مرتّب حسب فرق السعر):")
                print("-" * 80)
                print(f"{'الترتيب':<6} {'الرمز':<10} {'Bid':<12} {'Ask':<12} {'فرق السعر':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ احسب فروق الأسعار ورتّبها
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # رتّب حسب فرق السعر تصاعديًا، بدءًا بالأقل
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ اعرض النتائج المرتبة
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # For 4-digit pairs
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"إجمالي ticks المستلمة: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## تدفقات متعددة متزامنة <a id="multiple-concurrent-streams"></a>

### مثال: تشغيل عدة تدفقات في الوقت نفسه

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Run multiple streaming methods concurrently.
    Shows proper management of multiple streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ استخدم حدث إلغاء واحدًا لجميع التدفقات
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitor tick data"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[سعر] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[خطأ سعر] {e}")

    async def stream_trades():
        """Monitor trade events"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[تداول] وصل الحدث: {trade_data.type}")
        except Exception as e:
            print(f"[خطأ تداول] {e}")

    async def stream_profits():
        """Monitor position profits"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[ربح] تم تحديث بيانات {total_positions} مركزًا")
        except Exception as e:
            print(f"[خطأ ربح] {e}")

    async def auto_stop(duration: float):
        """Auto-stop after duration"""
        await asyncio.sleep(duration)
        print(f"\n[إيقاف] سيتوقف تلقائيًا بعد {duration} ثانية...")
        cancel_event.set()

    try:
        print("جارٍ تشغيل عدة تدفقات بالتزامن...")
        print("-" * 60)

        # ✅ شغّل جميع التدفقات بالتزامن
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Stop all after 30 seconds
        )

    finally:
        # ✅ تأكد من ضبط حدث الإلغاء
        cancel_event.set()

        # ✅ انتظر حتى تنظف جميع التدفقات مواردها
        await asyncio.sleep(0.5)

        # ✅ افصل الاتصال (سيؤدي ذلك إلى إغلاق القناة)
        try:
            await account.disconnect()
            print("[اكتمل] توقفت جميع التدفقات بشكل منظم")
        except Exception as e:
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## ملاحظات حول البنية <a id="architecture-notes"></a>

### آلية عمل البث في Python ضمن MT5Account

**🔑 فهم أساسي:**

تستخدم **جميع طرائق البث** (`on_symbol_tick` و`on_trade` و`on_position_profit` و`on_trade_transaction` و`on_positions_and_pending_orders_tickets`) داخليًا **الآلية المخفية نفسها**: `execute_stream_with_reconnect`.

لذلك:
- ينطبق سلوك حلقة while على **جميع** عمليات البث
- تلزم آلية `cancellation_event` **جميع** طرائق البث
- قواعد تنظيف الموارد **متماثلة** في جميع عمليات البث

**لا يرى المستخدم هذه الآلية مباشرةً**؛ فعند استدعاء `account.on_symbol_tick()` تستدعي داخليًا `execute_stream_with_reconnect`، التي تحتوي على حلقة إعادة الاتصال المستمرة.

**تدفق البيانات:**

```
User code (async for loop)
    ↓
Async generator (yields data)
    ↓
execute_stream_with_reconnect (background async task)
    ↓
gRPC ClientStream
    ↓
Network (to MT5 terminal)
```

**انتقال الإلغاء:**
```
User code → cancellation_event → async generator → gRPC call → Network
```

**عند ضبط `cancellation_event`:**

1. يستدعي المستخدم `cancel_event.set()` في شيفرته
2. تتحقق حلقة while من الشرط في التكرار التالي:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # بعد .set() ← يصبح الشرطان False ← تتوقف الحلقة
   ```
3. يكتمل التكرار الحالي (وتنتج حلقة async for آخر بياناتها)
4. تُنفذ كتلة `finally`، فتغلق `stream.cancel()` تدفق gRPC ✅
5. تنتهي الحلقة (ولا تُنشأ تدفقات جديدة)
6. يُغلق اتصال الشبكة
7. تتحرر الموارد ✅

**الخلاصة الأساسية:** تتحقق حلقة while من `cancellation_event.is_set()` **في كل تكرار**. يؤدي استدعاء `.set()` إلى خروج الحلقة بعد اكتمال التدفق الحالي.

### آلية التنظيف في MT5Account

⚠️ **مهم:** هذه الآلية **داخلية في جميع طرائق البث**. عند استدعاء أي طريقة بث مثل `on_symbol_tick` أو `on_trade`، فإنك تستخدم `execute_stream_with_reconnect` داخليًا.

تتضمن الطريقة `execute_stream_with_reconnect` منطقًا مدمجًا لإعادة الاتصال وتنظيف التدفق تلقائيًا:

```python
# داخل MT5Account (البنية الفعلية)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ مهم جدًا: حلقة إعادة اتصال لا نهائية
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # أرسل البيانات إلى المستخدم
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Network error → try reconnect
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ALWAYS closes current gRPC stream

        # منطق إعادة الاتصال
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ تستمر الحلقة ← إنشاء تدفق جديد
        else:
            break  # Exit only here
```

**ما معنى ذلك؟**

✅ **ما الذي تفعله:**
- تغلق تدفق gRPC الحالي تلقائيًا (داخل كتلة `finally`)
- تعالج أخطاء الشبكة بإعادة الاتصال تلقائيًا
- تنظف موارد كل تدفق على حدة

⚠️ **ما الذي لا تفعله:**
- **لا توقف حلقة إعادة الاتصال** من دون `cancellation_event`
- **لا تمنع إنشاء تدفقات جديدة**

**فهم بالغ الأهمية:**

```python
# ❌ من دون cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # No cancellation_event!
    if count >= 10:
        break  # User breaks → current stream closes ✅
                # لكن حلقة while تستمر ← إنشاء تدفق جديد ❌
                # ← تسرّب: يستمر التدفق المهجور في العمل

# ✅ مع cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Stops while loop ✅
        break               # Current stream closes ✅
                            # ← تنظيف سليم: لا تُنشأ تدفقات جديدة
```

**الخلاصة:**

- ✅ ينظف `stream.cancel()` التدفق **الحالي**
- ❌ **فقط** `cancellation_event.set()` يوقف **حلقة إعادة الاتصال while**
- 🔑 **آلية العمل:** يتحقق الشرط `while cancellation_event is None or not cancellation_event.is_set()` في كل تكرار
- 🔴 **من دون `cancellation_event`** ← يظل شرط while صحيحًا ← تستمر الحلقة بلا نهاية ← **تسرّب**
- 🔴 **مع `cancellation_event` من دون `.set()`** ← يظل الشرط صحيحًا ← تستمر الحلقة بلا نهاية ← **تسرّب**
- ✅ **مع `cancellation_event.set()`** ← يصبح الشرط خاطئًا ← تتوقف الحلقة ← **تنظيف سليم**
- ✅ **يجب استدعاء `disconnect()`** لتحرير اتصال gRPC (إذ يغلق القناة)

---

## التوصيات

### ✅ افعل:

1. **استخدم `cancellation_event` دائمًا** مع طرائق البث
2. **استدعِ `cancel_event.set()` دائمًا** قبل الخروج
3. **استخدم كتل `try/finally` دائمًا** للتنظيف
4. **انتظر دائمًا من 0.5 إلى 1.0 ثانية** بعد ضبط cancellation_event
5. **افصل الاتصال دائمًا** في كتلة finally: `await account.disconnect()`
6. **استخدم `asyncio.wait_for()`** للمهل التلقائية
7. **استخدم `asyncio.gather()`** لتشغيل عدة تدفقات بالتزامن

### ❌ لا تفعل:

1. **لا تبدأ البث أبدًا من دون cancellation_event**
2. **لا تخرج من الحلقة أبدًا دون ضبط cancellation_event**
3. **لا تنسَ أبدًا كتلة finally** التي تحتوي على شيفرة التنظيف
4. **لا تتجاوز فترة الانتظار** بعد الإلغاء
5. **لا تترك القناة مفتوحة** بعد البث
6. **لا تتجاهل الاستثناءات** الصادرة عن التدفقات

---

## استكشاف الأخطاء وإصلاحها وتسرب المهام غير المتزامنة <a id="troubleshooting-and-async-task-leaks"></a>

### التحقق من تسرب المهام

```python
import asyncio

async def check_task_leaks():
    # قبل بدء البث
    before = len(asyncio.all_tasks())
    print(f"المهام قبل التشغيل: {before}")

    # ضع شيفرة البث هنا...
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
            print(f"⚠️  تحذير عند فصل الاتصال: {e}")

    # بعد البث (انتظر قليلًا حتى يكتمل التنظيف)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"المهام بعد التشغيل: {after}")
    print(f"المهام المتسربة: {after - before}")
    # يجب أن تكون النتيجة من 0 إلى 1 عند اكتمال التنظيف بشكل صحيح

asyncio.run(check_task_leaks())
```

### تصحيح المهام المعلقة

```python
import asyncio

async def debug_pending_tasks():
    # احصل على جميع المهام
    tasks = asyncio.all_tasks()

    print(f"إجمالي المهام المعلقة: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"المهمة {i}: {task.get_name()}")
        print(f"  الدالة: {task.get_coro()}")
        print(f"  اكتملت: {task.done()}")
        if not task.done():
            print(f"  ⚠️  ما زالت قيد التشغيل!")
        print()
```

### أنماط التسرب الشائعة

1. **عدم استخدام cancellation_event:**
   ```python
   # ❌ تسرّب: لا يتوقف التدفق مطلقًا
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # نسيان تمرير cancellation_event
       pass
   ```

2. **عدم ضبط cancellation_event:**
   ```python
   # ❌ تسرّب: يستمر التدفق بعد break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Forgot cancel_event.set()
   ```

3. **عدم إغلاق القناة:**
   ```python
   # ❌ تسرّب: يبقى الاتصال مفتوحًا
   cancel_event.set()
   await asyncio.sleep(0.5)
   # نسيان await account.disconnect()
   ```

---

## انظر أيضًا

* **[نظرة عامة على طرائق البث](../MT5Account/MT5Account.Master.Overview.md)** — توثيق شامل لطرائق البث
* **[مرجع `on_symbol_tick`](../MT5Account/MT5Account.Master.Overview.md)** — مرجع بث ticks
* **[مرجع `on_trade`](../MT5Account/MT5Account.Master.Overview.md)** — مرجع أحداث التداول
* **[توثيق Python asyncio](https://docs.python.org/3/library/asyncio.html)** — الدليل الرسمي لـ asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** — الدليل الرسمي لـ gRPC في Python

---

**تذكّر:** التدفقات أدوات فعالة لبيانات السوق الفورية، لكنها تتطلب إدارة سليمة لدورة حياتها. أتقن استخدام cancellation_event، ونفّذ التنظيف دائمًا داخل كتل finally، ليصبح كود البث متينًا وخاليًا من تسرب الموارد. بثًا موفقًا! 🚀
