# Grid Trading-orchestrator

> Plaatst een netwerk van pending stop-orders op vaste prijsstappen rond de huidige prijs en plaatst een niveau opnieuw zodra de order ervan triggert en sluit — zodat de grid gedurende de hele run intact blijft.

!!! warning "Alleen demonstratie — niet productieklaar"
    Deze orchestrator toont het strategie-idee en de API-aanroepen erachter. Een echte uitrol vereist correcte positiegrootte, slippage-controle, logging, monitoring en uitgebreide tests. Voer hem alleen uit op een **demo-account**.

→ Broncode: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Wat het doet

Bouwt een grid van pending orders op een vaste pip-stap boven en onder een middenprijs, elk met een take-profit op het volgende niveau. Zodra getriggerde orders op hun TP sluiten, plaatst het een nieuwe order terug op dat niveau zodat de grid blijft werken — ideaal voor zijwaartse, oscillerende markten.

## Hoe het werkt

1. Leest de huidige prijs en berekent de gridniveaus eromheen (het midden).
2. Plaatst pending orders — `BUY_STOP` boven en `SELL_STOP` onder voor een hedging-grid.
3. Pollt order-/positie-tickets via `stream_opened_tickets()`.
4. Wanneer de order van een niveau triggert en via TP sluit, plaatst het een nieuwe order terug op dat niveau.
5. Houdt de structuur gedurende `duration_minutes` in stand en annuleert bij het afsluiten alle pending orders.

### Twee modi

- **Hedging** (bidirectioneel): `BUY_STOP` boven + `SELL_STOP` onder — profiteert van oscillaties in beide richtingen.
- **Directional** (één richting): alleen `BUY_STOP` of alleen `SELL_STOP` — volgt een duidelijke trend, lagere activiteit.

## Parameters

| Parameter | Type | Standaard | Betekenis |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Orderplaatsing, ticketstream, koersen. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` voor point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` of `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Afstand tussen niveaus. |
| `levels_above` | `int` | `3` | Aantal niveaus boven het midden. |
| `levels_below` | `int` | `3` | Aantal niveaus onder het midden. |
| `volume_per_level` | `float` | `0.01` | Volume voor elke order. |
| `take_profit_pips` | `float \| None` | `None` | TP-afstand (`None` → gebruik `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Polling-interval (ms). |
| `dry_run` | `bool` | `False` | Simuleer zonder echte orders te plaatsen. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` start de lus.

## Voorbeeldgrid

EURUSD, midden 1.2000, stap 20 pips, 3 boven / 3 onder (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → MIDDEN
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Wanneer de BUY op 1.2020 triggert en op zijn TP (1.2040) sluit, wordt er een nieuwe `BUY_STOP` teruggeplaatst op 1.2020.

## Uitvoeren

```bash
cd examples
python main.py grid          # of: gridtrading, of menu-item [13]
```

## Minimaal gebruik

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType staat in de orchestrator-module (13_grid_trader.py)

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

## Gebruikte API-methoden

- **MT5Service:** `stream_opened_tickets()` (kern, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Opmerkingen

- Werkt het best in **zijwaartse** markten; een sterke trend in één richting blijft stops aan de verkeerde kant raken (gebruik dan `DIRECTIONAL`).
- Gebruikt `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` met `OrderSendRequest`; pending orders worden geannuleerd via `close_order()`.
- Het bijhouden van tickets is **polling-gebaseerd** (`stream_opened_tickets()`), niet het event-gebaseerde `stream_trade_updates()`.
- Een nette afsluiting annuleert elke pending order die de grid heeft aangemaakt.

## Zie ook

- [Strategieën — Hoofdoverzicht](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
