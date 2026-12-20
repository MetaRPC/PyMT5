# Pobieranie danych głębokości rynku

> **Żądanie:** pobierz bieżące dane głębokości rynku (księgi zleceń) dla zasubskrybowanego symbolu.

**Informacje o API:**

* **API Python:** `MT5Account.market_book_get(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.MarketInfo`
* **Definicja proto:** `MarketBookGet` (zdefiniowana w `mt5-term-api-market-info.proto`)
* **Enumy w tej metodzie:** 1 enum z 4 stałymi (1 wyjściowy)

### RPC

* **Usługa:** `mt5_term_api.MarketInfo`
* **Metoda:** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Klient niskiego poziomu (generowany):** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Pobiera bieżące dane głębokości rynku (DOM) dla symbolu.

        Returns:
            MarketBookGetData: Lista wpisów księgi dla DOM symbolu.
        """
```

**Wiadomość żądania:**

```protobuf
MarketBookGetRequest {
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

Zwraca obiekt `MarketBookGetData`.

**Pola MarketBookGetData:**

| Field                  | Type                     | Description                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Lista wpisów księgi zleceń           |

**Pola MrpcMqlBookInfo:**

| Field                  | Type      | Description                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Typ zlecenia (enum)                 |
| `price`                | `double`  | Poziom ceny                          |
| `volume`               | `int64`   | Wolumen w lotach (legacy)            |
| `volume_real`          | `double`  | Rzeczywisty wolumen w lotach         |

---

## 🧱 Powiązane enumy (z proto)

### `BookType`

Używane w `MrpcMqlBookInfo` do wskazania typu wpisu księgi zleceń.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Zlecenie Sell                        |
| `BOOK_TYPE_BUY`         | 1     | Zlecenie Buy                         |
| `BOOK_TYPE_SELL_MARKET` | 2     | Zlecenie Sell po cenie rynkowej      |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Zlecenie Buy po cenie rynkowej       |

**Użycie:**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Access enum values
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 Tylko najważniejsze

* **Co to jest.** Pobiera bieżące dane rynkowe Level 2 (księga zleceń) dla symbolu.
* **Dlaczego jest potrzebne.** Analizuj głębokość rynku, płynność bid/ask i przepływ zleceń.
* **Wymagana subskrypcja.** Najpierw musisz wywołać `market_book_add`.

---

## 🎯 Cel

Użyj tego, aby:

* Pobrać bieżącą migawkę DOM
* Analizować poziomy płynności bid/ask
* Monitorować głębokość księgi zleceń
* Identyfikować strefy wsparcia/oporu
* Obliczać wolumen na poziomach ceny
* Wykrywać duże zlecenia (wykrywanie zleceń iceberg)
* Analizować mikrostrukturę rynku

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[MarketBookGet - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Wymagana subskrypcja:** musisz wywołać `market_book_add` przed tą metodą.
* **Puste dane:** zwraca pustą listę, jeśli dane DOM są niedostępne.
* **Wsparcie brokera:** nie wszyscy brokerzy udostępniają dane DOM.
* **Migawka w czasie rzeczywistym:** zwraca bieżący stan w momencie żądania.
* **Pola wolumenu:** używaj `volume_real` (double) zamiast `volume` (int64).
* **Poziomy ceny:** posortowane według ceny (najlepszy bid/ask pierwszy).

---

## 🔗 Przykłady użycia

### 1) Pobierz bieżące dane DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # Najpierw subskrybuj DOM
        await account.market_book_add("EURUSD")

        # Pobierz dane DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Głębokość rynku EURUSD:")
        print(f"Łączna liczba poziomów: {len(dom_data.mql_book_infos)}\n")

        print(f"{'Typ':<10} {'Cena':<15} {'Wolumen':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Pokaż pierwsze 10 poziomów
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analizuj spread bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Brak dostępnych danych DOM dla {symbol}")
            return

        # Rozdziel zlecenia kupna i sprzedaży
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ANALIZA SPREAD] {symbol}")
            print(f"  Najlepszy Bid: {best_bid.price:.5f} (Wolumen: {best_bid.volume_real:.2f})")
            print(f"  Najlepszy Ask: {best_ask.price:.5f} (Wolumen: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Oblicz całkowitą płynność

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # Oblicz całkowity wolumen według strony
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Łączna liczba poziomów DOM: {len(dom_data.mql_book_infos)}")
        print(f"  Wolumen strony BUY: {buy_volume:.2f} lots")
        print(f"  Wolumen strony SELL: {sell_volume:.2f} lots")
        print(f"  Wolumen całkowity: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Silna płynność strony BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Silna płynność strony SELL")
            else:
                print("  [SIGNAL] Zrównoważona płynność")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Znajdź poziomy wsparcia/oporu

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[KLUCZOWE POZIOMY] {symbol} - Poziomy o największym wolumenie:\n")
        print(f"{'Pozycja':<6} {'Typ':<10} {'Cena':<15} {'Wolumen':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Skupiska dużego wolumenu mogą działać jako wsparcie/opór")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Monitoruj nierównowagę DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Monitoruj nierównowagę DOM przez określony czas"""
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
        print(f"[MONITORING] Nierównowaga DOM dla {symbol} przez {duration} sekund\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Oblicz nierównowagę
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Wyczyść ekran
                print("\033[2J\033[H")

                print(f"=== Nierównowaga DOM {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nNierównowaga: {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Silna presja BUY")
                elif imbalance < -20:
                    print("\n[SIGNAL] Silna presja SELL")
                else:
                    print("\n[SIGNAL] Zrównoważony rynek")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[STOPPED] Monitorowanie zakończone")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analiza wolumenu według ceny (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # Grupuj wolumen według przedziałów ceny (np. zakresy po 5 pips)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Zaokrąglij cenę do najbliższego przedziału
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Sortuj według ceny
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[WOLUMEN WEDŁUG CENY] {symbol} (przedziały po {pip_range} pips)\n")
        print(f"{'Zakres cen':<20} {'Wolumen':<15} {'Słupek':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Pokaż pierwsze 15 przedziałów
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Zobacz także

* [MarketBookAdd](./market_book_add.md) - Subskrybuj aktualizacje DOM
* [MarketBookRelease](./market_book_release.md) - Anuluj subskrypcję DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Pobierz bieżące ceny tick
