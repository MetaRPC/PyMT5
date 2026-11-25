## آلية عمل on_trade

---

## 📌 نظرة عامة

`on_trade()` طريقة بث منخفضة المستوى للاشتراك في **جميع أحداث التداول بالحساب** فور وقوعها.

توفر تدفقًا موحدًا للتغييرات المتعلقة بما يلي:

* المراكز
* الأوامر
* الصفقات

لا تفصل الطريقة الأحداث في تدفقات مختلفة ولا تنفذ منطق الأعمال، بل **ترصد وقوع تغييرات في حالة التداول** وتترك تفسيرها والاستجابة لها للمستخدم.

في هذا المثال، تُستخدم `on_trade()` **كأداة عامة لتسجيل التداول** وتتبع أنواع أحداث التداول وعرضها.

---

## توقيع الطريقة

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

الميزات الأساسية:

* طريقة بث غير متزامنة (`async for`)
* تعيد تدفقًا من أحداث التداول في الحساب
* تجمع أحداث المراكز والأوامر والصفقات
* لا تتضمن مهلة زمنية مدمجة
* يمكن إيقافها باستخدام `cancellation_event` أو بمقاطعة خارجية

---

## 🧩 مثال برمجي — مسجل أحداث التداول

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] مركز جديد | الرقم: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] مركز مغلق | الرقم: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] مركز معدّل | الرقم: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] أمر جديد | الرقم: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] تغيير حالة الأمر | الرقم: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] صفقة جديدة | الرقم: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- إجمالي الأحداث المسجلة: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nجارٍ إيقاف المسجل. إجمالي الأحداث: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 شرح تفصيلي

---

### 1️⃣ الاشتراك في أحداث التداول

```python
async for trade_data in account.on_trade():
```

يُنشأ اشتراك في تدفق تغييرات التداول:

* يرسل الخادم تحديثات عند وقوع أي حدث تداول
* يعمل التدفق باستمرار
* تمثل كل دورة **دفعة من التغييرات**، لا حدثًا واحدًا

---

### 2️⃣ حاوية الأحداث `event_data`

```python
event = trade_data.event_data
```

`event_data` يحتوي على قوائم تغييرات مجمعة حسب النوع:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

قد تكون كل قائمة فارغة أو تحتوي على عدة عناصر.

---

### 3️⃣ معالجة الأحداث كقوائم

```python
for pos in event.new_positions:
```

قد يتضمن تحديث تداول واحد **عدة أحداث من النوع نفسه**.

لذلك:

* تُجرى المعالجة دائمًا باستخدام الحلقات
* لا تفترض وجود عنصر واحد فقط في كل تحديث
* يتحمل الكود كثافة نشاط التداول

---

### 4️⃣ تسجيل بيانات الأحداث

لكل حدث يتم اكتشافه:

* يُسجل الوقت المحلي
* يزداد عداد الأحداث
* يُعرض نوع الحدث ورقمه

مثال على السجل:

```
[2026-02-05 12:01:22] مركز جديد | الرقم: 123456
```

---

### 5️⃣ عداد الأحداث

```python
event_count += 1
```

يُستخدم العداد من أجل:

* مراقبة نشاط التدفق
* إحصاءات تصحيح الأخطاء
* عرض حالة المسجل دوريًا

```python
if event_count % 10 == 0:
```

يُعرض ملخص مرحلي بعد كل 10 أحداث.

---

### 6️⃣ إنهاء التدفق

يُفترض في هذا المثال أن التدفق لا نهائي:

* يتم الإنهاء يدويًا (`Ctrl+C`)
* يُعالج `KeyboardInterrupt` صراحةً
* يُغلق الاتصال بطريقة سليمة

---

## توزيع المسؤوليات النهائي

**`on_trade()`**:

* توفر أحداث التداول
* تجمع أحداث المراكز والأوامر والصفقات
* لا تفسر التغييرات
* لا تتخذ قرارات التداول

**كود المستخدم**:

* تختار الأحداث التي ستعالجها
* تنفذ منطق الاستجابة أو التسجيل
* تدير مدة التدفق

---

## الخلاصة

يوضح هذا المثال نمط بث أحداث التداول الموحد:

**الاشتراك ← استلام أحداث التداول ← تصنيفها حسب النوع ← معالجة كل فئة**

النقاط الأساسية:

* توفر `on_trade()` تدفقًا موحدًا لجميع أنشطة التداول (المراكز والأوامر والصفقات)
* قد يتضمن كل تحديث عدة أنواع من الأحداث في الوقت نفسه
* كود المستخدم مسؤول عن:
  * المرور على قوائم الأحداث (`new_positions` و`disappeared_positions` وغيرها)
  * تصنيف أنواع الأحداث
  * تنفيذ منطق الأعمال لكل نوع حدث
  * تسجيل التغييرات أو الاستجابة لها

تعمل API كمصدر شامل لأحداث التداول، فتجمع المراكز والأوامر والصفقات في تدفق واحد، بينما تقع معالجة الأحداث ومنطق الأعمال بالكامل على المستخدم.
