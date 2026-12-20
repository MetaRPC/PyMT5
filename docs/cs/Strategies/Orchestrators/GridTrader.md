# Grid Trading Orchestrator

> Rozmístí síť čekajících stop pokynů ve fixních cenových krocích kolem aktuální ceny a poté znovu osadí úroveň pokaždé, když se její pokyn spustí a uzavře — takže grid zůstává po celou dobu běhu neporušený.

!!! warning "Pouze pro demonstraci — není připraveno pro produkci"
    Tento orchestrator ukazuje myšlenku strategie a API volání, která za ní stojí. Reálné nasazení vyžaduje řádné dimenzování pozic, kontrolu slippage, logování, monitoring a rozsáhlé testování. Spouštějte jej pouze na **demo účtu**.

→ Zdroj: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Co dělá

Vytvoří grid čekajících pokynů ve fixním pipovém kroku nad a pod středovou cenou, každý s take-profitem nastaveným na následující úroveň. Jakmile se spuštěné pokyny uzavřou na svém TP, umístí na dané úrovni nový pokyn, takže grid pokračuje v práci — ideální pro postranní, oscilující trhy.

## Jak to funguje

1. Načte aktuální cenu a vypočítá kolem ní úrovně gridu (střed).
2. Umístí čekající pokyny — `BUY_STOP` nahoře a `SELL_STOP` dole pro hedgingový grid.
3. Dotazuje se na tickety pokynů/pozic přes `stream_opened_tickets()`.
4. Když se pokyn na nějaké úrovni spustí a uzavře na TP, umístí na dané úrovni nový pokyn.
5. Udržuje strukturu po dobu `duration_minutes` a poté při vypnutí zruší všechny čekající pokyny.

### Dva režimy

- **Hedging** (obousměrný): `BUY_STOP` nahoře + `SELL_STOP` dole — profituje z oscilací oběma směry.
- **Directional** (jednosměrný): pouze `BUY_STOP` nebo pouze `SELL_STOP` — sleduje jasný trend, nižší aktivita.

## Parametry

| Parametr | Typ | Výchozí | Význam |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Umisťování pokynů, stream ticketů, kotace. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` pro point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` nebo `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Vzdálenost mezi úrovněmi. |
| `levels_above` | `int` | `3` | Počet úrovní nad středem. |
| `levels_below` | `int` | `3` | Počet úrovní pod středem. |
| `volume_per_level` | `float` | `0.01` | Objem pro každý pokyn. |
| `take_profit_pips` | `float \| None` | `None` | Vzdálenost TP (`None` → použije se `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Interval dotazování (ms). |
| `dry_run` | `bool` | `False` | Simulace bez umístění reálných pokynů. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` spouští smyčku.

## Příklad gridu

EURUSD, střed 1.2000, krok 20 pips, 3 nahoře / 3 dole (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Když se BUY na 1.2020 spustí a uzavře na svém TP (1.2040), umístí se nový `BUY_STOP` zpět na 1.2020.

## Spuštění

```bash
cd examples
python main.py grid          # nebo: gridtrading, nebo položka menu [13]
```

## Minimální použití

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType se nachází v modulu orchestratoru (13_grid_trader.py)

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

## Použité API metody

- **MT5Service:** `stream_opened_tickets()` (jádro, dotazování), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Poznámky

- Funguje nejlépe na **postranních** trzích; silný jednosměrný trend bude neustále zasahovat stopy na špatné straně (v takovém případě použijte `DIRECTIONAL`).
- Používá `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` s `OrderSendRequest`; čekající pokyny se ruší přes `close_order()`.
- Sledování ticketů je **založeno na dotazování** (`stream_opened_tickets()`), nikoli na událostech `stream_trade_updates()`.
- Řízené vypnutí zruší každý čekající pokyn, který grid vytvořil.

## Viz také

- [Strategies — Master Overview](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
