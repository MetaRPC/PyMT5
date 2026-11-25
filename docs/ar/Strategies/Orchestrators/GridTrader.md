# منسّق استراتيجية التداول الشبكي (Grid Trading)

> ينشئ شبكة من أوامر الإيقاف المعلقة على مسافات سعرية ثابتة حول السعر الحالي، ثم يعيد وضع الأمر عند المستوى كلما تفعّل الأمر وأُغلق، ليحافظ على الشبكة طوال فترة التشغيل.

!!! warning "للتوضيح فقط — غير جاهز للاستخدام الإنتاجي"
    يوضح هذا المنسّق فكرة الاستراتيجية واستدعاءات API المستخدمة فيها. يتطلب التشغيل الفعلي تحديدًا مناسبًا لحجم المراكز، والتحكم في الانزلاق، والتسجيل، والمراقبة، واختبارات مكثفة. شغّله على **حساب تجريبي فقط**.

→ المصدر: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## ما الذي يفعله؟

ينشئ شبكة من الأوامر المعلقة بفاصل ثابت من النقاط أعلى سعر مركزي وأسفله، ويحدد لكل أمر جني الربح عند المستوى التالي. وعندما يُغلق أمر مفعّل عند مستوى جني الربح، يضع أمرًا جديدًا عند المستوى نفسه لتبقى الشبكة فعالة؛ ويناسب ذلك الأسواق المتذبذبة ضمن نطاق.

## آلية العمل

1. يقرأ السعر الحالي ويحسب مستويات الشبكة حوله (المركز).
2. يضع أوامر معلقة: `BUY_STOP` فوق السعر و`SELL_STOP` تحته في شبكة التحوط.
3. يستطلع تذاكر الأوامر والمراكز عبر `stream_opened_tickets()`.
4. عندما يتفعّل أمر مستوى ما ويُغلق عند جني الربح، يضع أمرًا جديدًا عند ذلك المستوى.
5. يحافظ على بنية الشبكة لمدة `duration_minutes`، ثم يلغي جميع الأوامر المعلقة عند الإيقاف.

### وضعان للتشغيل

- **التحوط (Hedging)** (في الاتجاهين): `BUY_STOP` فوق السعر و`SELL_STOP` تحته؛ للاستفادة من التذبذب في كلا الاتجاهين.
- **الاتجاه الواحد (Directional):** أوامر `BUY_STOP` فقط أو `SELL_STOP` فقط؛ لمتابعة اتجاه واضح مع نشاط أقل.

## المعلمات

| المعلمة | النوع | الافتراضي | الوصف |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | إرسال الأوامر وتدفق التذاكر والأسعار. |
| `sugar` | `MT5Sugar` | — | استخدام `get_symbol_info()` للحصول على النقطة وعدد الخانات. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` أو `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | المسافة بين المستويات. |
| `levels_above` | `int` | `3` | عدد المستويات فوق المركز. |
| `levels_below` | `int` | `3` | عدد المستويات أسفل المركز. |
| `volume_per_level` | `float` | `0.01` | حجم كل أمر. |
| `take_profit_pips` | `float \| None` | `None` | مسافة جني الربح (`None` → استخدام `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | فترة الاستطلاع بالميلي ثانية. |
| `dry_run` | `bool` | `False` | محاكاة التشغيل دون إرسال أوامر حقيقية. |

تشغّل `await start(symbol, duration_minutes=3.0, cancellation_event=None)` حلقة العمل.

## مثال على شبكة

EURUSD، سعر مركزي 1.2000، خطوة 20 pip، وثلاثة مستويات فوق المركز وثلاثة تحته (وضع التحوط):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

عندما يتفعّل أمر الشراء عند 1.2020 ويُغلق عند جني الربح (1.2040)، يوضع أمر `BUY_STOP` جديد عند 1.2020.

## التشغيل

```bash
cd examples
python main.py grid          # or: gridtrading, or menu item [13]
```

## الحد الأدنى للاستخدام

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# يوجد GridType في وحدة المنسّق (13_grid_trader.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = GridTradingOrchestrator(
        service, sugar,
        grid_type=GridType.HEDGING,
        grid_step_pips=20.0,
        levels_above=3,
        levels_below=3,
        volume_per_level=0.01,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## طرق API المستخدمة

- **MT5Service:** `stream_opened_tickets()` (الأساسية للاستطلاع)، و`place_order()` و`close_order()` و`get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()` و`get_balance()` و`get_price_info()`.

## ملاحظات

- يعمل بأفضل صورة في الأسواق **المتذبذبة ضمن نطاق**؛ أما الاتجاه القوي أحادي الجانب فقد يؤدي إلى تفعيل أوامر الإيقاف في الجانب الخاطئ باستمرار (استخدم `DIRECTIONAL` في هذه الحالة).
- يستخدم `TMT5_ORDER_TYPE_BUY_STOP` و`TMT5_ORDER_TYPE_SELL_STOP` مع `OrderSendRequest`؛ وتُلغى الأوامر المعلقة عبر `close_order()`.
- يعتمد تتبع التذاكر على **الاستطلاع الدوري** (`stream_opened_tickets()`)، وليس على الأحداث عبر `stream_trade_updates()`.
- يلغي الإيقاف المنظم كل أمر معلق أنشأته الشبكة.

## انظر أيضًا

- [الاستراتيجيات — النظرة العامة الرئيسية](../Strategies.Master.Overview.md)
- [وقف الخسارة المتحرك](TrailingStop.md) · [إعادة موازنة المحفظة](PortfolioRebalancer.md)
- [بث gRPC](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
