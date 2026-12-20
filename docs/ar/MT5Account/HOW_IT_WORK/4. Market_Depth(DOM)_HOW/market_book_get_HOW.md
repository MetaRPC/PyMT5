## `market_book_get` — آلية العمل

---

## 📌 نظرة عامة

يوضح هذا المثال كيفية استخدام الطريقة غير المتزامنة منخفضة المستوى `market_book_get()` لجلب **لقطة عمق السوق (DOM) الحالية** وإجراء **حسابات مخصصة للسيولة** على جانبي الشراء والبيع.

يُستخدم DOM في هذا السيناريو مصدرًا لحالة السوق اللحظية، بينما تُجرى التحليلات والتفسيرات من جانب العميل.

---

## توقيع الطريقة

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

النقاط الأساسية:

* الطريقة غير متزامنة وتُستدعى باستخدام `await`
* تعيد **لقطة DOM الحالية** لا تدفقًا من التحديثات
* لا تجمع البيانات ولا تحللها
* تفترض أن الاشتراك في DOM مفتوح بالفعل

---

## 🧩 مثال برمجي — حساب إجمالي السيولة

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. فتح DOM
        await account.market_book_add(symbol)

        # 2. جلب لقطة DOM الحالية
        dom_data = await account.market_book_get(symbol)

        # 3. حساب إجمالي الحجم لكل جانب
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[السيولة] {symbol}")
        print(f"  إجمالي مستويات DOM: {len(dom_data.mql_book_infos)}")
        print(f"  حجم جانب الشراء: {buy_volume:.2f} lots")
        print(f"  حجم جانب البيع: {sell_volume:.2f} lots")
        print(f"  إجمالي الحجم: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  شراء: {buy_percent:.1f}% | بيع: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [إشارة] سيولة قوية في جانب الشراء")
            elif sell_percent > 60:
                print("  [إشارة] سيولة قوية في جانب البيع")
            else:
                print("  [إشارة] السيولة متوازنة")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

يوضح هذا المثال حسابًا كاملًا للسيولة من جانب المستخدم اعتمادًا على بيانات DOM.

---

## 🟢 شرح تفصيلي

---

### 1️⃣ فتح DOM

```python
await account.market_book_add(symbol)
```

في هذه الخطوة:

* تبدأ المنصة بتحديث دفتر الأوامر للرمز
* من دون هذا الاستدعاء، قد تعيد `market_book_get` بيانات فارغة

---

### 2️⃣ جلب لقطة DOM

```python
dom_data = await account.market_book_get(symbol)
```

تعيد الطريقة:

* قائمة بمستويات الأوامر `mql_book_infos`
* يمثل كل عنصر مستوى واحدًا في دفتر الأوامر

هذه **لقطة لحظية** وليست تدفقًا.

---

### 3️⃣ فصل الأوامر حسب الجانب

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

يحدد نوع الأمر جانب السوق:

* البيع — عروض السيولة
* الشراء — طلب السيولة

يتولى المستخدم تفسير النوع.

---

### 4️⃣ تجميع الأحجام

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

في هذه الخطوة:

* تُجمع الأحجام حسب الجانب
* لا تجري API عملية التجميع

---

### 5️⃣ التحليلات من جانب المستخدم

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

قيم الحدود:

* يحددها المستخدم
* ولا قيم ثابتة لها في API

---

## دور الطريقة منخفضة المستوى

حدود المسؤولية واضحة:

**`market_book_get()`**:

* تعيد الحالة الحالية لدفتر الأوامر
* لا تخزن سجلًا تاريخيًا
* لا تحسب السيولة
* لا تولد إشارات

**User code**:

* تجمع الأحجام
* تحسب النسب المئوية
* تفسر توازن العرض والطلب

---

## الخلاصة

يوضح هذا المثال نمط تحليل DOM:

> **جلب لقطة دفتر الأوامر ← تجميع المستويات ← تقييم السيولة ← استخلاص النتائج**

توفر `market_book_get()` بيانات DOM الخام، بينما ينشئ المستخدم التحليلات والإشارات بالكامل.
