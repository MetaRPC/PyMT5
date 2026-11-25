## `opened_orders_tickets` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `opened_orders_tickets()` لتتبع **التغييرات في حالة حساب التداول باستخدام المعرّفات (أرقام التذاكر)**.

على خلاف `opened_orders()` التي تعيد معلومات تفصيلية، صُممت هذه الطريقة **لمراقبة التغييرات بخفة**:

* ظهور أوامر أو مراكز جديدة
* إغلاق الأوامر أو المراكز الموجودة

تفيد خصوصًا في المراقبة الخلفية والمنطق التفاعلي.

---

## توقيع الطريقة

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* لا تقبل معلمات للتصفية
* تعيد المعرّفات (التذاكر) فقط
* لا تتضمن معلومات تفصيلية عن الأوامر أو المراكز

---

## 🧩 مثال برمجي — مراقبة التغييرات حسب التذاكر

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] تذكرة جديدة: #{ticket}")
                for ticket in closed:
                    print(f"[-] تذكرة مغلقة: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[خطأ] {e}")

        await asyncio.sleep(interval)
```

ينفذ هذا المثال حلقة مراقبة بسيطة لتتبع التغييرات في حالة التداول.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ حفظ الحالة السابقة

```python
previous_tickets = set()
```

* يُستخدم `set` لإجراء المقارنة بسرعة
* يحفظ تذاكر الدورة السابقة

---

### 2️⃣ جلب قائمة التذاكر الحالية

```python
data = await account.opened_orders_tickets()
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* يعيد الخادم ما يلي:

  * `opened_orders_tickets`
  * `opened_position_tickets`

هاتان قائمتان مستقلتان من المعرّفات الرقمية.

---

### 3️⃣ دمج الأوامر والمراكز

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

هنا:

* تُدمج القائمتان
* وتُحولان إلى `set`
* وتُنشأ الحالة الحالية لتذاكر الحساب

---

### 4️⃣ مقارنة الحالات

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

يُستخدم المنطق المعتاد لعمليات `set`:

* `new` — التذاكر التي ظهرت منذ آخر استقصاء
* `closed` — التذاكر التي اختفت

---

### 5️⃣ الاستجابة للتغييرات

```python
for ticket in new:
    print(f"[+] تذكرة جديدة: #{ticket}")
```

كود المستخدم:

* يقرر بنفسه كيفية الاستجابة
* يمكنه التسجيل أو تحديث الواجهة أو تشغيل منطق معين

لا تفسر طريقة API التغييرات.

---

### 6️⃣ تحديث الحالة

```python
previous_tickets = current_tickets
```

تُحفظ الحالة الحالية لاستخدامها في دورة الحلقة التالية.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`opened_orders_tickets()`**:

* تعيد معرّفات الأوامر والمراكز فقط
* لا تتضمن الأسعار أو الأحجام أو الأرباح
* لا تتتبع التغييرات بمرور الوقت

**`monitor_tickets()`**:

* تنفذ حلقة الاستقصاء
* تقارن الحالات
* تحدد ما ظهر وما اختفى
* تتخذ القرارات

---

## الخلاصة

يوضح هذا المثال نمط **مراقبة الحالة بخفة**:

> **جلب المعرّفات ← مقارنة الحالات ← الاستجابة للتغييرات**

توفر `opened_orders_tickets()` الحد الأدنى من البيانات اللازمة لتتبع التغييرات، بينما ينفذ كود المستخدم منطق المراقبة والتفسير بالكامل.
