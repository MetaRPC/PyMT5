# Async i PyMT5 (och hur du själv gör det synkront)

> **PyMT5 är enbart async.** Varje metod på `MT5Account`, `MT5Service` och `MT5Sugar` är en coroutine som du `await`:ar — det finns inga synkrona varianter. Den här sidan förklarar *varför*, och visar hur du själv lindar in det asynkrona API:et i ett synkront gränssnitt om ditt projekt behöver ett.

---

## Varför async?

SDK:n pratar med terminalen över **gRPC**, och arbetsbelastningen består nästan helt av att vänta på nätverket. `asyncio` passar den formen:

- **Streaming är kontinuerlig.** Ticks, handelshändelser och uppdateringar av positionsvinst anländer som en aldrig sinande stream. En asynkron generator (`async for`) låter en enda tråd hantera den streamen och förbli responsiv mellan händelser — ett blockerande anrop per uppdatering skulle frysa programmet.
- **Många anrop överlappar.** Noteringar, order och kontoläsningar över flera symboler kan utfärdas samtidigt med `asyncio.gather` istället för en i taget, så att deras round-trips överlappar.
- **Ingen tråd per anslutning.** En enda händelseloop multiplexar tusentals pågående anrop utan en trådpool, vilket är vad du vill ha för en bot eller en tjänst.
- **Den matchar transporten.** `grpc.aio` (asynkron gRPC) är det SDK:n är byggd på, så det finns en enda, konsekvent exekveringsmodell uppifrån och ner.

Därför binder sig SDK:n till en modell — async — i stället för att leverera två parallella API:er.

```python
summary = await service.get_account_summary()   # ✅ await it
summary = service.get_account_summary()          # ❌ this is a coroutine object, not data
```

### Att köra async från ett vanligt skript

Du behöver inget ramverk — linda in din ingångs-coroutine i `asyncio.run(...)`:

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

I Jupyter körs loopen redan, så du `await`:ar direkt i en cell.

---

## Att själv bygga en synkron wrapper

Ibland *måste* du anropa från synkron kod — en äldre kodbas, ett synkront webbramverk, ett enkelt REPL-skript eller ett bibliotek som måste exponera ett blockerande API. Du kan linda in PyMT5 själv; SDK:n hindrar dig inte.

### ⚠️ Varför inte bara `asyncio.run()` per anrop

`asyncio.run()` skapar en **ny händelseloop** varje gång och stänger den efteråt. SDK:ns gRPC-kanal är bunden till den loop den skapades på, så du **kan inte** ansluta under en `asyncio.run()` och sedan återanvända det `account` under en senare `asyncio.run()` — det andra anropet körs på en annan loop och kanalen går sönder.

`asyncio.run()` är därför bara okej för en **enda självständig** coroutine som ansluter, arbetar och kopplar från allt i ett svep:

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

### ✅ Det återanvändbara mönstret: en beständig loop i en bakgrundstråd

För att ansluta en gång och sedan göra **många** synkrona anrop, kör en enda händelseloop i en daemon-tråd och skicka coroutines till den med `run_coroutine_threadsafe`. Allt — inklusive anslutningen — körs på den enda loopen, så kanalen förblir giltig:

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
print(f"Öppnade #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Varje `mt5.run(...)` blockerar tills coroutinen är klar och returnerar dess värde (eller kastar om dess undantag), så att resten av din kod kan vara helt synkron.

### När det är värt det — och när det inte är det

- **Värt det:** ett engångsskript, limkod inuti en synkron app, eller att exponera en liten blockerande hjälpare för kollegor som inte använder `asyncio`.
- **Hoppa över det för streaming.** Streams är `async for`-generatorer; att tvinga dem genom en synkron facade innebär att blockera anroparen vid varje händelse, vilket omintetgör poängen. Konsumera streams i asynkron kod.
- **Hoppa över det för prestandakänslig samtidighet.** Vinsten med async är överlappande anrop; en synkron wrapper serialiserar dem igen. Om du behöver genomströmning, skriv async.

---

## Sammanfattning

- SDK:n är **enbart async** — `await`:a allt; det finns inga synkrona metoder att anropa.
- Kör den från ett skript med **`asyncio.run(main())`**; `await`:a direkt inuti en asynkron app eller Jupyter.
- Behöver du ett blockerande gränssnitt? Bygg det själv: `asyncio.run()` för ett enda självständigt anrop, eller en **beständig wrapper med bakgrundsloop** (`run_coroutine_threadsafe`) för att ansluta en gång och göra många synkrona anrop.
- Håll **streaming och arbete med hög samtidighet i async** — det är vad modellen är till för.

## Se även

- [Kom igång](GETTING_STARTED.md) — installation och första anslutning.
- [gRPC-streaming](GRPC_STREAM_MANAGEMENT.md) — prenumerationer, avbrytning, återanslutning.
- [Ditt första projekt](Your_First_Project.md) — ett komplett körbart skript.
