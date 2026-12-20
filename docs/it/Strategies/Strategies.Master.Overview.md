# Strategie — Panoramica generale

> Una pagina per orientarsi rapidamente: quali orchestratori sono inclusi nel PyMT5 SDK, come sceglierne uno, come eseguirlo e i link a ogni specifica di strategia.

---

!!! warning "Solo a scopo didattico e dimostrativo"
    Ogni orchestratore qui presente è un **esempio dimostrativo** che illustra l'API di PyMT5 e funge da template per costruire le tue strategie. **Non** sono sistemi di trading pronti per la produzione: l'analisi di mercato è semplificata, i controlli del rischio sono minimi e la logica di esecuzione è elementare (nessuna gestione dello slippage, nessun rilevamento di condizioni avverse).

    **Usa solo conti demo.** Prima di qualsiasi operatività live: comprendi ogni riga, esegui backtest, fai forward-test su demo per molto tempo, aggiungi una gestione del rischio reale e aggiungi monitoraggio/alerting. Il trading comporta un rischio sostanziale di perdita; sei responsabile delle tue decisioni.

---

## Gli orchestratori

Tutti e cinque si trovano in [`examples/4_orchestrators/`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators) e si eseguono dal menu interattivo (`examples/main.py`).

| # | Strategia | Cosa fa | Ideale per | Esecuzione |
| --- | --- | --- | --- | --- |
| 11 | **[Trailing Stop](Orchestrators/TrailingStop.md)** | Fa seguire lo stop-loss a un trade vincente; chiude automaticamente i trade in stallo/in perdita. | Lasciar correre il profitto in sicurezza | `python main.py trailing` |
| 12 | **[Position Scaler](Orchestrators/PositionScaler.md)** | Aggiunge volume a livelli — piramidando o mediando — sotto un tetto di volume. | Aumentare la posizione su un movimento | `python main.py scaler` |
| 13 | **[Grid Trader](Orchestrators/GridTrader.md)** | Griglia di ordini pendenti che ricrea i livelli man mano che vengono eseguiti. | Mercati laterali / oscillanti | `python main.py grid` |
| 14 | **[Risk Manager](Orchestrators/RiskManager.md)** | Guardiano a livello di conto; chiude tutto quando un limite viene superato. | Proteggere il conto | `python main.py risk` |
| 15 | **[Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)** | Mantiene le allocazioni multi-simbolo ai pesi target. | Portafogli multi-simbolo | `python main.py rebalancer` |

## Scegline uno in base all'obiettivo

- **Proteggere un trade vincente aperto** → [Trailing Stop](Orchestrators/TrailingStop.md)
- **Costruire una posizione più grande passo dopo passo** → [Position Scaler](Orchestrators/PositionScaler.md)
- **Operare automaticamente in un range laterale** → [Grid Trader](Orchestrators/GridTrader.md)
- **Applicare limiti di rischio a livello di conto** → [Risk Manager](Orchestrators/RiskManager.md)
- **Mantenere diversi simboli a pesi fissi** → [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)

---

## Come un orchestratore si inserisce nell'SDK

Gli orchestratori si collocano sopra l'API a tre livelli — sono semplici classi Python che pilotano `MT5Service` e `MT5Sugar`:

```
ORCHESTRATORS  (examples/4_orchestrators/)
  Trailing Stop · Position Scaler · Grid Trader · Risk Manager · Portfolio Rebalancer
        │  async loop, streams position P&L, decides, trades
        ▼
MT5Sugar      high-level helpers  (buy_market, close_position, get_symbol_info, …)
        ▼
MT5Service    typed facade        (stream_position_profits, modify_order, place_order, …)
        ▼
MT5Account    low-level gRPC
```

Ogni orchestratore è **asincrono**, monitora le posizioni tramite un metodo di streaming (per lo più `stream_position_profits()`) e si arresta in modo pulito con `Ctrl+C` tramite un evento di cancellazione. Vedi [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) per il modello di streaming.

## Schema di esecuzione comune

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    # 1) connetti
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    # 2) configura + esegui un orchestratore
    orch = TrailingStopOrchestrator(service, sugar, trail_distance_pips=20.0)
    await orch.start(duration_minutes=3.0)

    # 3) disconnetti
    await account.disconnect()

asyncio.run(main())
```

Il modo più rapido per provarne uno qualsiasi è il menu:

```bash
cd examples
python main.py              # menu interattivo
python main.py trailing     # oppure eseguine uno direttamente: trailing / scaler / grid / risk / rebalancer
```

## Comportamento condiviso

- **Sicuro per la demo:** ogni demo apre le proprie piccole posizioni di test e chiude **solo quelle** all'uscita.
- **Pip vs point:** la dimensione del pip è derivata per ogni simbolo (sui simboli a 3/5 cifre 1 pip = 10 points).
- **Dry run:** la maggior parte degli orchestratori accetta `dry_run=True` per registrare i trade previsti senza toccare il conto.
- **Arresto pulito:** `Ctrl+C` annulla lo stream e ripulisce ordini/posizioni pendenti.

---

## Documentazione correlata

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — API gRPC di basso livello.
- [MT5Service](../MT5Service/MT5Service.Overview.md) — metodi wrapper tipizzati.
- [MT5Sugar — Master Overview](../MT5Sugar/MT5Sugar.Master.Overview.md) — helper di alto livello.
- [gRPC Streaming](../All_Guides/GRPC_STREAM_MANAGEMENT.md) — sottoscrizioni e cancellazione.
- [Sync vs Async](../All_Guides/SYNC_VS_ASYNC.md) — pattern asincroni.
- [UserCode Sandbox](../All_Guides/USERCODE_SANDBOX_GUIDE.md) — scrivi la tua strategia.

## Salto rapido

- [Trailing Stop](Orchestrators/TrailingStop.md)
- [Position Scaler](Orchestrators/PositionScaler.md)
- [Grid Trader](Orchestrators/GridTrader.md)
- [Risk Manager](Orchestrators/RiskManager.md)
- [Portfolio Rebalancer](Orchestrators/PortfolioRebalancer.md)
