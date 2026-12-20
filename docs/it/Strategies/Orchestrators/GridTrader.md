# Grid Trading Orchestrator

> Posiziona una rete di ordini stop pendenti a step di prezzo fissi attorno al prezzo corrente, poi ricrea un livello ogni volta che il suo ordine scatta e si chiude — mantenendo la griglia intatta per tutta l'esecuzione.

!!! warning "Solo dimostrativo — non pronto per la produzione"
    Questo orchestratore mostra l'idea della strategia e le chiamate API che vi stanno dietro. Un deployment reale necessita di un corretto dimensionamento delle posizioni, controllo dello slippage, logging, monitoraggio e test approfonditi. Eseguilo solo su un **conto demo**.

→ Sorgente: [`examples/4_orchestrators/13_grid_trader.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/13_grid_trader.py)

---

## Cosa fa

Costruisce una griglia di ordini pendenti a uno step di pips fisso sopra e sotto un prezzo centrale, ciascuno con un take-profit impostato al livello successivo. Man mano che gli ordini scattati si chiudono al loro TP, ripiazza un nuovo ordine a quel livello così la griglia continua a funzionare — ideale per mercati laterali e oscillanti.

## Come funziona

1. Legge il prezzo corrente e calcola i livelli della griglia attorno a esso (il centro).
2. Posiziona ordini pendenti — `BUY_STOP` sopra e `SELL_STOP` sotto per una griglia di hedging.
3. Esegue il polling dei ticket di ordini/posizioni tramite `stream_opened_tickets()`.
4. Quando l'ordine di un livello scatta e si chiude per TP, piazza un nuovo ordine a quel livello.
5. Mantiene la struttura per `duration_minutes`, poi annulla tutti gli ordini pendenti allo spegnimento.

### Due modalità

- **Hedging** (bidirezionale): `BUY_STOP` sopra + `SELL_STOP` sotto — profitta dalle oscillazioni in entrambe le direzioni.
- **Direzionale** (unidirezionale): solo `BUY_STOP` oppure solo `SELL_STOP` — segue un trend netto, attività inferiore.

## Parametri

| Parametro | Tipo | Default | Significato |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Inserimento degli ordini, stream dei ticket, quotazioni. |
| `sugar` | `MT5Sugar` | — | `get_symbol_info()` per point/digits. |
| `grid_type` | `GridType` | `HEDGING` | `HEDGING` o `DIRECTIONAL`. |
| `grid_step_pips` | `float` | `20.0` | Distanza tra i livelli. |
| `levels_above` | `int` | `3` | Numero di livelli sopra il centro. |
| `levels_below` | `int` | `3` | Numero di livelli sotto il centro. |
| `volume_per_level` | `float` | `0.01` | Volume per ciascun ordine. |
| `take_profit_pips` | `float \| None` | `None` | Distanza del TP (`None` → usa `grid_step_pips`). |
| `update_interval_ms` | `int` | `1000` | Intervallo di polling (ms). |
| `dry_run` | `bool` | `False` | Simula senza piazzare ordini reali. |

`await start(symbol, duration_minutes=3.0, cancellation_event=None)` esegue il loop.

## Griglia di esempio

EURUSD, centro 1.2000, step 20 pips, 3 sopra / 3 sotto (hedging):

```
1.2060 → BUY_STOP  (TP 1.2080)
1.2040 → BUY_STOP  (TP 1.2060)
1.2020 → BUY_STOP  (TP 1.2040)
1.2000 → CENTER
1.1980 → SELL_STOP (TP 1.1960)
1.1960 → SELL_STOP (TP 1.1940)
1.1940 → SELL_STOP (TP 1.1920)
```

Quando il BUY a 1.2020 scatta e si chiude al suo TP (1.2040), un nuovo `BUY_STOP` viene ripiazzato a 1.2020.

## Esegui

```bash
cd examples
python main.py grid          # oppure: gridtrading, o voce di menu [13]
```

## Uso minimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# GridType si trova nel modulo dell'orchestratore (13_grid_trader.py)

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

## Metodi API utilizzati

- **MT5Service:** `stream_opened_tickets()` (core, polling), `place_order()`, `close_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `get_symbol_info()`, `get_balance()`, `get_price_info()`.

## Note

- Funziona meglio nei mercati **laterali**; un trend unidirezionale forte continuerà a colpire gli stop dal lato sbagliato (usa allora `DIRECTIONAL`).
- Usa `TMT5_ORDER_TYPE_BUY_STOP` / `TMT5_ORDER_TYPE_SELL_STOP` con `OrderSendRequest`; gli ordini pendenti vengono annullati tramite `close_order()`.
- Il tracciamento dei ticket è **basato sul polling** (`stream_opened_tickets()`), non sull'event-based `stream_trade_updates()`.
- L'arresto pulito annulla ogni ordine pendente creato dalla griglia.

## Vedi anche

- [Strategie — Panoramica generale](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Portfolio Rebalancer](PortfolioRebalancer.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md)
