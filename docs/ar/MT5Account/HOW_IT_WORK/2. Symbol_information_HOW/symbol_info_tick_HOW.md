## `symbol_info_tick` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_tick()` لجلب التيك الحالي لرمز وإجراء **تحقق مخصص من بيانات السوق قبل التداول**.

التيك هو أحدث معلومات السوق المتاحة (سعر العرض والطلب والوقت وغيرها). ولا يضمن بحد ذاته ملاءمة البيانات للتداول، لذلك يوضح المثال مباشرةً كيفية التحقق منها من جانب المستخدم.

---

## توقيع الطريقة

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `symbol` — trading symbol name
* تعيد الطريقة كائنًا يحتوي على أحدث تيك معروف
* لا تتحقق الطريقة من صحة البيانات

---

## 🧩 مثال برمجي — التحقق من التيك قبل التداول

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"أسعار غير صالحة: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"فرق سعر غير صالح: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"التيك قديم جدًا: {age} ثانية")
                return False

        print("اجتاز التيك التحقق")
        return True

    except Exception as e:
        print(f"خطأ في التحقق: {e}")
        return False
```

يوضح هذا المثال فحص أمان شائعًا يُجرى **قبل إرسال أوامر التداول**.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ جلب أحدث تيك

```python
tick = await account.symbol_info_tick(symbol)
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* تعيد المنصة أحدث تيك معروف للرمز
* يحتوي كائن `tick` على الأسعار والوقت

تعيد الطريقة البيانات «كما هي» دون تفسير.

---

### 2️⃣ التحقق من سعري العرض والطلب

```python
if tick.bid <= 0 or tick.ask <= 0:
```

يُتحقق من وجود أسعار صالحة:

* تشير القيم `<= 0` إلى عدم وجود أسعار صالحة
* لا يمكن استخدام هذه البيانات للتداول

---

### 3️⃣ التحقق من فرق السعر

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

يُتحقق هنا من الاتساق المنطقي للأسعار:

* يجب أن يكون سعر الطلب أعلى من سعر العرض
* يجب أن يكون فرق السعر موجبًا

---

### 4️⃣ التحقق من حداثة التيك

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

يُقارن وقت التيك بالوقت الحالي:

* `tick.time_utc` — طابع زمني بنظام Unix
* tick age is calculated in ثانية

---

```python
if age > 10:
```

يستخدم المثال قاعدة مخصصة:

* a tick older than 10 ثانية is considered unsuitable for trading

هذه ليست قاعدة في API، بل قرار ضمن كود التطبيق.

---

### 5️⃣ نجاح التحقق

```python
print("اجتاز التيك التحقق")
return True
```

إذا اجتاز التيك جميع الفحوص، يُعد صالحًا.

---

### 6️⃣ معالجة الأخطاء

```python
except Exception:
    return False
```

يؤدي أي خطأ أثناء جلب التيك أو التحقق منه إلى منع التداول.

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`symbol_info_tick()`**:

* تعيد أحدث تيك
* لا تتحقق من صحته
* لا تقيّم حداثة البيانات

**`validate_tick()`**:

* تتحقق من الأسعار
* تتحقق من فرق السعر
* تتحقق من عمر التيك
* تقرر ما إذا كان التداول مسموحًا

---

## الخلاصة

يوضح هذا المثال النمط الأساسي للعمل مع API منخفضة المستوى:

> **low-level data → custom validation → trading decision**

توفر `symbol_info_tick()` بيانات السوق الخام، بينما تبقى مسؤولية تفسيرها والتحقق منها بالكامل على المستخدم.
