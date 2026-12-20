# Portfolio Rebalancer Orchestrator

> multi-symbol portfolio کو target weights پر رکھتا ہے۔ account equity سے positions size، ہر symbol کا share دیکھتا ہے، اور drift threshold سے تجاوز پر targets کی طرف trade۔

!!! warning "صرف demo — production کے لیے تیار نہیں"
    یہ orchestrator strategy کا خیال اور API calls دکھاتا ہے۔ حقیقی deployment میں مناسب position sizing، slippage control، logging، monitoring اور وسیع testing چاہیے۔ **صرف demo اکاؤنٹ** پر چلائیں۔

→ Source: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## کیا کرتا ہے

کئی symbols پر target allocation برقرار (مثلاً EURUSD 40% / GBPUSD 30% / USDJPY 30%)۔ موجودہ equity سے ہر target کا volume، positions کھولتا ہے، پھر ہر symbol کا equity share monitor۔ `rebalance_threshold` سے deviation بڑھے تو targets restore کرنے trade۔

## کیسے کام کرتا ہے

1. equity پڑھ کر target percentages سے per-symbol volumes۔
   *(مثلاً equity $9,600 → EURUSD 40% ≈ 0.64 lot، GBPUSD 30% ≈ 0.48 lot)*
2. portfolio positions کھولتا ہے (فی target ایک)۔
3. `stream_position_profits()` سے P&L اور ہر symbol کا موجودہ share دوبارہ۔
4. کوئی symbol `rebalance_threshold` سے زیادہ ہٹے → rebalance — overweight کم، underweight بڑھائیں۔
5. `duration_minutes` چلتا ہے، exit پر تمام portfolio positions بند۔

## Parameters

| Parameter | Type | Default | معنی |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming اور quotes۔ |
| `sugar` | `MT5Sugar` | — | Account info، positions، symbol info، open/close۔ |
| `targets` | `list[PortfolioTarget]` | — | Target allocation (نیچے)۔ |
| `rebalance_threshold` | `float` | `5.0` | rebalance trigger کم از کم deviation %۔ |
| `check_interval_ms` | `int` | `5000` | allocation دوبارہ check کی تعدد (ms)۔ |
| `dry_run` | `bool` | `False` | execute بغیر rebalance log۔ |

`PortfolioTarget` fields: `symbol: str`، `target_percent: float` (0–100)، `direction: str` (`"BUY"` یا `"SELL"`)۔

`await start(duration_minutes=3.0, cancellation_event=None)` loop چلاتا ہے۔

## Example scenario

Target EURUSD 40% / GBPUSD 30% / USDJPY 30%۔ قیمتیں بدلیں: EURUSD 50% (+10%)، GBPUSD اور USDJPY ہر ایک 25% (−5%)۔ Rebalance → EURUSD کم، GBPUSD اور USDJPY بڑھائیں → 40/30/30۔

## چلائیں

```bash
cd examples
python main.py rebalancer    # یا: portfolio، یا menu [15]
```

## Minimal usage

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget orchestrator module میں (15_portfolio_rebalancer.py)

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

## استعمال شدہ API methods

- **MT5Service:** `stream_position_profits()`، `get_symbol_tick()`، `close_order()` (`OrderCloseRequest` سے positions بند)۔
- **MT5Sugar:** `get_account_info()`، `get_open_positions()`، `buy_market()` / `sell_market()`۔

## Notes

- Volumes equity اور target % سے، demo positions کافی بڑی (اکثر 0.5–1.0 lot فی)؛ safety cap 5.0 lots۔
- Demo **DEMO-compatible**: سادہ margin estimate (≈ $6,000 فی lot) اور `order_check()` / `order_calc_margin()` skip۔
- run ختم پر تمام portfolio positions خود بند۔

## مزید دیکھیں

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)