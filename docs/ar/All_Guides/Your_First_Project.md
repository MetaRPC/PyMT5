# مشروعك الأول خلال 10 دقائق (Python)

> **بدء عملي سريع** — أنشئ برنامج PyMT5 صغيرًا ومتكاملًا: اتصل بالخادم، واقرأ السعر، ونفّذ صفقة بحجم محسوب حسب المخاطر، ثم اعرض تقريرًا.

---

## الخطوة 0: احصل على مفتاح API

للاتصال بنقاط MetaRPC (`mt5.mrpc.pro:443`)، احصل على مفتاح API:

1. سجّل مجانًا على [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. أنشئ رمز API من لوحة التحكم على [https://mrpc.pro/my](https://mrpc.pro/my).
3. احتفظ بالرمز ومرّره عبر متغير البيئة `MRPC_API_KEY` (أو استخدم القيمة `TRIAL` لتجربة أولية دون مفتاح).

عيّن المتغيّر في الطرفية قبل تشغيل البرنامج:

```bash
# macOS / Linux (bash / zsh)
export MRPC_API_KEY="your_token_here"
```

```powershell
# Windows (PowerShell)
$env:MRPC_API_KEY = "your_token_here"
```

ستحتاج أيضًا إلى حساب MT5 **تجريبي** (رقم الدخول وكلمة المرور والخادم، مثل `MetaQuotes-Demo`). راجع [MT5 للمبتدئين](MT5_For_Beginners.md) لإنشاء حساب.

---

## الخطوة 1: جهّز مشروعك

يُشحن SDK ذو الطبقات الثلاث (`MT5Account` → `MT5Service` → `MT5Sugar`) مع المستودع، لذا استنسخه وثبّت العميل منخفض المستوى:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package
```

أنشئ `main.py` في جذر المستودع. جميع الاستدعاءات غير متزامنة، لذا يُشغَّل السكربت بأكمله داخل `asyncio.run(...)`.

---

## الخطوة 2: اتصل بالخادم

يتكون PyMT5 من **ثلاث طبقات** يمكن الجمع بينها: `MT5Account` منخفضة المستوى (gRPC مباشر)، و`MT5Service` متوسطة المستوى (كائنات محددة الأنواع)، و`MT5Sugar` عالية المستوى (مساعدات مختصرة). يستخدم هذا المشروع طبقة **Sugar** المبسطة التي تغلف الطبقتين الأخريين:

```python
import asyncio
from MetaRpcMT5 import MT5Account
from pymt5 import MT5Service, MT5Sugar

async def main():
    # أنشئ العميل منخفض المستوى (يُنشأ معرّف الجلسة ويُرفق تلقائيًا).
    account = MT5Account(
        user=591129415,                  # رقم دخول MT5 الخاص بك
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",  # عنوان بوابة MetaRPC
    )

    # غلّفه بطبقتي Service وSugar، مع رمز افتراضي للطرائق المساعدة.
    sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

    # اتصل باسم الوسيط أو المجموعة (باستخدام بيانات الاعتماد أعلاه).
    await sugar.quick_connect("MetaQuotes-Demo", timeout_seconds=30)
    print("متصل؟", sugar.is_connected())
```

> لتجنب كتابة الأسرار مباشرةً في الشيفرة، اقرأ `user` و`password` من متغيرات البيئة، ومرّر مفتاح API عبر `MRPC_API_KEY` (أو `TRIAL` لاختبار سريع بلا مفتاح). راجع [البدء → مفتاح API](GETTING_STARTED.md).

---

## الخطوة 3: استعرض السوق

```python
    symbol = "EURUSD"
    price = await sugar.get_price_info(symbol)
    print(f"{symbol}  bid {price.bid:.5f}  ask {price.ask:.5f}  spread {price.spread:.5f}")
```

تعيد `get_price_info()` كائن `PriceInfo` الذي يحتوي على `.bid` و`.ask` و`.spread` (الفرق بين ask وbid بوحدات السعر) و`.time`.

---

## الخطوة 4: تداول بحجم محسوب وفق المخاطر

دع SDK يحسب حجم المركز: خاطِر بنسبة 1% من الرصيد، واستخدم وقفًا عند 20 بيب وهدفًا عند 40 بيب:

```python
    # احسب حجم الصفقة لمخاطرة 1% من الرصيد ووقف عند 20 بيب.
    lots = await sugar.calculate_position_size(symbol, risk_percent=1.0, sl_pips=20)

    # تحقق من إمكانية فتح الصفقة قبل إرسال الطلب إلى الوسيط.
    can_open, reason = await sugar.can_open_position(symbol, lots)
    if not can_open:
        raise RuntimeError(f"تعذّر التداول: {reason}")

    # أمر BUY سوقي مع تحديد SL/TP بالبيب.
    ticket = await sugar.buy_market_with_pips(symbol, lots, sl_pips=20, tp_pips=40)
    print(f"فُتحت الصفقة #{ticket} بحجم {lots} lots")
```

تعيد `can_open_position()` زوجًا `(can_open, reason)`؛ أما `buy_market_with_pips()` فتعيد **رقم تذكرة المركز**.

---

## الخطوة 5: أدر الصفقات وأصدر تقريرًا

```python
    print("المراكز المفتوحة:", await sugar.count_open_positions())
    print("الربح/الخسارة العائمة:", await sugar.get_total_profit())

    # نظّف الحساب التجريبي بإغلاق كل المراكز التي فتحناها.
    await sugar.close_all_positions()

    # ملخص اليوم، مستخرج مباشرةً من سجل المراكز.
    stats = await sugar.get_daily_stats()
    print(f"اليوم: {stats.deals_count} صفقة، صافي الربح/الخسارة {stats.profit:.2f}")

    await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

تعيد `close_all_positions()` عدد المراكز التي أغلقتها؛ وتعيد `get_daily_stats()` كائن `DailyStats` الذي يحتوي على `.deals_count` و`.profit` و`.volume` و`.commission` و`.swap`.

---

## الخطوة 6: شغّل البرنامج

```bash
python main.py
```

من المفترض أن ترى حالة الاتصال والسعر الحالي ورقم تذكرة الصفقة والملخص اليومي، مثلًا:

```
متصل؟ True
EURUSD  سعر Bid 1.08542  سعر Ask 1.08559  فرق السعر 0.00017
فُتحت الصفقة #123456789 بحجم 0.5 لوت
المراكز المفتوحة: 1
الربح/الخسارة العائمة: -0.17
اليوم: صفقة واحدة، صافي الربح/الخسارة -0.02
```

---

## 🚀 الخطوات التالية

تهانينا! أنشأت سير عمل متكاملًا: اتصال ← قراءة سعر ← تداول ← تقرير. تابع إلى:

- بث الأسعار مباشرةً ← **[بث gRPC](GRPC_STREAM_MANAGEMENT.md)**.
- حلقات الاستراتيجيات ← **[نظرة عامة على الاستراتيجيات](../Strategies/Strategies.Master.Overview.md)**.
- جميع الطرائق المساعدة ← **[API لـ MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** (62 طريقة و7 خصائص).
- API الكامل للمنصة ← **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** (43 طريقة).
