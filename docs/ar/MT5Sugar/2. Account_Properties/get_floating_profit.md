# جلب الربح العائم (`get_floating_profit`)

> **طريقة MT5Sugar:** تعيد إجمالي الربح/الخسارة غير المحققة لجميع الصفقات المفتوحة.

**معلومات API:**

* **الطريقة:** `sugar.get_floating_profit()`
* **القيمة المُعادة:** الربح/الخسارة العائمة من النوع `float`
* **الطبقة:** عالية (MT5Sugar)

---

## توقيع الطريقة

```python
async def get_floating_profit(self) -> float
```

---

## ℹ️ الإدخال / الإخراج

| الإدخال | النوع | الوصف |
|-------|------|-------------|
| *None* | - | لا تتطلب أي معلمات |

| الإخراج | النوع | الوصف |
|--------|------|-------------|
| `profit` | `float` | إجمالي الربح العائم (موجب) أو الخسارة (سالبة) |

---

## 🏛️ الأساسيات

* **ما هي:** مجموع الأرباح والخسائر غير المحققة لجميع الصفقات المفتوحة.
* **لماذا تحتاج إليها:** تابع الأداء في الوقت الفعلي دون إغلاق الصفقات.
* **المعادلة:** الربح/الخسارة العائمة = حقوق الملكية - الرصيد

---

## ⚡ آلية العمل الداخلية

```
MT5Sugar.get_floating_profit()
    ↓ تستدعي
MT5Service.get_account_double(ACCOUNT_PROFIT)
    ↓ تستدعي
MT5Account.account_info_double(property_id=ACCOUNT_PROFIT)
    ↓ عبر gRPC وprotobuf
AccountInformationService.AccountInfoDouble(property_id=13)
    ↓ طرفية MT5
```

**ما الذي يحدث:**

1. **طبقة Sugar:** تستدعي Service باستخدام الثابت ACCOUNT_PROFIT
2. **طبقة Service:** تطلب خاصية الربح من الحساب
3. **طبقة الحساب:** تجري استدعاء gRPC إلى الطرفية
4. **النتيجة:** مجموع الربح/الخسارة لجميع الصفقات المفتوحة، ويتغير مع كل tick

**الملفات ذات الصلة:**

- Sugar: `src/pymt5/mt5_sugar.py:439`
- Service: `src/pymt5/mt5_service.py:298`
- الحساب: `package/MetaRpcMT5/helpers/mt5_account.py:578`

---

## متى تستخدمها

**متابعة الأداء** - راقب الأرباح دون إغلاق الصفقات

**إدارة المخاطر** - تحقق مما إذا كانت الخسائر قد تجاوزت الحدود

**قرارات جني الأرباح** - حدد توقيت إغلاق الصفقات الرابحة

**مراقبة وقف الخسارة** - تحقق من بقاء الخسائر ضمن الحدود المقبولة

**العرض في لوحة المعلومات** - اعرض ربح/خسارة الحساب في الوقت الفعلي

---

## 🔗 أمثلة الاستخدام

### 1) فحص الربح/الخسارة العائمة الأساسي

```python
profit = await sugar.get_floating_profit()

if profit > 0:
    print(f"الربح: +${profit:.2f}")
else:
    print(f"الخسارة: ${profit:.2f}")

# الإخراج: الربح: +$125.50
```

---

### 2) متابعة الأداء مقارنةً بالرصيد

```python
balance = await sugar.get_balance()
equity = await sugar.get_equity()
floating_pl = await sugar.get_floating_profit()

# تحقق: يجب أن تساوي حقوق الملكية الرصيد + floating_pl
assert abs(equity - (balance + floating_pl)) < 0.01

print(f"الرصيد عند البدء: ${balance:.2f}")
print(f"الربح/الخسارة العائمة:     ${floating_pl:+.2f}")
print(f"حقوق الملكية الحالية:   ${equity:.2f}")

profit_percent = (floating_pl / balance) * 100
print(f"العائد:           {profit_percent:+.2f}%")
```

---

### 3) إدارة المخاطر: الإغلاق عند تجاوز حد الخسارة

```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()

max_loss_percent = 5.0
max_loss = balance * max_loss_percent / 100

print(f"الرصيد:      ${balance:.2f}")
print(f"الربح/الخسارة العائمة: ${floating_pl:+.2f}")
print(f"Max الخسارة:     -${max_loss:.2f}")

if floating_pl < -max_loss:
    print("تم تجاوز حد الخسارة؛ جارٍ إغلاق جميع الصفقات")
    await sugar.close_all_positions()
```

---

## الطرائق ذات الصلة

**طرائق تتبع الربح/الخسارة:**

* `get_balance()` - رأس المال الابتدائي + الصفقات المغلقة
* `get_equity()` - الرصيد + الربح/الخسارة العائمة
* `get_total_profit()` - اسم بديل للطريقة get_floating_profit()
* `get_profit_by_symbol()` - الربح/الخسارة لرمز محدد
* `get_profit()` - الربح التاريخي خلال فترة

**العلاقة بين قيم الربح/الخسارة:**
```python
balance = await sugar.get_balance()
floating_pl = await sugar.get_floating_profit()
equity = await sugar.get_equity()

# هذه القيم متكافئة:
assert abs(equity - (balance + floating_pl)) < 0.01
```

---

## أخطاء شائعة

### 1) الخلط بين الربح العائم والربح المحقق

```python
# خطأ: الربح العائم لم يتحقق بعد
floating_pl = await sugar.get_floating_profit()
print(f"لقد حققت ${floating_pl:.2f}")  # لم يتحقق بعد!

# صحيح: لا يتحقق الربح إلا بعد إغلاق الصفقات
balance_before = await sugar.get_balance()
# ... إغلاق الصفقات ...
balance_after = await sugar.get_balance()
realized_profit = balance_after - balance_before
print(f"الربح المحقق: ${realized_profit:.2f}")
```

### 2) عدم التعامل مع القيم السالبة

```python
# خطأ: افتراض أن الربح موجب دائمًا
profit = await sugar.get_floating_profit()
print(f"الربح: ${profit:.2f}")  # قد يسبب ذلك التباسًا إذا كانت القيمة سالبة!

# صحيح: أظهر الإشارة بوضوح
profit = await sugar.get_floating_profit()
if profit >= 0:
    print(f"الربح: +${profit:.2f}")
else:
    print(f"الخسارة: ${profit:.2f}")
```

---

## نصائح مفيدة

1. **يتحدث في الوقت الفعلي** - الربح/الخسارة العائمة ويتغير مع كل حركة سعرية

2. **لا يتحقق الربح إلا بعد الإغلاق** - قد يختفي الربح العائم قبل إغلاق الصفقة

3. **استخدمها للمراقبة** - تابعها، لكن لا تعتمد عليها وحدها لاتخاذ القرارات

4. **معادلة حقوق الملكية** - حقوق الملكية = الرصيد + الربح/الخسارة العائمة (دائمًا)

5. **تتبع حسب الرمز** - استخدم `get_profit_by_symbol()` لمتابعة كل رمز على حدة

---

## 📚 انظر أيضًا

- [get_equity](get_equity.md) - جلب حقوق الملكية (الرصيد + الربح/الخسارة العائمة)
- [get_balance](get_balance.md) - جلب رصيد الحساب الحالي
- [get_profit_by_symbol](../7.%20Position_Information/get_profit_by_symbol.md) - جلب الربح لرمز محدد
