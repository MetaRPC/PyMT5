## `account_info_integer` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **خصائص الحساب الصحيحة** باستخدام الطريقة غير المتزامنة منخفضة المستوى `account_info_integer()`.

تُستخدم الطريقة لطلب القيم التي تمثلها MetaTrader كأعداد صحيحة، مثل السماح بالتداول وقيمة الرافعة المالية ورقم دخول الحساب ونمط التداول وغيرها من الأعلام والمعلمات.

على خلاف `account_info_double()`، تعيد هذه الطريقة دائمًا **عددًا صحيحًا (`int`)**.

---

## توقيع الطريقة

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**النقاط الأساسية:**

* الطريقة غير متزامنة وتُستدعى باستخدام `await`.
* يحدد `property_id` **خاصية الحساب الصحيحة** المطلوب جلبها.
* يتحكم `deadline` و`cancellation_event` في مدة تنفيذ الاستدعاء.
* تُعاد النتيجة كقيمة `int` عادية في Python.

---

## 🧩 مثال برمجي — التحقق المسبق من الحساب قبل التداول

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # تحقق: هل التداول مسموح في الحساب؟
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[خطأ] التداول معطل في هذا الحساب")
        return False

    # تحقق: هل ضُبطت الرافعة المالية بصورة صحيحة؟
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[خطأ] إعداد الرافعة المالية غير صالح")
        return False

    print(f"[موافق] الحساب جاهز للتداول (الرافعة المالية: 1:{leverage})")
    return True
```

في هذا المثال، تُستخدم `account_info_integer()` مصدرًا **للأعلام والمعلمات** اللازمة للتحقق الأساسي من جاهزية الحساب للتداول.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ التحقق من صلاحية التداول

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

يُطلب هنا حقل صحيح واحد من الحساب، وهو علم يوضح ما إذا كان التداول مسموحًا.

* تنفذ الطريقة استدعاءً غير متزامن
* القيمة المعادة عدد صحيح (`int`)

عمليًا، تُستخدم هذه القيمة كعلم منطقي:

* `0` — التداول معطل
* قيمة غير صفرية — التداول مسموح

لا **تفسر** الطريقة هذه القيمة بنفسها؛ بل تعيد رقمًا فقط.

---

### 2️⃣ استخدام القيمة في منطق التطبيق

```python
if not trade_allowed:
    print("[خطأ] التداول معطل في هذا الحساب")
    return False
```

يبدأ في هذه المرحلة منطق المستخدم المعتاد:

* تُستخدم القيمة المستلمة من `account_info_integer()` في شرط
* عند تعطيل التداول، يتوقف تنفيذ الدالة

يقع هذا القرار بالكامل **خارج مسؤولية API منخفضة المستوى**.

---

### 3️⃣ التحقق من الرافعة المالية

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

يُجرى هنا استدعاء ثانٍ للطريقة نفسها، ولكن باستخدام `property_id` مختلف.

مهم:

* يطلب كل استدعاء **خاصية واحدة فقط**
* لا تخزن الطريقة القيم مؤقتًا
* تُجلب كل قيمة بصورة مستقلة

---

### 4️⃣ تطبيق الفحص

```python
if leverage < 1:
    print("[خطأ] إعداد الرافعة المالية غير صالح")
    return False
```

تُستخدم القيمة المستلمة مباشرةً:

* تُقارن بالحد المتوقع
* عند عدم صحة القيمة، يتوقف التنفيذ

كما في الحالة السابقة:

* لا تعرف الطريقة قيمة الرافعة المالية المقبولة
* تفسير القيمة مسؤولية الكود المستدعي

---

## الخلاصة

في هذا المثال، تُستخدم `account_info_integer()` مصدرًا بسيطًا لمعلمات الحساب الصحيحة.

تُستدعى الطريقة عدة مرات باستخدام قيم مختلفة لـ `property_id`، ويُبنى منطق اتخاذ القرار بالكامل على القيم المعادة.

يتيح هذا النهج ما يلي:

* فصل جلب البيانات عن تفسيرها
* إعادة استخدام API منخفضة المستوى في استراتيجيات مختلفة
* التحكم الصريح في سلوك منطق التداول
