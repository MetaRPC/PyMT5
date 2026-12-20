# Subskrypcja głębokości rynku (DOM)

> **Żądanie:** subskrybuj aktualizacje głębokości rynku (księgi zleceń) dla symbolu.

**Informacje o API:**

* **API Python:** `MT5Account.market_book_add(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja proto:** `MarketBookAdd` (zdefiniowana w `mt5-term-api-market-info.proto`)
* **Enumy w tej metodzie:** 0 enumów (prosty wynik boolowski)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Klient niskiego poziomu (generowany):** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Otwiera głębokość rynku (DOM) dla symbolu i subskrybuje aktualizacje.

        Returns:
            MarketBookAddData: Wynik subskrypcji.
        """
```

**Wiadomość żądania:**

```protobuf
MarketBookAddRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nazwa symbolu (np. "EURUSD")                  |
| `deadline`           | `Optional[datetime]`           | Termin dla operacji (opcjonalnie)             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące żądanie (opcjonalnie)     |

---

## ⬆️ Dane wyjściowe

Zwraca obiekt `MarketBookAddData`.

**Pola MarketBookAddData:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True, jeśli subskrypcja się powiodła |

---

## 💬 Tylko najważniejsze

* **Co to jest.** Subskrybuje dane rynkowe Level 2 (księga zleceń) dla symbolu.
* **Dlaczego jest potrzebne.** Wymagane, zanim będzie można wywołać `market_book_get` w celu pobrania danych DOM.
* **Jednorazowa subskrypcja.** Wywołaj raz na symbol, a następnie użyj `market_book_get`, aby pobrać dane.

---

## 🎯 Cel

Użyj tego, aby:

* Subskrybować aktualizacje głębokości rynku (DOM)
* Włączyć dostęp do danych Level 2 dla symbolu
* Przygotować się do analizy księgi zleceń
* Monitorować poziomy płynności bid/ask
* Analizować mikrostrukturę rynku

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[market_book_add - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Wymagana subskrypcja:** musisz wywołać to przed `market_book_get`.
* **Symbol musi być wybrany:** upewnij się, że symbol jest w Market Watch przed subskrypcją.
* **Wsparcie brokera:** nie wszyscy brokerzy udostępniają dane DOM.
* **Zwalnianie zasobów:** wywołaj `market_book_release` po zakończeniu, aby anulować subskrypcję.
* **Jedna subskrypcja:** wystarczy zasubskrybować raz na symbol.
* **Sprawdź powodzenie:** zawsze weryfikuj `opened_successfully == True`.

---

## 🔗 Przykłady użycia

### 1) Subskrybuj DOM dla EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Subskrybuj DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Zasubskrybowano DOM dla EURUSD")
        else:
            print(f"[FAILED] Nie udało się zasubskrybować DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) Subskrybuj i zweryfikuj

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # Najpierw upewnij się, że symbol jest wybrany w Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbol {symbol} wybrany w Market Watch")

        # Teraz subskrybuj DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Pomyślnie zasubskrybowano DOM dla {symbol}")

            # Zweryfikuj, pobierając dane DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] DOM ma {len(dom_data.mql_book_infos)} poziomów")
        else:
            print(f"[2] Nie udało się zasubskrybować DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) Subskrybuj wiele symboli

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM zasubskrybowany")
            else:
                print(f"[FAIL] {symbol} - Nie udało się zasubskrybować")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) Subskrybuj z obsługą błędów

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # Subskrybuj DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Zasubskrybowano DOM dla {symbol}")
            return True
        else:
            print(f"[WARNING] Subskrypcja zwróciła false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[BŁĄD API] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Nieoczekiwany błąd: {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Sprawdź wsparcie DOM brokera

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Sprawdzanie wsparcia DOM dla symboli:\n")
        print(f"{'Symbol':<10} {'Wsparcie DOM':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Spróbuj pobrać dane DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'TAK ('+str(len(dom_data.mql_book_infos))+' poziomów)':<15}")
                    else:
                        print(f"{symbol:<10} {'BRAK DANYCH':<15}")

                    # Sprzątanie
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NIEOBSŁUGIWANE':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) Subskrybuj i monitoruj DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subskrybuj i monitoruj DOM przez określony czas"""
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
        # Subskrybuj DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Nie udało się zasubskrybować DOM dla {symbol}")
            return

        print(f"[SUBSCRIBED] Monitorowanie DOM dla {symbol} przez {duration} sekund\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Pobierz bieżący stan DOM
            dom_data = await account.market_book_get(symbol)

            # Wyczyść ekran
            print("\033[2J\033[H")

            print(f"=== Głębokość rynku {symbol} ===")
            print(f"Łączna liczba poziomów: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Typ':<10} {'Cena':<15} {'Wolumen':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Pokaż pierwsze 10 poziomów
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Aktualizuj co sekundę

        # Anuluj subskrypcję po zakończeniu
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Zatrzymano monitorowanie DOM dla {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Zobacz także

* [MarketBookGet](./market_book_get.md) - Pobierz bieżące dane DOM
* [MarketBookRelease](./market_book_release.md) - Anuluj subskrypcję DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Dodaj symbol do Market Watch
