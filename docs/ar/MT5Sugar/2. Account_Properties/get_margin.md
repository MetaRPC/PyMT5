# جلب الهامش المستخدم (`get_margin`)

> **طريقة MT5Sugar:** تعيد الهامش المستخدم حاليًا (الأموال المحجوزة) في سطر واحد.

**معلومات API:**

* **الطريقة:** `sugar.get_margin()`
* **القيمة المُعادة:** الهامش المستخدم من النوع `float`
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_margin(self) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| *None* | - | لا تتطلب أي معلمات |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `margin` | `float` | الهامش المستخدم حاليًا |

---

## 🏛️ الأساسيات

* **ما هي:** مجموع الهامش المحجوز لجميع صفقاتك المفتوحة.
* **لماذا تحتاج إليها:** تحقق من الهامش المتاح قبل فتح صفقات جديدة، واحسب مستوى الهامش.
* **المعادلة:** إجمالي الهامش اللازم للإبقاء على الصفقات المفتوحة الحالية.

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_margin()
    ↓ تستدعي
MT5Service.get_account_double(ACCOUNT_MARGIN)
    ↓ تستدعي
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN)
    ↓ عبر gRPC وprotobuf
AccountInformationService.AccountInfoDouble(property_id=10)
    ↓ طرفية MT5
```

**ما الذي يحدث:**

1. **طبقة Sugar:** تستدعي Service باستخدام الثابت ACCOUNT_MARGIN
2. **طبقة Service:** تستدعي account باستخدام property_id الخاص بالهامش
3. **طبقة الحساب:** تجري استدعاء gRPC باستخدام تعداد خاصية محددة
4. **النتيجة:** الهامش المستخدم من النوع float

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:406`
- Service: `src/pymt5/mt5_service.py:298`
- الحساب: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## متى تستخدمها

**قبل التداول** - تحقق من توفر هامش حر للصفقات الجديدة

**إدارة المخاطر** - راقب استخدام الهامش مقارنةً بحجم الحساب

**مستوى الهامش calculation** - احسب (حقوق الملكية / الهامش) * 100

**تحديد حجم الصفقة** - تأكد من عدم تجاوز حدود الهامش

**عدة صفقات** - تابع إجمالي الهامش المخصص

---

## 🔗 أمثلة الاستخدام

### 1) الاستخدام الأساسي

```python
margin = await sugar.get_margin()
print(f"الهامش المستخدم: ${margin:.2f}")
# الإخراج: الهامش المستخدم: $500.00
```

---

### 2) التحقق من الهامش المتاح قبل التداول

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin

print(f"حقوق الملكية:        ${equity:.2f}")
print(f"الهامش المستخدم:   ${margin:.2f}")
print(f"Free الهامش:   ${free_margin:.2f}")

if free_margin < 100:
    print("الهامش الحر غير كافٍ للتداول")
```

---

### 3) حساب مستوى الهامش

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()

if margin > 0:
    margin_level = (equity / margin) * 100
    print(f"مستوى الهامش: {margin_level:.2f}%")

    if margin_level < 200:
        print("تحذير: مستوى الهامش منخفض")
    elif margin_level < 100:
        print("خطر: احتمال الإغلاق الإجباري!")
else:
    print("لا توجد صفقات مفتوحة")
```

---

## الطرائق ذات الصلة

**الطرائق المتعلقة بالهامش:**

* `get_free_margin()` - الهامش المتاح للتداول
* `get_margin_level()` - مستوى الهامش نسبة مئوية
* `get_equity()` - قيمة الحساب الحالية
* `calculate_required_margin()` - احسب هامش الصفقة المخطط لها
* `get_account_info()` - جميع بيانات الحساب، بما فيها الهامش

**حساب الهامش:**

```python
# حساب يدوي
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = equity - margin
margin_level = (equity / margin * 100) if margin > 0 else 0

# أو استخدم الطرائق المخصصة
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
```

---

## أخطاء شائعة

### 1) الخلط بين الهامش والرصيد

```python
# خطأ: الهامش ليس هو الرصيد
margin = await sugar.get_margin()
print(f"لدي ${margin:.2f}")  # هذه أموال محجوزة وليست متاحة!

# صحيح: استخدم الرصيد أو حقوق الملكية
balance = await sugar.get_balance()
print(f"الرصيد: ${balance:.2f}")
```

### 2) عدم فحص الهامش قبل التداول

```python
# خطأ: فتح صفقة دون فحص الهامش
ticket = await sugar.buy_market("EURUSD", 1.0)  # قد يفشل!

# صحيح: تحقق من الهامش الحر أولًا
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    ticket = await sugar.buy_market("EURUSD", 1.0)
else:
    print("الهامش غير كافٍ")
```

---

## نصائح مفيدة

1. **الهامش الصفري يعني عدم وجود صفقات** - يكون الهامش 0 عند عدم وجود صفقات مفتوحة

2. **يزداد الهامش المطلوب مع زيادة الرافعة المالية** - الرافعة الأقل تعني هامشًا مطلوبًا أكبر

3. **راقب مستوى الهامش** - حافظ على مستوى الهامش فوق 200% كإجراء أمان

4. **استخدم get_free_margin()** - أبسط من حساب حقوق الملكية مطروحًا منها الهامش

5. **احسب قبل التداول** - استخدم `calculate_required_margin()` للتخطيط للصفقات

---

## 📚 انظر أيضًا

- [get_free_margin](get_free_margin.md) - جلب الهامش المتاح للتداول
- [get_margin_level](get_margin_level.md) - جلب نسبة مستوى الهامش
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - احسب الهامش المطلوب لصفقة
