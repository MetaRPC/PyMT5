# منسّق إعادة موازنة المحفظة

> يحافظ على الأوزان المستهدفة لمحفظة تضم عدة رموز. يحدد أحجام المراكز استنادًا إلى حقوق ملكية الحساب، ويراقب حصة كل رمز، وينفذ صفقات لإعادة التوزيع عندما يتجاوز الانحراف حدًا معينًا.

!!! warning "للتوضيح فقط — غير جاهز للاستخدام الإنتاجي"
    يوضح هذا المنسّق فكرة الاستراتيجية واستدعاءات API المستخدمة فيها. يتطلب التشغيل الفعلي تحديدًا مناسبًا لحجم المراكز، والتحكم في الانزلاق، والتسجيل، والمراقبة، واختبارات مكثفة. شغّله على **حساب تجريبي فقط**.

→ المصدر: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## ما الذي يفعله؟

يحافظ على توزيع مستهدف عبر عدة رموز (مثل EURUSD بنسبة 40% وGBPUSD بنسبة 30% وUSDJPY بنسبة 30%). يحسب الحجم المناسب لكل هدف استنادًا إلى حقوق الملكية الحالية، ويفتح المراكز، ثم يراقب حصة كل رمز من حقوق الملكية. عندما يتجاوز انحراف أحد الرموز `rebalance_threshold`، ينفذ صفقات لإعادة التوزيع المستهدف.

## آلية العمل

1. يقرأ حقوق ملكية الحساب ويحسب حجم المركز لكل رمز وفق النسب المستهدفة.
   *(مثلًا: حقوق ملكية بقيمة 9,600 دولار → EURUSD بنسبة 40% ≈ 0.64 لوت، وGBPUSD بنسبة 30% ≈ 0.48 لوت)*
2. يفتح مراكز المحفظة (مركزًا واحدًا لكل هدف).
3. يتابع الربح والخسارة عبر `stream_position_profits()` ويعيد حساب الحصة الحالية لكل رمز.
4. عندما يتجاوز انحراف أي رمز `rebalance_threshold`، يعيد الموازنة: يقلل المراكز ذات الوزن الزائد ويزيد المراكز ذات الوزن الناقص.
5. يستمر لمدة `duration_minutes`، ثم يغلق جميع مراكز المحفظة عند الخروج.

## المعلمات

| المعلمة | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | تدفقات البيانات والأسعار. |
| `sugar` | `MT5Sugar` | — | معلومات الحساب والمراكز والرموز وفتحها وإغلاقها. |
| `targets` | `list[PortfolioTarget]` | — | التوزيع المستهدف (انظر أدناه). |
| `rebalance_threshold` | `float` | `5.0` | الحد الأدنى للانحراف بالنسبة المئوية الذي يؤدي إلى إعادة الموازنة. |
| `check_interval_ms` | `int` | `5000` | الفاصل الزمني لإعادة فحص التوزيع (ميلي ثانية). |
| `dry_run` | `bool` | `False` | تسجيل عمليات إعادة الموازنة من دون تنفيذها. |

حقول `PortfolioTarget`: `symbol: str` و`target_percent: float` (من 0 إلى 100) و`direction: str` (`"BUY"` أو `"SELL"`).

تشغّل `await start(duration_minutes=3.0, cancellation_event=None)` حلقة العمل.

## مثال توضيحي

التوزيع المستهدف: EURUSD بنسبة 40% وGBPUSD بنسبة 30% وUSDJPY بنسبة 30%. بعد تغير الأسعار، تصبح حصة EURUSD 50% (+10%)، وحصة كل من GBPUSD وUSDJPY 25% (−5%). تعيد الموازنة خفض EURUSD وزيادة GBPUSD وUSDJPY، لتعود النسب إلى 40/30/30.

## التشغيل

```bash
cd examples
python main.py rebalancer    # or: portfolio, or menu item [15]
```

## الحد الأدنى للاستخدام

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# يوجد PortfolioTarget في وحدة المنسّق (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## طرق API المستخدمة

- **MT5Service:** `stream_position_profits()` و`get_symbol_tick()` و`close_order()` (لإغلاق المراكز باستخدام `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()` و`get_open_positions()` و`buy_market()` / `sell_market()`.

## ملاحظات

- تُحسب الأحجام من حقوق الملكية والنسب المستهدفة؛ لذلك قد تكون مراكز الحساب التجريبي كبيرة نسبيًا (غالبًا 0.5–1.0 لوت لكل مركز). ويُطبق حد أمان أقصى قدره 5.0 لوت.
- المثال **متوافق مع الحساب التجريبي**: يستخدم تقديرًا مبسطًا للهامش (نحو 6,000 دولار لكل لوت)، ولا يستدعي `order_check()` أو `order_calc_margin()`.
- تُغلق جميع مراكز المحفظة تلقائيًا عند انتهاء التشغيل.

## انظر أيضًا

- [الاستراتيجيات — النظرة العامة الرئيسية](../Strategies.Master.Overview.md)
- [المتداول الشبكي](GridTrader.md) · [مدير المخاطر](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
