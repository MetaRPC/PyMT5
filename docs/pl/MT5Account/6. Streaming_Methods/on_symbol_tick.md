# Strumieniowanie ticków symboli w czasie rzeczywistym

> **Żądanie:** subskrybuj dane tick w czasie rzeczywistym dla określonych symboli.

**Informacje o API:**

* **API Python:** `MT5Account.on_symbol_tick(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.SubscriptionService`
* **Definicja proto:** `OnSymbolTick` (zdefiniowana w `mt5-term-api-subscriptions.proto`)

### RPC

* **Usługa:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Klient niskiego poziomu (generowany):** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Strumień ticków cenowych w czasie rzeczywistym dla określonych symboli.
* **Dlaczego jest potrzebne.** Monitoruj ceny na żywo, implementuj strategie oparte na tickach, śledź ruchy rynku.
* **Wysoka częstotliwość.** Może generować wiele aktualizacji na sekundę podczas aktywnego handlu.

---

## 🎯 Cel

Użyj tego, aby:

* Monitorować zmiany cen symboli w czasie rzeczywistym
* Implementować strategie handlowe oparte na tickach
* Śledzić spready bid/ask w czasie rzeczywistym
* Budować pulpity cen na żywo
* Natychmiast wykrywać ruchy cen
* Zbierać dane tick do analizy


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subskrybuje dane tick w czasie rzeczywistym dla określonych symboli.

        Yields:
            OnSymbolTickData: Asynchroniczny strumień odpowiedzi z danymi tick.
        """
```

**Wiadomość żądania:**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Nazwy symboli do subskrypcji (np. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące strumieniowanie (opcjonalnie) |

---

## ⬆️ Dane wyjściowe - Generator asynchroniczny

Zwraca generator asynchroniczny, który produkuje obiekty `OnSymbolTickData`.

**Pola OnSymbolTickData:**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Dane tick (patrz poniżej)            |
| `terminal_instance_guid_id`   | `str`                     | Identyfikator instancji terminala    |

**Pola MrpcSubscriptionMqlTick:**

| Field         | Type                          | Description                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Nazwa symbolu                            |
| `time`        | `google.protobuf.Timestamp`   | Czas ostatniej aktualizacji ceny         |
| `time_msc`    | `int64`                       | Czas ostatniej aktualizacji ceny (milisekundy) |
| `bid`         | `float64`| Bieżąca cena Bid                         |
| `ask`         | `float64`| Bieżąca cena Ask                         |
| `last`        | `float64`| Cena ostatniej transakcji (Last)         |
| `volume`      | `uint64` | Wolumen dla bieżącej ceny Last           |
| `volume_real` | `float64`| Wolumen dla bieżącej ceny Last (rzeczywisty) |
| `flags`       | `uint32` | Flagi tick (wskazanie buy/sell)          |


---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OnSymbolTick - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody strumieniowania `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_stream_with_reconnect`.
* **Generator asynchroniczny:** metoda zwraca generator asynchroniczny - użyj `async for`, aby konsumować dane.
* **Wiele symboli:** możesz subskrybować wiele symboli w jednym strumieniu.
* **Anulowanie:** przekaż `asyncio.Event` i wywołaj `event.set()`, aby płynnie zatrzymać strumień.
* **Wysoka częstotliwość:** strumienie tick mogą mieć bardzo wysoką częstotliwość - upewnij się, że Twoje przetwarzanie jest wydajne.
* **Zarządzanie zasobami:** zawsze anuluj strumienie po zakończeniu, aby zwolnić zasoby.
* **Obsługa błędów:** błędy są zgłaszane jako wyjątki - opakuj w try/except, aby je obsłużyć.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. 
  Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.

---

## 🔗 Przykłady użycia

### 1) Monitoruj ticki na żywo dla EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Subskrybuj ticki EURUSD
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Zatrzymywanie strumienia tick...")

    finally:
        await account.channel.close()

# Uruchom
asyncio.run(monitor_ticks())
```

### 2) Monitoruj wiele symboli z anulowaniem

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

    # Utwórz zdarzenie anulowania
    cancel_event = asyncio.Event()

    # Zatrzymaj po 30 sekundach
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nZatrzymywanie strumienia...")

    try:
        # Uruchom zadanie automatycznego anulowania
        cancel_task = asyncio.create_task(auto_cancel())

        # Subskrybuj wiele symboli
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # dla par z 4 cyframi

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Śledź statystyki spreadu bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Przechowywanie statystyk
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Zatrzymaj po 60 sekundach
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Wydrukuj statystyki
        print("\n=== Statystyki spreadu ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Odebrane ticki: {len(spread_list)}")
            print(f"  Średni spread: {avg_spread * 10000:.1f} pips")
            print(f"  Minimalny spread: {min_spread * 10000:.1f} pips")
            print(f"  Maksymalny spread: {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) System alertów cenowych

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Ustaw alerty cenowe
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Sprawdź próg górny
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERT] bid {symbol} {tick.bid:.5f} "
                          f"jest POWYŻEJ {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Sprawdź próg dolny
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERT] bid {symbol} {tick.bid:.5f} "
                          f"jest PONIŻEJ {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Zatrzymaj, jeśli wszystkie alerty aktywowane
            if len(triggered) == len(alerts) * 2:
                print("\nWszystkie alerty aktywowane. Zatrzymywanie...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Rejestrator ticków w czasie rzeczywistym do CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    # Zatrzymaj po 5 minutach
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Otwórz plik CSV
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Zapisz do CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"Zarejestrowano {tick_count} ticków...")
                    csvfile.flush()  # Opróżnij na dysk

        await stop_task
        print(f"\nŁącznie zarejestrowanych ticków: {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Równoległe monitorowanie ticków za pomocą zadań

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Przetwarzaj ticki EURUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Ogranicz wyjście

async def process_gbpusd_ticks(account):
    """Przetwarzaj ticki GBPUSD"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Ogranicz wyjście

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
        # Uruchom wiele strumieni równolegle
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nZatrzymywanie strumieni...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Zobacz także

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Pobierz migawkę bieżącego tick (jednorazowo)
* [OnTrade](./on_trade.md) - Strumieniuj zdarzenia handlowe
* [OnPositionProfit](./on_position_profit.md) - Strumieniuj aktualizacje zysku pozycji
