# البدء باستخدام PyMT5

> **إعداد سريع ونظرة عامة** — ابدأ أتمتة تداولك باستخدام PyMT5 (Python لـ MetaTrader 5) خلال دقائق.

---

## 🎯 ما PyMT5؟

**PyMT5** مكتبة عميل Python موثوقة وآمنة من ناحية الأنواع للتعامل مع منصات **MetaTrader 5** عبر **gRPC** عالي الأداء. تستغني عن أغلفة DLL المعقدة المكتوبة بـ C++ وتتيح تنفيذ التداول برمجيًا بصورة مباشرة وموثوقة.

ينظّم PyMT5 واجهته في **ثلاث طبقات** يمكن الجمع بينها بحرية:

* **[MT5Account](../MT5Account/MT5Account.Master.Overview.md)** — gRPC وprotobuf مباشرةً مع تحكم كامل.
* **[MT5Service](../MT5Service/MT5Service.Overview.md)** — كائنات محددة الأنواع ومعاملات واضحة.
* **[MT5Sugar](../MT5Sugar/MT5Sugar.Master.Overview.md)** — طرائق مساعدة مختصرة.

راجع [خريطة المشروع](PROJECT_MAP.md) لفهم كيفية تكامل هذه الطبقات.

### 🌟 المزايا الرئيسية

- **معدل نقل مرتفع:** بث gRPC أصلي لتحديثات الأسعار وتنفيذ التداول بزمن دون المللي ثانية.
- **بنية من ثلاث طبقات:** gRPC منخفض المستوى (`MT5Account`)، وطرائق تغليف محددة الأنواع (`MT5Service`)، وواجهات مساعدة عالية المستوى (`MT5Sugar`).
- **اتصال مرن:** إعادة اتصال تلقائية، وزيادة أُسّية لزمن الانتظار، واستعادة شفافة للقناة.
- **تغطية كاملة:** واجهة منصة MT5 للحساب وبيانات السوق والتداول والبث الفوري عبر الطبقات الثلاث.

---

## 📦 التثبيت والتنزيل

يمكنك استخدام PyMT5 بطريقتين: تنزيل **المشروع المتكامل الجاهز**، أو تنزيل **واجهات protobuf المولدة فقط** وبناء عميلك الخاص.

### 1 · تنزيل المشروع الكامل (موصى به)

المشروع الكامل الذي أعددناه: الطبقات الثلاث (`MT5Sugar` و`MT5Service` و`MT5Account`) وأغلفة الأنواع والواجهات المولدة، وكلها مهيأة للعمل معًا. يأتي SDK ذو الطبقات الثلاث **ضمن المستودع**؛ استنسخ المستودع وثبّت العميل منخفض المستوى من `package/`:

```bash
git clone https://github.com/MetaRPC/PyMT5.git
cd PyMT5
python -m pip install ./package     # installs MetaRpcMT5 (MT5Account + protobuf stubs)
python examples/read_account.py     # read-only first run
```

يوفر ذلك `MT5Account` منخفض المستوى من حزمة `MetaRpcMT5` المثبتة، **بالإضافة إلى** `MT5Service` و`MT5Sugar` (الطبقتين المتوسطة والعالية في `src/pymt5/`) ومجلد `examples/` القابل للتشغيل.

> 🎓 **هل هذه بدايتك؟ ابدأ بالمستودع الكامل (باستخدام `git clone` أعلاه).** هذه أفضل طريقة للبدء: ستحصل على **الطبقات الثلاث** معًا (`MT5Account` ← `MT5Service` ← `MT5Sugar`) وعلى **أمثلة جاهزة لكل طبقة** يمكنك تشغيلها وقراءتها. تعرّف إلى SDK بهذه الطريقة أولًا، ثم فكّر في بناء عميلك من واجهات proto الخام (الخيار 2 أدناه) بعد اكتساب الخبرة.

> صيغة الاستيراد كلاهما صالح: `from MetaRpcMT5 import MT5Account` و`from pymt5 import MT5Account, MT5Service, MT5Sugar`.

### 2 · تنزيل واجهات proto فقط وبناء العميل بنفسك (gRPC خام)

**للاستخدام المتقدم — بعد التعرف إلى SDK.** تجاوز طبقاتنا واتصل بالبوابة مباشرةً عبر الواجهات المولدة. توجد هذه الواجهات في المجلد **`package/MetaRpcMT5/`** (`mt5_term_api_*_pb2.py` و`*_pb2_grpc.py` ومجلد المساعدات).

**نزّل مجلد `package/` فقط** (وليس المستودع كاملًا)، مثلًا:

```bash
# أ) الأسرع — نزّل المجلد الفرعي فقط (من دون سجل Git)
npx degit MetaRPC/PyMT5/package package

# ب) باستخدام Git فقط — نزّل مجلد package/ عبر sparse-checkout
git clone --depth 1 --filter=blob:none --no-checkout https://github.com/MetaRPC/PyMT5.git
cd PyMT5 && git sparse-checkout set --no-cone 'package/**' && git checkout
```

ثم ثبّت بيئة تشغيل gRPC وprotobuf بجواره:

```bash
pip install grpcio grpcio-tools googleapis-common-protos
```

