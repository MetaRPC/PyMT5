## `account_info_string` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **خاصية نصية لحساب التداول** باستخدام الطريقة غير المتزامنة منخفضة المستوى `account_info_string()`.

تُستخدم الطريقة لطلب القيم التي تمثلها MetaTrader كنصوص، مثل اسم الخادم واسم الحساب وعملة الإيداع وغيرها من المعلمات النصية.

تنفذ الطريقة **طلبًا واحدًا** وتعيد **قيمة نصية واحدة (`str`)**.

---

## توقيع الطريقة

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

النقاط الأساسية:

* الطريقة غير متزامنة ويجب استدعاؤها باستخدام `await`
* يحدد `property_id` **الخاصية النصية** المطلوب جلبها
* يتحكم `deadline` و`cancellation_event` في مدة التنفيذ
* تُعاد النتيجة كنص (`str`) عادي في Python

---

## 🧩 مثال برمجي — التحقق من اتصال الخادم

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[تحذير] الاتصال بالخادم {server}، بينما الخادم المتوقع هو {expected_server}")
        return False

    print(f"[موافق] تم التأكيد: الاتصال بالخادم {server}")
    return True
```

في هذا المثال، تُستخدم `account_info_string()` لجلب اسم الخادم ثم التحقق من اتصال الحساب ببيئة التداول المتوقعة.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ طلب خاصية نصية

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

يُطلب في هذه الخطوة حقل نصي واحد من الحساب.

* يحدد `ACCOUNT_SERVER` **القيمة المطلوب جلبها**
* تنتظر الطريقة الاستجابة بصورة غير متزامنة
* النتيجة نص عادي في Python

ما لا يحدث في هذه الخطوة:

* لا يجري التحقق من محتوى النص
* لا يجري توحيد حالة الأحرف
* لا يجري تفسير القيمة

تعيد الطريقة ببساطة القيمة النصية المستلمة من المنصة.

---

### 2️⃣ التعامل مع النص المستلم

```python
if server.lower() != expected_server.lower():
```

بعد استلام القيمة، يبدأ منطق التطبيق الخاص بالمستخدم.

في هذا المثال:

* `server` — اسم الخادم الفعلي المستلم من المنصة
* `expected_server` — اسم الخادم المتوقع من المستخدم أو الاستراتيجية

يُحوّل الاسمان إلى أحرف صغيرة كي لا تتأثر المقارنة بحالة الأحرف.

---

### 3️⃣ الاستجابة لنتيجة التحقق

```python
print(f"[تحذير] الاتصال بالخادم {server}، بينما الخادم المتوقع هو {expected_server}")
return False
```

إذا لم يتطابق اسم الخادم:

* يُطبع تحذير
* تعيد الدالة `False`

هذا قرار مقصود في كود التطبيق. أما طريقة `account_info_string()` نفسها:

* فلا تعرف الخادم الذي يُعد صحيحًا
* ولا تتخذ قرارات بشأن صلاحية الاتصال

---

```python
print(f"[موافق] تم التأكيد: الاتصال بالخادم {server}")
return True
```

إذا تطابق اسم الخادم:

* تُطبع رسالة تأكيد
* تعيد الدالة `True`

---

## الخلاصة

في هذا المثال، تُستخدم `account_info_string()` مصدرًا بسيطًا لمعلمات الحساب النصية.

تعيد الطريقة قيمة نصية واحدة، بينما يقع منطق التحقق والاستجابة للنتيجة بالكامل ضمن الكود المستدعي.
