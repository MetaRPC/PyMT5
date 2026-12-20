# Trailing Stop Orchestrator

> خودکار trailing stop-loss انتظام اور smart auto-close۔ test positions کھولتا ہے، real time میں دیکھتا ہے، اور منافع lock کرنے کے لیے stop-loss قیمت کے قریب لاتا ہے — ساتھ ہی رکے ہوئے یا ہارنے والے positions کاٹتا ہے۔

!!! warning "صرف demo — production کے لیے تیار نہیں"
    یہ orchestrator strategy کا خیال اور اس کے پیچھے API calls دکھاتا ہے۔ حقیقی deployment میں مناسب position sizing، slippage control، logging، monitoring اور وسیع testing چاہیے۔ **صرف demo اکاؤنٹ** پر چلائیں۔

→ Source: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## کیا کرتا ہے

منافع والی position کے پیچھے protective stop-loss trail رکھتا ہے تاکہ قیمت الٹے موڑ پر آپ زیادہ تر gain واپس نہ دے دیں۔ دو safety exits بھی: سخت loss cap، اور «وقت پر نہ چلی» timeout۔

یہ **صرف اپنی کھولی ہوئی** positions (ticket سے track) manage کرتا ہے، باقی account untouched۔

## کیسے کام کرتا ہے

1. خودکار 2 test positions (BUY + SELL، ہر ایک `0.01` lot)۔
2. `stream_position_profits()` سے ہر سیکنڈ live P&L۔
3. **Auto-close checks** (ہر update):
   - loss `max_loss_pips` سے زیادہ → فوراً close؛
   - `max_wait_minutes` میں profit `activation_profit_pips` تک نہ پہنچے → close۔
4. **Trailing activation** (profit ≥ `activation_profit_pips`):
   - stop قیمت کے پیچھے `trail_distance_pips` پر follow؛
   - stop صرف favorable سمت میں (کبھی ڈھیلا نہیں)۔
5. ہر 30 سیکنڈ detailed status اور countdown۔
6. `duration_minutes` چلتا ہے، آخر میں total P&L summary۔

## Parameters

| Parameter | Type | Default | معنی |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | streaming، quotes اور `modify_order` کے لیے typed facade۔ |
| `sugar` | `MT5Sugar` | — | اعلیٰ helpers (`buy_market`, `close_position`, `get_symbol_info`)۔ |
| `trail_distance_pips` | `float` | `20.0` | trailing فعال ہونے پر قیمت اور stop کے درمیان فاصلہ۔ |
| `activation_profit_pips` | `float` | `30.0` | trailing شروع ہونے سے پہلے کم از کم منافع۔ |
| `update_interval_ms` | `int` | `1000` | position stream report کی تعدد (ms)۔ |
| `symbols` | `list \| None` | `None` | ان symbols تک محدود (`None` = سب)۔ |
| `dry_run` | `bool` | `False` | orders بدلے بغیر ارادے log۔ |
| `max_wait_minutes` | `float` | `2.0` | اگر اس وقت میں trailing activate نہ ہو تو auto-close۔ |
| `max_loss_pips` | `float` | `50.0` | loss اس سے بڑھے تو auto-close۔ |
| `managed_tickets` | `list \| None` | `None` | صرف یہ tickets (`None` = ہر position)۔ |

`await start(duration_minutes=3.0, cancellation_event=None)` loop چلاتا ہے۔

## Example scenario

BUY EURUSD @ 1.2000 — trail 20 pips، activation 30 pips، max loss 50 pips، max wait 2 min۔

- **منافع:** قیمت → 1.2040 (+40p) trailing on، SL 1.2020۔ قیمت → 1.2060 (+60p)، SL → 1.2040۔ الٹاؤ → 1.2038 → SL 1.2040 trigger = **+40 pips locked**۔
- **Activation نہیں:** ±10p 2 منٹ (کبھی +30p نہیں) → تقریباً break-even close۔
- **بڑا نقصان:** 1.1950 (−50p) → loss cap پر close۔

## چلائیں

```bash
cd examples
python main.py trailing      # یا: trailingstop، یا menu [11]
```

## Minimal usage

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

## استعمال شدہ API methods

- **MT5Service:** `stream_position_profits()` (core)، `get_opened_orders()`، `modify_order()`، `get_symbol_tick()`۔
- **MT5Sugar:** `buy_market()`، `sell_market()`، `close_position()`، `get_symbol_info()`۔

## Notes

- Stop **صرف** favorable سمت میں — منافع lock، risk نہیں بڑھاتا۔
- Pip size symbol-wise: 3/5-digit پر 1 pip = 10 points۔
- Streaming (1 s) کم latency؛ `Ctrl+C` cancellation event سے graceful shutdown۔
- `dry_run=True` ہر modify/close log بغیر account چھوئے۔

## مزید دیکھیں

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)