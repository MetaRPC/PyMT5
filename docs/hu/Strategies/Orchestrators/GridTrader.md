# Grid Trading Orchestrator

> Pending stop megbízások hálózatát helyezi el rögzített árlépésekben a jelenlegi ár körül, majd újratölti a szintet, amikor a megbízás triggerelődik és záródik — így a rács a teljes futás alatt megmarad.

!!! warning "Csak demonstráció — nem production kész"
    Ez az orchestrátor a stratégia ötletét és a mögöttes API-hívásokat mutatja. Valódi deploymenthez kell megfelelő pozícióméretezés, slippage-kontroll, naplózás, monitoring és alapos tesztelés. **Csak demo számlán** futtasd.

→ Forrás: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Mit csinál

Pending megbízások rácsát építi rögzített pip lépéssel a középpont ár fölött és alatt, mindegyik take-profittal a következő szintre. Amikor a triggerelt megbízások TP-n záródnak, friss megbízást helyez vissza arra a szintre — ideális oldalazó, oszcilláló piacokra.

## Hogyan működik

1. Beolvassa a jelenlegi árat, és rácsszinteket számol körülötte (középpont).
2. Pending megbízásokat helyez — `BUY_STOP` fölött és `SELL_STOP` alatt hedging rácshoz.
3. Megbízás/pozíció ticketeket pollol `stream_opened_tickets()`-szel.
4. Ha egy szint megbízása triggerelődik és TP-n záródik, új megbízást helyez vissza arra a szintre.
5. A struktúrát `duration_minutes` ideig tartja, majd leálláskor minden pending megbízást töröl.

### Két mód

- **Hedging** (kétirányú): `BUY_STOP` fölött + `SELL_STOP` alatt — mindkét irányú oszcillációból profitál.
- **Directional** (egyirányú): csak `BUY_STOP` vagy csak `SELL_STOP` — egyértelmű trendet követ, kevesebb aktivitás.

## Paraméterek

| Paraméter | Típus | Alapérték | Jelentés |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Megbízás helyezés, ticket stream, quote-ok. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` point/digitshez. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` vagy `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Távolság a szintek között. |
| `levels_above` | `int` | `3` | Szintek száma a középpont fölött. |
| `levels_below` | `int` | `3` | Szintek száma a középpont alatt. |
| `volume_per_level` | `float` | `0.01` | Volumen megbízásonként. |
| `take_profit_pips` | `float \| None` | `None` | TP távolság (`None` → `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Polling intervallum (ms). |
| `dry_run` | `bool` | `False` | Szimuláció valódi megbízások nélkül. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` futtatja a loopot.

## Példa rács

EURUSD, középpont 1.2000, lépés 20 pip, 3 fölött / 3 alatt (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Amikor a BUY 1.2020-nál triggerelődik és TP-n (1.2040) záródik, új `BUY_STOP` kerül vissza 1.2020-ra.

## Futtatás

```bash
cd examples
python main.py grid          # vagy: gridtrading, vagy menüpont [13]
```

## Minimális használat

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType az orchestrátor modulban van (13_grid_trader.py)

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

## Használt API-metódusok

- **MT5Service:** `stream_opened_tickets()` (mag, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Megjegyzések

- Legjobban **oldalazó** piacokon működik; erős egyirányú trend folyamatosan a rossz oldali stopokat üti (akkor `DIRECTIONAL`).
- `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` + `OrderSendRequest`; a pending megbízások `close_order()`-rel törlődnek.
- A ticket követés **polling alapú** (`stream_opened_tickets()`), nem eseményalapú `stream_trade_updates()`.
- Graceful leálláskor minden, a rács által létrehozott pending megbízás törlődik.

## Lásd még

- [Strategies — áttekintés](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
