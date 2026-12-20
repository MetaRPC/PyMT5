# جلب الهامش الحر (`get_free_margin`)

> **طريقة MT5Sugar:** تعيد الهامش المتاح لفتح صفقات جديدة في سطر واحد.

**معلومات API:**

* **الطريقة:** `sugar.get_free_margin()`
* **القيمة المُعادة:** الهامش الحر من النوع `float`
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_free_margin(self) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| *None* | - | لا تتطلب أي معلمات |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `free_margin` | `float` | الهامش المتاح للتداول |

---

## 🏛️ الأساسيات

* **ما هي:** حقوق الملكية مطروحًا منها الهامش المستخدم؛ أي الأموال المتاحة لفتح صفقات جديدة.
* **لماذا تحتاج إليها:** تحقق من توفر هامش كافٍ قبل فتح الصفقات.
* **المعادلة:** الهامش الحر = حقوق الملكية - الهامش المستخدم

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_free_margin()
    ↓ تستدعي
MT5Service.get_account_double(ACCOUNT_MARGIN_FREE)
    ↓ تستدعي
MT5Account.account_info_double(property_id=ACCOUNT_MARGIN_FREE)
    ↓ عبر gRPC وprotobuf
AccountInformationService.AccountInfoDouble(property_id=11)
    ↓ طرفية MT5
```

**ما الذي يحدث:**

1. **طبقة Sugar:** تستدعي Service باستخدام الثابت ACCOUNT_MARGIN_FREE
2. **طبقة Service:** تطلب خاصية محددة من الحساب
3. **طبقة الحساب:** تجري استدعاء gRPC باستخدام تعداد الخاصية
4. **النتيجة:** الهامش المتاح كما تحسبه MT5

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:417`
- Service: `src/pymt5/mt5_service.py:298`
- الحساب: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## متى تستخدمها

**قبل التداول** - تحقق دائمًا قبل فتح صفقات جديدة

**تحديد حجم الصفقة** - احسب أقصى حجم آمن للصفقة

**إدارة المخاطر** - تأكد من وجود هامش احتياطي كافٍ

**عدة أوامر** - تحقق من الهامش المطلوب للصفقات المخطط لها

**تجنب حالات الفشل** - تجنب أخطاء "الأموال غير كافية"

---

## 🔗 أمثلة الاستخدام

### 1) التحقق قبل فتح صفقة

```python
free_margin = await sugar.get_free_margin()

if free_margin < 100:
    print("الهامش غير كافٍ للتداول")
    return

# يمكن المتابعة بأمان
ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

### 2) حساب أقصى حجم للصفقة

```python
free_margin = await sugar.get_free_margin()
# افترض أن الlots الواحد يتطلب هامشًا يقارب 1000
max_lots = free_margin / 1000

print(f"Free الهامش:  ${free_margin:.2f}")
print(f"أقصى عدد من الlotsات:     {max_lots:.2f}")

# الأفضل: استخدم calculate_position_size()
lot_size = await sugar.calculate_position_size("EURUSD", 2.0, 50)
```

---

### 3) مراقبة سلامة الهامش

```python
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()

margin_level = (equity / margin * 100) if margin > 0 else 0

print(f"حقوق الملكية:       ${equity:.2f}")
print(f"الهامش المستخدم:  ${margin:.2f}")
print(f"Free الهامش:  ${free_margin:.2f}")
print(f"مستوى الهامش: {margin_level:.0f}%")

if free_margin < 500:
    print("تحذير: الهامش الحر منخفض!")
```

---

## الطرائق ذات الصلة

**الطرائق المتعلقة بالهامش:**

* `get_margin()` - الهامش المستخدم حاليًا
* `get_equity()` - إجمالي قيمة الحساب
* `get_margin_level()` - مستوى الهامش نسبة مئوية
* `calculate_required_margin()` - احسب هامش الصفقة المخطط لها
* `can_open_position()` - تحقق من إمكانية تنفيذ الصفقة

**نمط فحص الهامش:**
```python
# فحص يدوي
free_margin = await sugar.get_free_margin()
required_margin = await sugar.calculate_required_margin("EURUSD", 1.0)

if free_margin >= required_margin:
    # التداول آمن
    pass

# أو استخدم الأداة المساعدة
can_trade = await sugar.can_open_position("EURUSD", 1.0)
```

---

## أخطاء شائعة

### 1) عدم فحص الهامش قبل التداول

```python
# خطأ: التداول دون فحص الهامش
ticket = await sugar.buy_market("EURUSD", 1.0)  # قد يفشل!

# صحيح: تحقق من الهامش الحر أولًا
free_margin = await sugar.get_free_margin()
if free_margin >= 1000:  # تقدير تقريبي
    ticket = await sugar.buy_market("EURUSD", 1.0)
```

### 2) استخدام قيمة قديمة للهامش

```python
# خطأ: إجراء فحص واحد ثم إعادة استخدام النتيجة القديمة
free_margin = await sugar.get_free_margin()
# ... لاحقًا ...
ticket = await sugar.buy_market("EURUSD", 0.1)  # ربما تغير الهامش!

# صحيح: تحقق قبل كل صفقة
free_margin = await sugar.get_free_margin()
if free_margin >= 100:
    ticket = await sugar.buy_market("EURUSD", 0.1)
```

---

## نصائح مفيدة

1. **تحقق دائمًا** - لا تتداول دون التحقق من الهامش الحر

2. **استخدم calculate_required_margin()** - أدق من التقديرات التقريبية

3. **احتفظ بهامش احتياطي** - لا تستخدم 100% من الهامش الحر؛ احتفظ بهامش أمان من 20% إلى 30%

4. **يتغير الهامش** - الهامش الحر مع كل حركة سعرية

5. **استخدم can_open_position()** - تجمع بين فحص الهامش وعمليات تحقق أخرى

---

## 📚 انظر أيضًا

- [get_margin](get_margin.md) - جلب الهامش المستخدم
- [get_margin_level](get_margin_level.md) - جلب نسبة مستوى الهامش
- [calculate_required_margin](../10.%20Risk_Management/calculate_required_margin.md) - احسب الهامش المطلوب لصفقة
