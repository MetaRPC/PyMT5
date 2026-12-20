## `symbol_is_synchronized` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_is_synchronized()` لتحديد **ما إذا كان الرمز جاهزًا للاستخدام**، وكيفية الانتظار حتى تتم مزامنته مع الخادم.

تعني مزامنة الرمز ما يلي:

* حمّلت المنصة بيانات الأداة المالية
* أصبح الرمز متاحًا لجلب الأسعار والجلسات والتيكات

قبل اكتمال المزامنة، قد تعيد طرق السوق بيانات فارغة أو غير صحيحة.

---

## توقيع الطريقة

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `symbol` — اسم الرمز المستخدم في التداول
* تعيد الطريقة كائنًا يحتوي على علم المزامنة
* لا تبدأ الطريقة المزامنة؛ بل تبلغ عن الحالة الحالية فقط

---

## 🧩 مثال برمجي — انتظار مزامنة الرمز

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} متزامن بالفعل")
        return True

    print(f"جارٍ تحديد {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} تمت مزامنته بعد {attempt + 1} محاولة/محاولات")
            return True

        print(f"المحاولة {attempt + 1}/{max_retries}: لا يزال الانتظار جاريًا...")

    print(f"تعذرت مزامنة {symbol} بعد {max_retries} محاولات")
    return False
```

يوضح هذا المثال نمطًا شائعًا: **تحقق ← بدء الإجراء ← انتظار ← إعادة التحقق**.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ التحقق من حالة المزامنة الحالية

```python
result = await account.symbol_is_synchronized(symbol)
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* يبلغ الخادم ما إذا كان الرمز متزامنًا
* تتوفر النتيجة في الحقل `result.synchronized`

إذا كانت القيمة `True`، فلا حاجة إلى عمل إضافي.

---

### 2️⃣ جارٍ تحديد Symbol in Terminal

```python
await account.symbol_select(symbol, True)
```

إذا لم يكن الرمز متزامنًا بعد:

* يُحدد قسرًا (ويُضاف) في نافذة مراقبة السوق
* يبدأ ذلك عملية تحميل بيانات الرمز

مهم: لا تتم المزامنة فورًا.

---

### 3️⃣ تكرار الفحوص مع الانتظار

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

يُطبق الانتظار مع زيادة المدة تدريجيًا:

* المحاولة الأولى — بعد 0.5 ثانية
* تزداد مدة الانتظار تدريجيًا بعد ذلك

يتيح ذلك للخادم إكمال تحميل البيانات.

---

### 4️⃣ التحقق من النتيجة بعد الانتظار

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

بعد كل فترة انتظار:

* يُعاد التحقق
* إذا اكتملت المزامنة، تعيد الدالة `True`

---

### 5️⃣ التعامل مع تعذر المزامنة

```python
print(f"تعذرت مزامنة {symbol} بعد {max_retries} محاولات")
return False
```

إذا لم تتم مزامنة الرمز بعد جميع المحاولات:

* يُعد غير متاح
* ولا تُجرى عليه عمليات أخرى

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`symbol_is_synchronized()`**:

* تبلغ عن حالة مزامنة الرمز الحالية
* لا تبدأ تحميل البيانات
* لا تنتظر اكتمال المزامنة

**`ensure_symbol_synchronized()`**:

* تقرر ما ينبغي فعله عند غياب المزامنة
* تبدأ تحديد الرمز
* تنفذ الانتظار وإعادة المحاولة
* تتخذ القرار النهائي

---

## الخلاصة

يوضح هذا المثال نمطًا شائعًا للتعامل مع الحالات باستخدام API منخفضة المستوى:

> **التحقق من الحالة ← بدء الإجراء ← إعادة التحقق ← اتخاذ القرار**

توفر `symbol_is_synchronized()` معلومات عن الحالة الحالية فقط، بينما ينفذ كود المستخدم منطق الانتظار وإدارة عملية المزامنة بالكامل.
