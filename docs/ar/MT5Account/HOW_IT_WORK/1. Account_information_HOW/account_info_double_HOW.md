## `account_info_double` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **خاصية رقمية محددة للحساب** باستخدام الطريقة غير المتزامنة منخفضة المستوى `account_info_double()`.

صُممت الطريقة لطلب **قيمة واحدة فقط من الحساب** مخزنة كعدد عشري عائم (مثل الرصيد أو حقوق الملكية أو مستوى الهامش).

تنفذ الطريقة **طلبًا واحدًا** وتعيد **قيمة واحدة من النوع `float`**.

لا تجمع الطريقة البيانات ولا تتحقق منها ولا تنفذ منطق التداول.

ببساطة:

> تطلب الطريقة ببساطة *"give me this numeric account property"*
> وتعيد النتيجة كقيمة `float` عادية في Python.

---

## توقيع الطريقة

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**النقاط الأساسية:**

* الطريقة **غير متزامنة** ويجب استدعاؤها باستخدام `await`.
* يحدد `property_id` **خاصية الحساب** المطلوب جلبها.
* يتحكم `deadline` و`cancellation_event` في **مدة تنفيذ الاستدعاء**.
* القيمة المعادة هي **`float` عادية في Python**.

---

## 🧩 مثال برمجي — فحص مستوى الهامش قبل التداول

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"مستوى الهامش: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"مستوى الهامش {margin_level:.2f}% أقل من الحد الأدنى {min_level:.2f}%"
        )

    return True
```

في هذا المثال، تُستخدم `account_info_double()` **لبنةً أساسية** لفحص أمان بسيط قبل فتح الصفقات.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ استدعاء الطريقة

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

ينفذ هذا السطر **طلبًا واحدًا** لجلب خاصية رقمية واحدة من الحساب.

* يحدد `ACCOUNT_MARGIN_LEVEL` **القيمة المطلوب جلبها**
* تنتظر الطريقة استجابة المنصة بصورة غير متزامنة
* عند نجاح التنفيذ، تُعاد قيمة `float`

في هذه المرحلة:

* لا يجري أي تحقق من القيمة
* لا يجري تفسير للقيمة
* يُعاد الرقم كما قدمته المنصة تمامًا

---

### 2️⃣ التعامل مع القيمة المعادة

```python
print(f"مستوى الهامش: {margin_level:.2f}%")
```

القيمة المعادة هي **عدد عادي في Python**.

* لا توجد كائنات protobuf
* لا توجد بنى متداخلة
* لا حاجة إلى تحليل بيانات إضافي

يمكن استخدام القيمة فورًا في الحسابات أو السجلات أو الشروط.

---

### 3️⃣ تطبيق منطق الأعمال

```python
if margin_level < min_level:
    raise ValueError(...)
```

بعد استلام القيمة الرقمية، يبدأ **منطق التطبيق العادي الخاص بالمستخدم**.

في هذا المثال:

* `margin_level` هي القيمة التي أعادتها `account_info_double()`
* `min_level` حد يحدده منطق الاستراتيجية أو إدارة المخاطر

يقارن الكود رقمين ببساطة ويتخذ قرارًا:

* إذا كان مستوى الهامش أقل من المستوى المقبول، يتوقف التنفيذ
* إذا تحقق الشرط، تنتهي الدالة بنجاح

من المهم فهم حدود المسؤولية:

* تقتصر `account_info_double()` على **إعادة رقم فقط**
* **لا تشمل API** مقارنة القيمة أو تفسيرها أو الاستجابة لها

هذا هو الاستخدام المقصود للطرق منخفضة المستوى: مصدر بيانات تبني فوقه منطق استراتيجيتك.

---

## ما الذي تفعله هذه الطريقة

* تطلب **خاصية رقمية واحدة من الحساب**
* تنفذ **استدعاءً واحدًا غير متزامن**
* تعيد **قيمة واحدة من النوع `float`**

حالات الاستخدام الشائعة:

* فحص الرصيد
* مراقبة حقوق الملكية
* مراقبة الهامش والهامش الحر
* شروط إدارة المخاطر


---

## الخلاصة

* `account_info_double()` أداة **منخفضة المستوى لجلب** الخصائص الرقمية للحساب.
* تجلب **خاصية واحدة فقط** في كل استدعاء.
* تعيد الطريقة قيمة **`float` صالحة للاستخدام مباشرةً في Python**.
* يبقى منطق اتخاذ القرار بالكامل ضمن الكود المستدعي.
