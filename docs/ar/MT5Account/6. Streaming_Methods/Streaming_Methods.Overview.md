# MT5Account — طرق البث — نظرة عامة

> بث مباشر لبيانات الأسعار والصفقات وتحديثات الأرباح وسجل المعاملات. استخدم هذه الصفحة لاختيار واجهة API المناسبة للاشتراك في البيانات الفورية.

## 📁 محتويات هذا القسم

### تحديثات الأسعار الفورية

* **[on_symbol_tick](./on_symbol_tick.md)** — بث بيانات tick للرموز في الوقت الفعلي.

### أحداث التداول

* **[on_trade](./on_trade.md)** — تغييرات المراكز والأوامر (فتح أو إغلاق أو تعديل).
* **[on_trade_transaction](./on_trade_transaction.md)** — سجل تفصيلي للمعاملات (سجل تدقيق كامل).

### مراقبة المراكز

* **[on_position_profit](./on_position_profit.md)** — تحديثات دورية للربح والخسارة.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** — قوائم دورية للتذاكر (خفيفة).

---

## 📚 شروحات خطوة بخطوة

**ملاحظة:** طرق البث واجهات تعتمد على المولّدات غير المتزامنة. راجع صفحة كل طريقة للاطلاع على أمثلة مفصلة لأنماط `asyncio` ومعالجة الأحداث.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** — أمثلة تفصيلية على بث بيانات tick
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** — أنماط مراقبة أحداث التداول
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** — أمثلة تسجيل المعاملات
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** — أنماط مراقبة الربح والخسارة
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** — أمثلة تتبع التذاكر

---

## 🧭 شرح مبسّط

* **on_symbol_tick** -> **بث الأسعار المباشرة** للرموز (تحديثات العرض والطلب والحجم).
* **on_trade** -> **مراقبة أحداث التداول** (فتح المركز أو إغلاقه أو تعديله).
* **on_trade_transaction** -> **سجل تدقيق تفصيلي** لجميع عمليات التداول.
* **on_position_profit** -> **تحديثات دورية للربح والخسارة** للمراكز المفتوحة.
* **on_positions_and_pending_orders_tickets** -> **قوائم دورية للتذاكر** (للمراقبة الخفيفة).

> قاعدة عامة: للحصول على **الأسعار المباشرة** استخدم `on_symbol_tick`؛ ولتلقي **إشعارات التداول** استخدم `on_trade`؛ وللحصول على **سجل تدقيق تفصيلي** استخدم `on_trade_transaction`؛ ولمراقبة **الربح والخسارة** استخدم `on_position_profit`.

---

## اختيار سريع

| ما تحتاج إليه                                      | الطريقة                                     | القيمة المعادة (بث غير متزامن)       | المدخلات الأساسية                    |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| بيانات أسعار tick فورية                            | `on_symbol_tick`                            | OnSymbolTickData                   | قائمة بأسماء الرموز                   |
| إشعارات أحداث التداول                             | `on_trade`                                  | OnTradeData                        | *(لا توجد مدخلات)*                            |
| سجل تدقيق تفصيلي للمعاملات                       | `on_trade_transaction`                      | OnTradeTransactionData             | *(لا توجد مدخلات)*                            |
| تحديثات فورية للربح والخسارة                    | `on_position_profit`                        | OnPositionProfitData               | الفاصل الزمني (مللي ثانية)، وخيار ignore_empty    |
| تغييرات فورية في قوائم التذاكر                   | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | الفاصل الزمني (مللي ثانية)          |

---

## ℹ️ مراجع متقاطعة وملاحظات مهمة

* **البث يعتمد على المولّدات غير المتزامنة** — تعيد الطرق مولّدات غير متزامنة؛ استخدم `async for` لاستهلاك البيانات.
* **الإلغاء** — استخدم `asyncio.Event` واستدعِ `event.set()` لإيقاف البث بسلاسة.
* **المولّدات غير المتزامنة (وليس `await`)** — تُستهلك نتائج طرق البث باستخدام `async for`؛ لا تستدعها باستخدام `await` عادي.
* **on_symbol_tick** — عالي التردد وقد ينتج تحديثات كثيرة في الثانية.
* **on_trade** — يُفعّل عند كل حدث تداول (فتح أو إغلاق أو تعديل أو حذف).
* **on_trade_transaction** — الأكثر تفصيلًا؛ يتضمن جميع أنواع المعاملات وحالاتها.
* **on_position_profit** — تحديثات دورية وفق الفاصل المحدد (مثلًا كل 500 مللي ثانية).
* **إدارة الموارد** — ألغِ البث عند الانتهاء لإغلاق الاتصالات وتحرير الموارد.
* **معالجة الأخطاء** — تُرفع الأخطاء كاستثناءات؛ عالجها باستخدام `try/except`.
* **إعادة الاتصال تلقائيًا** — تحتوي جميع عمليات البث على آلية إعادة اتصال مدمجة عبر `execute_stream_with_reconnect`.

---

## 🟢 أمثلة مختصرة

```python
import asyncio
from MetaRpcMT5 import MT5Account

# بث بيانات tick المباشرة للرمز EURUSD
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
            print(f"EURUSD: سعر العرض={tick.bid:.5f}، سعر الطلب={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("جارٍ الإيقاف...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# مراقبة أحداث التداول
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
                print(f"مراكز جديدة: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"مراكز مغلقة: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# مراقبة ربح وخسارة المراكز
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
# مراقبة تذاكر المراكز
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
            print(f"المراكز المفتوحة: {len(update.position_tickets)}")
            print(f"الأوامر المعلّقة: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# سجل تفصيلي للمعاملات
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
            print(f"معاملة: الأمر رقم {tx.order_ticket}، "
                  f"الصفقة رقم {tx.deal_ticket}، الحالة: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# تشغيل عدة تدفقات مع إمكانية الإلغاء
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
            print(f"[بيانات السعر] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[التداول] تم استلام حدث")

    try:
        # تشغيل عدة تدفقات بالتزامن
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # إيقاف الكل بعد 30 ثانية
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# استخدام حدث الإلغاء لإيقاف البث بسلاسة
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
        """انتظار Ctrl+C ثم تفعيل الإلغاء"""
        try:
            await asyncio.Event().wait()  # الانتظار إلى أجل غير مسمى
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # إنشاء مهمة لمعالجة مقاطعة لوحة المفاتيح
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # بث البيانات مع دعم الإلغاء
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nجارٍ إيقاف البث بسلاسة...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 انظر أيضًا

* **معلومات الحساب:** [account_summary](../1.%20Account_Information/account_summary.md) — الحصول على الحالة الحالية للحساب
* **المراكز:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) — الحصول على لقطة للمراكز الحالية
* **معلومات الرمز:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) — الحصول على لقطة للسعر الحالي
