# منظومة MetaRPC SDK

> أين يقع PyMT5 ضمن المنظومة، وكيف يعمل مع **ناسخ الصفقات** ([PyCopier](https://github.com/MetaRPC/PyCopier)) لنسخ استراتيجية بين الحسابات.

توفر MetaRPC عائلتين من حزم SDK. تستخدمان **مفتاح API نفسه للمالك**، ووسيلة النقل نفسها عبر gRPC/TLS إلى `*.mrpc.pro`، وبوابة [mrpc.pro](https://mrpc.pro/explorer/mt5-client) نفسها، وإجراءات البدء التجريبي نفسها؛ لكن لكل منهما وظيفة مختلفة.

| العائلة | الوظيفة | نقطة النهاية | حزم SDK |
| --- | --- | --- | --- |
| **حزم المحطة** | تشغيل **حساب تداول واحد**: الاتصال والقراءة والتداول والبث | `mt5.mrpc.pro:443` (MT5) | **PyMT5** وGoMT5 وCSharpMT5 وCppMT5 وNodeMT5 وRubyMT5 وRustMT5 (إضافة إلى نسخ MT4) |
| **حزم النسخ** | نسخ الصفقات **بين** الحسابات (رئيسي ← تابعون) | `copy.mrpc.pro:443` | [PyCopier](https://github.com/MetaRPC/PyCopier) وRubyCopier وNodeCopier وGoCopier وCSharpCopier وغيرها |

**PyMT5 حزمة للمحطة.** إذا أردت *نسخ* ما يحدث في حساب إلى حسابات أخرى، فاستخدم حزمة **Copier**؛ وفي Python هي **[PyCopier](https://github.com/MetaRPC/PyCopier)** (`pycopier`).

---

## العلاقة بين PyMT5 وPyCopier

|  | **PyMT5** (هذه الحزمة) | **PyCopier** |
| --- | --- | --- |
| النطاق | حساب واحد | زوج رئيسي ← تابع |
| الوظيفة | `quick_connect` والاقتباسات و`buy_market_with_sltp` والبث | `start` و`list` و`pause` و`remove` لناسخ الصفقات |
| نقطة النهاية | `mt5.mrpc.pro:443` | `copy.mrpc.pro:443` |
| المفاهيم | الأسعار والمراكز والأوامر | تحديد المخاطر والإيقاف والاستئناف وسجلات النسخ |
| النمط | **غير متزامن** (`await`) | **غير متزامن** (`await`) |

**باختصار:** يُستخدم PyMT5 لإنشاء الصفقات ومراقبتها في حساب؛ أما PyCopier فيوزعها على الحسابات التابعة.

كلاهما مبني على `asyncio`، لذا يمكن تشغيلهما ضمن حلقة الأحداث نفسها: أدِر الحساب الرئيسي باستخدام PyMT5 وأنشئ ناسخًا عبر PyCopier من `async def main()` واحدة.

---

## ربط الحسابات بالناسخ

يسجل الناسخ حسابين: `master` و`slave`، ويُمثّل كلًا منهما كائن `pycopier.Account`:

```python
Account(type="MT5", user=12345, password="...", server="Broker-Server", name="", id="")
```

| الحقل | المعنى |
| --- | --- |
| `type` | مسار الحساب: `"MT5"` أو `"MT4"` أو `"CT"` (cTrader) أو `"TL"` (TradeLocker)، إضافة إلى متغيرات `*_MTAPI` و`*_MRPC`. يجب أن يفعّل النشر هذا المسار. |
| `user` | رقم تسجيل الدخول (`int`). |
| `password` | كلمة مرور الحساب. |
| `server` | خادم الوسيط أو المجموعة. |
| `id` | معرّف جلسة المحطة المتصلة؛ **مطلوب فقط لـ `CT` و`TL`**. اتركه فارغًا في MT5، فالناسخ يتصل باستخدام بيانات الاعتماد. إذا مرّرت معرّفًا، فحافظ على تنسيقه كما هو. |

> لا يوجد في PyCopier مساعد لربط GUID (على خلاف بعض حزم SDK الشقيقة). في MT4 وMT5، يتصل الناسخ بالحسابين الرئيسي والتابع بنفسه باستخدام `user` و`password` و`server`؛ ولا تمرّر إليه معرّف جلسة PyMT5.

---

## تثبيت PyCopier

يُثبّت PyCopier من المصدر (لا حاجة إلى تنزيل وقت تشغيل منفصل)، ويتطلب Python **3.10 أو أحدث**:

```bash
git clone https://github.com/MetaRPC/PyCopier.git
cd PyCopier
python -m pip install -e .
```

ثم:

```python
from pycopier import CopierService, StartRequest, Account
```

### مفتاح المالك (`user_key`)

يستخدم الناسخ **مفتاح API الخاص بالمالك** للمصادقة، ويمرره باسم `user_key` (في ترويسة البيانات الوصفية لـ gRPC `apikey`):

```python
svc = CopierService("copy.mrpc.pro:443", user_key=os.environ["MRPC_API_KEY"])
```

- `manager_key` اختياري، وقيمته الافتراضية `user_key`.
- لا يقبل الناسخ **`TRIAL`**؛ بل يتطلب مفتاح مالك حقيقيًا (محارف ASCII قابلة للطباعة دون مسافات بيضاء). استدعاء `CopierService.start` بمفتاح `TRIAL` أو مفتاح فارغ يرفع `ValueError` بدل إرجاع استجابة `ok=False`.

---

## مثال متكامل: تشغيل استراتيجية على الحساب الرئيسي ونسخها إلى تابع

```python
import asyncio, os
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pycopier import CopierService, StartRequest, Account

KEY = os.environ["MRPC_API_KEY"]   # مفتاح المالك؛ الناسخ لا يقبل TRIAL

async def main():
    # 1 · تشغيل الحساب الرئيسي عبر PyMT5 (حزمة المحطة، mt5.mrpc.pro)
    account = MT5Account.create(
        user=int(os.environ["MASTER_LOGIN"]),
        password=os.environ["MASTER_PASSWORD"],
        grpc_server="mt5.mrpc.pro:443",
    )
    master = MT5Sugar(MT5Service(account))
    await master.quick_connect("FxPro-MT5 Demo")

    # ... أنشئ الصفقات أو راقبها في الحساب الرئيسي كالمعتاد، مثلًا:
    # await master.buy_market_with_sltp("EURUSD", volume=0.1, sl_pips=50, tp_pips=100)

    # 2 · تشغيل الناسخ: رئيسي ← تابع (PyCopier على copy.mrpc.pro)
    svc = CopierService("copy.mrpc.pro:443", user_key=KEY)
    req = StartRequest(
        risk_type="LotMultiplier",     # أو "FixedLot" / "FixedBalanceMultiplier"
        risk_value="1.0",              # سلسلة عشرية: عدد الlotsات أو معامل الضرب
        copy_sl=True,
        copy_tp=True,
        master=Account(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                       password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo"),
        slave=Account(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
                      password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo"),
    )
    rep = await svc.start(req)
    if not rep.ok:
        raise SystemExit(f"copier start failed: {rep.error}")
    print(f"النسخ #{rep.copier_id} قيد التشغيل")

    # 3 · إدارة الناسخ
    await svc.pause(rep.copier_id, True)    # إيقاف مؤقت
    await svc.pause(rep.copier_id, False)   # استئناف؛ لا توجد resume() منفصلة
    # await svc.remove(rep.copier_id)       # إزالة الناسخ
    await svc.close()

asyncio.run(main())
```

### النمط نفسه باستخدام المنشئ المتسلسل (`CopierSugar`)

```python
from pycopier import CopierSugar

rep = await (
    CopierSugar.create()
    .with_credentials(os.environ["MRPC_API_KEY"])
    .from_master(type="MT5", user=int(os.environ["MASTER_LOGIN"]),
                 password=os.environ["MASTER_PASSWORD"], server="FxPro-MT5 Demo")
    .to_slave(type="MT5", user=int(os.environ["SLAVE_LOGIN"]),
              password=os.environ["SLAVE_PASSWORD"], server="FxPro-MT5 Demo")
    .with_lot_multiplier(1.0)   # أو .with_fixed_lot(0.10)
    .copy_sl().copy_tp()
    .start()
)
```

---

## العمليات الأساسية للناسخ

كل الطرائق **غير متزامنة** وتعيد كائنات استجابة بسيطة:

| الاستدعاء | القيمة المعادة | ملاحظات |
| --- | --- | --- |
| `await svc.start(request)` | `StartReply(ok, copier_id, error)` | يبدأ النسخ من الرئيسي إلى التابع؛ المهلة نحو 180 ثانية. |
| `await svc.list()` | `ListReply(ok, copiers, error)` | يحتوي كل `CopierSummary` على `id` وبيانات `type` و`user` و`server` للحسابين و`risk_type` و`risk_value` و`paused` و`pause_reason`. |
| `await svc.pause(copier_id, paused)` | `SimpleReply` | `paused=True` للإيقاف المؤقت و`paused=False` للاستئناف. |
| `await svc.remove(copier_id)` | `SimpleReply` | يزيل الناسخ. |
| `async for log in svc.stream_trade_logs(copier_id)` | تدفق `TradeLog` | أحداث النسخ المباشرة. |
| `await svc.close()` | — | يغلق قناة العميل. |

### تحديد الحجم (`risk_type`)

| `risk_type` | معنى `risk_value` |
| --- | --- |
| `LotMultiplier` (الافتراضي) | يضرب حجم لوت الحساب الرئيسي بهذا العامل. |
| `FixedLot` | يفتح دائمًا هذا العدد من اللوتات في الحساب التابع. |
| `FixedBalanceMultiplier` | يغيّر الحجم وفق نسبة الرصيد؛ عيّن `fixed_master_balance` ليكون المقام. |

توجد سياستان إضافيتان لتحديد الحجم، لكنهما غير موثقتين هنا.

---

## نقاط يجب الانتباه إليها

- تحوّل `start` و`list` و`pause` و`remove` أخطاء gRPC إلى استجابات `ok=False`؛ أما أخطاء **الإعداد** (مفتاح خاطئ أو فارغ أو `TRIAL`) فترفع استثناءات. عالج النوعين.
- التخلص من العميل لا يوقف ناسخًا يعمل على الخادم. استدعِ `remove()` لإزالته؛ أما `close()` فيغلق القناة المحلية فقط.
- قد تمنع الفوترة استئناف النسخ؛ فقد يعيد `pause(id, False)` القيمة `ok=False` مع `pause_reason`.
- يوفّر الغلاف المسارات الأساسية (`start` و`list` و`pause` و`remove` وتدفق سجلات التداول)، وليس كل مسارات REST المتاحة في الخدمة.

---

### انظر أيضًا

- **[PyCopier على GitHub](https://github.com/MetaRPC/PyCopier)** — المصدر والأمثلة (`examples/list.py` و`examples/sizing_preview.py`) والمرجع.
- [البدء](./GETTING_STARTED.md) · [مشروعك الأول](./Your_First_Project.md) — جانب PyMT5 (حزمة المحطة).
- [مستكشف MT5 Client API](https://mrpc.pro/explorer/mt5-client) — مفتاح المالك وملفات protobuf الخام.
