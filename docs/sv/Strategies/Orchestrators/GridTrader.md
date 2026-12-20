# Grid Trading Orchestrator

> Placerar ett nätverk av pending stop orders vid fasta prissteg runt det aktuella priset och återfyller sedan en nivå så fort dess order utlöses och stängs — vilket håller rutnätet intakt under hela körningen.

!!! warning "Endast demonstration — inte produktionsfärdig"
    Denna orkestrerare visar strategiidén och API-anropen bakom den. En verklig driftsättning behöver korrekt positionsstorlek, slippage-kontroll, loggning, övervakning och omfattande testning. Kör den endast på ett **demokonto**.

→ Källa: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Vad den gör

Bygger ett rutnät av pending orders vid ett fast pip-steg över och under ett centerpris, var och en med en take-profit satt till nästa nivå. När utlösta order stängs vid sin TP placerar den en ny order tillbaka på den nivån så att rutnätet fortsätter att arbeta — perfekt för sidledes, oscillerande marknader.

## Hur den fungerar

1. Läser det aktuella priset och beräknar rutnätsnivåer runt det (centret).
2. Placerar pending orders — `BUY_STOP` ovanför och `SELL_STOP` nedanför för ett hedging-rutnät.
3. Pollar order-/positions-tickets via `stream_opened_tickets()`.
4. När en nivås order utlöses och stängs via TP placerar den en ny order tillbaka på den nivån.
5. Upprätthåller strukturen i `duration_minutes` och avbryter sedan alla pending orders vid avstängning.

### Två lägen

- **Hedging** (dubbelriktad): `BUY_STOP` ovanför + `SELL_STOP` nedanför — tjänar på oscillationer åt båda hållen.
- **Directional** (enkelriktad): endast `BUY_STOP` eller endast `SELL_STOP` — följer en tydlig trend, lägre aktivitet.

## Parametrar

| Parameter | Typ | Standard | Betydelse |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Orderläggning, ticket-ström, noteringar. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` för point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` eller `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Avstånd mellan nivåer. |
| `levels_above` | `int` | `3` | Antal nivåer ovanför centret. |
| `levels_below` | `int` | `3` | Antal nivåer nedanför centret. |
| `volume_per_level` | `float` | `0.01` | Volym för varje order. |
| `take_profit_pips` | `float \| None` | `None` | TP-avstånd (`None` → använd `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Pollningsintervall (ms). |
| `dry_run` | `bool` | `False` | Simulera utan att placera riktiga order. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` kör loopen.

## Exempelrutnät

EURUSD, center 1.2000, steg 20 pips, 3 ovanför / 3 nedanför (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

När BUY vid 1.2020 utlöses och stängs vid sin TP (1.2040) placeras en ny `BUY_STOP` tillbaka vid 1.2020.

## Kör den

```bash
cd examples
python main.py grid          # eller: gridtrading, eller menyval [13]
```

## Minimal användning

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType finns i orkestrerarmodulen (13_grid_trader.py)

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

## API-metoder som används

- **MT5Service:** `stream_opened_tickets()` (kärna, pollning), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Noteringar

- Fungerar bäst på **sidledes** marknader; en stark enkelriktad trend kommer att träffa stoppar på fel sida (använd `DIRECTIONAL` då).
- Använder `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` med `OrderSendRequest`; pending orders avbryts via `close_order()`.
- Ticket-spårning är **pollningsbaserad** (`stream_opened_tickets()`), inte den eventbaserade `stream_trade_updates()`.
- Elegant avstängning avbryter varje pending order som rutnätet skapade.

## Se även

- [Strategier — huvudöversikt](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC-strömning](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
