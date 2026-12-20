# MT5Account - Głębokość rynku - Przegląd

> Subskrybuj, pobieraj i zarządzaj danymi głębokości rynku (DOM): monitoruj księgę zleceń, analizuj płynność, śledź poziomy bid/ask.

## 📁 Co się tu znajduje

### Operacje DOM

* **[market_book_add](./market_book_add.md)** - subskrybuj aktualizacje DOM dla symbolu.
* **[market_book_get](./market_book_get.md)** - pobierz bieżące dane DOM.
* **[market_book_release](./market_book_release.md)** - anuluj subskrypcję aktualizacji DOM.

---

## 📚 Samouczki krok po kroku

**Uwaga:** Wszystkie operacje DOM to metody asynchroniczne. Sprawdź strony poszczególnych metod, aby zobaczyć szczegółowe przykłady.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Przykłady subskrypcji
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Wzorce analizy DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Przykłady zwalniania zasobów

---

## 🧭 Prostymi słowami

* **market_book_add** -> **subskrybuj** dane rynkowe Level 2 (księga zleceń).
* **market_book_get** -> **pobierz** bieżącą migawkę DOM z poziomami bid/ask.
* **market_book_release** -> **anuluj subskrypcję** i zwolnij zasoby po zakończeniu.

> Praktyczna zasada: **subskrybuj raz** za pomocą `market_book_add`, **odpytuj wielokrotnie** za pomocą `market_book_get`, **sprzątaj** za pomocą `market_book_release`.

---

## Szybki wybór

| Jeśli potrzebujesz...                            | Użyj                  | Zwraca                     | Kluczowe dane wejściowe             |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Subskrybować aktualizacje DOM                    | `market_book_add`     | MarketBookAddData          | symbol                              |
| Pobrać bieżącą migawkę księgi zleceń             | `market_book_get`     | MarketBookGetData          | symbol                              |
| Anulować subskrypcję DOM                         | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analizować płynność bid/ask                      | `market_book_get`     | MarketBookGetData          | symbol                              |
| Monitorować przepływ zleceń                      | `market_book_get`     | MarketBookGetData          | symbol (w pętli)                    |
| Znaleźć poziomy wsparcia/oporu                   | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Odniesienia i pułapki

* **Wsparcie brokera:** nie wszyscy brokerzy udostępniają dane DOM - sprawdź u swojego brokera.
* **Wymagana subskrypcja:** musisz wywołać `market_book_add` przed `market_book_get`.
* **Symbol musi być wybrany:** upewnij się, że symbol jest w Market Watch przed subskrypcją.
* **Zawsze zwalniaj:** wywołaj `market_book_release` po zakończeniu, aby zwolnić zasoby.
* **Puste dane:** zwraca pustą listę, jeśli dane DOM są niedostępne lub nie ma subskrypcji.
* **Metody asynchroniczne:** wszystkie operacje DOM są asynchroniczne - używaj `await`.
* **Automatyczne ponowne połączenie:** wszystkie metody mają wbudowane ponowne połączenie poprzez `execute_with_reconnect`.
* **Osobno dla każdego symbolu:** subskrybuj/anuluj subskrypcję każdego symbolu oddzielnie.
* **Enum typu:** w `MrpcMqlBookInfo` typy 0 i 2 = zlecenia SELL, typy 1 i 3 = zlecenia BUY.
* **Pola wolumenu:** używaj `volume_real` (double) zamiast `volume` (int64).
* **Dane w czasie rzeczywistym:** DOM jest aktualizowany w czasie rzeczywistym, wywołuj `market_book_get` wielokrotnie, aby monitorować.

---

## 🟢 Minimalne fragmenty kodu

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Subskrybuj DOM
async def subscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Subskrybuj DOM dla EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Zasubskrybowano DOM dla EURUSD")
        else:
            print(f"[FAILED] Nie udało się zasubskrybować")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Pobierz dane DOM
async def get_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Najpierw subskrybuj
        await account.market_book_add("EURUSD")

        # Pobierz migawkę DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD ma {len(dom_data.mql_book_infos)} poziomów")

        for entry in dom_data.mql_book_infos[:5]:  # Pokaż pierwsze 5
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Anuluj subskrypcję DOM
async def unsubscribe_dom():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Subskrybuj
        await account.market_book_add("EURUSD")

        # Wykonaj analizę...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} poziomów")

        # Anuluj subskrypcję po zakończeniu
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCESS] DOM zwolniony")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Kompletny przepływ pracy DOM
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. Subskrybuj DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Nie udało się zasubskrybować {symbol}")
            return

        print(f"[1] Zasubskrybowano DOM dla {symbol}")

        # 2. Monitoruj DOM przez 10 sekund
        print(f"[2] Monitorowanie DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Oblicz płynność
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Poziomy: {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Anuluj subskrypcję
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM zwolniony pomyślnie")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analizuj spread bid/ask
async def analyze_spread():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        # Subskrybuj i pobierz DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Rozdziel zlecenia kupna i sprzedaży
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Najlepszy Bid: {best_bid.price:.5f}")
            print(f"  Najlepszy Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Sprzątanie
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Monitoruj wiele symboli
async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Subskrybuj wszystkie symbole
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[SUBSCRIBED] {symbol}")

        # Monitoruj wszystkie symbole
        print("\n[MONITORING] DOM dla wszystkich symboli:")

        for _ in range(5):  # Monitoruj przez 5 iteracji
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Poziomy: {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Anuluj subskrypcję wszystkich symboli
        print("\n[RELEASING] Wszystkie subskrypcje...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager do automatycznego sprzątania
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager do automatycznego sprzątania subskrypcji DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Nie udało się zasubskrybować DOM dla {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # DOM jest automatycznie zwalniany przy wyjściu
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} poziomów")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Znajdź kluczowe poziomy płynności
async def find_key_levels():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Znajdź 5 poziomów o największym wolumenie
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[KLUCZOWE POZIOMY] {symbol} - 5 poziomów o największym wolumenie:\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Sprzątanie
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Zobacz także

* **Symbole:** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - dodaj symbol do Market Watch przed subskrypcją
* **Ceny:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - pobierz bieżące ceny tick
* **Strumieniowanie:** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - strumień tick w czasie rzeczywistym
