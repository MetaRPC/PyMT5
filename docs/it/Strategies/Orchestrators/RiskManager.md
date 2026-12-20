# Risk Manager Orchestrator

> Un guardiano del conto in tempo reale: osserva la salute del conto e **chiude tutto** nel momento in cui un qualsiasi limite di rischio viene superato — drawdown, perdita giornaliera, margin level o numero di posizioni.

!!! warning "Solo dimostrativo — non pronto per la produzione"
    Questo orchestratore mostra l'idea della strategia e le chiamate API che vi stanno dietro. Un deployment reale necessita di una gestione del rischio completa, gestione degli errori, logging, monitoraggio e test approfonditi. Eseguilo solo su un **conto demo**.

→ Sorgente: [`examples/4_orchestrators/14_risk_manager.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/14_risk_manager.py)

---

## Cosa fa

Acquisisce il balance iniziale, poi monitora **tutte** le posizioni aperte in tempo reale. Se una soglia configurata viene superata, chiude tutte le posizioni in una volta per proteggere il conto da drawdown incontrollati, margin call e sovraleva. A differenza degli altri orchestratori, adotta una visione a livello di conto invece di gestire una singola strategia.

## Come funziona

1. Apre 2 posizioni di test (BUY + SELL, `0.01` lot) per la demo.
2. Registra il balance iniziale del conto.
3. Trasmette il P&L per tutte le posizioni tramite `stream_position_profits()`.
4. Ogni ~10 secondi stampa: drawdown corrente, P&L giornaliero %, margin level, numero di posizioni aperte, P&L totale.
5. **Protezione automatica** — chiude tutte le posizioni se un qualsiasi limite viene superato:
   - drawdown > `max_drawdown_percent`;
   - perdita giornaliera > `max_daily_loss_percent`;
   - margin level < `min_margin_level`;
   - posizioni aperte > `max_positions`.
6. Registra ogni violazione e chiusura, poi stampa un report finale sul rischio. Le posizioni di test vengono ripulite all'uscita.

## Parametri

Il costruttore prende `service` e un `RiskLimits` opzionale:

```python
RiskManagerOrchestrator(service, limits: RiskLimits | None = None)
```

Campi di `RiskLimits`:

| Campo | Tipo | Default | Significato |
| --- | --- | --- | --- |
| `max_drawdown_percent` | `float` | `10.0` | Chiude tutto se l'equity scende di questa percentuale dal balance iniziale. |
| `max_daily_loss_percent` | `float` | `5.0` | Chiude tutto se la perdita odierna supera questo valore. |
| `min_margin_level` | `float` | `150.0` | Chiude tutto se il margin level scende sotto questo valore (%). |
| `max_positions` | `int` | `10` | Chiude tutto se le posizioni aperte superano questo valore. |
| `max_risk_per_trade_percent` | `float` | `2.0` | Riservato per il futuro dimensionamento per-trade. |

`await start(duration_minutes=3.0)` esegue il monitor. (La voce di menu chiama il wrapper `run_risk_manager_example()` del modulo.)

## Scenari di esempio

- **Drawdown:** inizio $10,000, tetto 10%. Equity → $8,900 (−11%) → chiude tutte e 3 le posizioni.
- **Perdita giornaliera:** tetto 5% ($500). Oggi −$550 (−5.5%) → chiude tutto.
- **Prevenzione del margin call:** margin level 140% < 150% → chiude per liberare margine.
- **Limite di posizioni:** 12 aperte > 10 → chiude tutto.

## Esegui

```bash
cd examples
python main.py risk          # oppure: riskmanager, o voce di menu [14]
```

## Uso minimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5
# RiskLimits si trova nel modulo dell'orchestratore (14_risk_manager.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    limits = RiskLimits(
        max_drawdown_percent=15.0,   # più margine
        max_daily_loss_percent=3.0,  # tetto giornaliero più rigido
        min_margin_level=200.0,      # buffer di margine più alto
        max_positions=5,
    )
    orch = RiskManagerOrchestrator(service, limits=limits)
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metodi API utilizzati

- **MT5Service:** `stream_position_profits()` (core), `get_opened_orders()`, `get_account_summary()`, `close_order()` (chiusura in blocco al superamento, tramite `OrderCloseRequest`).
- **MT5Sugar:** `buy_market()` / `sell_market()` — usati solo dall'helper della demo che apre le posizioni di test (l'orchestratore stesso prende solo `service`).

## Note

- Questa è una protezione a livello di conto — agisce su **ogni** posizione aperta, non solo su quelle che ha aperto (tranne la pulizia demo dei propri trade di test).
- Le soglie vengono verificate a ogni aggiornamento dello stream, quindi un superamento attiva una chiusura quasi immediata.
- Abbinalo a qualsiasi altro orchestratore nel tuo runner per aggiungere una rete di sicurezza.

## Vedi anche

- [Strategie — Panoramica generale](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Position Scaler](PositionScaler.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
