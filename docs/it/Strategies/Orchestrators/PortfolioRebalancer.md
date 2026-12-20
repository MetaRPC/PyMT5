# Portfolio Rebalancer Orchestrator

> Mantiene un portafoglio multi-simbolo ai suoi pesi target. Dimensiona le posizioni a partire dall'equity del conto, osserva la quota di ciascun simbolo e opera per riportare le allocazioni in linea ogni volta che si discostano oltre una soglia.

!!! warning "Solo dimostrativo — non pronto per la produzione"
    Questo orchestratore mostra l'idea della strategia e le chiamate API che vi stanno dietro. Un deployment reale necessita di un corretto dimensionamento delle posizioni, controllo dello slippage, logging, monitoraggio e test approfonditi. Eseguilo solo su un **conto demo**.

→ Sorgente: [`examples/4_orchestrators/15_portfolio_rebalancer.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/15_portfolio_rebalancer.py)

---

## Cosa fa

Mantiene un'allocazione target su diversi simboli (es. EURUSD 40% / GBPUSD 30% / USDJPY 30%). Calcola il volume corretto per ciascun target a partire dall'equity corrente, apre le posizioni e poi monitora la quota di equity di ciascun simbolo. Quando un simbolo si discosta oltre `rebalance_threshold`, opera per ripristinare i target.

## Come funziona

1. Legge l'equity del conto e calcola i volumi per simbolo dalle percentuali target.
   *(es. equity $9,600 → EURUSD 40% ≈ 0.64 lot, GBPUSD 30% ≈ 0.48 lot)*
2. Apre le posizioni del portafoglio (una per target).
3. Trasmette il P&L tramite `stream_position_profits()` e ricalcola la quota corrente di ciascun simbolo.
4. Quando la deviazione di un qualsiasi simbolo supera `rebalance_threshold`, attiva un ribilanciamento — riduce i simboli sovrappesati, aggiunge a quelli sottopesati.
5. Viene eseguito per `duration_minutes`, poi chiude all'uscita tutte le posizioni del portafoglio.

## Parametri

| Parametro | Tipo | Default | Significato |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming e quotazioni. |
| `sugar` | `MT5Sugar` | — | Info del conto, posizioni, info sui simboli, apertura/chiusura. |
| `targets` | `list[PortfolioTarget]` | — | Allocazione target (vedi sotto). |
| `rebalance_threshold` | `float` | `5.0` | Deviazione % minima che attiva un ribilanciamento. |
| `check_interval_ms` | `int` | `5000` | Ogni quanto ricontrollare l'allocazione (ms). |
| `dry_run` | `bool` | `False` | Registra i ribilanciamenti senza eseguirli. |

Campi di `PortfolioTarget`: `symbol: str`, `target_percent: float` (0–100), `direction: str` (`"BUY"` o `"SELL"`).

`await start(duration_minutes=3.0, cancellation_event=None)` esegue il loop.

## Scenario di esempio

Target EURUSD 40% / GBPUSD 30% / USDJPY 30%. Dopo i movimenti di prezzo: EURUSD si discosta al 50% (+10%), GBPUSD e USDJPY al 25% ciascuno (−5%). Ribilanciamento → riduce EURUSD, aggiunge a GBPUSD e USDJPY → di nuovo a 40/30/30.

## Esegui

```bash
cd examples
python main.py rebalancer    # oppure: portfolio, o voce di menu [15]
```

## Uso minimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# PortfolioTarget si trova nel modulo dell'orchestratore (15_portfolio_rebalancer.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    targets = [
        PortfolioTarget("EURUSD", 40.0, "BUY"),
        PortfolioTarget("GBPUSD", 30.0, "BUY"),
        PortfolioTarget("USDJPY", 30.0, "BUY"),
    ]
    orch = PortfolioRebalancerOrchestrator(
        service, sugar,
        targets=targets,
        rebalance_threshold=5.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metodi API utilizzati

- **MT5Service:** `stream_position_profits()`, `get_symbol_tick()`, `close_order()` (chiusura delle posizioni tramite `OrderCloseRequest`).
- **MT5Sugar:** `get_account_info()`, `get_open_positions()`, `buy_market()` / `sell_market()`.

## Note

- I volumi sono calcolati dall'equity e dalle percentuali target, quindi le posizioni demo possono essere piuttosto grandi (spesso 0.5–1.0 lot ciascuna); si applica un tetto di sicurezza di 5.0 lots.
- La demo è **compatibile con la DEMO**: usa una semplice stima del margine (≈ $6,000 per lot) e salta `order_check()` / `order_calc_margin()`.
- Tutte le posizioni del portafoglio vengono chiuse automaticamente al termine dell'esecuzione.

## Vedi anche

- [Strategie — Panoramica generale](../Strategies.Master.Overview.md)
- [Grid Trader](GridTrader.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
