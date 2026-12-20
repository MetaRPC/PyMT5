# Anulowanie subskrypcji głębokości rynku

> **Żądanie:** anuluj subskrypcję aktualizacji głębokości rynku (księgi zleceń) dla symbolu.

**Informacje o API:**

* **API Python:** `MT5Account.market_book_release(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja proto:** `MarketBookRelease` (zdefiniowana w `mt5-term-api-market-info.proto`)
* **Enumy w tej metodzie:** 0 enumów (prosty wynik boolowski)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Klient niskiego poziomu (generowany):** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Zamyka głębokość rynku (DOM) dla symbolu i anuluje subskrypcję aktualizacji.

        Returns:
            MarketBookReleaseData: Wynik anulowania subskrypcji.
        """
```

**Wiadomość żądania:**

```protobuf
MarketBookReleaseRequest {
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

Zwraca obiekt `MarketBookReleaseData`.

**Pola MarketBookReleaseData:**

| Field                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True, jeśli anulowanie subskrypcji się powiodło |

---

## 💬 Tylko najważniejsze

* **Co to jest.** Anuluje subskrypcję danych rynkowych Level 2 (księga zleceń) dla symbolu.
* **Dlaczego jest potrzebne.** Posprzątaj zasoby i przestań otrzymywać aktualizacje DOM, gdy nie są już potrzebne.
* **Dobra praktyka.** Zawsze wywołuj po zakończeniu monitorowania DOM, aby zwolnić zasoby.

---

## 🎯 Cel

Użyj tego, aby:

* Anulować subskrypcję aktualizacji DOM
* Zwolnić zasoby systemowe
* Posprzątać po analizie DOM
* Zatrzymać monitorowanie głębokości rynku
* Zarządzać cyklem życia subskrypcji
* Zmniejszyć zużycie przepustowości

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[MarketBookRelease - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Zwalnianie zasobów:** zawsze wywołuj to po zakończeniu monitorowania DOM.
* **Brak błędu przy braku subskrypcji:** można bezpiecznie wywołać nawet bez aktywnej subskrypcji.
* **Osobno dla każdego symbolu:** każdy symbol musi być zwolniony oddzielnie.
* **Parowane z add:** każde `market_book_add` powinno mieć odpowiadające `market_book_release`.
* **Sprzątanie sesji:** subskrypcje utrzymują się do jawnego zwolnienia lub zakończenia sesji.
* **Sprawdź powodzenie:** zawsze weryfikuj `closed_successfully == True`.

---

## 🔗 Przykłady użycia

### 1) Podstawowe anulowanie subskrypcji

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # Subskrybuj DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] DOM dla {symbol}")

        # Wykonaj jakąś analizę...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} poziomów DOM")

        # Anuluj subskrypcję po zakończeniu
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] DOM dla {symbol} zwolniony")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Wzorzec context managera

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager do automatycznego sprzątania subskrypcji DOM"""
    try:
        # Subskrybuj
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Nie udało się zasubskrybować DOM dla {symbol}")

        print(f"[SUBSCRIBED] DOM dla {symbol}")
        yield
    finally:
        # Zawsze zwalniaj przy wyjściu
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM dla {symbol}")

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
        async with dom_subscription(account, "EURUSD"):
            # DOM jest aktywny tutaj
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} poziomów DOM")
        # DOM automatycznie zwolniony tutaj

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Zwolnij wiele symboli

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # Subskrybuj wiele symboli
        print("[SUBSCRIBING] Do wielu symboli...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} zasubskrybowany")

        # Wykonaj analizę...
        await asyncio.sleep(5)

        # Zwolnij wszystkie symbole
        print("\n[RELEASING] Wszystkie subskrypcje...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} zwolniony")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Obsługa błędów i sprzątanie

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # Subskrybuj
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Nie udało się zasubskrybować {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] DOM dla {symbol}")

        # Wykonaj analizę
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} poziomów")

    except ApiExceptionMT5 as e:
        print(f"[BŁĄD API] {e}")

    except Exception as e:
        print(f"[ERROR] Nieoczekiwany błąd: {e}")

    finally:
        # Zawsze sprzątaj, jeśli zasubskrybowano
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] DOM dla {symbol} zwolniony pomyślnie")
                else:
                    print(f"[WARNING] Nie udało się zwolnić DOM dla {symbol}")
            except Exception as e:
                print(f"[BŁĄD SPRZĄTANIA] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Klasa menedżera subskrypcji

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """Subskrybuj DOM ze śledzeniem"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Nie udało się zasubskrybować {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Anuluj subskrypcję DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} nie znajduje się wśród aktywnych subskrypcji")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Pozostało: {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Nie udało się anulować subskrypcji {symbol}")
            return False

    async def release_all(self):
        """Zwolnij wszystkie aktywne subskrypcje"""
        print(f"[RELEASING] Wszystkie {len(self.active_subscriptions)} subskrypcje...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Wszystkie subskrypcje zwolnione")

    def list_active(self):
        """Wypisz wszystkie aktywne subskrypcje"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # Subskrybuj wiele symboli
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Subskrypcje: {manager.list_active()}")

        # Wykonaj analizę...
        await asyncio.sleep(5)

        # Zwolnij konkretny symbol
        await manager.unsubscribe("GBPUSD")

        # Zwolnij wszystkie pozostałe
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Pomocnik tymczasowej migawki DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Funkcja pomocnicza do szybkiego pobrania migawki DOM z automatycznym sprzątaniem.
    Subskrybuj -> Pobierz dane -> Zwolnij
    """
    try:
        # Subskrybuj
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Nie udało się zasubskrybować {symbol}")
            return None

        # Pobierz dane DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Zawsze zwalniaj
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Błąd podczas sprzątania: {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Pobieranie DOM dla {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Poziomy: {len(dom_data.mql_book_infos)}")
                print(f"  Wolumen BUY: {buy_volume:.2f} lots")
                print(f"  Wolumen SELL: {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Krótka pauza między migawkami

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zobacz także

* [MarketBookAdd](./market_book_add.md) - Subskrybuj aktualizacje DOM
* [MarketBookGet](./market_book_get.md) - Pobierz dane DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Zarządzaj symbolami Market Watch
