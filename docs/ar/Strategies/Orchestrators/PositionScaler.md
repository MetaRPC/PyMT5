# منسّق زيادة حجم المركز

> يضيف حجمًا إلى مركز قائم عند مستويات سعرية محددة مسبقًا، إما **بالتدرج مع الصفقة الرابحة** أو **بالتعزيز في الصفقة الخاسرة**، مع الالتزام بحد أقصى ثابت لإجمالي الحجم.

!!! warning "للتوضيح فقط — غير جاهز للاستخدام الإنتاجي"
    يوضح هذا المنسّق فكرة الاستراتيجية واستدعاءات API المستخدمة فيها. يتطلب التشغيل الفعلي تحديدًا مناسبًا لحجم المراكز، والتحكم في الانزلاق، والتسجيل، والمراقبة، واختبارات مكثفة. شغّله على **حساب تجريبي فقط**.

→ المصدر: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## ما الذي يفعله؟

يزيد حجم مركز أساسي واحد على مراحل. كلما وصل السعر إلى المستوى المحدد التالي، يضيف جزءًا من الحجم ويسجل تفعيل ذلك المستوى كي لا يضيف حجمًا إليه مرة أخرى. ويظل إجمالي التعرض مقيدًا دائمًا بالقيمة `max_total_volume`.

## آلية العمل

1. يختار مركزًا أساسيًا (ويفتح مراكز اختبار إن لم يُمرر مركز) ويبث ربحه وخسارته عبر `stream_position_profits()`.
2. يقيس في كل تحديث الربح أو الخسارة بالنقاط مقارنةً بالمستويات المحددة في `scale_levels_pips`.
3. عند بلوغ مستوى ما، يضيف نسبة `scale_volume_percent` من الحجم الأساسي، بشرط ألا يتجاوز الإجمالي الجديد `max_total_volume` وأن يسمح الهامش بذلك.
4. يُفعّل كل مستوى **مرة واحدة**. يعرض شريط تقدم مباشر وحالة دورية إجمالي الحجم وعدد مرات الزيادة.

### وضعان للتشغيل

- **الزيادة التدريجية (Pyramiding)** (اتباع الاتجاه): تضيف إلى المراكز **الرابحة** عند `+30/+60/+90` نقطة. مخاطرها أقل لكنها تتطلب اتجاهًا واضحًا.
- **التعزيز (Averaging)** (العودة إلى المتوسط): يضيف إلى المراكز **الخاسرة** عند `−30/−60/−90` نقطة. مخاطرها أعلى؛ استخدم حدودًا صارمة.

## المعلمات

| المعلمة | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | تدفقات البيانات والأسعار وملخص الحساب. |
| `sugar` | `MT5Sugar` | — | `buy_market` و`sell_market` وأدوات الهامش والرموز و`close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` أو `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | مستويات النقاط التي يضاف عندها الحجم. |
| `scale_volume_percent` | `float` | `50.0` | النسبة المئوية من الحجم الأساسي التي تضاف عند كل مستوى. |
| `max_total_volume` | `float` | `0.50` | الحد الأقصى الثابت لإجمالي الحجم (لوت). |
| `update_interval_ms` | `int` | `1000` | الفاصل الزمني لتدفق المراكز (ميلي ثانية). |
| `dry_run` | `bool` | `False` | محاكاة الزيادات من دون تنفيذها. |

تشغّل `await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` حلقة العمل. إذا لم يُحدد `base_ticket`، يفتح المثال مراكز اختبار خاصة به.

## مثال توضيحي (الزيادة التدريجية)

شراء EURUSD عند 1.2000، وحجم أساسي `0.10`، ومستويات `+30/+60/+90`، وإضافة 50% (`0.05`) عند كل مستوى، والحد الأقصى `0.30`:

- السعر → 1.2030 (+30 نقطة) → إضافة 0.05 → الإجمالي 0.15
- السعر → 1.2060 (+60 نقطة) → إضافة 0.05 → الإجمالي 0.20
- السعر → 1.2090 (+90 نقطة) → إضافة 0.05 → الإجمالي 0.25

## التشغيل

```bash
cd examples
python main.py scaler        # or: positionscaler, or menu item [12]
```

## الحد الأدنى للاستخدام

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# توجد ScaleType في وحدة المنسّق (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## طرق API المستخدمة

- **MT5Service:** `stream_position_profits()` (الأساسية) و`get_opened_orders()` و`get_symbol_tick()` و`get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()` و`calculate_required_margin()` و`get_account_info()` و`get_symbol_info()` و`close_position()`.

## ملاحظات

- يلتزم دائمًا بـ `max_total_volume` ويتحقق من الهامش الحر قبل إضافة الحجم.
- يضيف وضع **Averaging** إلى المراكز الخاسرة، وهو الأعلى مخاطرة؛ أبقِ `max_total_volume` منخفضًا.
- يفتح المثال مركزَي اختبار صغيرين، ويستخدم الأول كأساس والثاني كاحتياطي، ولا يغلق عند الخروج سوى مراكز الاختبار التي فتحها **بنفسه**.

## انظر أيضًا

- [الاستراتيجيات — النظرة العامة الرئيسية](../Strategies.Master.Overview.md)
- [وقف الخسارة المتحرك](TrailingStop.md) · [مدير المخاطر](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
