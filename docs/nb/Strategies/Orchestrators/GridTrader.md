# GridTrader-orkestrator

> Legger et nett av ventende stop-ordrer med faste pristrinn rundt gjeldende pris, og sår et nivå på nytt når ordren der utløses og lukkes — slik at gridet holder seg intakt gjennom hele kjøringen.

!!! warning "Bare demonstrasjon — ikke klar for produksjon"
    Denne orkestratoren viser strategiideen og API-kallene bak. En ekte utrulling trenger riktig posisjonsstørrelse, slippage-kontroll, logging, overvåking og omfattende testing. Kjør den bare på en **demokonto**.

→ Kilde: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Hva den gjør

Bygger et grid av ventende ordrer med fast pip-trinn over og under en sentrumspris, hver med take-profit satt til neste nivå. Når utløste ordrer lukkes på TP, legger den en ny ordre tilbake på det nivået slik at gridet fortsetter å virke — ideelt for sidelengs, oscillerende markeder.

## Slik virker det

1. Leser gjeldende pris og beregner grid-nivåer rundt den (sentrum).
2. Legger ventende ordrer — `BUY_STOP` over og `SELL_STOP` under for et hedging-grid.
3. Poller ordre-/posisjonstickets via `stream_opened_tickets()`.
4. Når et nivås ordre utløses og lukkes på TP, legger den en ny ordre tilbake på det nivået.
5. Holder strukturen i `duration_minutes`, og kansellerer deretter alle ventende ordrer ved avslutning.

### To modi

- **Hedging** (begge retninger): `BUY_STOP` over + `SELL_STOP` under — tjener på svingninger begge veier.
- **Retningsbestemt** (én vei): bare `BUY_STOP` eller bare `SELL_STOP` — følger en tydelig trend, lavere aktivitet.

## Parametere

| Parameter | Type | Standard | Betydning |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Ordreplassering, ticket-strøm, kurser. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` for point/sifre. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` eller `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Avstand mellom nivåene. |
| `levels_above` | `int` | `3` | Antall nivåer over sentrum. |
| `levels_below` | `int` | `3` | Antall nivåer under sentrum. |
| `volume_per_level` | `float` | `0.01` | Volum for hver ordre. |
| `take_profit_pips` | `float \| None` | `None` | TP-avstand (`None` → bruk `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Pollingsintervall (ms). |
| `dry_run` | `bool` | `False` | Simuler uten å legge ekte ordrer. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` kjører løkken.

## Eksempel på grid

EURUSD, sentrum 1.2000, trinn 20 pip, 3 over / 3 under (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → SENTRUM
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Når BUY på 1.2020 utløses og lukkes på TP (1.2040), legges en ny `BUY_STOP` tilbake på 1.2020.

## Kjør den

```bash
cd examples
python main.py grid          # eller: gridtrading, eller menypunkt [13]
```

## Minimal bruk

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType ligger i orkestratormodulen (13_grid_trader.py)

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

## API-metoder som brukes

- **MT5Service:** `stream_opened_tickets()` (kjerne, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Merknader

- Virker best i **sidelengs** markeder; en sterk trend én vei treffer stadig stoppene på feil side (bruk `DIRECTIONAL` da).
- Bruker `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` med `OrderSendRequest`; ventende ordrer kanselleres via `close_order()`.
- Ticket-sporing er **polling-basert** (`stream_opened_tickets()`), ikke den hendelsesbaserte `stream_trade_updates()`.
- Pen avslutning kansellerer hver ventende ordre som gridet opprettet.

## Se også

- [Strategier — Oversikt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC-strøm](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
