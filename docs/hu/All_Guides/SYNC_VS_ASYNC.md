# Async a PyMT5-ben (és hogyan csinálj syncet magad)

> **A PyMT5 csak async.** Minden metódus az `MT5Account`-on, `MT5Service`-en és `MT5Sugar`-on coroutine, amit `await`-elsz — nincsenek szinkron változatok. Ez az oldal elmagyarázza a *miértet*, és megmutatja, hogyan csomagolhatod az async API-t szinkron felületté, ha a projektednek kell.

---

## Miért async?

Az SDK **gRPC**-n beszél a terminállal, és a munka szinte csak hálózatra várakozás. Az `asyncio` erre illik:

- **A streamelés folyamatos.** Tickek, trade-események és pozíció-profit frissítések soha véget nem érő streamként érkeznek. Egy async generator (`async for`) egyetlen szállal kezeli a streamet, és az események között is válaszoló marad — eseményenkénti blokkoló hívás lefagyasztaná a programot.
- **Sok hívás átfedésben.** Árajánlatok, megbízások és számlaolvasások több szimbólumon párhuzamosan indíthatók `asyncio.gather`-rel, egymás után helyett, így a round-trippek átfednek.
- **Nincs szál-kapcsolatonként.** Egy event loop több ezer folyamatban lévő hívást multiplexel thread pool nélkül — ez kell egy bothoz vagy szolgáltatáshoz.
- **Illeszkedik a transzporthoz.** A `grpc.aio` (async gRPC) az SDK alapja, így felülről lefelé egyetlen, következetes végrehajtási modell van.

Az SDK tehát egy modellhez — async — kötelezi el magát, ahelyett hogy két párhuzamos API-t szállítana.

```python
summary = await service.get_account_summary()   # ✅ await it
summary = service.get_account_summary()          # ❌ this is a coroutine object, not data
```

### Async futtatása sima szkriptből

Nem kell framework — csomagold a belépő coroutine-t `asyncio.run(...)`-be:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Balance: {summary.balance}, Equity: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

Jupyterben a loop már fut, ezért a cellában közvetlenül `await`-elsz.

---

## Szinkron wrapper építése magadnak

Néha *muszáj* szinkron kódból hívni — legacy kódbázis, sync web framework, egyszerű REPL-szkript, vagy könyvtár, amelyiknek blokkoló API-t kell kiállítania. Magad csomagolhatod a PyMT5-öt; az SDK nem akadályoz.

### ⚠️ Miért ne `asyncio.run()` hívásonként

Az `asyncio.run()` **új event loopot** hoz létre minden alkalommal, majd bezárja. Az SDK gRPC-csatornája ahhoz a loophoz kötött, amelyiken létrejött, ezért **nem** csatlakozhatsz egy `asyncio.run()` alatt, majd újrahasználhatod ugyanazt az `account`-ot egy későbbi `asyncio.run()`-ben — a második hívás más loopon fut, a csatorna elromlik.

Az `asyncio.run()` tehát csak **egyetlen, önálló** coroutine-hoz jó, amelyik csatlakozik, dolgozik és lecsatlakozik egy menetben:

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

### ✅ Az újrahasználható minta: tartós loop háttérszálban

Ha egyszer csatlakozol, majd **sok** szinkron hívást teszel, futtass egyetlen event loopot daemon szálon, és küldj coroutine-okat `run_coroutine_threadsafe`-szel. Minden — a connect is — azon az egy loopon fut, így a csatorna érvényes marad:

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
print(f"Balance: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # another blocking call
print(f"Opened #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Minden `mt5.run(...)` blokkol, amíg a coroutine be nem fejeződik, és visszaadja az értékét (vagy újradobja a kivételét), így a kódod többi része sima szinkron lehet.

### Mikor érdemes — és mikor nem

- **Érdemes:** egyszeri szkript, ragasztókód szinkron appban, vagy kis blokkoló segéd kollégáknak, akik nem használnak `asyncio`-t.
- **Hagyd ki streameléshez.** A streamek `async for` generátorok; sync fachádon át erőltetni annyit jelent, hogy minden eseménynél blokkolod a hívót — ez értelmetlen. A streameket async kódban fogyaszd.
- **Hagyd ki teljesítményérzékeny párhuzamossághoz.** Az async nyeresége az átfedő hívások; a sync wrapper újra sorba állítja őket. Ha áteresztés kell, írj asyncet.

---

## Összefoglaló

- Az SDK **csak async** — mindent `await`-elj; nincsenek sync metódusok.
- Szkriptből futtasd **`asyncio.run(main())`**-nel; async appban vagy Jupyterben közvetlenül `await`.
- Kell blokkoló felület? Építsd magad: `asyncio.run()` egyetlen önálló híváshoz, vagy **tartós háttér-loop wrapper** (`run_coroutine_threadsafe`) egyszeri connect + sok sync hívás.
- A **streamelést és a nagy párhuzamosságot tartsd asyncben** — erre való a modell.

## Lásd még

- [Első lépések](GETTING_STARTED.md) — telepítés és első kapcsolat.
- [gRPC streamelés](GRPC_STREAM_MANAGEMENT.md) — feliratkozások, megszakítás, újracsatlakozás.
- [Az első projekted](Your_First_Project.md) — teljes, futtatható szkript.
