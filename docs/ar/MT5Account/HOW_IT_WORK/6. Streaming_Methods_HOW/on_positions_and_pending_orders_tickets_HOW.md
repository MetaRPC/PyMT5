## آلية عمل on_positions_and_pending_orders_tickets

---

## 📌 نظرة عامة

يوضح هذا المثال **سيناريو استخدام كاملًا** لطريقة البث منخفضة المستوى `on_positions_and_pending_orders_tickets()` لتتبع التغييرات في حالة التداول بالحساب وتحويلها إلى أحداث يحددها المستخدم.

الفكرة الأساسية للمثال:

> **لا يوضح الخادم ما الذي حدث تحديدًا**؛ بل يعيد الحالة الحالية فقط.
> يجري تفسير التغييرات بالكامل من جانب العميل.

---

## توقيع الطريقة

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 مثال برمجي — تسجيل تغييرات التذاكر في ملف

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("الوقت,الحدث,التذكرة\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 شرح تفصيلي خطوة بخطوة

---

### 1️⃣ تهيئة حالة المستخدم

```python
prev_positions = set()
prev_orders = set()
```

ينشئ كود المستخدم **حالة محلية** مسبقًا لاستخدامها في المقارنة.

لا تخزن طريقة API **سجلًا تاريخيًا** ولا تعرف شيئًا عن الاستدعاءات السابقة.

---

### 2️⃣ فتح ملف السجل

```python
with open('ticket_changes.log', 'w') as logfile:
```

هذه مسؤولية المستخدم بالكامل:

* تنسيق الملف
* طريقة التخزين
* سياسة الكتابة

لا تشارك API في هذه العملية.

---

### 3️⃣ الاشتراك في تحديثات التدفق

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

في هذه المرحلة:

* يُنشأ تدفق يستمر لفترة طويلة
* يرسل الخادم دوريًا **لقطة كاملة للحالة**
* تستمر الحلقة حتى الإلغاء

---

### 4️⃣ استلام لقطة الحالة الحالية

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

يتضمن كل تحديث:

* قائمة كاملة بمعرّفات تذاكر المراكز
* قائمة كاملة بمعرّفات تذاكر الأوامر المعلّقة

هذه **حالة** وليست حدثًا.

---

### 5️⃣ منطق مقارنة التغييرات لدى المستخدم

```python
current_positions - prev_positions
prev_positions - current_positions
```

هنا ينفذ المستخدم العمل الأساسي:

* تحديد العناصر التي ظهرت
* تحديد العناصر التي اختفت

لا تنفذ API هذه المقارنة نيابةً عن المستخدم **عن قصد**.

---

### 6️⃣ تفسير الفروق على أنها أحداث

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

في هذه المرحلة يقوم المستخدم بما يلي:

* يحدد معنى التغييرات
* يعرّف أنواع أحداث مخصصة
* يقرر ما الذي يُعد مهمًا

---

### 7️⃣ تسجيل النتيجة

```python
logfile.write(...)
logfile.flush()
```

نتيجة المعالجة:

* تُحفظ
* يمكن تمريرها إلى مراحل أخرى
* يمكن استخدامها للتدقيق

---

### 8️⃣ تحديث الحالة الأساسية

```python
prev_positions = current_positions
prev_orders = current_orders
```

يُكمل ذلك دورة المعالجة ويهيئ الكود لاستقبال اللقطة التالية.

---

## دور الطريقة منخفضة المستوى

**`on_positions_and_pending_orders_tickets()`**:

* تعيد الحالة الحالية لمعرّفات التذاكر
* لا تحلل التغييرات
* لا تصنف الأحداث

**منطق المستخدم**:

* تخزن الحالة
* تحسب الفروق
* تفسر الأحداث
* تقرر ما ينبغي فعله بها

---

## الخلاصة

تشكل هذه الطريقة أساسًا لبناء **منطق قائم على الحالة**:

* أدوات التسجيل
* التدقيق
* التنبيهات
* مزامنة الأنظمة الخارجية

تبقى الطريقة منخفضة المستوى عمدًا وتترك تفسير المعنى بالكامل للمستخدم.
