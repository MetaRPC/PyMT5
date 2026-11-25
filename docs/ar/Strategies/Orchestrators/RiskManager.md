# منسّق إدارة المخاطر

> حارس للحساب في الوقت الفعلي: يراقب سلامة الحساب و**يغلق كل شيء** فور تجاوز أي حد للمخاطر، سواء كان حد التراجع أو الخسارة اليومية أو مستوى الهامش أو عدد المراكز.

!!! warning "للتوضيح فقط — غير جاهز للاستخدام الإنتاجي"
    يوضح هذا المنسّق فكرة الاستراتيجية واستدعاءات API المستخدمة فيها. يتطلب التشغيل الفعلي إدارة شاملة للمخاطر ومعالجة للأخطاء وتسجيلًا ومراقبة واختبارات مكثفة. شغّله على **حساب تجريبي فقط**.

→ المصدر: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## ما الذي يفعله؟

يسجل الرصيد عند البداية، ثم يراقب **جميع** المراكز المفتوحة في الوقت الفعلي. إذا تم تجاوز أي حد مضبوط، يغلق كل المراكز دفعة واحدة لحماية الحساب من التراجع الحاد وطلبات تغطية الهامش والرافعة المفرطة. وعلى خلاف المنسّقات الأخرى، يراقب الحساب بأكمله بدلًا من إدارة استراتيجية واحدة.

## آلية العمل

1. يفتح مركزَي اختبار (شراء وبيع، بحجم `0.01` لوت) للحساب التجريبي.
2. يسجل رصيد الحساب الأولي.
3. يبث الربح والخسارة لجميع المراكز عبر `stream_position_profits()`.
4. يعرض كل 10 ثوانٍ تقريبًا: التراجع الحالي، ونسبة الربح والخسارة اليومية، ومستوى الهامش، وعدد المراكز المفتوحة، وإجمالي الربح والخسارة.
5. **حماية تلقائية** - تغلق جميع المراكز عند تجاوز أي حد:
      - التراجع > `max_drawdown_percent`؛
      - الخسارة اليومية > `max_daily_loss_percent`؛
      - مستوى الهامش < `min_margin_level`؛
      - عدد المراكز المفتوحة > `max_positions`.
6. يسجل كل مخالفة وعملية إغلاق، ثم يعرض تقرير المخاطر النهائي. وينظف مراكز الاختبار عند الخروج.

## المعلمات

يأخذ المُنشئ `service` وكائن `RiskLimits` اختياريًا:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

حقول `RiskLimits`:

| الحقل | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | إغلاق الجميع إذا انخفضت حقوق الملكية بهذه النسبة عن الرصيد الابتدائي. |
| `max_daily_loss_percent` | `float` | `5.0` | إغلاق الجميع إذا تجاوزت خسارة اليوم هذه النسبة. |
| `min_margin_level` | `float` | `150.0` | إغلاق الجميع إذا انخفض مستوى الهامش عن هذه النسبة. |
| `max_positions` | `int` | `10` | إغلاق الجميع إذا تجاوز عدد المراكز المفتوحة هذا الحد. |
| `max_risk_per_trade_percent` | `float` | `2.0` | محجوز لتحديد حجم المخاطر لكل صفقة مستقبلًا. |

تشغّل `await start(duration_minutes=3.0)` أداة المراقبة. (يستدعي خيار القائمة الغلاف `run_risk_manager_example()` في الوحدة.)

## أمثلة توضيحية

- **التراجع:** الرصيد الابتدائي 10,000 دولار والحد 10%. تنخفض حقوق الملكية إلى 8,900 دولار (−11%) → تُغلق المراكز الثلاثة.
- **الخسارة اليومية:** الحد 5% (500 دولار). خسارة اليوم 550 دولارًا (−5.5%) → إغلاق الجميع.
- **الوقاية من طلب تغطية الهامش:** مستوى الهامش 140% < 150% → إغلاق المراكز لزيادة الهامش الحر.
- **حد المراكز:** 12 مركزًا مفتوحًا > 10 → إغلاق الجميع.

## التشغيل

```bash
cd examples
python main.py risk          # or: riskmanager, or menu item [14]
```

## الحد الأدنى للاستخدام

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# توجد RiskLimits في وحدة المنسّق (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # هامش أكبر
        max_daily_loss_percent=3.0,  # حد يومي أكثر صرامة
        min_margin_level=200.0,      # احتياطي هامش أكبر
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## طرق API المستخدمة

- **MT5Service:** `stream_position_profits()` (الأساسية) و`get_opened_orders()` و`get_account_summary()` و`close_order()` (لإغلاق الكل عند التجاوز باستخدام `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` - لا تستخدمهما إلا أداة المثال لفتح مراكز الاختبار (أما المنسّق نفسه فيأخذ `service` فقط).

## ملاحظات

- هذه حماية على مستوى الحساب؛ فهي تشمل **كل** مركز مفتوح، لا المراكز التي فتحتها هي فقط (باستثناء تنظيف مراكز الاختبار الخاصة بالمثال).
- تُفحص الحدود عند كل تحديث في التدفق، لذا يؤدي تجاوز أي حد إلى إغلاق شبه فوري.
- يمكنك تشغيلها مع أي منسّق آخر في برنامجك لإضافة طبقة حماية.

## انظر أيضًا

- [الاستراتيجيات — النظرة العامة الرئيسية](../Strategies.Master.Overview.md)
- [وقف الخسارة المتحرك](TrailingStop.md) · [زيادة حجم المركز](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
