# Position Scaler Orchestrator

> predefined price levels پر existing position میں volume بڑھاتا ہے — فاتح میں **pyramiding** یا ہارنے والے میں **averaging** — سخت total-volume cap کے ساتھ۔

!!! warning "صرف demo — production کے لیے تیار نہیں"
    یہ orchestrator strategy کا خیال اور API calls دکھاتا ہے۔ حقیقی deployment میں مناسب position sizing، slippage control، logging، monitoring اور وسیع testing چاہیے۔ **صرف demo اکاؤنٹ** پر چلائیں۔

→ Source: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## کیا کرتا ہے

ایک base position کو steps میں scale کرتا ہے۔ ہر bar جس configured level پر پہنچے، volume کا ایک حصہ add اور level fired mark (اسی level پر دوبارہ نہیں)۔ total exposure ہمیشہ `max_total_volume` تک clamp۔

## کیسے کام کرتا ہے

1. base position (نہ ہو تو test کھولتا ہے) اور `stream_position_profits()` سے P&L۔
2. ہر update پر `scale_levels_pips` کے مقابلے profit/loss pips میں۔
3. level پہنچے تو `scale_volume_percent` of base add — جب تک total `max_total_volume` اور margin اجازت۔
4. ہر level **ایک بار**۔ live progress bar اور status total volume اور scale count۔

### دو modes

- **Pyramiding** (trend-following): **منافع** والی positions پر `+30/+60/+90` pips۔ کم risk، حقیقی trend چاہیے۔
- **Averaging** (mean-reversion): **ہار** والی positions پر `−30/−60/−90` pips۔ زیادہ risk — سخت limits۔

## Parameters

| Parameter | Type | Default | معنی |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming، quotes، account summary۔ |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`، margin & symbol helpers، `close_position`۔ |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` یا `AVERAGING`۔ |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | volume add کے pip levels۔ |
| `scale_volume_percent` | `float` | `50.0` | base volume کا % فی level۔ |
| `max_total_volume` | `float` | `0.50` | combined volume پر سخت cap (lots)۔ |
| `update_interval_ms` | `int` | `1000` | Position stream interval (ms)۔ |
| `dry_run` | `bool` | `False` | execute بغیر simulate adds۔ |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)`۔ `base_ticket` نہ ہو تو demo اپنی test positions کھولتا ہے۔

## Example scenario (pyramiding)

BUY EURUSD @ 1.2000، base `0.10`، levels `+30/+60/+90`، فی level 50% (`0.05`) add، cap `0.30`:

- قیمت → 1.2030 (+30p) → add 0.05 → total 0.15
- قیمت → 1.2060 (+60p) → add 0.05 → total 0.20
- قیمت → 1.2090 (+90p) → add 0.05 → total 0.25

## چلائیں

```bash
cd examples
python main.py scaler        # یا: positionscaler، یا menu [12]
```

## Minimal usage

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType orchestrator module میں (12_position_scaler.py)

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

## استعمال شدہ API methods

- **MT5Service:** `stream_position_profits()` (core)، `get_opened_orders()`، `get_symbol_tick()`، `get_account_summary()`۔
- **MT5Sugar:** `buy_market()` / `sell_market()`، `calculate_required_margin()`، `get_account_info()`، `get_symbol_info()`، `close_position()`۔

## Notes

- ہمیشہ `max_total_volume`، add سے پہلے free margin check۔
- **Averaging** losers میں add — زیادہ risk؛ `max_total_volume` تنگ رکھیں۔
- Demo 2 چھوٹی test positions، پہلی base دوسری backup، exit پر **صرف اپنی** test positions close۔

## مزید دیکھیں

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)