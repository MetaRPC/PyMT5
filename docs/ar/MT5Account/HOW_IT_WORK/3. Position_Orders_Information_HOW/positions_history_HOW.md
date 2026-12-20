## `positions_history` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `positions_history()` لجلب **سجل المراكز المغلقة لفترة محددة** واستخدامه **لتصدير البيانات إلى تنسيق خارجي (CSV)**.

في هذا السيناريو، تعمل الطريقة مصدرًا للبيانات التاريخية، بينما ينفذ كود المستخدم جميع عمليات التنسيق والحساب وحفظ النتائج.

---

## توقيع الطريقة

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* `open_from` / `open_to` يحددان نطاق وقت فتح المركز
* `size=0` تعني إعادة جميع السجلات في استجابة واحدة
* تعيد الطريقة بيانات تاريخية فقط دون تجميع

---

## 🧩 مثال برمجي — تصدير سجل المراكز إلى CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """صدّر المراكز المغلقة إلى CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'التذكرة', 'الرمز', 'وقت الفتح', 'وقت الإغلاق',
            'الحجم', 'سعر الفتح', 'سعر الإغلاق',
            'الربح', 'العمولة', 'التبييت', 'الإجمالي'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[موافق] تم تصدير {len(data.history_positions)} مركزًا إلى {filename}")
```

يوضح هذا المثال سيناريو متكاملًا لتصدير البيانات من جانب المستخدم بالاعتماد على طريقة منخفضة المستوى.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ استدعاء طريقة positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

في هذه الخطوة:

* يُرسل طلب واحد غير متزامن إلى الخادم
* يصفي الخادم المراكز التاريخية حسب وقت الفتح
* تُعاد البيانات في قائمة `history_positions`

لا تجري الطريقة أي حسابات ولا تعدل البيانات.

---

### 2️⃣ إعداد ملف CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

هذا كله من منطق المستخدم:

* اختيار التنسيق (CSV)
* الترميز
* طريقة كتابة البيانات

لا تشارك API في هذه العملية.

---

### 3️⃣ كتابة العناوين

```python
writer.writerow([
    'التذكرة', 'الرمز', 'وقت الفتح', 'وقت الإغلاق',
    'الحجم', 'سعر الفتح', 'سعر الإغلاق',
    'الربح', 'العمولة', 'التبييت', 'الإجمالي'
])
```

عناوين الأعمدة:

* يحددها المستخدم
* تعكس مجموعة الحقول المختارة

---

### 4️⃣ المرور على المراكز التاريخية

```python
for pos in data.history_positions:
```

يمثل كل عنصر `pos` مركزًا مغلقًا واحدًا ويتضمن:

* المعرّفات
* أسعار الفتح والإغلاق
* المقاييس المالية

---

### 5️⃣ تحويل الوقت

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

قيم الوقت:

* تصل بتنسيق protobuf
* تُحوّل إلى `datetime` لتسهيل تنسيقها

---

### 6️⃣ حسابات المستخدم

```python
total = pos.profit - pos.commission + pos.swap
```

حساب النتيجة النهائية للمركز:

* تُجرى من جانب العميل
* لا تحسب API القيم المجمعة

---

### 7️⃣ كتابة صف في CSV

```python
writer.writerow([...])
```

في هذه الخطوة:

* تُحدد حقول المركز المطلوبة
* تُحوّل البيانات إلى تنسيق نصي
* يُنشأ صف واحد في ملف CSV

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`positions_history()`**:

* تعيد سجل المراكز وفق المرشحات المحددة
* تجري الترتيب والتصفية الزمنية
* لا تحلل البيانات ولا تنسقها

**User code**:

* يحدد تنسيق التصدير
* يجري الحسابات
* يدير إخراج البيانات

---

## الخلاصة

يوضح هذا المثال النمط المعتاد للتعامل مع البيانات التاريخية:

> **جلب السجل ← تحويل البيانات ← الحفظ بتنسيق خارجي**

تتيح `positions_history()` الوصول إلى المراكز التاريخية، بينما ينفذ المستخدم منطق التصدير ومعالجة البيانات بالكامل.
