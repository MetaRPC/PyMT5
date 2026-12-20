# Async sa PyMT5 (at paano gumawa ng sync interface mismo)

> **Async-only ang PyMT5.** Lahat ng method sa `MT5Account`, `MT5Service`, at `MT5Sugar` ay coroutine na kailangan mong `await` — walang synchronous na variant. Ipinaliliwanag ng page na ito ang *bakit*, at kung paano mo mabababalot ang async API sa synchronous interface kung kailangan ng proyekto mo.

---

## Bakit async?

Nakikipag-usap ang SDK sa terminal sa pamamagitan ng **gRPC**, at halos lahat ng trabaho ay paghihintay sa network. Bagay dito ang `asyncio`:

- **Tuloy-tuloy ang streaming.** Ang ticks, trade events, at position-profit updates ay walang katapusang stream. Pinapayagan ng async generator (`async for`) ang isang thread na hawakan ang stream at manatiling responsive sa pagitan ng events — ang blocking call bawat update ay magi-freeze sa programa.
- **Maraming tawag ang sabay-sabay.** Ang quotes, orders, at account reads sa ilang symbol ay puwedeng sabay na ipadala gamit ang `asyncio.gather` imbes na isa-isa, para mag-overlap ang round-trips.
- **Walang thread bawat koneksyon.** Isang event loop ang nagmu-multiplex ng libu-libong in-flight calls nang walang thread pool — ito ang gusto mo sa bot o service.
- **Tugma sa transport.** `grpc.aio` (async gRPC) ang pinagbasehan ng SDK, kaya iisang execution model mula taas hanggang baba.

Kaya isang modelo lang ang pinili ng SDK — async — imbes na dalawang parallel na API.

```python
summary = await service.get_account_summary()   # ✅ i-await
summary = service.get_account_summary()          # ❌ coroutine object ito, hindi data
```

### Pagpapatakbo ng async mula sa karaniwang script

Hindi mo kailangan ng framework — balutin ang entry coroutine sa `asyncio.run(...)`:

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

Sa Jupyter, tumatakbo na ang loop, kaya direktang `await` sa cell.

---

## Gumawa ng synchronous wrapper mismo

Minsan *kailangan* mong tumawag mula sa synchronous code — legacy codebase, sync web framework, simpleng REPL script, o library na kailangan mag-expose ng blocking API. Puwede mong ibalot ang PyMT5 mismo; hindi ka pipigilan ng SDK.

### ⚠️ Bakit hindi lang `asyncio.run()` bawat tawag

Gumagawa ang `asyncio.run()` ng **bagong event loop** sa bawat beses at isinasara pagkatapos. Nakatali ang gRPC channel ng SDK sa loop kung saan ito ginawa, kaya **hindi mo puwedeng** mag-connect sa isang `asyncio.run()` tapos gamitin ulit ang `account` sa ibang `asyncio.run()` — ibang loop ang pangalawa at masisira ang channel.

Ang `asyncio.run()` ay mainam lang para sa **isang self-contained** na coroutine na kumokonekta, gumagawa, at nagdi-disconnect sa iisang takbo:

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
    return asyncio.run(_run())   # connect + read + disconnect, isang shot

balance = get_balance_once()
```

### ✅ Reusable na pattern: persistent loop sa background thread

Para kumonekta nang isang beses tapos gumawa ng **maraming** synchronous call, patakbuhin ang isang event loop sa daemon thread at isumite ang mga coroutine gamit ang `run_coroutine_threadsafe`. Lahat — kasama ang connect — tumatakbo sa iisang loop, kaya valid ang channel:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Gamitin ang async PyMT5 API mula sa synchronous code via isang background loop."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Isumite ang coroutine sa background loop at maghintay ng resulta."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- paggamit: mukhang synchronous, async pa rin ang SDK sa ilalim ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # connect SA background loop
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blocking call
print(f"Balance: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # isa pang blocking call
print(f"Opened #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Ang bawat `mt5.run(...)` ay nagbablock hanggang matapos ang coroutine at maibalik ang value (o ma-re-raise ang exception), kaya plain synchronous ang natitirang code.

### Kailan sulit — at kailan hindi

- **Sulit:** one-off script, glue code sa synchronous app, o maliit na blocking helper para sa mga hindi gumagamit ng `asyncio`.
- **Huwag para sa streaming.** Ang streams ay `async for` generators; kung pipilitin sa sync facade, magba-block ang caller sa bawat event — nawawala ang benepisyo. Sa async code kumain ng streams.
- **Huwag para sa performance-sensitive concurrency.** Ang panalo ng async ay overlapping calls; ang sync wrapper ay nagse-serialize ulit. Kung kailangan mo ang throughput, magsulat ng async.

---

## Buod

- **Async-only** ang SDK — `await` ang lahat; walang sync method na tatawagin.
- Patakbuhin mula sa script gamit ang **`asyncio.run(main())`**; `await` nang direkta sa loob ng async app o Jupyter.
- Kailangan ng blocking interface? Gumawa mismo: `asyncio.run()` para sa isang self-contained na tawag, o **persistent background-loop wrapper** (`run_coroutine_threadsafe`) para kumonekta nang isang beses at gumawa ng maraming sync call.
- Panatilihing **async ang streaming at high-concurrency** — iyon ang para sa modelong ito.

## Tingnan din

- [Getting Started](GETTING_STARTED.md) — install at unang koneksyon.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — subscriptions, cancellation, reconnection.
- [Your First Project](Your_First_Project.md) — kumpletong runnable script.