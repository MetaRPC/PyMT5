## آلية عمل market_book_add / market_book_get / market_book_release

---

## 📌 نظرة عامة

يوضح هذا المثال **دورة العمل الكاملة مع عمق السوق (DOM)**:

1. الاشتراك في DOM لرمز
2. جلب الحالة الحالية لدفتر الأوامر دوريًا
3. عرض مستويات الأوامر
4. إغلاق الاشتراك بطريقة سليمة

يُستخدم DOM هنا **كحالة سوق مباشرة** تتغير بمرور الوقت، بينما تعمل الطرق منخفضة المستوى كمصادر للبيانات وأدوات للتحكم.

---

## الطرق المستخدمة

يستخدم هذا المثال ثلاث طرق منخفضة المستوى:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

أدوارها:

* `market_book_add` — تفتح DOM وتسجل الاشتراك
* `market_book_get` — تعيد لقطة دفتر الأوامر الحالية
* `market_book_release` — تغلق DOM وتحرر الموارد

---

## 🧩 مثال برمجي — الاشتراك في DOM ومراقبته

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """اشترك في DOM وراقبه للمدة المحددة"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. الاشتراك في DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[فشل] تعذر الاشتراك في DOM للرمز {symbol}")
            return

        print(f"[تم الاشتراك] تجري مراقبة {symbol} DOM لمدة {duration} ثانية\n")

        start_time = asyncio.get_event_loop().time()

        # 2. قراءة لقطة DOM دوريًا
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # مسح الشاشة

            print(f"=== {symbol} عمق السوق ===")
            print(f"إجمالي المستويات: {len(dom_data.mql_book_infos)}\n")

            print(f"{'النوع':<10} {'السعر':<15} {'الحجم':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "شراء" if book_entry.type in [1, 3] else "بيع"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. إلغاء الاشتراك في DOM
        await account.market_book_release(symbol)
        print(f"\n[تم إلغاء الاشتراك] توقفت مراقبة DOM للرمز {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 شرح تفصيلي

---

### 1️⃣ الاشتراك في DOM

```python
result = await account.market_book_add(symbol)
```

في هذه الخطوة:

* تفتح المنصة دفتر الأوامر للرمز
* يبدأ الخادم بتحديث حالة DOM
* يُعاد علم يوضح نجاح العملية

من دون هذه الخطوة، لن تعمل `market_book_get`.

---

### 2️⃣ حلقة المراقبة

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

تقوم الحلقة بما يلي:

* تعمل للمدة المحددة
* تطلب حالة DOM الحالية بانتظام
* لا تخزن السجل التاريخي؛ بل اللقطة الحالية فقط

---

### 3️⃣ جلب الحالة الحالية لدفتر الأوامر

```python
dom_data = await account.market_book_get(symbol)
```

تعيد الطريقة:

* قائمة بمستويات الأوامر
* يحتوي كل مستوى على السعر والحجم والنوع

هذه **لقطة لحالة السوق في اللحظة الحالية**.

---

### 4️⃣ عرض المستويات

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

كود المستخدم:

* يختار عدد المستويات المعروضة
* تفسر نوع الأمر (شراء / بيع)
* تنسق المخرجات

لا تشارك API في عرض البيانات.

---

### 5️⃣ إغلاق الاشتراك

```python
await account.market_book_release(symbol)
```

مهم:

* يجب إغلاق DOM صراحةً
* يحرر ذلك الموارد على الخادم والمنصة
* سيظل الاشتراك نشطًا إن لم يتم ذلك

---

## دور الطرق منخفضة المستوى

حدود المسؤولية واضحة:

**`market_book_add`**:

* تفتح DOM
* تسجل الاشتراك

**`market_book_get`**:

* تعيد لقطة دفتر الأوامر الحالية
* لا تبث البيانات

**`market_book_release`**:

* closes DOM
* تحرر الموارد

**User code**:

* تحدد معدل الاستقصاء
* تنسق البيانات
* تحدد مدة مراقبة السوق

---

## الخلاصة

يوضح هذا المثال النمط المعتاد للعمل مع DOM:

> **الاشتراك ← جلب الحالة بانتظام ← المعالجة ← إلغاء الاشتراك بطريقة سليمة**

تتحكم الطرق منخفضة المستوى في الوصول إلى DOM، بينما تبقى مسؤولية المراقبة واستخدام البيانات بالكامل على المستخدم.
