# Async w PyMT5 (i jak samodzielnie przejść na sync)

> **PyMT5 jest wyłącznie asynchroniczny.** Każda metoda w `MT5Account`, `MT5Service` i `MT5Sugar` to korutyna, którą obsługujesz przez `await` — nie ma wariantów synchronicznych. Ta strona wyjaśnia *dlaczego* i pokazuje, jak samodzielnie opakować asynchroniczne API w interfejs synchroniczny, jeśli twój projekt tego potrzebuje.

---

## Dlaczego async?

SDK komunikuje się z terminalem przez **gRPC**, a obciążenie to niemal w całości oczekiwanie na sieć. `asyncio` pasuje do tego kształtu:

- **Streaming jest ciągły.** Ticks, zdarzenia handlowe i aktualizacje zysku pozycji przychodzą jako nieskończony strumień. Generator asynchroniczny (`async for`) pozwala jednemu wątkowi obsłużyć ten strumień i pozostać responsywnym między zdarzeniami — blokujące wywołanie na każdą aktualizację zamroziłoby program.
- **Wiele wywołań się nakłada.** Notowania, zlecenia i odczyty konta dla wielu symboli można wysyłać współbieżnie za pomocą `asyncio.gather`, zamiast jedno po drugim, więc ich round-tripy się nakładają.
- **Bez wątku na połączenie.** Jedna pętla zdarzeń multipleksuje tysiące trwających wywołań bez puli wątków, co jest tym, czego chcesz dla bota lub usługi.
- **Pasuje do transportu.** SDK jest zbudowany na `grpc.aio` (asynchroniczny gRPC), więc istnieje jeden, spójny model wykonania od góry do dołu.

Dlatego SDK stawia na jeden model — async — zamiast dostarczać dwa równoległe API.

```python
summary = await service.get_account_summary()   # ✅ użyj await
summary = service.get_account_summary()          # ❌ to jest obiekt korutyny, a nie dane
```

### Uruchamianie async ze zwykłego skryptu

Nie potrzebujesz frameworka — opakuj swoją korutynę wejściową w `asyncio.run(...)`:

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

W Jupyterze pętla już działa, więc używasz `await` bezpośrednio w komórce.

---

## Samodzielne budowanie synchronicznego wrappera

Czasami *musisz* wywoływać z kodu synchronicznego — stara baza kodu, synchroniczny framework webowy, prosty skrypt REPL lub biblioteka, która musi udostępniać blokujące API. Możesz samodzielnie opakować PyMT5; SDK ci tego nie zabrania.

### ⚠️ Dlaczego nie po prostu `asyncio.run()` na każde wywołanie

`asyncio.run()` za każdym razem tworzy **nową pętlę zdarzeń** i następnie ją zamyka. Kanał gRPC SDK jest powiązany z pętlą, na której został utworzony, więc **nie możesz** połączyć się w jednym `asyncio.run()`, a potem ponownie użyć tego `account` w późniejszym `asyncio.run()` — drugie wywołanie działa na innej pętli i kanał się psuje.

`asyncio.run()` jest zatem odpowiedni tylko dla **pojedynczej samodzielnej** korutyny, która łączy się, pracuje i rozłącza za jednym razem:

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
    return asyncio.run(_run())   # połącz + odczytaj + rozłącz, za jednym razem

balance = get_balance_once()
```

### ✅ Wzorzec wielokrotnego użytku: trwała pętla w wątku w tle

Aby połączyć się raz, a potem wykonać **wiele** synchronicznych wywołań, uruchom jedną pętlę zdarzeń w wątku daemon i przekazuj do niej korutyny za pomocą `run_coroutine_threadsafe`. Wszystko — łącznie z połączeniem — działa na tej jednej pętli, więc kanał pozostaje ważny:

```python
import asyncio
import threading
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from demo_helpers import load_settings, create_and_connect_mt5

class SyncMT5:
    """Steruj asynchronicznym API PyMT5 z kodu synchronicznego przez jedną pętlę w tle."""

    def __init__(self):
        self._loop = asyncio.new_event_loop()
        self._thread = threading.Thread(target=self._loop.run_forever, daemon=True)
        self._thread.start()

    def run(self, coro):
        """Przekaż korutynę do pętli w tle i zablokuj do czasu uzyskania jej wyniku."""
        return asyncio.run_coroutine_threadsafe(coro, self._loop).result()

    def close(self):
        self._loop.call_soon_threadsafe(self._loop.stop)
        self._thread.join()


# --- użycie: wygląda synchronicznie, SDK pod spodem pozostaje async ---
mt5 = SyncMT5()

config = load_settings()
account = mt5.run(create_and_connect_mt5(config))   # połączenie NA pętli w tle
service = MT5Service(account)
sugar = MT5Sugar(service, default_symbol=config["test_symbol"])

summary = mt5.run(service.get_account_summary())     # blokujące wywołanie
print(f"Saldo: {summary.balance}")

ticket = mt5.run(sugar.buy_market("EURUSD", 0.01))   # kolejne blokujące wywołanie
print(f"Otwarto #{ticket}")

mt5.run(account.disconnect())
mt5.close()
```

Każde `mt5.run(...)` blokuje do czasu zakończenia korutyny i zwraca jej wartość (lub ponownie zgłasza jej wyjątek), więc reszta twojego kodu może być zwykłym kodem synchronicznym.

### Kiedy warto — a kiedy nie

- **Warto:** jednorazowy skrypt, kod spajający wewnątrz synchronicznej aplikacji lub udostępnienie małego blokującego helpera współpracownikom, którzy nie używają `asyncio`.
- **Pomiń to przy streamingu.** Strumienie to generatory `async for`; przepychanie ich przez synchroniczną fasadę oznacza blokowanie wywołującego przy każdym zdarzeniu, co mija się z celem. Konsumuj strumienie w kodzie async.
- **Pomiń to przy współbieżności wrażliwej na wydajność.** Zaletą async jest nakładanie się wywołań; synchroniczny wrapper ponownie je serializuje. Jeśli potrzebujesz przepustowości, pisz async.

---

## Podsumowanie

- SDK jest **wyłącznie asynchroniczny** — rób `await` na wszystkim; nie ma synchronicznych metod do wywołania.
- Uruchamiaj go ze skryptu za pomocą **`asyncio.run(main())`**; używaj `await` bezpośrednio wewnątrz aplikacji async lub Jupytera.
- Potrzebujesz blokującego interfejsu? Zbuduj go samodzielnie: `asyncio.run()` dla pojedynczego samodzielnego wywołania lub **wrapper z trwałą pętlą w tle** (`run_coroutine_threadsafe`), aby połączyć się raz i wykonać wiele synchronicznych wywołań.
- Trzymaj **streaming i pracę o wysokiej współbieżności w async** — po to jest ten model.

## Zobacz także

- [Pierwsze kroki](GETTING_STARTED.md) — instalacja i pierwsze połączenie.
- [Streaming gRPC](GRPC_STREAM_MANAGEMENT.md) — subskrypcje, anulowanie, ponowne łączenie.
- [Twój pierwszy projekt](Your_First_Project.md) — kompletny, uruchamialny skrypt.
