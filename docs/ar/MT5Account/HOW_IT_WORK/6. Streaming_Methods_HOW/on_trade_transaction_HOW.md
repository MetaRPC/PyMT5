## آلية عمل on_trade_transaction

---

## 📌 نظرة عامة

`on_trade_transaction()` طريقة بث منخفضة المستوى لاستقبال **معاملات تداول منفردة** فور وقوعها.

تعكس كل معاملة **إجراء تداول محددًا أو انتقالًا في الحالة**، مثل:

* ظهور أمر
* تغير حالة الأمر
* التنفيذ
* الإغلاق

على خلاف التدفقات المجمعة، صُممت هذه الطريقة **للتدقيق وتصحيح الأخطاء وإعادة بناء سجل الأحداث كاملًا**.

في هذا المثال، تُستخدم `on_trade_transaction()` **لتتبع دورة حياة الأمر** وتسجيل جميع حالاته بحسب `order_ticket`.

---

## توقيع الطريقة

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

الخصائص الأساسية:

* تدفق غير متزامن (`async for`)
* يعيد معاملات تداول منفردة
* لا يجمع الأحداث
* لا يخزن سجلًا تاريخيًا
* مصمم للتحليل التفصيلي لعمليات التداول

---

## 🧩 مثال برمجي — تتبع دورة حياة الأمر

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> قائمة الحالات

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[دورة الحياة] الأمر رقم {tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. الحالة: {state['state']}, "
                          f"النوع: {state['type']}, "
                          f"السعر: {state['price']}")

    except KeyboardInterrupt:
        print("\nجارٍ إيقاف متتبع دورة الحياة...")
        print(f"\nتم تتبع {len(order_states)} أمرًا")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 شرح تفصيلي

---

### 1️⃣ الاشتراك في تدفق معاملات التداول

```python
async for tx_data in account.on_trade_transaction():
```

يُنشأ اشتراك في تدفق التداول منخفض المستوى:

* يرسل الخادم كل معاملة تداول
* تصل الأحداث فور وقوعها
* لا يجمع التدفق البيانات ولا يصفيها

تمثل كل دورة من الحلقة **حدثًا منفردًا واحدًا**.

---

### 2️⃣ استخراج بيانات المعاملة

```python
tx = tx_data.trade_transaction
```

يصف `trade_transaction` إجراء تداول واحدًا ويتضمن:

* معرّف الأمر (`order_ticket`)
* حالة الأمر الحالية (`order_state`)
* نوع العملية
* السعر والحجم

هذه أصغر وحدة في سجل التداول.

---

### 3️⃣ تصفية معاملات الأوامر

```python
if tx.order_ticket > 0:
```

ليست كل معاملة تداول مرتبطة بأمر.

تتيح التصفية ما يلي:

* استبعاد أحداث الخدمة والأحداث غير ذات الصلة
* التركيز على دورة حياة الأمر
* عدم خلط أنواع مختلفة من كيانات التداول

---

### 4️⃣ تهيئة سجل الأوامر

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

عند ظهور `order_ticket` لأول مرة:

* a new record is created
* يبدأ جمع سجل الحالات
* تُضاف الأحداث اللاحقة بالتتابع

---

### 5️⃣ Recording Order State

```python
order_states[tx.order_ticket].append({...})
```

تُحفظ كل معاملة بوصفها خطوة في دورة الحياة:

* حالة الأمر
* نوع العملية
* معلمات الصفقة

لا تخزن طريقة `on_trade_transaction()` سجلًا تاريخيًا؛ فهذه مسؤولية المستخدم.

---

### 6️⃣ Reconstructing Lifecycle

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

يُعرض سجل الأمر كاملًا عند كل حدث جديد:

* يظهر تسلسل الانتقالات
* يسهل تحليل سلوك الأمر
* يفيد في التشخيص والتدقيق

هذه تقنية للتشخيص وليست نمطًا إلزاميًا.

---

### 7️⃣ إنهاء التدفق

يعمل التدفق في هذا المثال بلا نهاية:

* يتم الإنهاء يدويًا (`Ctrl+C`)
* يُعالج `KeyboardInterrupt`
* يُغلق الاتصال بطريقة سليمة

---

## توزيع المسؤوليات النهائي

**`on_trade_transaction()`**:

* توفر معاملات تداول منفردة
* تعكس كل خطوة من عملية التداول
* لا تجمع الأحداث ولا تفسرها
* لا يخزن سجلًا تاريخيًا

**كود المستخدم**:

* تجمع المعاملات
* تعيد بناء دورات الحياة
* تجري التدقيق والتحليل
* تنشئ أدوات التشخيص

---

## الخلاصة

يوضح هذا المثال نمط تسجيل الأحداث على مستوى المعاملة:

**الاشتراك ← استلام أحداث منفردة ← التجميع حسب الكيان ← إعادة بناء دورة الحياة**

النقاط الأساسية:

* توفر `on_trade_transaction()` أحداث تداول منفردة، لا حالة مجمعة
* يمثل كل حدث خطوة واحدة في عملية التداول
* كود المستخدم مسؤول عن:
  * تجميع الأحداث (حسب `order_ticket`)
  * الحفاظ على ترتيبها
  * إعادة بناء المعنى الأعلى مستوى (دورة حياة الأمر)

تعمل API كمصدر للبيانات الواقعية فقط، بينما تقع مسؤولية التفسير وبناء السجل والتحليل بالكامل على المستخدم.
