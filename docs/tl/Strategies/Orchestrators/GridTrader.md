# Orchestrator ng Grid Trading

> Naglalagay ng network ng pending stop order sa nakapirming hakbang ng presyo sa paligid ng kasalukuyang presyo, saka muling nagtatanim ng level tuwing na-trigger at nasasara ang order nito — pinapanatiling buo ang grid sa buong run.

!!! warning "Demonstrasyon lamang — hindi pa handa sa production"
    Ipinapakita ng orchestrator na ito ang ideya ng estratehiya at ang mga API call sa likod nito. Kailangan ng tunay na deployment ang tamang position sizing, slippage control, logging, monitoring, at malawak na testing. Patakbuhin lang sa **demo account**.

→ Source: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Ano ang ginagawa nito

Gumagawa ng grid ng pending order sa nakapirming hakbang ng pip sa itaas at ibaba ng sentrong presyo, bawat isa ay may take-profit na naka-set sa susunod na level. Habang ang na-trigger na order ay nagsasara sa TP, naglalagay ito ng bagong order pabalik sa level na iyon para patuloy ang grid — mainam sa ranging at umaalog-alog na merkado.

## Paano ito gumagana

1. Binabasa ang kasalukuyang presyo at kinakalkula ang mga level ng grid sa paligid nito (ang sentro).
2. Naglalagay ng pending order — `BUY_STOP` sa itaas at `SELL_STOP` sa ibaba para sa hedging grid.
3. Nagpo-poll ng order/position ticket sa pamamagitan ng `stream_opened_tickets()`.
4. Kapag na-trigger ang order sa isang level at nasara ng TP, naglalagay ng bagong order pabalik sa level na iyon.
5. Pinapanatili ang istruktura sa loob ng `duration_minutes`, saka kinakansela ang lahat ng pending order sa shutdown.

### Dalawang mode

- **Hedging** (dalawang direksyon): `BUY_STOP` sa itaas + `SELL_STOP` sa ibaba — kumikita sa alog-alog kahit anong direksyon.
- **Directional** (isang direksyon): `BUY_STOP` lang o `SELL_STOP` lang — sumusunod sa malinaw na trend, mas mababa ang aktibidad.

## Mga parameter

| Parameter | Type | Default | Kahulugan |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Paglalagay ng order, ticket stream, quotes. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` para sa point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` o `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Distansya sa pagitan ng mga level. |
| `levels_above` | `int` | `3` | Bilang ng level sa itaas ng sentro. |
| `levels_below` | `int` | `3` | Bilang ng level sa ibaba ng sentro. |
| `volume_per_level` | `float` | `0.01` | Volume para sa bawat order. |
| `take_profit_pips` | `float \| None` | `None` | Distansya ng TP (`None` → gamitin ang `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Interval ng polling (ms). |
| `dry_run` | `bool` | `False` | I-simulate nang walang tunay na order. |

Pinapatakbo ng `await start(symbol, duration_minutes=3.0, cancellation_event=None)` ang loop.

## Halimbawa ng grid

EURUSD, sentro 1.2000, hakbang 20 pips, 3 sa itaas / 3 sa ibaba (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Kapag na-trigger ang BUY sa 1.2020 at nasara sa TP nito (1.2040), naglalagay ng bagong `BUY_STOP` pabalik sa 1.2020.

## Patakbuhin

```bash
cd examples
python main.py grid          # o: gridtrading, o menu item [13]
```

## Pinakamababang paggamit

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# Nasa orchestrator module ang GridType (13_grid_trader.py)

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

## Mga API method na ginagamit

- **MT5Service:** `stream_opened_tickets()` (pangunahin, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Mga tala

- Pinakamainam sa **ranging** na merkado; malakas na one-way trend ay patuloy na tatamaan ang stop sa maling gilid (gamitin ang `DIRECTIONAL` kapag ganoon).
- Gumagamit ng `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` kasama ang `OrderSendRequest`; kinakansela ang pending order via `close_order()`.
- **Polling-based** ang ticket tracking (`stream_opened_tickets()`), hindi ang event-based na `stream_trade_updates()`.
- Kinakansela ng graceful shutdown ang bawat pending order na ginawa ng grid.

## Tingnan din

- [Mga Estratehiya — Pangkalahatang-ideya](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)