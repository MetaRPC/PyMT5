# Async in PyMT5 (e come passare a sync da solo)

> **PyMT5 è solo async.** Ogni metodo su `MT5Account`, `MT5Service` e `MT5Sugar` è una coroutine su cui fai `await` — non esistono varianti sincrone. Questa pagina spiega *perché*, e mostra come avvolgere tu stesso l'API async in un'interfaccia sincrona se il tuo progetto ne ha bisogno.

---

## Perché async?

L'SDK parla al terminale tramite **gRPC**, e il carico di lavoro consiste quasi interamente nell'attesa sulla rete. `asyncio` si adatta a questa forma:

- **Lo streaming è continuo.** Tick, eventi di trade e aggiornamenti di profitto delle posizioni arrivano come uno stream senza fine. Un generatore async (`async for`) permette a un singolo thread di gestire quello stream e di restare reattivo tra un evento e l'altro — una chiamata bloccante per ogni aggiornamento congelerebbe il programma.
- **Molte chiamate si sovrappongono.** Quotazioni, ordini e letture dell'account su più simboli possono essere emessi in modo concorrente con `asyncio.gather` invece che uno dopo l'altro, così i loro round-trip si sovrappongono.
- **Nessun thread-per-connessione.** Un unico event loop multiplexa migliaia di chiamate in corso senza un pool di thread, che è ciò che vuoi per un bot o un servizio.
- **Si adatta al transport.** `grpc.aio` (gRPC async) è ciò su cui l'SDK è costruito, quindi c'è un modello di esecuzione unico e coerente dall'alto in basso.

Perciò l'SDK si impegna su un solo modello — async — invece di fornire due API parallele.

```python
summary = await service.get_account_summary()   # ✅ await it
summary = service.get_account_summary()          # ❌ this is a coroutine object, not data
```

### Eseguire async da uno script normale

Non ti serve un framework — avvolgi la tua coroutine di ingresso in `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

In Jupyter il loop è già in esecuzione, quindi fai `await` direttamente in una cella.

---

## Costruire tu stesso un wrapper sincrono

A volte *devi* chiamare da codice sincrono — un codebase legacy, un web framework sincrono, un semplice script REPL, o una libreria che deve esporre un'API bloccante. Puoi avvolgere PyMT5 tu stesso; l'SDK non te lo impedisce.

### ⚠️ Perché non semplicemente `asyncio.run()` per ogni chiamata

`asyncio.run()` crea un **nuovo event loop** ogni volta e lo chiude subito dopo. Il canale gRPC dell'SDK è legato al loop su cui è stato creato, quindi **non puoi** connetterti sotto un `asyncio.run()` e poi riutilizzare quell'`account` sotto un successivo `asyncio.run()` — la seconda chiamata gira su un loop diverso e il canale si rompe.

`asyncio.run()` va quindi bene solo per una **singola coroutine autonoma** che si connette, lavora e disconnette tutto in una volta:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

def get_balance_once() -> float:
    async def _run():
        account = await create_and_connect_mt5(load_settings())
        try:
            return (await MT5Service(account).get_account_summary()).balance
        finally:
            await account.disconnect()
    return asyncio.run(_run())   # connect + read + disconnect, one shot

balance = get_balance_once()
```

### ✅ Il pattern riutilizzabile: un loop persistente in un thread di background

Per connetterti una volta e poi fare **molte** chiamate sincrone, esegui un singolo event loop in un daemon thread e sottometti le coroutine ad esso con `run_coroutine_threadsafe`. Tutto — inclusa la connessione — gira su quell'unico loop, così il canale resta valido:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Drive the async PyMT5 API from synchronous code via one background loop."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Submit a coroutine to the background loop and block for its result."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- usage: looks synchronous, SDK stays async underneath ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect ON the background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking call
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # another blocking call
print(f"Posizione aperta: #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Ogni `mt5.run(...)` blocca finché la coroutine non termina e restituisce il suo valore (o rilancia la sua eccezione), così il resto del tuo codice può essere semplicemente sincrono.

### Quando ne vale la pena — e quando no

- **Ne vale la pena:** uno script una tantum, codice di raccordo dentro un'app sincrona, o esporre un piccolo helper bloccante a colleghi che non usano `asyncio`.
- **Evitalo per lo streaming.** Gli stream sono generatori `async for`; forzarli attraverso un facade sincrono significa bloccare il chiamante a ogni evento, il che vanifica lo scopo. Consuma gli stream in codice async.
- **Evitalo per la concorrenza sensibile alle prestazioni.** Il vantaggio di async è la sovrapposizione delle chiamate; un wrapper sincrono le serializza di nuovo. Se hai bisogno di throughput, scrivi async.

---

## Riepilogo

- L'SDK è **solo async** — fai `await` su tutto; non ci sono metodi sync da chiamare.
- Eseguilo da uno script con **`asyncio.run(main())`**; fai `await` direttamente dentro un'app async o Jupyter.
- Hai bisogno di un'interfaccia bloccante? Costruiscila da solo: `asyncio.run()` per una singola chiamata autonoma, o un **wrapper con loop di background persistente** (`run_coroutine_threadsafe`) per connetterti una volta e fare molte chiamate sync.
- Mantieni **lo streaming e il lavoro ad alta concorrenza in async** — è per questo che il modello esiste.

## Vedi anche

- [Getting Started](GETTING_STARTED.md) — installazione e prima connessione.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — iscrizioni, cancellazione, riconnessione.
- [Your First Project](Your_First_Project.md) — uno script completo ed eseguibile.
