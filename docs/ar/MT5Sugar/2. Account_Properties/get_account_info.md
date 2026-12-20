# جلب معلومات الحساب (`get_account_info`)

> **طريقة MT5Sugar:** تعيد معلومات الحساب كاملةً في dataclass منظّمة.

**معلومات API:**

* **الطريقة:** `sugar.get_account_info()`
* **القيمة المُعادة:** `AccountInfo` dataclass يحتوي على 10 حقول
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_account_info(self) -> AccountInfo
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| *None* | - | لا تتطلب أي معلمات |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `AccountInfo` | `dataclass` | معلومات الحساب كاملة |

**حقول AccountInfo:**

- `login` (int) - رقم الحساب
- `balance` (float) - رصيد الحساب
- `equity` (float) - حقوق الملكية الحالية
- `profit` (float) - الربح/الخسارة العائمة
- `margin` (float) - الهامش المستخدم
- `free_margin` (float) - الهامش الحر
- `margin_level` (float) - مستوى الهامش %
- `leverage` (int) - الرافعة المالية للحساب
- `currency` (str) - عملة الحساب
- `company` (str) - اسم الوسيط

---

## 🏛️ الأساسيات

* **ما هي:** طريقة واحدة لجلب جميع بيانات الحساب دفعةً واحدة.
* **لماذا تحتاج إليها:** أكثر كفاءة من استدعاء أكثر من 10 طرائق منفصلة.
* **الميزة:** استدعاء API واحد بدلًا من عدة طلبات.

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_account_info()
    ↓ تستدعي
MT5Service.get_account_summary()
    ↓ تستدعي multiple
MT5Account.account_summary() + account_info_double() × 4
    ↓ عبر gRPC وprotobuf (5 calls internally)
AccountHelperService + AccountInformationService
    ↓ طرفية MT5
```

**ما الذي يحدث:**

1. **طبقة Sugar:** تستدعي Service وتغلّف النتيجة في dataclass من النوع AccountInfo
2. **طبقة Service:** تجري 5 استدعاءات gRPC داخلية وتعيد AccountSummary
3. **طبقة الحساب:** تجمع account_summary() مع 4 استدعاءات account_info_double()
4. **النتيجة:** لقطة كاملة للحساب في dataclass واحدة

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:2031`
- Service: `src/pymt5/mt5_service.py:254`
- الحساب: `package/MetaRpcMT5/helpers/mt5_account.py:540`

---

## متى تستخدمها

**لوحة معلومات الحساب** - اعرض جميع مقاييس الحساب

**فحوصات المخاطر** - تحقق من عدة معلمات دفعة واحدة

**التسجيل** - سجّل حالة الحساب كاملةً

**اتخاذ القرار** - استخدم جميع البيانات في منطق التداول

**الكفاءة** - استبدل عدة استدعاءات منفردة

---

## 🔗 أمثلة الاستخدام

### 1) جلب جميع بيانات الحساب دفعة واحدة

```python
info = await sugar.get_account_info()

print(f"الحساب:      {info.login}")
print(f"الرصيد:      ${info.balance:.2f}")
print(f"حقوق الملكية:       ${info.equity:.2f}")
print(f"الربح:       ${info.profit:+.2f}")
print(f"Free الهامش:  ${info.free_margin:.2f}")
print(f"مستوى الهامش: {info.margin_level:.2f}%")
print(f"الرافعة المالية:     1:{info.leverage}")
print(f"العملة:     {info.currency}")
```

---

### 2) مقارنة النهج الفعّال بغير الفعّال

```python
# غير فعّال: 6 استدعاءات منفصلة
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
margin_level = await sugar.get_margin_level()
profit = await sugar.get_floating_profit()

# فعّال: استدعاء واحد يجلب كل البيانات
info = await sugar.get_account_info()
# الوصول إلى القيم: info.balance وinfo.equity وinfo.margin وغيرها
```

---

### 3) فحص شامل لحالة الحساب

