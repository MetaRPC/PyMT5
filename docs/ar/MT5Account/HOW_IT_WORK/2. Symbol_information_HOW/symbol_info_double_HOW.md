## `symbol_info_double` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية جلب **خاصية رقمية لرمز تداول** باستخدام الطريقة غير المتزامنة منخفضة المستوى `symbol_info_double()`.

تُستخدم الطريقة لقراءة معلمات الرمز التي تمثلها MetaTrader كأعداد عشرية عائمة، مثل قيم التبييت وفروق الأسعار وخطوة السعر والحد الأدنى للمسافات وغيرها من خصائص التداول.

يطلب كل استدعاء للطريقة **خاصية رقمية محددة واحدة لرمز واحد**.

---

## توقيع الطريقة

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة ويجب استدعاؤها باستخدام `await`
* `symbol` — trading symbol name (e.g., `"GBPUSD"`)
* `property` specifies **which numeric property of the symbol** to retrieve
* `deadline` and `cancellation_event` control execution time
* تعيد الطريقة كائنًا يحتوي على قيمة الخاصية الرقمية

---

## 🧩 مثال برمجي — جلب قيم التبييت لرمز

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # جلب قيمة التبييت لمركز شراء
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # جلب قيمة التبييت لمركز بيع
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"قيمة التبييت للرمز {symbol}:")
    print(f"  شراء: {long_swap_data.value:.2f}")
    print(f"  بيع: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

في هذا المثال، تُستخدم `symbol_info_double()` لجلب قيم التبييت لمركزي الشراء والبيع لرمز واحد.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ طلب خاصية رقمية للرمز

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

يُنفذ في هذه الخطوة استدعاء واحد غير متزامن.

* يُمرر اسم الرمز إلى الطريقة
* تحدد الوسيطة الثانية نوع الخاصية الرقمية
* يُرسل طلب إلى المنصة

تكون النتيجة كائن استجابة يحتوي على قيمة الخاصية.

---

### 2️⃣ تكرار الاستدعاء لخاصية أخرى

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

تُستدعى الطريقة مجددًا، ولكن بقيمة `property` مختلفة.

مهم:

* يطلب كل استدعاء **خاصية واحدة فقط**
* لا تُخزن القيم مؤقتًا
* تُجلب كل معلمة بطلب مستقل

---

### 3️⃣ استخراج القيمة الرقمية

```python
long_swap_data.value
short_swap_data.value
```

يحتوي الكائن المعاد على حقل `value`.

* يحتوي هذا الحقل على قيمة الخاصية الرقمية
* نوع القيمة هو `float`

بعد استخراج `.value`، يمكنك التعامل مع الرقم كقيمة عادية في Python.

---

### 4️⃣ استخدام البيانات المسترجعة

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

تُجمع القيم المسترجعة في قاموس.

يُجرى ذلك لتسهيل عمل الكود المستدعي فقط؛ أما طريقة `symbol_info_double()`:

* لا تجمع الخصائص
* لا تفسر القيم
* لا تعرف كيفية استخدامها

---

## الخلاصة

في هذا المثال، تُستخدم `symbol_info_double()` مصدرًا لمعلمات رقمية لرمز التداول.

تُستدعى الطريقة بعدد الخصائص المطلوب جلبها، بينما تجري معالجة البيانات وتجميعها بالكامل من جانب المستخدم.
