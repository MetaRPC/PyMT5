# Position Scaler Orchestrator

> Aggiunge volume a una posizione esistente a livelli di prezzo predefiniti — **piramidando** su un trade vincente o **mediando** su uno perdente — rispettando un tetto rigido di volume totale.

!!! warning "Solo dimostrativo — non pronto per la produzione"
    Questo orchestratore mostra l'idea della strategia e le chiamate API che vi stanno dietro. Un deployment reale necessita di un corretto dimensionamento delle posizioni, controllo dello slippage, logging, monitoraggio e test approfonditi. Eseguilo solo su un **conto demo**.

→ Sorgente: [`examples/4_orchestrators/12_position_scaler.py`](https://github.com/MetaRPC/PyMT5/blob/main/examples/4_orchestrators/12_position_scaler.py)

---

## Cosa fa

Aumenta una singola posizione di base a step. Ogni volta che il prezzo raggiunge il livello configurato successivo, aggiunge una porzione di volume e registra che il livello è scattato (così non raddoppia mai sullo stesso livello). L'esposizione totale è sempre limitata a `max_total_volume`.

## Come funziona

1. Sceglie una posizione di base (apre posizioni di test se non ne viene passata nessuna) e trasmette il suo P&L tramite `stream_position_profits()`.
2. A ogni aggiornamento, misura il profitto/la perdita in pips rispetto ai `scale_levels_pips` configurati.
3. Quando un livello viene raggiunto, aggiunge `scale_volume_percent` del volume di base — purché il nuovo totale resti sotto `max_total_volume` e il margine lo consenta.
4. Ogni livello scatta **una sola volta**. Una barra di avanzamento live e uno stato periodico mostrano il volume totale e il numero di incrementi.

### Due modalità

- **Piramidazione** (trend-following): aggiunge alle posizioni **in profitto** a `+30/+60/+90` pips. Rischio più basso, richiede un trend reale.
- **Mediazione** (mean-reversion): aggiunge alle posizioni **in perdita** a `−30/−60/−90` pips. Rischio più alto — usa limiti rigorosi.

## Parametri

| Parametro | Tipo | Default | Significato |
| --- | --- | --- | --- |
| `service` | `MT5Service` | — | Streaming, quotazioni, riepilogo del conto. |
| `sugar` | `MT5Sugar` | — | `buy_market`/`sell_market`, helper per margine e simboli, `close_position`. |
| `scale_type` | `ScaleType` | `PYRAMIDING` | `PYRAMIDING` o `AVERAGING`. |
| `scale_levels_pips` | `list[float]` | `[30, 60, 90]` | Livelli in pips ai quali aggiungere volume. |
| `scale_volume_percent` | `float` | `50.0` | Percentuale del volume di base aggiunta per livello. |
| `max_total_volume` | `float` | `0.50` | Tetto rigido sul volume combinato (lots). |
| `update_interval_ms` | `int` | `1000` | Intervallo dello stream delle posizioni (ms). |
| `dry_run` | `bool` | `False` | Simula gli incrementi senza eseguirli. |

`await start(symbol, base_ticket=None, duration_minutes=3.0, cancellation_event=None)` esegue il loop. Se `base_ticket` viene omesso, la demo apre le proprie posizioni di test.

## Scenario di esempio (piramidazione)

BUY EURUSD a 1.2000, volume di base `0.10`, livelli `+30/+60/+90`, aggiunta del 50% (`0.05`) per livello, tetto `0.30`:

- prezzo → 1.2030 (+30p) → aggiunge 0.05 → totale 0.15
- prezzo → 1.2060 (+60p) → aggiunge 0.05 → totale 0.20
- prezzo → 1.2090 (+90p) → aggiunge 0.05 → totale 0.25

## Esegui

```bash
cd examples
python main.py scaler        # oppure: positionscaler, o voce di menu [12]
```

## Uso minimo

```python
import asyncio
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5
# ScaleType si trova nel modulo dell'orchestratore (12_position_scaler.py)

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)
    sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

    orch = PositionScalerOrchestrator(
        service, sugar,
        scale_type=ScaleType.PYRAMIDING,
        scale_levels_pips=[30.0, 60.0, 90.0],
        scale_volume_percent=50.0,
        max_total_volume=0.30,
    )
    await orch.start(symbol=config["test_symbol"], duration_minutes=3.0)

    await account.disconnect()

asyncio.run(main())
```

## Metodi API utilizzati

- **MT5Service:** `stream_position_profits()` (core), `get_opened_orders()`, `get_symbol_tick()`, `get_account_summary()`.
- **MT5Sugar:** `buy_market()` / `sell_market()`, `calculate_required_margin()`, `get_account_info()`, `get_symbol_info()`, `close_position()`.

## Note

- Rispetta sempre `max_total_volume` e verifica il margine libero prima di aggiungere.
- La **mediazione** aggiunge alle posizioni in perdita — è la modalità a rischio più alto; mantieni `max_total_volume` contenuto.
- La demo apre 2 piccole posizioni di test, usa la prima come base e la seconda come backup, e all'uscita chiude **solo** le proprie posizioni di test.

## Vedi anche

- [Strategie — Panoramica generale](../Strategies.Master.Overview.md)
- [Trailing Stop](TrailingStop.md) · [Risk Manager](RiskManager.md)
- [MT5Service](../../MT5Service/MT5Service.Overview.md) · [MT5Sugar](../../MT5Sugar/MT5Sugar.Master.Overview.md)
