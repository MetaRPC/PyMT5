# Async in PyMT5 (en hoe je zelf synchroon gaat)

> **PyMT5 is alleen-async.** Elke methode op `MT5Account`, `MT5Service` en `MT5Sugar` is een coroutine die je `await`t — er zijn geen synchrone varianten. Deze pagina legt uit *waarom*, en laat zien hoe je de async API zelf in een synchrone interface kunt wikkelen als je project er een nodig heeft.

---

## Waarom async?

De SDK praat met de terminal via **gRPC**, en de werklast bestaat vrijwel volledig uit wachten op het netwerk. `asyncio` past bij die vorm:

- **Streaming is continu.** Ticks, trade-events en positie-winst-updates komen binnen als een nooit eindigende stream. Een async generator (`async for`) laat één thread die stream afhandelen en responsief blijven tussen events — een blokkerende aanroep per update zou het programma bevriezen.
- **Veel aanroepen overlappen.** Koersen, orders en account-reads over meerdere symbolen kunnen gelijktijdig worden uitgevoerd met `asyncio.gather` in plaats van na elkaar, zodat hun round-trips overlappen.
- **Geen thread-per-verbinding.** Eén event loop multiplext duizenden lopende aanroepen zonder thread pool, wat is wat je wilt voor een bot of een service.
- **Het past bij het transport.** De SDK is gebouwd op `grpc.aio` (async gRPC), dus er is één enkel, consistent uitvoeringsmodel van boven tot onder.

Daarom kiest de SDK voor één model — async — in plaats van twee parallelle API's uit te leveren.

```python
summary = await service.get_account_summary()   # ✅ await het
summary = service.get_account_summary()          # ❌ dit is een coroutine-object, geen data
```

### Async draaien vanuit een gewoon script

Je hebt geen framework nodig — wikkel je entry-coroutine in `asyncio.run(...)`:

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

In Jupyter draait de loop al, dus je `await`t rechtstreeks in een cel.

---

## Zelf een synchrone wrapper bouwen

Soms *moet* je aanroepen vanuit synchrone code — een legacy-codebase, een synchroon webframework, een eenvoudig REPL-script, of een bibliotheek die een blokkerende API moet blootstellen. Je kunt PyMT5 zelf wikkelen; de SDK houdt je niet tegen.

### ⚠️ Waarom niet gewoon `asyncio.run()` per aanroep

`asyncio.run()` maakt elke keer een **nieuwe event loop** en sluit die daarna. Het gRPC-kanaal van de SDK is gebonden aan de loop waarop het is gemaakt, dus je kunt **niet** verbinden onder één `asyncio.run()` en die `account` daarna hergebruiken onder een latere `asyncio.run()` — de tweede aanroep draait op een andere loop en het kanaal breekt.

`asyncio.run()` is daarom alleen geschikt voor een **enkele, op zichzelf staande** coroutine die verbindt, werkt en de verbinding verbreekt in één keer:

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
    return asyncio.run(_run())   # verbinden + lezen + verbinding verbreken, in één keer

balance = get_balance_once()
```

### ✅ Het herbruikbare patroon: een persistente loop in een achtergrondthread

Om één keer te verbinden en daarna **veel** synchrone aanroepen te doen, draai je één event loop in een daemon-thread en dien je er coroutines bij in met `run_coroutine_threadsafe`. Alles — inclusief het verbinden — draait op die ene loop, dus het kanaal blijft geldig:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Stuur de async PyMT5-API aan vanuit synchrone code via één achtergrondloop."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Dien een coroutine in bij de achtergrondloop en blokkeer totdat het resultaat er is."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- gebruik: lijkt synchroon, SDK blijft eronder async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # verbinden OP de achtergrondloop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blokkerende aanroep
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # nog een blokkerende aanroep
print(f"Geopend #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Elke `mt5.run(...)` blokkeert tot de coroutine klaar is en geeft de waarde terug (of werpt de exception opnieuw), zodat de rest van je code gewoon synchroon kan zijn.

### Wanneer het de moeite waard is — en wanneer niet

- **De moeite waard:** een eenmalig script, lijmcode binnen een synchrone app, of een kleine blokkerende helper blootstellen aan collega's die geen `asyncio` gebruiken.
- **Sla het over voor streaming.** Streams zijn `async for`-generators; ze door een synchrone facade persen betekent dat je de aanroeper bij elk event blokkeert, wat het doel tenietdoet. Consumeer streams in async code.
- **Sla het over voor prestatiegevoelige concurrency.** De winst van async is overlappende aanroepen; een synchrone wrapper serialiseert ze weer. Als je doorvoer nodig hebt, schrijf async.

---

## Samenvatting

- De SDK is **alleen-async** — `await` alles; er zijn geen synchrone methoden om aan te roepen.
- Draai het vanuit een script met **`asyncio.run(main())`**; `await` rechtstreeks binnen een async app of Jupyter.
- Een blokkerende interface nodig? Bouw die zelf: `asyncio.run()` voor één op zichzelf staande aanroep, of een **persistente achtergrondloop-wrapper** (`run_coroutine_threadsafe`) om één keer te verbinden en veel synchrone aanroepen te doen.
- Houd **streaming en werk met hoge concurrency in async** — daar is het model voor.

## Zie ook

- [Aan de slag](GETTING_STARTED.md) — installatie en eerste verbinding.
- [gRPC-streaming](GRPC_STREAM_MANAGEMENT.md) — abonnementen, annulering, opnieuw verbinden.
- [Je eerste project](Your_First_Project.md) — een compleet uitvoerbaar script.
