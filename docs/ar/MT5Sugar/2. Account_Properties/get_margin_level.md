# جلب مستوى الهامش (`get_margin_level`)

> **طريقة MT5Sugar:** تعيد نسبة مستوى الهامش (حقوق الملكية/الهامش × 100) في سطر واحد.

**معلومات API:**

* **الطريقة:** `sugar.get_margin_level()`
* **القيمة المُعادة:** مستوى الهامش من النوع `float` (نسبة مئوية)
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_margin_level(self) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| *None* | - | لا تتطلب أي معلمات |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `margin_level` | `float` | مستوى الهامش نسبة مئوية |

---

## 🏛️ الأساسيات

* **ما هي:** نسبة حقوق الملكية إلى الهامش المستخدم، معبّرًا عنها كنسبة مئوية.
* **لماذا تحتاج إليها:** راقب سلامة الحساب وتجنب نداءات الهامش.
* **المعادلة:** مستوى الهامش = (حقوق الملكية / الهامش المستخدم) × 100

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_margin_level()
    ↓ تستدعي
MT5Service.get_account_double(ACCOUNT_MARGIN_LEVEL)
    ↓ تستدعي
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_LEVEL)
    ↓ عبر gRPC وprotobuf
AccountInformationService.AccountInfoDouble(property_id=12)
    ↓ طرفية MT5
```

**ما الذي يحدث:**

1. **طبقة Sugar:** تستدعي Service باستخدام الثابت ACCOUNT_MARGIN_LEVEL
2. **طبقة Service:** تطلب خاصية مستوى الهامش
3. **طبقة الحساب:** تجري استدعاء gRPC إلى الطرفية
4. **النتيجة:** مستوى الهامش المحسوب مسبقًا في MT5

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:428`
- Service: `src/pymt5/mt5_service.py:298`
- الحساب: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## متى تستخدمها

**مراقبة المخاطر** - تحقق باستمرار من سلامة الحساب

**تجنب الإغلاق الإجباري** - تجنب إغلاق الصفقات إجباريًا

**إدارة الصفقات** - حدد توقيت إغلاق الصفقات أو تقليل حجمها

**حدود التداول** - حدد الحد الأدنى لمستوى الهامش

**الأنظمة الآلية** - فعّل التنبيهات أو الإجراءات حسب مستوى الهامش

---

## 🔗 أمثلة الاستخدام

### 1) فحص أساسي لمستوى الهامش

```python
margin_level = await sugar.get_margin_level()
print(f"مستوى الهامش: {margin_level:.2f}%")

if margin_level < 200:
    print("تحذير: مستوى الهامش منخفض")
# الإخراج: مستوى الهامش: 450.00%
```

---

### 2) إدارة الصفقات بناءً على المخاطر

```python
margin_level = await sugar.get_margin_level()

if margin_level < 100:
    print("حرج: Stop-out imminent!")
    # إغلاق الصفقات الخاسرة
    await sugar.close_all_positions()
elif margin_level < 200:
    print("تحذير: خفّض حجم التعرض")
    # إغلاق 50% من الصفقات
elif margin_level > 500:
    print("التداول آمن")
```

---

### 3) لوحة شاملة لمعلومات الهامش

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()

print("=" * 40)
print("لوحة متابعة سلامة الهامش")
print("=" * 40)
print(f"حقوق الملكية:        ${equity:>10,.2f}")
print(f"الهامش المستخدم:   ${margin:>10,.2f}")
print(f"Free الهامش:   ${free_margin:>10,.2f}")
print(f"مستوى الهامش:  {margin_level:>9.2f}%")
print("=" * 40)

if margin_level < 100:
    status = "DANGER"
elif margin_level < 200:
    status = "تحذير"
else:
    status = "سليم"

print(f"الحالة: {status}")
```

---

## الطرائق ذات الصلة

**طرائق تحليل الهامش:**

* `get_equity()` - إجمالي قيمة الحساب
* `get_margin()` - الهامش المستخدم
* `get_free_margin()` - الهامش المتاح
* `get_balance()` - رصيد الحساب
* `get_account_info()` - جميع بيانات الحساب دفعة واحدة

**فهم مستويات الهامش:**
```python
# حساب يدوي
equity = await sugar.get_equity()
margin = await sugar.get_margin()
manual_level = (equity / margin * 100) if margin > 0 else 0

# أو اجلب القيمة مباشرةً من MT5
margin_level = await sugar.get_margin_level()

# يجب أن تتطابق القيمتان
```

---

## أخطاء شائعة

### 1) عدم فهم حدود مستوى الهامش

```python
# خطأ: عدم معرفة حدود الوسيط
margin_level = await sugar.get_margin_level()
if margin_level < 50:
    print("يجب إغلاق الصفقات")  # فات الأوان!

# صحيح: تصرّف مبكرًا
if margin_level < 200:
    print("خفّض حجم التعرض الآن")
elif margin_level < 100:
    print("حرج: أغلق الصفقات فورًا")
```

### 2) تجاهل حالة الهامش الصفري

```python
# خطأ: القسمة على صفر عند عدم وجود صفقات
equity = await sugar.get_equity()
margin = await sugar.get_margin()
level = equity / margin * 100  # خطأ إذا كان الهامش يساوي 0!

# صحيح: استخدم get_margin_level() أو تحقق أولًا
margin_level = await sugar.get_margin_level()
# أو احسبها يدويًا بعد التحقق:
level = (equity / margin * 100) if margin > 0 else 0
```

---

## نصائح مفيدة

1. **حدود الوسيط** - تتراوح مستويات الإغلاق الإجباري المعتادة بين 20% و50%، ونداء الهامش بين 80% و100%

2. **راقب باستمرار** - أثناء التداول الحقيقي، تحقق كل بضع دقائق

3. **اضبط التنبيهات** - أطلق التحذيرات عند 200% و150% و100%

4. **تحرك مبكرًا** - لا تنتظر نداء الهامش؛ قلل الصفقات عند 200%

5. **الصفر يعني عدم وجود صفقات** - مستوى الهامش يساوي 0 عند عدم وجود صفقات مفتوحة

---

## 📚 انظر أيضًا

- [get_margin](get_margin.md) - جلب الهامش المستخدم
- [get_free_margin](get_free_margin.md) - جلب الهامش المتاح للتداول
- [get_equity](get_equity.md) - جلب حقوق الملكية (الرصيد + الربح/الخسارة العائمة)
