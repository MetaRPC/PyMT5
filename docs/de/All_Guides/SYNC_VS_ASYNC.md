# Async in PyMT5 (und wie Sie selbst synchron werden)

> **PyMT5 ist ausschließlich async.** Jede Methode von `MT5Account`, `MT5Service` und `MT5Sugar` ist eine Coroutine, die Sie `await`en — es gibt keine synchronen Varianten. Diese Seite erklärt das *Warum* und zeigt, wie Sie die async-API selbst in eine synchrone Schnittstelle einpacken, falls Ihr Projekt eine benötigt.

---

## Warum async?

Das SDK kommuniziert mit dem Terminal über **gRPC**, und die Arbeitslast besteht fast ausschließlich aus dem Warten auf das Netzwerk. `asyncio` passt zu dieser Form:

- **Streaming ist kontinuierlich.** Ticks, Handelsereignisse und Positionsgewinn-Aktualisierungen kommen als nicht enden wollender Stream an. Ein async-Generator (`async for`) lässt einen einzigen Thread diesen Stream verarbeiten und zwischen den Ereignissen reaktionsfähig bleiben — ein blockierender Aufruf pro Aktualisierung würde das Programm einfrieren.
- **Viele Aufrufe überlappen sich.** Kurse, Orders und Kontenlesevorgänge über mehrere Symbole können mit `asyncio.gather` gleichzeitig statt nacheinander abgesetzt werden, sodass sich ihre Umlaufzeiten überlappen.
- **Kein Thread pro Verbindung.** Ein einziger Event-Loop multiplext Tausende laufende Aufrufe ohne Thread-Pool, genau das, was Sie für einen Bot oder einen Dienst wollen.
- **Es passt zum Transport.** `grpc.aio` (async-gRPC) ist die Grundlage, auf der das SDK aufbaut, sodass es von oben bis unten ein einziges, konsistentes Ausführungsmodell gibt.

Deshalb legt sich das SDK auf ein Modell fest — async — anstatt zwei parallele APIs auszuliefern.

```python
summary = await service.get_account_summary()   # ✅ awaiten Sie es
summary = service.get_account_summary()          # ❌ das ist ein Coroutine-Objekt, keine Daten
```

### Async aus einem normalen Skript ausführen

Sie brauchen kein Framework — verpacken Sie Ihre Einstiegs-Coroutine in `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Kontostand: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

In Jupyter läuft der Loop bereits, sodass Sie direkt in einer Zelle `await`en.

---

## Einen synchronen Wrapper selbst bauen

Manchmal *müssen* Sie aus synchronem Code aufrufen — eine Legacy-Codebasis, ein synchrones Web-Framework, ein einfaches REPL-Skript oder eine Bibliothek, die eine blockierende API bereitstellen muss. Sie können PyMT5 selbst einpacken; das SDK hindert Sie nicht daran.

### ⚠️ Warum nicht einfach `asyncio.run()` pro Aufruf

`asyncio.run()` erstellt jedes Mal einen **neuen Event-Loop** und schließt ihn danach. Der gRPC-Kanal des SDK ist an den Loop gebunden, auf dem er erstellt wurde, sodass Sie **nicht** unter einem `asyncio.run()` verbinden und diesen `account` dann unter einem späteren `asyncio.run()` wiederverwenden können — der zweite Aufruf läuft auf einem anderen Loop und der Kanal bricht.

`asyncio.run()` eignet sich daher nur für eine **einzelne, in sich geschlossene** Coroutine, die verbindet, arbeitet und sich in einem Zug trennt:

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
    return asyncio.run(_run())   # verbinden + lesen + trennen, in einem Zug

balance = get_balance_once()
```

### ✅ Das wiederverwendbare Muster: ein persistenter Loop in einem Hintergrund-Thread

Um einmal zu verbinden und dann **viele** synchrone Aufrufe zu machen, führen Sie einen einzigen Event-Loop in einem Daemon-Thread aus und reichen Coroutinen mit `run_coroutine_threadsafe` an ihn ein. Alles — einschließlich des Verbindens — läuft auf diesem einen Loop, sodass der Kanal gültig bleibt:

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


# --- Verwendung: sieht synchron aus, das SDK bleibt darunter async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # AUF dem Hintergrund-Loop verbinden
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blockierender Aufruf
print(f"Kontostand: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # ein weiterer blockierender Aufruf
print(f"Geöffnet #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Jedes `mt5.run(...)` blockiert, bis die Coroutine fertig ist, und gibt ihren Wert zurück (oder löst ihre Ausnahme erneut aus), sodass der Rest Ihres Codes schlicht synchron sein kann.

### Wann es sich lohnt — und wann nicht

- **Lohnt sich:** ein einmaliges Skript, Klebecode innerhalb einer synchronen App oder das Bereitstellen eines kleinen blockierenden Helfers für Kolleginnen und Kollegen, die kein `asyncio` verwenden.
- **Lassen Sie es beim Streaming weg.** Streams sind `async for`-Generatoren; sie durch eine synchrone Fassade zu zwingen, bedeutet, den Aufrufer bei jedem Ereignis zu blockieren, was den Zweck zunichtemacht. Konsumieren Sie Streams in async-Code.
- **Lassen Sie es bei performancekritischer Nebenläufigkeit weg.** Der Vorteil von async ist das Überlappen von Aufrufen; ein synchroner Wrapper serialisiert sie wieder. Wenn Sie Durchsatz brauchen, schreiben Sie async.

---

## Zusammenfassung

- Das SDK ist **ausschließlich async** — `await`en Sie alles; es gibt keine synchronen Methoden zum Aufrufen.
- Führen Sie es aus einem Skript mit **`asyncio.run(main())`** aus; `await`en Sie direkt innerhalb einer async-App oder in Jupyter.
- Benötigen Sie eine blockierende Schnittstelle? Bauen Sie sie selbst: `asyncio.run()` für einen einzelnen, in sich geschlossenen Aufruf oder ein **Wrapper mit persistentem Hintergrund-Loop** (`run_coroutine_threadsafe`), um einmal zu verbinden und viele synchrone Aufrufe zu machen.
- Halten Sie **Streaming und hochnebenläufige Arbeit in async** — dafür ist das Modell gedacht.

## Siehe auch

- [Erste Schritte](GETTING_STARTED.md) — Installation und erste Verbindung.
- [gRPC-Streaming](GRPC_STREAM_MANAGEMENT.md) — Abonnements, Abbruch, Wiederverbindung.
- [Ihr erstes Projekt](Your_First_Project.md) — ein vollständiges, ausführbares Skript.
