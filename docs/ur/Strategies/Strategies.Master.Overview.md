# Strategies — Master جائزہ

> ایک صفحے پر تیزی سے سمت: PyMT5 SDK کے ساتھ کون سے orchestrators آتے ہیں، کون سا منتخب کریں، کیسے چلائیں، اور ہر strategy spec کے لنکس۔

---

!!! warning "صرف تعلیمی اور demo مقصد"
    یہاں ہر orchestrator **demo example** ہے جو PyMT5 API دکھاتا اور اپنی strategies کے لیے template ہے۔ یہ **production-ready ٹریڈنگ systems نہیں**: مارکیٹ analysis سادہ ہے، risk controls کم ہیں، execution logic بنیادی (no slippage handling، no adverse-condition detection)۔

    **صرف demo اکاؤنٹس استعمال کریں۔** live سے پہلے: ہر لائن سمجھیں، backtest کریں، demo پر لمبے عرصے forward-test، حقیقی risk management اور monitoring/alerting شامل کریں۔ ٹریڈنگ میں نمایاں نقصان کا خطرہ ہے؛ فیصلے آپ کے اپنے۔

---

## orchestrators

پانچوں [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) میں ہیں اور interactive menu (`examples/main.py`) سے چلتے ہیں۔

| # | Strategy | کیا کرتا ہے | بہترین | چلائیں |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | فاتح position کے پیچھے stop-loss trail؛ رکے ہوئے/ہارنے والی trades auto-close۔ | منافع محفوظ چلنے دینا | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | levels پر volume بڑھاتا ہے — pyramiding یا averaging — volume cap کے تحت۔ | move میں scale کرنا | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | pending-order grid؛ fill پر levels دوبارہ seed۔ | ranging / oscillating markets | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | account-wide نگہبان؛ limit breach پر سب کچھ بند۔ | اکاؤنٹ کی حفاظت | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | multi-symbol allocations target weights پر۔ | multi-symbol portfolios | `python main.py rebalancer` |

## مقصد کے حساب سے انتخاب

- **کھلی فاتح position محفوظ کریں** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **قدم بہ قدم بڑی position** → [Position Scaler](Orchestrators/PositionScaler.md)
- **sideways range خودکار** → [Grid Trader](Orchestrators/GridTrader.md)
- **account-level risk limits** → [Risk Manager](Orchestrators/RiskManager.md)
- **کئی symbols fixed weights پر** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## orchestrator SDK میں کہاں بیٹھتا ہے

Orchestrators تین تہوں والے API کے اوپر — عام Python classes جو `MT5Service` اور `MT5Sugar` چلاتی ہیں:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop، position P&L streams، فیصلے، trades
        ▼
MT5Sugar      اعلیٰ helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    کم سطح gRPC
```

ہر orchestrator **async** ہے، streaming method (زیادہ تر `stream_position_profits()`) سے positions دیکھتا ہے، اور `Ctrl+C` پر cancellation event سے gracefully بند ہوتا ہے۔ streaming model کے لیے [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) دیکھیں۔

## عام run pattern

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) connect
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) configure + run an orchestrator
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) disconnect
    await account.disconnect()

asyncio.run(main())
```

سب سے تیز آزمائش menu سے:

```bash
cd examples
python main.py              # interactive menu
python main.py trailing     # یا براہِ راست: trailing / scaler / grid / risk / rebalancer
```

## مشترک behaviour

- **Demo-safe:** ہر demo اپنی چھوٹی test positions کھولتا ہے اور exit پر **صرف انہی** کو بند کرتا ہے۔
- **Pips بمقابلہ points:** pip size symbol کے حساب سے (3/5-digit پر 1 pip = 10 points)۔
- **Dry run:** زیادہ تر orchestrators `dry_run=True` لیتے ہیں — بغیر account چھوئے ارادے log۔
- **Graceful stop:** `Ctrl+C` stream cancel کر کے pending orders/positions صاف کرتا ہے۔

---

## متعلقہ دستاویزات

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — کم سطح gRPC API۔
- [MT5Service](../MT5Service/MT5Service.Overview.md) — typed wrapper methods۔
- [MT5Sugar — Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — اعلیٰ helpers۔
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — subscriptions اور cancellation۔
- [Sync بمقابلہ Async](../All_Guides/SYNC_VS_ASYNC.md) — async patterns۔
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — اپنی strategy لکھیں۔

## فوری jump

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)