# الاستراتيجيات — النظرة العامة الرئيسية

> صفحة واحدة للتعرّف بسرعة إلى المنسّقات المتاحة ضمن PyMT5 SDK، واختيارها وتشغيلها، والانتقال إلى مواصفات الاستراتيجيات.

---

!!! warning "لأغراض تعليمية وتجريبية فقط"
    كل منسّق هنا **مثال توضيحي** يشرح PyMT5 API ويعمل قالبًا لبناء استراتيجياتك. هذه المنسّقات **ليست** أنظمة تداول جاهزة للإنتاج: تحليل السوق مبسط، وضوابط المخاطر محدودة، ومنطق التنفيذ أساسي (لا يعالج الانزلاق أو يرصد الظروف المعاكسة).

    **استخدم حسابات تجريبية فقط.** قبل التشغيل الفعلي، افهم كل سطر، واختبر الاستراتيجية تاريخيًا ثم مستقبلًا على حساب تجريبي مدة طويلة، وأضف إدارة مخاطر حقيقية ومراقبة وتنبيهات. ينطوي التداول على مخاطر خسارة كبيرة؛ وأنت مسؤول عن قراراتك.

---

## المنسّقات

توجد المنسّقات الخمسة في [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators)، ويمكن تشغيلها من القائمة التفاعلية (`examples/main.py`).

| الرقم | الاستراتيجية | الوظيفة | الاستخدام الأنسب | التشغيل |
| --- | --- | --- | --- | --- |
| 11 | **[وقف الخسارة المتحرك](Orchestrators/TrailingStop.md)** | يحرك وقف الخسارة خلف الصفقة الرابحة ويغلق تلقائيًا الصفقات المتعثرة أو الخاسرة. | ترك الأرباح تنمو بأمان | `python main.py trailing` |
| 12 | **[زيادة حجم المركز](Orchestrators/PositionScaler.md)** | يضيف حجمًا عند مستويات محددة، تدريجيًا مع الربح أو تعزيزًا للخسارة، ضمن حد أقصى للحجم. | زيادة المركز تدريجيًا | `python main.py scaler` |
| 13 | **[المتداول الشبكي](Orchestrators/GridTrader.md)** | شبكة أوامر معلقة تعيد إنشاء المستويات عند تنفيذها. | الأسواق النطاقية والمتذبذبة | `python main.py grid` |
| 14 | **[مدير المخاطر](Orchestrators/RiskManager.md)** | يراقب الحساب ويغلق جميع المراكز عند تجاوز حد للمخاطر. | حماية الحساب | `python main.py risk` |
| 15 | **[إعادة موازنة المحفظة](Orchestrators/PortfolioRebalancer.md)** | يحافظ على أوزان مستهدفة لمحفظة متعددة الرموز. | المحافظ متعددة الرموز | `python main.py rebalancer` |

## اختر حسب هدفك

- **حماية صفقة رابحة مفتوحة** → [وقف الخسارة المتحرك](Orchestrators/TrailingStop.md)
- **زيادة حجم المركز تدريجيًا** → [زيادة حجم المركز](Orchestrators/PositionScaler.md)
- **التداول آليًا ضمن نطاق جانبي** → [المتداول الشبكي](Orchestrators/GridTrader.md)
- **فرض حدود للمخاطر على الحساب** → [مدير المخاطر](Orchestrators/RiskManager.md)
- **الاحتفاظ بعدة رموز بأوزان ثابتة** → [إعادة موازنة المحفظة](Orchestrators/PortfolioRebalancer.md)

---

## دور المنسّق ضمن SDK

تعمل المنسّقات فوق API ذي الطبقات الثلاث؛ وهي فئات Python عادية تستخدم `MT5Service` و`MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, streams position P&L, decides, trades
        ▼
MT5Sugar      high-level helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

كل منسّق **غير متزامن**، ويراقب المراكز عبر إحدى طرق البث (غالبًا `stream_position_profits()`)، ويُغلق بطريقة منظمة عند `Ctrl+C` باستخدام حدث إلغاء. راجع [بث gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) لمعرفة آلية البث.

## نمط تشغيل شائع

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) الاتصال
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) إعداد المنسّق وتشغيله
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) قطع الاتصال
    await account.disconnect()

asyncio.run(main())
```

أسرع طريقة لتجربتها هي استخدام القائمة:

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # or run one directly: trailing / scaler / grid / risk / rebalancer
```

## سلوك مشترك

- **آمن للتجربة:** يفتح كل مثال مراكز اختبار صغيرة خاصة به، ولا يغلق عند الخروج سوى **هذه المراكز**.
- **النقاط مقابل النقاط السعرية:** يُحدد حجم pip لكل رمز (في الرموز ذات 3 أو 5 خانات، 1 pip = 10 نقاط سعرية).
- **التشغيل التجريبي:** تقبل معظم المنسّقات `dry_run=True` لتسجيل الصفقات المزمع تنفيذها من دون التأثير في الحساب.
- **إيقاف منظم:** يلغي `Ctrl+C` تدفق البيانات وينظف الأوامر المعلقة والمراكز.

---

## توثيق ذو صلة

- [MT5Account — النظرة العامة الرئيسية](../MT5Account/MT5Account.Master.Overview.md) — واجهة gRPC منخفضة المستوى.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — طرق الغلاف محددة الأنواع.
- [MT5Sugar — النظرة العامة الرئيسية](../MT5Sugar/MT5Sugar.Master.Overview.md) — أدوات عالية المستوى.
- [بث gRPC](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — الاشتراكات والإلغاء.
- [متزامن أم غير متزامن](../All_Guides/SYNC_VS_ASYNC.md) — أنماط التنفيذ غير المتزامن.
- [بيئة UserCode المعزولة](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — كتابة استراتيجيتك الخاصة.

## انتقال سريع

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
