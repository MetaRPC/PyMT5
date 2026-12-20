# Async i PyMT5 (og hvordan du lager sync selv)

> **PyMT5 er bare async.** Hver metode på `MT5Account`, `MT5Service` og `MT5Sugar` er en korutine du `await`-er — det finnes ingen synkrone varianter. Denne siden forklarer *hvorfor*, og viser hvordan du selv pakker det asynkrone API-et inn i et synkront grensesnitt hvis prosjektet ditt trenger det.

---

## Hvorfor async?

SDK-et snakker med terminalen over **gRPC**, og nesten hele arbeidet er å vente på nettverket. `asyncio` passer den formen:

- **Strømming er kontinuerlig.** Tick, handelshendelser og oppdateringer av posisjonsresultat kommer som en strøm som aldri tar slutt. En async-generator (`async for`) lar én tråd håndtere strømmen og holde seg responsiv mellom hendelser — et blokkerende kall per oppdatering ville fryse programmet.
- **Mange kall overlapper.** Kurser, ordrer og kontolesing på flere symboler kan sendes samtidig med `asyncio.gather` i stedet for etter hverandre, slik at rundturene overlapper.
- **Ingen tråd per tilkobling.** Én hendelsesløkke multiplekser tusenvis av kall underveis uten en trådpool, og det er det du vil ha for en bot eller en tjeneste.
- **Det matcher transporten.** `grpc.aio` (async gRPC) er det SDK-et er bygget på, så det er én sammenhengende utførelsesmodell fra topp til bunn.

Derfor binder SDK-et seg til én modell — async — i stedet for å levere to parallelle API-er.

```python
summary = await service.get_account_summary()   # ✅ await den
summary = service.get_account_summary()          # ❌ dette er et korutineobjekt, ikke data
```

### Kjøre async fra et vanlig skript

Du trenger ikke et rammeverk — pakk inngangskorutinen inn i `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, egenkapital: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

I Jupyter kjører løkken allerede, så du `await`-er direkte i en celle.

---

## Bygg en synkron wrapper selv

Noen ganger *må* du kalle fra synkron kode — en eldre kodebase, et synkront web-rammeverk, et enkelt REPL-skript, eller et bibliotek som må vise et blokkerende API. Du kan pakke inn PyMT5 selv; SDK-et stopper deg ikke.

### ⚠️ Hvorfor ikke bare `asyncio.run()` per kall

`asyncio.run()` lager en **ny hendelsesløkke** hver gang og lukker den etterpå. gRPC-kanalen i SDK-et er bundet til løkken den ble opprettet på, så du **kan ikke** koble til under én `asyncio.run()` og så gjenbruke den `account` under en senere `asyncio.run()` — det andre kallet kjører på en annen løkke, og kanalen ryker.

`asyncio.run()` er derfor greit bare for **én selvstendig** korutine som kobler til, jobber og kobler fra i ett jafs:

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
    return asyncio.run(_run())   # koble til + les + koble fra, i ett

balance = get_balance_once()
```

### ✅ Mønsteret som kan gjenbrukes: en vedvarende løkke i en bakgrunnstråd

For å koble til én gang og så gjøre **mange** synkrone kall, kjør én hendelsesløkke i en daemon-tråd og send korutiner til den med `run_coroutine_threadsafe`. Alt — også tilkoblingen — kjører på den ene løkken, så kanalen forblir gyldig:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Styr det asynkrone PyMT5-API-et fra synkron kode via én bakgrunnsløkke."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Send en korutine til bakgrunnsløkken og blokker til resultatet er klart."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- bruk: ser synkront ut, SDK-et forblir async under ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # koble til PÅ bakgrunnsløkken
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blokkerende kall
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # enda et blokkerende kall
print(f"Åpnet #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Hvert `mt5.run(...)` blokkerer til korutinen er ferdig og returnerer verdien (eller kaster unntaket på nytt), så resten av koden din kan være vanlig synkron.

### Når det lønner seg — og når det ikke gjør det

- **Lønner seg:** et engangsskript, limkode inni en synkron app, eller å vise en liten blokkerende hjelper til kolleger som ikke bruker `asyncio`.
- **Hopp over det for strømming.** Strømmer er `async for`-generatorer. Å tvinge dem gjennom et synkront grensesnitt gjør at den som kaller blokkerer på hver hendelse, og da er poenget borte. Les strømmer i async-kode.
- **Hopp over det når samtidigheten betyr noe for ytelsen.** Gevinsten med async er overlappende kall; en synkron wrapper serialiserer dem igjen. Trenger du gjennomstrømning, skriv async.

---

## Oppsummering

- SDK-et er **bare async** — `await` alt; det finnes ingen sync-metoder å kalle.
- Kjør det fra et skript med **`asyncio.run(main())`**; `await` direkte inni en async-app eller Jupyter.
- Trenger du et blokkerende grensesnitt? Bygg det selv: `asyncio.run()` for ett selvstendig kall, eller en **vedvarende wrapper med bakgrunnsløkke** (`run_coroutine_threadsafe`) for å koble til én gang og gjøre mange sync-kall.
- Hold **strømming og arbeid med høy samtidighet i async** — det er det modellen er til.

## Se også

- [Kom i gang](GETTING_STARTED.md) — installasjon og første tilkobling.
- [gRPC-strøm](GRPC_STREAM_MANAGEMENT.md) — abonnement, avbrytelse, ny tilkobling.
- [Ditt første prosjekt](Your_First_Project.md) — et komplett kjørbart skript.
