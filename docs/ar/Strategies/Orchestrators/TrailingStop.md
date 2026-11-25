# منسّق وقف الخسارة المتحرك

> إدارة آلية لوقف الخسارة المتحرك مع إغلاق ذكي. يفتح مراكز اختبار ويراقبها لحظيًا، ثم يقرب وقف الخسارة من السعر لتثبيت الأرباح، ويغلق المراكز التي تتوقف عن التقدم أو تتكبد خسائر.

!!! warning "للتوضيح فقط — غير جاهز للاستخدام الإنتاجي"
    يوضح هذا المنسّق فكرة الاستراتيجية واستدعاءات API المستخدمة فيها. يتطلب التشغيل الفعلي تحديدًا مناسبًا لحجم المراكز، والتحكم في الانزلاق، والتسجيل، والمراقبة، واختبارات مكثفة. شغّله على **حساب تجريبي فقط**.

→ المصدر: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## ما الذي يفعله؟

يبقي وقف الخسارة الوقائي متحركًا خلف المركز الرابح، بحيث تحتفظ بمعظم الأرباح عند انعكاس السعر بدلًا من خسارتها كلها. كما يطبق شرطين للخروج الآمن: حدًا أقصى للخسارة، ومهلة زمنية إذا لم يحقق المركز النتيجة المطلوبة.

يدير **المراكز التي فتحها فقط** (ويتابعها عبر التذاكر)، ولا يمس بقية مراكز الحساب.

## آلية العمل

1. يفتح تلقائيًا مركزي اختبار (شراء وبيع، بحجم `0.01` لوت لكل منهما).
2. يبث بيانات الربح والخسارة لهما كل ثانية عبر `stream_position_profits()`.
3. **فحوصات الإغلاق التلقائي** (مع كل تحديث):
   - إذا تجاوزت الخسارة `max_loss_pips` → يُغلق المركز فورًا؛
   - إذا لم يصل الربح إلى `activation_profit_pips` خلال `max_wait_minutes` → يُغلق المركز.
4. **تفعيل وقف الخسارة المتحرك** (الربح ≥ `activation_profit_pips`):
   - يبدأ وقف الخسارة باتباع السعر مع بقائه خلفه بمقدار `trail_distance_pips`؛
   - يتحرك وقف الخسارة في الاتجاه الملائم فقط (ولا يتراجع مطلقًا).
5. يعرض حالة مفصلة مع مؤقتات للعد التنازلي كل 30 ثانية.
6. يستمر لمدة `duration_minutes`، ثم يعرض ملخصًا لإجمالي الربح والخسارة.

## المعلمات

| المعلمة | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | واجهة محددة الأنواع للبث والأسعار و`modify_order`. |
| `sugar` | `MT5Sugar` | — | أدوات عالية المستوى (`buy_market` و`close_position` و`get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | المسافة بين السعر ووقف الخسارة بعد تفعيل التتبع. |
| `activation_profit_pips` | `float` | `30.0` | الحد الأدنى للربح المطلوب لتفعيل التتبع. |
| `update_interval_ms` | `int` | `1000` | معدل تحديث تدفق المراكز (ميلي ثانية). |
| `symbols` | `list \| None` | `None` | قصر الإدارة على هذه الرموز (`None` = جميع الرموز). |
| `dry_run` | `bool` | `False` | تسجيل الإجراءات المقترحة من دون تعديل الأوامر. |
| `max_wait_minutes` | `float` | `2.0` | الإغلاق تلقائيًا إذا لم يتفعّل وقف الخسارة المتحرك خلال هذه المدة. |
| `max_loss_pips` | `float` | `50.0` | الإغلاق تلقائيًا عند تجاوز الخسارة هذا الحد. |
| `managed_tickets` | `list \| None` | `None` | إدارة هذه التذاكر فقط (`None` = جميع المراكز). |

تشغّل `await start(duration_minutes=3.0, cancellation_event=None)` حلقة العمل.

## مثال توضيحي

شراء EURUSD عند 1.2000 — مسافة التتبع 20 نقطة، والتفعيل عند ربح 30 نقطة، وحد الخسارة 50 نقطة، وأقصى انتظار دقيقتان.

- **صفقة رابحة:** يصل السعر إلى 1.2040 (+40 نقطة) فيُفعّل التتبع ويُضبط وقف الخسارة عند 1.2020. ثم يصل السعر إلى 1.2060 (+60 نقطة) فيرتفع وقف الخسارة إلى 1.2040. ينعكس السعر إلى 1.2038 فيُفعّل الوقف عند 1.2040، وبذلك تُثبت **أرباح قدرها 40 نقطة**.
- **عدم التفعيل:** يتذبذب السعر ضمن ±10 نقاط لدقيقتين من دون بلوغ +30 نقطة → إغلاق تلقائي قرب نقطة التعادل.
- **خسارة كبيرة:** يهبط السعر إلى 1.1950 (−50 نقطة) → إغلاق تلقائي عند حد الخسارة.

## التشغيل

```bash
cd examples
python main.py trailing      # or: trailingstop, or menu item [11]
```

## الحد الأدنى للاستخدام

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## طرق API المستخدمة

- **MT5Service:** `stream_position_profits()` (الأساسية) و`get_opened_orders()` و`modify_order()` و`get_symbol_tick()`.
- **MT5Sugar:** `buy_market()` و`sell_market()` و`close_position()` و`get_symbol_info()`.

## ملاحظات

- يحرك وقف الخسارة **في الاتجاه الملائم فقط**؛ فيثبت الأرباح ولا يوسع المخاطر مطلقًا.
- يُحدد حجم النقطة لكل رمز؛ ففي الرموز ذات 3 أو 5 خانات، تساوي النقطة الواحدة 10 نقاط سعرية.
- يحافظ البث (كل ثانية) على انخفاض زمن التأخير؛ ويؤدي `Ctrl+C` إلى إيقاف منظم عبر حدث الإلغاء.
- يسجل `dry_run=True` كل عملية تعديل أو إغلاق مقترحة من دون التأثير في الحساب؛ استخدمه لمراقبة المنطق بأمان.

## انظر أيضًا

- [الاستراتيجيات — النظرة العامة الرئيسية](../Strategies.Master.Overview.md)
- [زيادة حجم المركز](PositionScaler.md) · [مدير المخاطر](RiskManager.md)
- [بث gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
