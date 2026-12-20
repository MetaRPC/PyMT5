# Grid Trading Orchestrator

> Placerer et netværk af afventende stop-ordrer ved faste pristrin omkring den aktuelle kurs og genudsår derefter et niveau, hver gang dets ordre udløses og lukkes — så grid'et forbliver intakt gennem hele kørslen.

!!! warning "Kun til demonstration — ikke produktionsklar"
    Denne orchestrator viser strategiens idé og de API-kald, der ligger bag. En reel idriftsættelse kræver korrekt positionsstørrelse, slippage-kontrol, logning, overvågning og omfattende test. Kør den kun på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Hvad den gør

Bygger et grid af afventende ordrer med et fast pip-trin over og under en centerkurs, hver med en take-profit sat til det næste niveau. Efterhånden som udløste ordrer lukker ved deres TP, placerer den en frisk ordre tilbage på det niveau, så grid'et bliver ved med at arbejde — ideelt til sidelæns, oscillerende markeder.

## Hvordan den virker

1. Læser den aktuelle kurs og beregner grid-niveauer omkring den (centeret).
2. Placerer afventende ordrer — `BUY_STOP` over og `SELL_STOP` under for et hedging-grid.
3. Poller ordre-/positions-ticket via `stream_opened_tickets()`.
4. Når et niveaus ordre udløses og lukker ved TP, placeres en ny ordre tilbage på det niveau.
5. Vedligeholder strukturen i `duration_minutes` og annullerer derefter alle afventende ordrer ved nedlukning.

### To tilstande

- **Hedging** (tovejs): `BUY_STOP` over + `SELL_STOP` under — tjener på oscillationer begge veje.
- **Directional** (envejs): kun `BUY_STOP` eller kun `SELL_STOP` — følger en klar trend, lavere aktivitet.

## Parametre

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Ordreplacering, ticket-stream, kurser. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` for point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` eller `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Afstand mellem niveauer. |
| `levels_above` | `int` | `3` | Antal niveauer over centeret. |
| `levels_below` | `int` | `3` | Antal niveauer under centeret. |
| `volume_per_level` | `float` | `0.01` | Volumen for hver ordre. |
| `take_profit_pips` | `float \| None` | `None` | TP-afstand (`None` → brug `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Polling-interval (ms). |
| `dry_run` | `bool` | `False` | Simulér uden at placere rigtige ordrer. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` kører løkken.

## Eksempel på grid

EURUSD, center 1.2000, trin 20 pips, 3 over / 3 under (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Når BUY på 1.2020 udløses og lukker ved sin TP (1.2040), placeres en ny `BUY_STOP` tilbage på 1.2020.

## Kør den

```bash
cd examples
python main.py grid          # eller: gridtrading, eller menupunkt [13]
```

## Minimal brug

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType bor i orchestrator-modulet (13_grid_trader.py)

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

## Anvendte API-metoder

- **MT5Service:** `stream_opened_tickets()` (kerne, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Noter

- Virker bedst i **sidelæns** markeder; en stærk envejstrend bliver ved med at ramme stops på den forkerte side (brug så `DIRECTIONAL`).
- Bruger `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` med `OrderSendRequest`; afventende ordrer annulleres via `close_order()`.
- Ticket-sporing er **polling-baseret** (`stream_opened_tickets()`), ikke den event-baserede `stream_trade_updates()`.
- En nænsom nedlukning annullerer hver afventende ordre, som grid'et har oprettet.

## Se også

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
