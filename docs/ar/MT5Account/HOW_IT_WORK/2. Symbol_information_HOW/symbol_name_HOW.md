## `symbol_name` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **أسماء رموز التداول حسب الفهرس** باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_name()`، وكيفية إنشاء قائمة رموز بأمان مع معالجة الأخطاء.

طريقة `symbol_name()` بسيطة جدًا؛ فهي تعيد اسم الرمز عند فهرس معين. لكن عمليًا، تُستخدم غالبًا **بالاقتران مع `symbols_total()`** وضمن حلقة.

---

## توقيع الطريقة

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `index` — symbol index (numbering starts from `0`)
* `selected` determines where the symbol list is taken from:

  * `True` — رموز نافذة مراقبة السوق فقط
  * `False` — جميع الرموز المتاحة
* تعيد الطريقة كائنًا يحتوي على اسم الرمز

---

## 🧩 مثال برمجي — جلب قائمة الرموز بأمان

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"خطأ في جلب الرمز عند الفهرس {i}: {e}")
                continue

        print(f"تم جلب {len(symbols)} من أصل {total} رمزًا")

    except Exception as e:
        print(f"خطأ في جلب عدد الرموز: {e}")

    return symbols
```

يوضح هذا المثال طريقة لتحمل الأخطاء أثناء المرور على قائمة الرموز.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ جلب عدد الرموز

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

في هذه الخطوة:

* يُنفذ استدعاء منفصل منخفض المستوى
* يعيد الخادم العدد الإجمالي للرموز
* تُستخدم هذه القيمة حدًا للحلقة

من دون هذه الخطوة، يتعذر استخدام `symbol_name()` بصورة صحيحة.

---

### 2️⃣ المرور على الفهارس

```python
for i in range(total):
```

يمر الكود على جميع الفهارس الممكنة:

* يقابل كل فهرس رمزًا واحدًا
* يحدد الخادم الترتيب

الفهارس ليست معرّفات ثابتة للرموز.

---

### 3️⃣ جلب اسم الرمز حسب الفهرس

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

في هذه الخطوة:

* يُنفذ استدعاء واحد غير متزامن
* يعيد الخادم اسم الرمز عند الفهرس المحدد
* يتوفر الاسم في الحقل `symbol_data.name`

لا تعيد الطريقة أي معلومات إضافية عن الرمز.

---

### 4️⃣ معالجة الأخطاء محليًا

```python
except Exception as e:
    print(f"خطأ في جلب الرمز عند الفهرس {i}: {e}")
    continue
```

يُطبق هنا منطق وقائي مهم:

* لا يؤدي خطأ في جلب رمز واحد إلى إيقاف العملية كلها
* يُتجاوز الفهرس الذي حدثت فيه المشكلة
* وتستمر الحلقة

هذا مهم خصوصًا عند التعامل مع قوائم كبيرة من الرموز.

---

### 5️⃣ معالجة خطأ جلب عدد الرموز

```python
except Exception as e:
    print(f"خطأ في جلب عدد الرموز: {e}")
```

إذا تعذر جلب العدد الإجمالي للرموز:

* يتعذر مواصلة المرور على القائمة
* تعيد الدالة قائمة فارغة

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`symbol_name()`**:

* تعيد اسم الرمز حسب الفهرس
* لا تعرف العدد الإجمالي للرموز
* لا تدير المرور على القائمة
* لا تعالج أخطاء المرور على القائمة

**`get_symbols_safe()`**:

* تجلب عدد الرموز
* تدير الحلقة
* تعالج الأخطاء
* تنشئ القائمة النهائية

---

## الخلاصة

يوضح هذا المثال النمط المعتاد للعمل مع الطرق منخفضة المستوى المعتمدة على الفهرس:

> **جلب العدد ← المرور على العناصر ← معالجة الأخطاء ← جمع النتائج**

توفر `symbol_name()` وصولًا أساسيًا إلى البيانات، بينما ينفذ كود المستخدم منطق المرور على العناصر وتحمل الأخطاء بالكامل.
