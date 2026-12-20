# Strumieniowanie zysku/straty pozycji w czasie rzeczywistym

> **Żądanie:** subskrybuj aktualizacje zysku/straty otwartych pozycji w czasie rzeczywistym.

**Informacje o API:**

* **API Python:** `MT5Account.on_position_profit(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.SubscriptionService`
* **Definicja proto:** `OnPositionProfit` (zdefiniowana w `mt5-term-api-subscriptions.proto`)

### RPC

* **Usługa:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Klient niskiego poziomu (generowany):** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 Tylko najważniejsze

* **Co to jest.** Okresowy strumień aktualizacji zysku/straty pozycji.
* **Dlaczego jest potrzebne.** Monitoruj P&L, implementuj logikę stop-loss, śledź wyniki konta.
* **Okresowe aktualizacje.** Aktualizacje wysyłane w określonych interwałach (np. co 500 ms).

---

## 🎯 Cel

Użyj tego, aby:

* Monitorować zysk/stratę otwartych pozycji w czasie rzeczywistym
* Implementować dynamiczną logikę stop-loss i take-profit
* Śledzić wyniki konta w czasie rzeczywistym
* Konfigurować alerty zysku/straty
* Budować pulpity P&L w czasie rzeczywistym
* Natychmiast wykrywać zmiany pozycji

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**[OnPositionProfit - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subskrybuje aktualizacje zysku otwartych pozycji w czasie rzeczywistym.

        Yields:
            OnPositionProfitData: Dane aktualizacji zysku.
        """
```

**Wiadomość żądania:**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Dane wejściowe

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interwał w milisekundach do odpytywania serwera |
| `ignore_empty`       | `bool`                         | Pomiń klatki bez zmian (domyślnie True)       |
| `cancellation_event` | `Optional[asyncio.Event]`      | Zdarzenie anulujące strumieniowanie (opcjonalnie) |

---

## ⬆️ Dane wyjściowe - Generator asynchroniczny

Zwraca generator asynchroniczny, który produkuje obiekty `OnPositionProfitData`.

**Pola OnPositionProfitData:**

| Field                         | Type                                   | Description                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Typ aktualizacji                     |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Nowo otwarte pozycje                 |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Pozycje ze zmianami zysku            |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Zamknięte pozycje                    |
| `account_info`                | `OnEventAccountInfo`                   | Bieżące informacje o koncie          |
| `terminal_instance_guid_id`   | `str`                                  | Identyfikator instancji terminala    |

**Pola OnPositionProfitPositionInfo:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Indeks pozycji na liście                 |
| `ticket`          | `uint64` | Numer ticketu pozycji                    |
| `profit`          | `double` | Bieżący zysk/strata                      |
| `position_symbol` | `string` | Symbol handlowy                          |

**Pola OnEventAccountInfo:**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Saldo konta                              |
| `equity`          | `double` | Equity konta                             |
| `profit`          | `double` | Całkowity zysk                           |
| `margin`          | `double` | Wykorzystany depozyt                     |
| `margin_free`     | `double` | Wolny depozyt                            |

**Enum typu pozycji (SUB_ENUM_POSITION_TYPE):**

| Name                      | Value | Description                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Pozycja Buy (długa)                  |
| `SUB_POSITION_TYPE_SELL`  | 1     | Pozycja Sell (krótka)                |

**Użycie:**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Access enum values
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody strumieniowania `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_stream_with_reconnect`.
* **Generator asynchroniczny:** metoda zwraca generator asynchroniczny - użyj `async for`, aby konsumować dane.
* **Interwał odpytywania:** wybierz interwał w zależności od potrzeb - krótsze interwały = częstsze aktualizacje, ale większe obciążenie.
* **Ignoruj puste:** ustaw `ignore_empty=True`, aby pomijać aktualizacje, gdy nic się nie zmieniło (zalecane).
* **Trzy listy:** każda aktualizacja zawiera `new_positions`, `updated_positions` i `deleted_positions`.
* **Informacje o koncie:** każda aktualizacja zawiera bieżące saldo, equity i depozyt konta.
* **Zarządzanie zasobami:** zawsze anuluj strumienie po zakończeniu, aby zwolnić zasoby.

---

## 🔗 Przykłady użycia

### 1) Monitoruj P&L wszystkich pozycji

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Odpytuj co 500 ms, pomijaj puste aktualizacje
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Nowe pozycje
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NEW] Pozycja #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Zaktualizowane pozycje (zysk się zmienił)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[UPDATE] Pozycja #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Zamknięte pozycje
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[CLOSED] Pozycja #{pos.ticket} ({pos.position_symbol}): "
                          f"Końcowy P&L={pos.profit:.2f}")

            # Podsumowanie konta
            if update.account_info:
                acc = update.account_info
                print(f"[ACCOUNT] Saldo={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Zysk={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Zatrzymywanie strumienia...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Pulpit całkowitego P&L w czasie rzeczywistym

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Śledź wszystkie pozycje
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Dodaj nowe pozycje
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Zaktualizuj istniejące pozycje
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Usuń zamknięte pozycje
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Oblicz całkowity P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Wyświetl pulpit
            print("\033[2J\033[H")  # Wyczyść ekran
            print("=" * 60)
            print(f"PULPIT P&L W CZASIE RZECZYWISTYM")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Saldo:    ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Depozyt:  ${acc.margin:,.2f}")
                print(f"Wolny:    ${acc.free_margin:,.2f}")
                print(f"Zysk:     ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nOtwarte pozycje: {len(positions)}")
            print(f"Całkowity P&L: ${total_profit:,.2f}\n")

            # Pokaż poszczególne pozycje
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie pulpitu...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Automatyczny take-profit po osiągnięciu celu zysku

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Sprawdź, czy zaktualizowane pozycje osiągnęły cel zysku
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[TARGET] Osiągnięto zysk dla #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Zamknij pozycję
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Zamknij wszystko
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Powodzenie
                        print(f"[SUCCESS] Pozycja #{pos.ticket} zamknięta")
                    else:
                        print(f"[FAILED] Nie udało się zamknąć #{pos.ticket}: "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie automatycznego TP...")

    finally:
        await account.channel.close()

# Zamknij pozycje, gdy osiągną zysk $100
asyncio.run(auto_take_profit(100.0))
```

### 4) Ochrona limitem straty

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Sprawdź nadmierne straty
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[WARNING] Przekroczono limit straty dla #{pos.ticket}: "
                          f"${pos.profit:.2f}")

                    # Zamknięcie awaryjne
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Dopuść większy slippage w sytuacji awaryjnej
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[EMERGENCY] Pozycja #{pos.ticket} zamknięta")
                    else:
                        print(f"[FAILED] Nie udało się zamknąć: {result.error.description}")

    except KeyboardInterrupt:
        print("\nZatrzymywanie ochrony przed stratą...")

    finally:
        await account.channel.close()

# Zamknij pozycje, gdy stracą więcej niż $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Śledzenie statystyk P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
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
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Dodaj nowe pozycje
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Zaktualizuj statystyki
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Oznacz usunięte pozycje
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Wydrukuj statystyki
        print("\n" + "=" * 70)
        print("RAPORT STATYSTYK P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPozycja #{ticket} ({s['symbol']}) - {status}")
            print(f"  Maks. zysk:    ${s['max_profit']:>10,.2f}")
            print(f"  Maks. strata:  ${s['max_loss']:>10,.2f}")
            print(f"  Aktualizacje:  {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  Końcowy P&L:   ${s['final_profit']:>10,.2f}")
            else:
                print(f"  Bieżący P&L:   ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Śledź statystyki przez 5 minut
asyncio.run(track_pnl_stats(300))
```

### 6) Alert o całkowitym zysku konta

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Sprawdź, czy osiągnięto cel
                if total_profit >= target and not alerted:
                    print(f"\n[OSIĄGNIĘTO CEL]")
                    print(f"Całkowity zysk konta: ${total_profit:.2f}")
                    print(f"Saldo: ${update.account_info.balance:.2f}")
                    print(f"Equity: ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Pokaż postęp
                progress = (total_profit / target) * 100
                print(f"\rZysk: ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% celu)", end="")

    except KeyboardInterrupt:
        print("\nZatrzymywanie alertu...")

    finally:
        await account.channel.close()

# Alert, gdy całkowity zysk osiągnie $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Zobacz także

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Pobierz pełne szczegóły pozycji (migawka)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Zamykaj pozycje
* [OnSymbolTick](./on_symbol_tick.md) - Strumieniuj aktualizacje cen
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Pobierz informacje o koncie (migawka)
