# Risk Manager Orchestrator

> real-time account نگہبان: account health دیکھتا ہے اور risk limit breach پر **سب کچھ بند** — drawdown، daily loss، margin level یا position count۔

!!! warning "صرف demo — production کے لیے تیار نہیں"
    یہ orchestrator strategy کا خیال اور API calls دکھاتا ہے۔ حقیقی deployment میں مکمل risk management، error handling، logging، monitoring اور وسیع testing چاہیے۔ **صرف demo اکاؤنٹ** پر چلائیں۔

→ Source: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## کیا کرتا ہے

شروعاتی balance لیتا ہے، پھر **تمام** open positions real time میں۔ کوئی threshold cross ہو تو سب positions ایک ساتھ بند — runaway drawdown، margin calls اور overleveraging سے بچاؤ۔ دوسرے orchestrators کے برعکس account-wide نظر۔

## کیسے کام کرتا ہے

1. demo کے لیے 2 test positions (BUY + SELL، `0.01` lot)۔
2. ابتدائی balance record۔
3. `stream_position_profits()` سے تمام positions کا P&L۔
4. ~ہر 10 سیکنڈ print: drawdown، daily P&L %، margin level، position count، total P&L۔
5. **خودکار حفاظت** — کوئی limit breach → سب بند:
   - drawdown > `max_drawdown_percent`؛
   - daily loss > `max_daily_loss_percent`؛
   - margin level < `min_margin_level`؛
   - open positions > `max_positions`۔
6. ہر violation اور closure log، آخر میں risk report۔ exit پر test positions صاف۔

## Parameters

Constructor `service` اور اختیاری `RiskLimits` لیتا ہے:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

`RiskLimits` fields:

| Field | Type | Default | معنی |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | start balance سے equity اتنی گرے تو سب بند۔ |
| `max_daily_loss_percent` | `float` | `5.0` | آج کا loss اس سے زیادہ تو سب بند۔ |
| `min_margin_level` | `float` | `150.0` | margin level اس سے نیچے تو سب بند (%). |
| `max_positions` | `int` | `10` | positions اس سے زیادہ تو سب بند۔ |
| `max_risk_per_trade_percent` | `float` | `2.0` | مستقبل per-trade sizing کے لیے reserved۔ |

`await start(duration_minutes=3.0)` monitor چلاتا ہے۔ (menu entry ماڈیول کا `run_risk_manager_example()` wrapper بلاتا ہے۔)

## Example scenarios

- **Drawdown:** شروع $10,000، cap 10%۔ Equity → $8,900 (−11%) → 3 positions سب بند۔
- **Daily loss:** cap 5% ($500)۔ آج −$550 (−5.5%) → سب بند۔
- **Margin call prevention:** margin 140% < 150% → margin آزاد کرنے close۔
- **Position limit:** 12 open > 10 → سب بند۔

## چلائیں

```bash
cd examples
python main.py risk          # یا: riskmanager، یا menu [14]
```

## Minimal usage

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits orchestrator module میں (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # زیادہ room
        max_daily_loss_percent=3.0,  # سخت daily cap
        min_margin_level=200.0,      # زیادہ margin buffer
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## استعمال شدہ API methods

- **MT5Service:** `stream_position_profits()` (core)، `get_opened_orders()`، `get_account_summary()`، `close_order()` (breach پر bulk close، `OrderCloseRequest` سے)۔
- **MT5Sugar:** `buy_market()` / `sell_market()` — صرف demo helper test positions کے لیے (orchestrator خود صرف `service` لیتا ہے)۔

## Notes

- account-wide حفاظت — **ہر** open position پر (demo اپنی test trades کی cleanup کے علاوہ)۔
- thresholds ہر stream update پر، breach پر قریب فوری close۔
- اپنے runner میں کسی orchestrator کے ساتھ safety net کے طور پر جوڑ سکتے ہیں۔

## مزید دیکھیں

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)