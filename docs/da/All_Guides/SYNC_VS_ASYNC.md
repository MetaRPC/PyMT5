# Async i PyMT5 (og hvordan du selv gør det synkront)

> **PyMT5 er async-only.** Hver metode på `MT5Account`, `MT5Service` og `MT5Sugar` er en coroutine, du `await`er — der findes ingen synkrone varianter. Denne side forklarer *hvorfor*, og viser, hvordan du selv kan pakke det asynkrone API ind i en synkron grænseflade, hvis dit projekt har brug for det.

---

## Hvorfor async?

SDK'et taler med terminalen over **gRPC**, og arbejdsbyrden består næsten udelukkende i at vente på netværket. `asyncio` passer til den form:

- **Streaming er kontinuerlig.** Ticks, handelsbegivenheder og positions-profit-opdateringer ankommer som en uendelig stream. En async-generator (`async for`) lader en enkelt tråd håndtere den stream og forblive responsiv mellem begivenhederne — et blokerende kald per opdatering ville fryse programmet.
- **Mange kald overlapper.** Kurser, ordrer og kontolæsninger på tværs af flere symboler kan udføres samtidigt med `asyncio.gather` i stedet for et efter et, så deres tur-returrejser overlapper.
- **Ingen tråd-per-forbindelse.** Én event loop multiplexer tusindvis af kald i flugt uden en trådpulje, hvilket er det, du ønsker til en bot eller en service.
- **Det matcher transporten.** `grpc.aio` (async gRPC) er det, SDK'et er bygget på, så der er én konsistent udførelsesmodel fra top til bund.

Så SDK'et forpligter sig til én model — async — i stedet for at levere to parallelle API'er.

```python
summary = await service.get_account_summary()   # ✅ await det
summary = service.get_account_summary()          # ❌ dette er et coroutine-objekt, ikke data
```

### At køre async fra et almindeligt script

Du har ikke brug for et framework — pak din indgangs-coroutine ind i `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Saldo: {summary.balance}, Egenkapital: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

I Jupyter kører loopet allerede, så du `await`er direkte i en celle.

---

## Byg selv en synkron wrapper

Nogle gange *skal* du kalde fra synkron kode — en gammel kodebase, et synkront web-framework, et simpelt REPL-script eller et bibliotek, der er nødt til at eksponere et blokerende API. Du kan selv pakke PyMT5 ind; SDK'et forhindrer dig ikke.

### ⚠️ Hvorfor ikke bare `asyncio.run()` per kald

`asyncio.run()` opretter en **ny event loop** hver gang og lukker den bagefter. SDK'ets gRPC-kanal er bundet til det loop, den blev oprettet på, så du **kan ikke** oprette forbindelse under ét `asyncio.run()` og derefter genbruge den `account` under et senere `asyncio.run()` — det andet kald kører på et andet loop, og kanalen går i stykker.

`asyncio.run()` er derfor kun fint til en **enkelt, selvstændig** coroutine, der opretter forbindelse, arbejder og afbryder forbindelsen i én arbejdsgang:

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
    return asyncio.run(_run())   # connect + læs + disconnect, i ét hug

balance = get_balance_once()
```

### ✅ Det genbrugelige mønster: et vedvarende loop i en baggrundstråd

For at oprette forbindelse én gang og derefter foretage **mange** synkrone kald skal du køre et enkelt event loop i en daemon-tråd og indsende coroutines til det med `run_coroutine_threadsafe`. Alt — inklusive forbindelsen — kører på det ene loop, så kanalen forbliver gyldig:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Driv det asynkrone PyMT5 API fra synkron kode via ét baggrundsloop."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Indsend en coroutine til baggrundsloopet og blokér for dens resultat."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- brug: ser synkront ud, SDK'et forbliver async nedenunder ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # opret forbindelse PÅ baggrundsloopet
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blokerende kald
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # endnu et blokerende kald
print(f"Åbnede #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Hvert `mt5.run(...)` blokerer, indtil coroutinen er færdig, og returnerer dens værdi (eller re-raiser dens exception), så resten af din kode kan være almindelig synkron.

### Hvornår det er det værd — og hvornår det ikke er

- **Det værd:** et engangs-script, limkode inde i en synkron app, eller at eksponere en lille blokerende hjælpefunktion til kolleger, der ikke bruger `asyncio`.
- **Spring det over til streaming.** Streams er `async for`-generatorer; at tvinge dem gennem en synkron facade betyder at blokere kalderen ved hver begivenhed, hvilket ødelægger hele pointen. Forbrug streams i async-kode.
- **Spring det over til ydelsesfølsom samtidighed.** Gevinsten ved async er overlappende kald; en synkron wrapper serialiserer dem igen. Hvis du har brug for gennemstrømning, så skriv async.

---

## Resumé

- SDK'et er **async-only** — `await` alt; der er ingen synkrone metoder at kalde.
- Kør det fra et script med **`asyncio.run(main())`**; `await` direkte inde i en async-app eller Jupyter.
- Har du brug for en blokerende grænseflade? Byg den selv: `asyncio.run()` til et enkelt, selvstændigt kald, eller en **vedvarende baggrundsloop-wrapper** (`run_coroutine_threadsafe`) for at oprette forbindelse én gang og foretage mange synkrone kald.
- Hold **streaming og høj-samtidighedsarbejde i async** — det er det, modellen er til.

## Se også

- [Getting Started](GETTING_STARTED.md) — installation og første forbindelse.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — abonnementer, annullering, genopkobling.
- [Your First Project](Your_First_Project.md) — et komplet kørbart script.
