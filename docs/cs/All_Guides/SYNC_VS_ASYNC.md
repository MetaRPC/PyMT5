# Async v PyMT5 (a jak si synchronní přístup udělat sami)

> **PyMT5 je pouze asynchronní.** Každá metoda na `MT5Account`, `MT5Service` a `MT5Sugar` je korutina, kterou `await`ujete — synchronní varianty neexistují. Tato stránka vysvětluje *proč* a ukazuje, jak si asynchronní API sami obalit synchronním rozhraním, pokud to váš projekt potřebuje.

---

## Proč async?

SDK komunikuje s terminálem přes **gRPC** a zátěž spočívá téměř výhradně v čekání na síť. `asyncio` tomuto tvaru odpovídá:

- **Streamování je souvislé.** Ticky, obchodní události a aktualizace zisku pozic přicházejí jako nekonečný stream. Asynchronní generátor (`async for`) umožňuje jedinému vláknu tento stream obsluhovat a zůstat mezi událostmi responzivní — blokující volání na každou aktualizaci by program zmrazilo.
- **Mnoho volání se překrývá.** Kotace, pokyny a čtení účtu napříč několika symboly lze vydat souběžně pomocí `asyncio.gather` místo jednoho po druhém, takže se jejich cesty tam a zpět překrývají.
- **Žádné vlákno na připojení.** Jedna smyčka událostí multiplexuje tisíce probíhajících volání bez fondu vláken, což je přesně to, co chcete pro bota nebo službu.
- **Odpovídá to transportu.** SDK je postaveno na `grpc.aio` (asynchronní gRPC), takže existuje jediný, konzistentní model provádění shora dolů.

SDK se tedy přiklání k jednomu modelu — async — namísto dodávání dvou paralelních API.

```python
summary = await service.get_account_summary()   # ✅ awaitujte ji
summary = service.get_account_summary()          # ❌ toto je objekt korutiny, nikoli data
```

### Spuštění async z běžného skriptu

Nepotřebujete framework — svou vstupní korutinu obalte do `asyncio.run(...)`:

```python
import asyncio
from pymt5.mt5_service import MT5Service
from demo_helpers import load_settings, create_and_connect_mt5

async def main():
    config = load_settings()
    account = await create_and_connect_mt5(config)
    service = MT5Service(account)

    summary = await service.get_account_summary()
    print(f"Zůstatek: {summary.balance}, Vlastní kapitál: {summary.equity}")

    await account.disconnect()

asyncio.run(main())
```

V Jupyteru už smyčka běží, takže `await`ujete přímo v buňce.

---

## Jak si synchronní wrapper postavit sami

Někdy *musíte* volat ze synchronního kódu — zděděná kódová základna, synchronní webový framework, jednoduchý skript v REPL nebo knihovna, která musí vystavit blokující API. PyMT5 si můžete obalit sami; SDK vám v tom nebrání.

### ⚠️ Proč ne prostě `asyncio.run()` na každé volání

`asyncio.run()` vytvoří pokaždé **novou smyčku událostí** a poté ji zavře. Kanál gRPC v SDK je vázán na smyčku, na které byl vytvořen, takže se **nemůžete** připojit pod jedním `asyncio.run()` a poté ten `account` znovu použít pod pozdějším `asyncio.run()` — druhé volání běží na jiné smyčce a kanál se rozbije.

`asyncio.run()` je tedy v pořádku jen pro **jedinou samostatnou** korutinu, která se připojí, odpracuje a odpojí najednou:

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
    return asyncio.run(_run())   # připojení + čtení + odpojení, jednorázově

balance = get_balance_once()
```

### ✅ Znovupoužitelný vzor: trvalá smyčka ve vláknu na pozadí

Chcete-li se připojit jednou a poté provést **mnoho** synchronních volání, spusťte jedinou smyčku událostí v daemon vlákně a předávejte jí korutiny pomocí `run_coroutine_threadsafe`. Vše — včetně připojení — běží na té jedné smyčce, takže kanál zůstává platný:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Řídí asynchronní API PyMT5 ze synchronního kódu přes jednu smyčku na pozadí."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Předá korutinu smyčce na pozadí a zablokuje, dokud nevrátí výsledek."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- použití: vypadá synchronně, SDK pod tím zůstává asynchronní ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # připojení NA smyčce na pozadí
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blokující volání
print(f"Zůstatek: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # další blokující volání
print(f"Otevřeno #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Každé `mt5.run(...)` blokuje, dokud korutina neskončí, a vrátí její hodnotu (nebo znovu vyvolá její výjimku), takže zbytek vašeho kódu může být čistě synchronní.

### Kdy se to vyplatí — a kdy ne

- **Vyplatí se:** jednorázový skript, propojovací kód uvnitř synchronní aplikace nebo poskytnutí malé blokující pomocné metody kolegům, kteří `asyncio` nepoužívají.
- **Pro streamování to vynechte.** Streamy jsou generátory `async for`; jejich protlačení synchronní fasádou znamená blokovat volajícího při každé události, což postrádá smysl. Streamy konzumujte v asynchronním kódu.
- **Pro souběžnost citlivou na výkon to vynechte.** Výhodou async je překrývání volání; synchronní wrapper je opět serializuje. Pokud potřebujete propustnost, pište asynchronně.

---

## Shrnutí

- SDK je **pouze asynchronní** — `await`ujte vše; žádné synchronní metody k volání neexistují.
- Spouštějte jej ze skriptu pomocí **`asyncio.run(main())`**; uvnitř asynchronní aplikace nebo Jupyteru `await`ujte přímo.
- Potřebujete blokující rozhraní? Postavte si ho sami: `asyncio.run()` pro jediné samostatné volání, nebo **wrapper s trvalou smyčkou na pozadí** (`run_coroutine_threadsafe`) pro jedno připojení a mnoho synchronních volání.
- **Streamování a vysoce souběžnou práci ponechte v async** — přesně pro to ten model je.

## Viz také

- [Getting Started](GETTING_STARTED.md) — instalace a první připojení.
- [gRPC Streaming](GRPC_STREAM_MANAGEMENT.md) — odběry, rušení, opětovné připojení.
- [Your First Project](Your_First_Project.md) — kompletní spustitelný skript.