تتوفر ملفات **`.proto`** الخام (لإعادة توليد الواجهات للغة أو إصدار آخر) في **[مستكشف MT5 Client API](https://mrpc.pro/explorer/mt5-client)** ← *Download MT5 Protos*.

> ⚠️ **الواجهات المولدة لا تعمل منفردة؛ نزّل مجلد `package/MetaRpcMT5/` كاملًا، لا ملفات منفردة.** يستورد كل ملف `*_pb2.py` ملفات شقيقة ومجلد `helpers/`. يمنحك هذا الخيار **gRPC خامًا دون SDK ذي الطبقات الثلاث**؛ راجع [مستكشف Protobuf](PROTOBUF_INSPECTOR_GUIDE.md).

---

## 🔑 مفتاح API والمصادقة

يتطلب الاتصال بنقاط MetaRPC الإنتاجية (`mt5.mrpc.pro:443`) مفتاح API:

1. **أنشئ حسابًا:** سجّل مجانًا على [https://mrpc.pro/signup](https://mrpc.pro/signup).
2. **أنشئ مفتاح API:** في لوحة MetaRPC على [https://mrpc.pro/my](https://mrpc.pro/my)، افتح **API Keys** وأنشئ رمز API الشخصي وانسخه.
3. **هيّئ الاتصال:** مرّر مفتاح API مع عنوان الخادم (`mt5.mrpc.pro:443`) ضمن إعدادات الاتصال، أو اضبط متغير البيئة `MRPC_API_KEY` بدل كتابة المفتاح مباشرةً في الشيفرة.

> 💡 **`TRIAL` / اتصال بلا مفتاح.** لم تنشئ حسابًا بعد؟ مرّر القيمة الحرفية `TRIAL` كمفتاح لإجراء تجربة أولية. للاستخدام المعتاد، أنشئ مفتاحك المجاني بالتسجيل.

ستحتاج أيضًا إلى حساب MT5 **تجريبي** (رقم الدخول وكلمة المرور والخادم، مثل `MetaQuotes-Demo`). راجع [MT5 للمبتدئين](MT5_For_Beginners.md) لإنشائه.

### 🆔 يُنشأ معرّف الجلسة تلقائيًا

لا تستدعِ `GetId` ولا ترسل ترويسة `id`. عند `Connect` أو `ConnectEx` ينشئ الخادم معرّف GUID لجلسة المحطة (`terminalInstanceGuid`)، ثم يرفقه SDK تلقائيًا مع `APIKey` بكل طلب وتدفق لاحق.

---

## 🔌 اتصل واقرأ بيانات الحساب

يكفيك العميل منخفض المستوى للاتصال وقراءة البيانات:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(user=user, password=password, grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name("MetaQuotes-Demo", base_chart_symbol="EURUSD", timeout_seconds=30)

    summary = await account.account_summary()
    print(f"الرصيد: {summary.account_balance}، حقوق الملكية: {summary.account_equity}")

    await account.disconnect()

asyncio.run(main())
```

---

## 💸 تنفيذ أول صفقة (تجريبية)

غلّف الحساب بطبقة **Sugar** لتنفيذ التداول بسطر واحد على حسابك التجريبي:

```python
from pymt5 import MT5Service, MT5Sugar

sugar = MT5Sugar(MT5Service(account), default_symbol="EURUSD")

ticket = await sugar.buy_market("EURUSD", 0.01)   # مركز صغير للتجربة على حساب تجريبي
print("فُتحت الصفقة رقم", ticket)
await sugar.close_position(ticket)
```

ترفع الطرائق المساعدة استثناءً إذا رفض الوسيط الطلب؛ لذلك استخدمها داخل `try/except`. راجع [رموز الإرجاع ونموذج الأخطاء](RETURN_CODES_REFERENCE.md).

---

## 🪜 الانتقال إلى طبقة أدنى

تغلف Sugar طبقة Service، وتغلف Service طبقة Account. انتقل إلى طبقة أدنى عندما تحتاج إلى وظيفة لا توفرها الطبقة الأعلى:

```python
service = sugar.service          # MT5Service — typed objects
account = service.get_account()  # MT5Account — raw protobuf

quote = await service.get_symbol_tick("EURUSD")   # typed tick → .bid / .ask
tick = await account.symbol_info_tick("EURUSD")   # raw protobuf *Data
```

---

## 🗺️ خريطة الوثائق

للاستفادة القصوى من PyMT5، اتبع ترتيب القراءة المقترح:

1. **[مشروعك الأول](Your_First_Project.md)** — أنشئ مشروعًا عمليًا وشغّله خلال 10 دقائق.
2. **[خريطة المشروع](PROJECT_MAP.md)** — تعرّف إلى طبقات البنية الثلاث وتدفق التفاعل بينها.
3. **[مسرد المصطلحات](GLOSSARY.md)** — مصطلحات أساسية في MetaTrader 5 والتداول الخوارزمي.
4. **[MT5 للمبتدئين](MT5_For_Beginners.md)** — إعداد المنصة خطوة بخطوة وإنشاء حساب تجريبي.
5. **[بث gRPC](GRPC_STREAM_MANAGEMENT.md)** — الاشتراك في تحديثات ticks والصفقات وDOM والمراكز.
6. **[رموز الإرجاع](RETURN_CODES_REFERENCE.md)** — مرجع كامل لرموز الإرجاع من الوسيط والبوابة.
7. **[منظومة SDK](SDK_Ecosystem.md)** — كيف يعمل PyMT5 مع **ناسخ الصفقات** ([PyCopier](https://github.com/MetaRPC/PyCopier)) لنسخ الصفقات بين الحسابات.
