# Grid Trading Orchestrator

> موجودہ قیمت کے اردگرد fixed price steps پر pending stop orders کا جال، پھر جب order trigger ہو اور close ہو تو level دوبارہ seed — پورے run میں grid برقرار۔

!!! warning "صرف demo — production کے لیے تیار نہیں"
    یہ orchestrator strategy کا خیال اور API calls دکھاتا ہے۔ حقیقی deployment میں مناسب position sizing، slippage control، logging، monitoring اور وسیع testing چاہیے۔ **صرف demo اکاؤنٹ** پر چلائیں۔

→ Source: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## کیا کرتا ہے

center قیمت کے اوپر اور نیچے fixed pip step پر pending orders کا grid، ہر ایک کا TP اگلے level پر۔ trigger ہونے والی orders TP پر close ہونے پر وہ level دوبارہ order — ranging، oscillating markets کے لیے۔

## کیسے کام کرتا ہے

1. موجودہ قیمت پڑھ کر center کے اردگرد levels۔
2. pending orders — hedging grid کے لیے اوپر `BUY_STOP` اور نیچے `SELL_STOP`۔
3. `stream_opened_tickets()` سے order/position tickets poll۔
4. level کی order trigger + TP close → اس level پر نیا order۔
5. `duration_minutes` structure برقرار، shutdown پر تمام pending cancel۔

### دو modes

- **Hedging** (دو طرفہ): اوپر `BUY_STOP` + نیچے `SELL_STOP` — دونوں سمت oscillations سے منافع۔
- **Directional** (یک طرفہ): صرف `BUY_STOP` یا `SELL_STOP` — واضح trend، کم activity۔

## Parameters

| Parameter | Type | Default | معنی |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Order placement، ticket stream، quotes۔ |
| `sugar` | `MT5Sugar` | — | point/digits کے لیے `get_symbol_info()`۔ |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` یا `DIRECTIONAL`۔ |
| `grid_step_pips` | `float` | `20.0` | levels کے درمیان فاصلہ۔ |
| `levels_above` | `int` | `3` | center کے اوپر levels۔ |
| `levels_below` | `int` | `3` | center کے نیچے levels۔ |
| `volume_per_level` | `float` | `0.01` | ہر order کا volume۔ |
| `take_profit_pips` | `float \| None` | `None` | TP فاصلہ (`None` → `grid_step_pips`)۔ |
| `update_interval_ms` | `int` | `1000` | Polling interval (ms)۔ |
| `dry_run` | `bool` | `False` | حقیقی orders کے بغیر simulate۔ |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` loop چلاتا ہے۔

## Example grid

EURUSD، center 1.2000، step 20 pips، اوپر/نیچے 3 (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

1.2020 پر BUY trigger، TP 1.2040 پر close → نیا `BUY_STOP` واپس 1.2020 پر۔

## چلائیں

```bash
cd examples
python main.py grid          # یا: gridtrading، یا menu [13]
```

## Minimal usage

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType orchestrator module میں (13_grid_trader.py)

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

## استعمال شدہ API methods

- **MT5Service:** `stream_opened_tickets()` (core، polling)، `place_order()`، `close_order()`، `get_symbol_tick()`۔
- **MT5Sugar:** `get_symbol_info()`، `get_balance()`، `get_price_info()`۔

## Notes

- **Ranging** markets میں بہترین؛ ایک طرفہ trend غلط طرف stops (پھر `DIRECTIONAL`)۔
- `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` اور `OrderSendRequest`؛ pending `close_order()` سے cancel۔
- Ticket tracking **polling** (`stream_opened_tickets()`)، event-based `stream_trade_updates()` نہیں۔
- Graceful shutdown grid کی ہر pending cancel۔

## مزید دیکھیں

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)