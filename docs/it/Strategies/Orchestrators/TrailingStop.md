# Trailing Stop Orchestrator

> Gestione automatica dello stop-loss trailing con auto-chiusura intelligente. Apre posizioni di test, le osserva in tempo reale e sposta lo stop-loss più vicino al prezzo per bloccare il profitto — chiudendo le posizioni che si stallano o perdono.

!!! warning "Solo dimostrativo — non pronto per la produzione"
    Questo orchestratore mostra l'idea della strategia e le chiamate API che vi stanno dietro. Un deployment reale necessita di un corretto dimensionamento delle posizioni, controllo dello slippage, logging, monitoraggio e test approfonditi. Eseguilo solo su un **conto demo**.

→ Sorgente: [`examples/4_orchestrators/11_trailing_stop.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/11_trailing_stop.py)

---

## Cosa fa

Mantiene uno stop-loss protettivo che segue (trailing) una posizione in profitto in modo che, quando il prezzo si inverte, tu conservi gran parte del guadagno invece di restituirlo tutto. Applica inoltre due uscite di sicurezza: un tetto di perdita rigido e un timeout del tipo "non ha funzionato in tempo".

Gestisce **solo le posizioni che ha aperto** (tracciate per ticket), quindi lascia intatto il resto del tuo conto.

## Come funziona

1. Apre automaticamente 2 posizioni di test (BUY + SELL, `0.01` lot ciascuna).
2. Trasmette il P&L live per esse tramite `stream_position_profits()` ogni secondo.
3. **Controlli di auto-chiusura** (a ogni aggiornamento):
   - la perdita supera `max_loss_pips` → chiude immediatamente;
   - il profitto non ha raggiunto `activation_profit_pips` entro `max_wait_minutes` → chiude.
4. **Attivazione del trailing** (profitto ≥ `activation_profit_pips`):
   - lo stop inizia a seguire il prezzo a `trail_distance_pips` di distanza;
   - lo stop si sposta solo nella direzione favorevole (non si allenta mai).
5. Stampa uno stato dettagliato con timer di conto alla rovescia ogni 30 secondi.
6. Viene eseguito per `duration_minutes`, poi stampa un riepilogo con il P&L totale.

## Parametri

| Parametro | Tipo | Default | Significato |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Facade tipizzato usato per streaming, quotazioni e `modify_order`. |
| `sugar` | `MT5Sugar` | — | Helper di alto livello (`buy_market`, `close_position`, `get_symbol_info`). |
| `trail_distance_pips` | `float` | `20.0` | Distanza mantenuta tra il prezzo e lo stop quando il trailing è attivo. |
| `activation_profit_pips` | `float` | `30.0` | Profitto minimo prima che il trailing si attivi. |
| `update_interval_ms` | `int` | `1000` | Ogni quanto lo stream delle posizioni riporta i dati (ms). |
| `symbols` | `list \| None` | `None` | Limita a questi simboli (`None` = tutti). |
| `dry_run` | `bool` | `False` | Registra le azioni previste senza modificare gli ordini. |
| `max_wait_minutes` | `float` | `2.0` | Auto-chiusura se il trailing non si attiva mai entro questo tempo. |
| `max_loss_pips` | `float` | `50.0` | Auto-chiusura quando la perdita supera questo valore. |
| `managed_tickets` | `list \| None` | `None` | Gestisce solo questi ticket (`None` = ogni posizione). |

`await start(duration_minutes=3.0, cancellation_event=None)` esegue il loop.

## Scenario di esempio

BUY EURUSD a 1.2000 — trailing 20 pips, attivazione 30 pips, perdita massima 50 pips, attesa massima 2 min.

- **In profitto:** prezzo → 1.2040 (+40p) attiva il trailing, SL impostato a 1.2020. Prezzo → 1.2060 (+60p), SL → 1.2040. Il prezzo si inverte a 1.2038 → lo SL a 1.2040 scatta = **+40 pips bloccati**.
- **Nessuna attivazione:** il prezzo oscilla ±10p per 2 minuti (senza mai raggiungere +30p) → auto-chiusura intorno al break-even.
- **Perdita importante:** il prezzo scende a 1.1950 (−50p) → auto-chiusura al tetto di perdita.

## Esegui

```bash
cd examples
python main.py trailing      # oppure: trailingstop, o voce di menu [11]
```

## Uso minimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = TrailingStopOrchestrator(
        service, sugar,
        trail_distance_pips=20.0,
        activation_profit_pips=30.0,
        max_loss_pips=50.0,
        max_wait_minutes=2.0,
    )
    await orch.start(duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metodi API utilizzati

- **MT5Service:** `stream_position_profits()` (core), `get_opened_orders()`, `modify_order()`, `get_symbol_tick()`.
- **MT5Sugar:** `buy_market()`, `sell_market()`, `close_position()`, `get_symbol_info()`.

## Note

- Sposta lo stop **solo** nella direzione favorevole — blocca il profitto, non amplia mai il rischio.
- La dimensione del pip è derivata per ogni simbolo: sui simboli a 3/5 cifre 1 pip = 10 points.
- Lo streaming (1 s) mantiene bassa la latenza; `Ctrl+C` attiva un arresto pulito tramite l'evento di cancellazione.
- `dry_run=True` registra ogni modify/close previsto senza toccare il conto — usalo per osservare la logica in sicurezza.

## Vedi anche

- [Strategie — Panoramica generale](../Strategies.Master.Overview.md)
- [Position Scaler](PositionScaler.md) · [Risk Manager](RiskManager.md)
- [gRPC Streaming](../../All_Guides/GRPC_STREAM_MANAGEMENT.md) · [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
