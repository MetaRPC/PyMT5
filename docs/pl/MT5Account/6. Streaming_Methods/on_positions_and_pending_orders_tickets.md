# Strumieniowanie ticketów pozycji i zleceń oczekujących

> **Żądanie:** subskrybuj okresowe aktualizacje identyfikatorów ticketów pozycji i zleceń oczekujących.

**Informacje o API:**

* **API Python:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.SubscriptionService`
* **Definicja proto:** `OnPositionsAndPendingOrdersTickets` (zdefiniowana w `mt5-term-api-subscriptions.proto`)

### RPC

* **Usługa:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Klient niskiego poziomu (generowany):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Okresowy strumień identyfikatorów ticketów otwartych pozycji i zleceń oczekujących.
* **Dlaczego jest potrzebne.** Lekkie monitorowanie pozycji/zleceń, wykrywanie zmian bez pełnych danych.
* **Okresowe aktualizacje.** Migawka wysyłana w określonych interwałach (np. co 1000 ms).

---

## 🎯 Cel

Użyj tego, aby:

* Monitorować zmiany liczby pozycji i zleceń
* Wykrywać, kiedy otwierane są nowe pozycje (pojawiają się nowe tickety)
* Wykrywać, kiedy pozycje są zamykane (tickety znikają)
* Lekka alternatywa dla `on_trade`, gdy potrzebujesz tylko identyfikatorów ticketów
* Śledzić cykl życia ticketów bez pobierania pełnych danych pozycji
* Budować wydajne systemy wykrywania zmian


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subskrybuje aktualizacje identyfikatorów ticketów pozycji i zleceń oczekujących.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Migawka ticketów.
        """
```

**Wiadomość żądania:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interwał odpytywania w milisekundach          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące strumieniowanie (opcjonalnie) |

---

## ⬆️ Dane wyjściowe - Generator asynchroniczny

Zwraca generator asynchroniczny, który produkuje obiekty `OnPositionsAndPendingOrdersTicketsData`.

**Pola OnPositionsAndPendingOrdersTicketsData:**

| Field                         | Type                          | Description                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Lista identyfikatorów ticketów otwartych pozycji |
| `pending_order_tickets`       | `repeated uint64`             | Lista identyfikatorów ticketów zleceń oczekujących |
| `server_time`                 | `google.protobuf.Timestamp`   | Znacznik czasu serwera               |
| `terminal_instance_guid_id`   | `str`                         | Identyfikator instancji terminala    |


---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody strumieniowania `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_stream_with_reconnect`.
* **Generator asynchroniczny:** metoda zwraca generator asynchroniczny - użyj `async for`, aby konsumować dane.
* **Okresowe migawki:** każda aktualizacja to pełna migawka (nie zmiany przyrostowe).
* **Lekkie:** zwraca tylko identyfikatory ticketów - używaj, gdy nie potrzebujesz pełnych danych pozycji/zlecenia.
* **Wykrywanie zmian:** porównuj listy ticketów między aktualizacjami, aby wykryć nowe/zamknięte pozycje.
* **Interwał odpytywania:** wybierz interwał w zależności od potrzeb - krótszy = częstsze aktualizacje.
* **Oszczędność zasobów:** znacznie lżejsze niż `on_trade` lub `on_position_profit`.

---

## 🔗 Przykłady użycia

### 1) Monitoruj zmiany ticketów

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Odpytuj co sekundę
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Wykryj nowe pozycje
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Pozycje: {new_positions}")

            # Wykryj zamknięte pozycje
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Pozycje: {closed_positions}")

            # Wykryj nowe zlecenia oczekujące
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Zlecenia: {new_orders}")

            # Wykryj usunięte zlecenia oczekujące
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Zlecenia: {removed_orders}")

            # Pokaż bieżący stan
            print(f"[STATUS] Pozycje: {len(current_positions)}, "
                  f"Zlecenia: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Zatrzymywanie monitora...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Alert przy zmianie liczby pozycji

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Alert przy zmianach
            if current_count > prev_count:
                print(f"\n[ALERT] OTWARTO {current_count - prev_count} pozycję(e)")
                print(f"   Łączna liczba pozycji: {current_count}")
                print(f"   Tickety: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] ZAMKNIĘTO {prev_count - current_count} pozycję(e)")
                print(f"   Pozostałe pozycje: {current_count}")
                print(f"   Tickety: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nZatrzymywanie alertów...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Śledź statystyki pozycji/zleceń

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Zaktualizuj maksymalne liczby
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Zlicz otwarte/zamknięte
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Wydrukuj statystyki
        print("\n" + "=" * 60)
        print("RAPORT STATYSTYK TICKETÓW")
        print("=" * 60)
        print(f"Czas trwania:      {duration_seconds} sekund")
        print(f"Odebrane aktualizacje: {stats['updates']}")
        print(f"Maks. pozycji:     {stats['max_positions']}")
        print(f"Maks. zleceń:      {stats['max_orders']}")
        print(f"Łącznie otwartych: {stats['total_opened']}")
        print(f"Łącznie zamkniętych: {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Śledź przez 5 minut
asyncio.run(track_ticket_statistics(300))
```

### 4) Limiter liczby pozycji

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Osiągnięto limit pozycji!")
                print(f"   Bieżące pozycje: {position_count}/{max_positions}")
                print(f"   Tickety: {list(update.position_tickets)}")
                print(f"   [BLOCK] Nowe pozycje powinny być zablokowane\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Pozycje: {position_count}/{max_positions} "
                      f"({available} dostępnych miejsc)")

    except KeyboardInterrupt:
        print("\nZatrzymywanie limitera...")

    finally:
        await account.channel.close()

# Alert, gdy otwartych jest 5 lub więcej pozycji
asyncio.run(position_count_limiter(5))
```

### 5) Rejestrator zmian ticketów do pliku

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Zarejestruj nowe pozycje
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pozycja otwarta: {ticket}")

                # Zarejestruj zamknięte pozycje
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pozycja zamknięta: {ticket}")

                # Zarejestruj nowe zlecenia
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Zlecenie utworzone: {ticket}")

                # Zarejestruj usunięte zlecenia
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Zlecenie usunięte: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nZatrzymywanie rejestratora...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Lekki pulpit monitorowania pozycji

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Wyczyść ekran
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"PULPIT MONITOROWANIA POZYCJI")
            print("=" * 70)
            print(f"Czas działania: {runtime}")
            print(f"Czas serwera: {server_time}")
            print(f"Ostatnia aktualizacja: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nOtwarte pozycje: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (brak)")

            print(f"\nZlecenia oczekujące: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (brak)")

            print("\n" + "=" * 70)
            print("Naciśnij Ctrl+C, aby zatrzymać")

    except KeyboardInterrupt:
        print("\n\nZatrzymywanie pulpitu...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Zobacz także

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Pobierz migawkę ticketów (jednorazowo)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pobierz pełne dane pozycji (jednorazowo)
* [OnTrade](./on_trade.md) - Strumieniuj szczegółowe zdarzenia handlowe
* [OnPositionProfit](./on_position_profit.md) - Strumieniuj aktualizacje zysku pozycji
