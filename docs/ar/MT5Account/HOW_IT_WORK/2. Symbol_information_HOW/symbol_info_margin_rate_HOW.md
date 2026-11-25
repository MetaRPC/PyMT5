## `symbol_info_margin_rate` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **متطلبات الهامش لرمز تداول** حسب اتجاه الصفقة باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_margin_rate()`.

على خلاف معلمات الرمز التي لا تعتمد على الاتجاه (عدد المنازل العشرية وفرق السعر والتبييت وغيرها)، قد **تختلف متطلبات الهامش بين الشراء والبيع**.

تُستخدم الطريقة عند الحاجة إلى معرفة ما يلي:

* مقدار الهامش المطلوب لفتح مركز
* ما إذا كانت الشروط متماثلة للشراء والبيع
* تأثير نوع الحساب أو الأداة المالية في حساب الهامش

---

## توقيع الطريقة

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة ويجب استدعاؤها باستخدام `await`
* `symbol` — trading symbol name (e.g., `"XAUUSD"`)
* `order_type` specifies trade direction (`BUY`, `SELL`, etc.)
* `deadline` and `cancellation_event` control execution time
* تعيد الطريقة كائنًا يحتوي على معاملات الهامش

---

## 🧩 مثال برمجي — مقارنة الهامش للشراء والبيع

```python
# جلب معدلات هامش الشراء
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# جلب معدلات هامش البيع
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"معدلات هامش XAUUSD:")
print(f"  BUY  - الأولي: {buy_rates.initial_margin_rate}, الصيانة: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - الأولي: {sell_rates.initial_margin_rate}, الصيانة: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  معدلات الهامش متساوية في الاتجاهين (حساب تحوطي)")
else:
    print("  معدلات الهامش مختلفة (تحقق من نوع الحساب)")
```

في هذا المثال، تُستدعى الطريقة مرتين للرمز نفسه ولكن باتجاهي تداول مختلفين.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ طلب معلمات الهامش للشراء

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* يُمرر اسم الرمز ونوع أمر الشراء إلى المنصة
* يُعاد كائن يحتوي على معلمات الهامش للشراء

يحتوي الكائن المعاد على معاملات تستخدمها المنصة عند حساب هامش مركز شراء.

---

### 2️⃣ طلب معلمات الهامش للبيع

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

تُستدعى الطريقة مجددًا:

* الرمز نفسه
* الطريقة نفسها
* اتجاه تداول مختلف

تكون النتيجة كائنًا ثانيًا بمعلمات الهامش، وهذه المرة لمركز بيع.

كل استدعاء:

* مستقل
* يُنفذ بطلب منفصل
* يعيد بيانات الاتجاه المحدد فقط

---

### 3️⃣ التعامل مع البيانات المسترجعة

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

يحتوي الكائنان (`buy_rates` و`sell_rates`) على الحقول نفسها:

* `initial_margin_rate` — معامل الهامش الأولي
* `maintenance_margin_rate` — معامل هامش الصيانة

هذه قيم رقمية يمكن:

* مقارنتها
* تسجيلها
* استخدامها في حساباتك

---

### 4️⃣ مقارنة متطلبات الهامش

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

يبدأ منطق التطبيق.

تُقارن **قيمة الهامش الأولي** للشراء والبيع في المثال:

* إذا تساوت القيم، تكون شروط الهامش متماثلة
* إذا اختلفت، تعتمد المتطلبات على اتجاه التداول

هذه المقارنة ليست جزءًا من API؛ بل قرار يتخذه كود المستخدم.

---

### 5️⃣ تفسير النتائج

```python
print("معدلات الهامش متساوية في الاتجاهين (حساب تحوطي)")
```

عند تطابق القيم، يمكن عادةً استنتاج ما يلي:

* يعمل الحساب بنمط التحوط
* متطلبات الهامش متماثلة للشراء والبيع

---

```python
print("معدلات الهامش مختلفة (تحقق من نوع الحساب)")
```

إذا اختلفت القيم:

* يعتمد الهامش على اتجاه المركز
* قد يرتبط ذلك بنوع الحساب أو الأداة المالية

لا يفترض الكود أي شيء؛ بل يسجل وجود الاختلاف فقط.

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_info_margin_rate()` لجلب متطلبات الهامش لرمز واحد ومقارنتها بين اتجاهات تداول مختلفة.

تعيد الطريقة معاملات الهامش للرمز ونوع الأمر المحددين، بينما تبقى جميع عمليات التحليل والتفسير ضمن الكود المستدعي.
