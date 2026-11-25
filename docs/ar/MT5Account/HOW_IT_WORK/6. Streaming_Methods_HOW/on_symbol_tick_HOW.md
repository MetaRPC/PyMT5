## آلية عمل on_symbol_tick

---

## 📌 نظرة عامة

`on_symbol_tick()` هي طريقة بث منخفضة المستوى مصممة لاستقبال **بيانات التيك الخام في الوقت الفعلي** لرمز واحد أو عدة رموز.

تتيح الطريقة الوصول إلى كل تيك في السوق (سعر العرض / الطلب)، لكنها **لا تجري أي حسابات ولا تحتفظ بالحالة**. تُنفذ جميع المقاييس المشتقة والتحليلات ومنطق التداول من جانب المستخدم.

في هذا المثال، يُستخدم تدفق التيكات **لجمع إحصاءات فرق سعر العرض والطلب** خلال فترة زمنية محددة.

---

## توقيع الطريقة

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

الميزات الأساسية:

* طريقة بث غير متزامنة (`async for`)
* تعيد تدفقًا من تحديثات التيك
* لا تحتوي على آلية إيقاف مدمجة
* يتحكم المستخدم بالكامل في مدة التدفق

---

## 🧩 مثال برمجي — تتبع إحصاءات فرق سعر العرض والطلب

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

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== إحصاءات فرق السعر ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  التيكات المستلمة: {len(values)}")
            print(f"  متوسط فرق السعر: {avg_spread * 10000:.1f} نقطة")
            print(f"  الحد الأدنى لفرق السعر: {min(values) * 10000:.1f} نقطة")
            print(f"  الحد الأقصى لفرق السعر: {max(values) * 10000:.1f} نقطة")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 شرح تفصيلي

---

### 1️⃣ إعداد تخزين البيانات

```python
spreads = defaultdict(list)
```

يُنشأ هيكل لتجميع بيانات المستخدم:

* المفتاح — اسم رمز التداول
* القيمة — قائمة قيم فرق السعر المسجلة

لا تجمع طريقة `on_symbol_tick()` البيانات ولا تخزن سجلًا تاريخيًا؛ لذلك تُجمع الإحصاءات يدويًا.

---

### 2️⃣ إدارة مدة تدفق البيانات

```python
cancel_event = asyncio.Event()
```

لا توجد آلية مدمجة لإنهاء تدفق البيانات.

يتحكم المستخدم بالكامل في مدة التدفق من خلال `cancellation_event`.

---

### 3️⃣ الإنهاء غير المتزامن باستخدام مؤقت

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

دالة مساعدة غير متزامنة:

* تعمل بالتوازي مع معالجة التيكات
* تنتظر المدة الزمنية المحددة
* تنهي التدفق بطريقة سليمة دون استثناءات

---

### 4️⃣ الاشتراك في تدفق التيكات

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

في هذه المرحلة:

* يُنشأ اشتراك للرموز المحددة
* يبدأ الخادم بإرسال تحديثات التيك
* تقابل كل دورة من الحلقة تيكًا واحدًا في السوق

تعيد الطريقة **تدفق أحداث**، وليس حالة السوق.

---

### 5️⃣ معالجة التيكات من جانب المستخدم

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

هنا يُنفذ منطق الأعمال بالكامل:

* حساب القيم المشتقة
* تجميع البيانات
* إعداد التحليلات

تعمل واجهة API في هذه العملية كمصدر للبيانات فقط.

---

### 6️⃣ إنهاء التدفق والمعالجة اللاحقة

بعد ضبط `cancel_event`:

* ينتهي تدفق البيانات بشكل سليم
* ينتقل كود المستخدم إلى التحليل
* تُجرى الحسابات اللازمة

---

### 7️⃣ المعالجة اللاحقة وعرض الإحصاءات

```python
print("\n=== إحصاءات فرق السعر ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  التيكات المستلمة: {len(values)}")
    print(f"  متوسط فرق السعر: {avg_spread * 10000:.1f} نقطة")
    print(f"  الحد الأدنى لفرق السعر: {min(values) * 10000:.1f} نقطة")
    print(f"  الحد الأقصى لفرق السعر: {max(values) * 10000:.1f} نقطة")
```

في هذه المرحلة يكون التدفق قد انتهى، ويعمل الكود **على البيانات المجمعة فقط**.

تُنفذ هنا العمليات التالية:

* المرور على جميع الرموز التي استُقبلت تيكاتها
* تحليل قيم فرق السعر المجموعة
* حساب المقاييس المجمعة

---

#### عدد التيكات المستلمة

```python
len(values)
```

يوضح:

* عدد أحداث السوق التي استُقبلت
* كثافة التدفق الفعلية
* تقييمًا غير مباشر لسيولة الرمز خلال الفترة المحددة

---

#### متوسط فرق السعر

```python
avg_spread = sum(values) / len(values)
```

يُحسب المتوسط **بعد انتهاء التدفق**:

* لا توفر API قيمًا مجمعة جاهزة
* تُجرى الحسابات من جانب المستخدم
* يمكن تعديل الصيغة لتلبية أي متطلبات

التحويل إلى النقاط:

```python
avg_spread * 10000
```

— هذا اصطلاح يحدده المستخدم وليس جزءًا من API.

---

#### الحد الأدنى والأقصى لفرق السعر

```python
min(values)
max(values)
```

يتيح ذلك:

* تقييم نطاق تقلب فرق السعر
* تحديد القيم المتطرفة
* مقارنة سلوك الرموز المختلفة

---

## توزيع المسؤوليات النهائي

**`on_symbol_tick()`**:

* توفير أحداث السوق الخام
* عدم تفسير البيانات
* عدم إدارة مدة التدفق
* عدم تخزين سجل تاريخي

**كود المستخدم**:

* إدارة الاشتراك
* تحديد مدة المعالجة
* حساب المقاييس
* إنشاء التحليلات أو الاستراتيجيات

---

## الخلاصة

يوضح هذا المثال نمط بث البيانات الخام:

**الاشتراك ← استلام التيكات الخام ← تجميع البيانات ← حساب الإحصاءات**

النقاط الأساسية:

* توفر `on_symbol_tick()` تيكات السوق الخام (سعر العرض/الطلب)، وليس المقاييس المشتقة
* كل تيك حدث مستقل في السوق
* كود المستخدم مسؤول عن:
  * تخزين سجل التيكات
  * حساب القيم المشتقة (فرق السعر والمتوسطات والحد الأدنى/الأقصى)
  * تحديد مدة تدفق البيانات
  * إجراء المعالجة اللاحقة للبيانات المجمعة

تعمل API كمصدر للبيانات فقط، بينما تقع مسؤولية التحليلات والتجميع والتفسير بالكامل على المستخدم.