```python
info = await sugar.get_account_info()

print("=" * 50)
print("تقرير حالة الحساب")
print("=" * 50)
print(f"الوسيط:        {info.company}")
print(f"الحساب:       {info.login}")
print(f"العملة:      {info.currency}")
print(f"الرافعة المالية:      1:{info.leverage}")
print("-" * 50)
print(f"الرصيد:       ${info.balance:>12,.2f}")
print(f"حقوق الملكية:        ${info.equity:>12,.2f}")
print(f"الربح/الخسارة:   ${info.profit:>12,.2f}")
print("-" * 50)
print(f"الهامش المستخدم:   ${info.margin:>12,.2f}")
print(f"Free الهامش:   ${info.free_margin:>12,.2f}")
print(f"مستوى الهامش:  {info.margin_level:>11.2f}%")
print("=" * 50)

# تقييم الحالة
if info.margin_level < 100:
    status = "حرج"
elif info.margin_level < 200:
    status = "تحذير"
elif info.free_margin < 100:
    status = "هامش منخفض"
else:
    status = "سليم"

print(f"الحالة: {status}")
```

---

## الطرائق ذات الصلة

**طرائق الجلب المنفردة (أقل كفاءة):**

* `get_balance()` - الرصيد فقط
* `get_equity()` - حقوق الملكية فقط
* `get_margin()` - الهامش فقط
* `get_free_margin()` - الهامش الحر فقط
* `get_margin_level()` - الهامش فقط level
* `get_floating_profit()` - الربح/الخسارة العائمة فقط

**أفضل ممارسة:**

```python
# عند الحاجة إلى قيمة أو قيمتين:
balance = await sugar.get_balance()
equity = await sugar.get_equity()

# عند الحاجة إلى 3 قيم أو أكثر:
info = await sugar.get_account_info()
# استخدم info.balance وinfo.equity وinfo.margin وغيرها
```

---

## أخطاء شائعة

### 1) إجراء عدة استدعاءات بينما يكفي استدعاء واحد

```python
# خطأ: استدعاءات مهدرة
balance = await sugar.get_balance()
equity = await sugar.get_equity()
margin = await sugar.get_margin()
free_margin = await sugar.get_free_margin()
# أربع رحلات ذهاب وإياب منفصلة عبر gRPC!

# صحيح: أكثر كفاءة
info = await sugar.get_account_info()
# استدعاء واحد للوصول إلى جميع الحقول
```

### 2) عدم استخدام dataclass بالطريقة الصحيحة

```python
# خطأ: إعادة إنشاء بيانات متاحة بالفعل
info = await sugar.get_account_info()
my_balance = info.balance
my_equity = info.equity
# استخدم info مباشرةً!

# صحيح: استخدم dataclass كما هي
info = await sugar.get_account_info()
print(f"الرصيد: ${info.balance:.2f}")
print(f"حقوق الملكية: ${info.equity:.2f}")
```

---

## نصائح مفيدة

1. **استخدمها في لوحات المعلومات** - مناسبة لعرض حالة الحساب كاملةً

2. **احتفظ بالنتيجة مؤقتًا لزيادة الكفاءة** - إذا احتجت إلى عدة حقول، فاستدعها مرة واحدة وأعد استخدام النتيجة

3. **مزايا dataclass** - تلميحات الأنواع, الإكمال التلقائي في IDE

4. **تحقق من سلامة الهامش** - استخدم `margin_level` و`free_margin` لمراقبة المخاطر

5. **ميزة الاستدعاء الواحد** - أكثر كفاءة من استدعاءات عدة طرائق منفردة

---

## 📚 انظر أيضًا

- [get_balance](get_balance.md) - جلب رصيد الحساب الحالي
- [get_equity](get_equity.md) - جلب حقوق الملكية (الرصيد + الربح/الخسارة العائمة)
- [get_margin](get_margin.md) - جلب الهامش المستخدم
