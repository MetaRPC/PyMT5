# MT5Account - Metody strumieniowania - Przegląd

> Strumienie w czasie rzeczywistym: ticki, transakcje, aktualizacje zysku, dziennik transakcji. Użyj tej strony, aby wybrać odpowiednie API do subskrypcji w czasie rzeczywistym.

## 📁 Co się tu znajduje

### Aktualizacje cen w czasie rzeczywistym

* **[on_symbol_tick](./on_symbol_tick.md)** - strumień tick w czasie rzeczywistym dla symboli.

### Zdarzenia handlowe

* **[on_trade](./on_trade.md)** - zmiany pozycji/zleceń (otwarcie, zamknięcie, modyfikacja).
* **[on_trade_transaction](./on_trade_transaction.md)** - szczegółowy dziennik transakcji (pełny ślad audytu).

### Monitorowanie pozycji

* **[on_position_profit](./on_position_profit.md)** - okresowe aktualizacje zysku/straty.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - okresowe listy ticketów (lekkie).

---

## 📚 Samouczki krok po kroku

**Uwaga:** Metody strumieniowania to API oparte na asynchronicznych generatorach. Sprawdź strony poszczególnych metod, aby zobaczyć szczegółowe przykłady wzorców asyncio i obsługi zdarzeń.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Szczegółowe przykłady strumieniowania tick
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Wzorce monitorowania zdarzeń handlowych
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Przykłady rejestrowania transakcji
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Wzorce monitorowania P/L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Przykłady śledzenia ticketów

---

## 🧭 Prostymi słowami

* **on_symbol_tick** -> **strumieniuj ceny na żywo** dla symboli (aktualizacje bid, ask, wolumenu).
* **on_trade** -> **monitoruj zdarzenia handlowe** (pozycja otwarta/zamknięta/zmodyfikowana).
* **on_trade_transaction** -> **szczegółowy dziennik audytu** wszystkich operacji handlowych.
* **on_position_profit** -> **okresowe aktualizacje P/L** dla otwartych pozycji.
* **on_positions_and_pending_orders_tickets** -> **okresowe listy ticketów** (lekkie monitorowanie).

> Praktyczna zasada: potrzebujesz **cen na żywo** -> `on_symbol_tick`; potrzebujesz **powiadomień o transakcjach** -> `on_trade`; potrzebujesz **szczegółowego audytu** -> `on_trade_transaction`; potrzebujesz **monitorowania P/L** -> `on_position_profit`.

---

## Szybki wybór

| Jeśli potrzebujesz...                            | Użyj                                        | Zwraca (strumień asynchroniczny)   | Kluczowe dane wejściowe             |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Tików cen w czasie rzeczywistym                  | `on_symbol_tick`                            | OnSymbolTickData                   | Lista nazw symboli                  |
| Powiadomień o zdarzeniach handlowych             | `on_trade`                                  | OnTradeData                        | *(brak)*                            |
| Szczegółowego dziennika audytu transakcji        | `on_trade_transaction`                      | OnTradeTransactionData             | *(brak)*                            |
| Aktualizacji zysku/straty w czasie rzeczywistym  | `on_position_profit`                        | OnPositionProfitData               | Interwał (ms), flaga ignore_empty   |
| Zmian listy ticketów w czasie rzeczywistym       | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Interwał (ms)                   |

---

## ℹ️ Odniesienia i pułapki

* **Streaming = generatory asynchroniczne** - metody zwracają generatory asynchroniczne, użyj `async for`, aby konsumować dane.
* **Anulowanie** - użyj `asyncio.Event` i wywołaj `event.set()`, aby płynnie zatrzymać strumienie.
* **Generatory asynchroniczne (nie `await`)** - metody strumieniowania zwracają generatory asynchroniczne i są konsumowane za pomocą `async for`, a nie wywoływane zwykłym `await`.
* **on_symbol_tick** - wysoka częstotliwość, może generować wiele aktualizacji na sekundę.
* **on_trade** - wyzwalane przy każdym zdarzeniu handlowym (otwarcie, zamknięcie, modyfikacja, usunięcie).
* **on_trade_transaction** - najbardziej szczegółowe, zawiera wszystkie typy i stany transakcji.
* **on_position_profit** - okresowe aktualizacje w określonych interwałach (np. co 500 ms).
* **Zarządzanie zasobami** - zawsze anuluj strumienie po zakończeniu, aby zamknąć połączenia i zwolnić zasoby.
* **Obsługa błędów** - błędy są zgłaszane jako wyjątki - opakuj w try/except, aby je obsłużyć.
* **Automatyczne ponowne połączenie** - wszystkie strumienie mają wbudowane ponowne połączenie poprzez `execute_stream_with_reconnect`.

---

## 🟢 Minimalne fragmenty kodu

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Strumieniuj ticki na żywo dla EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Zatrzymywanie...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Monitoruj zdarzenia handlowe
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"Nowe pozycje: {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Zamknięte pozycje: {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Monitoruj zysk/stratę pozycji
async def monitor_pnl():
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
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Monitoruj tickety pozycji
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

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Otwarte pozycje: {len(update.position_tickets)}")
            print(f"Zlecenia oczekujące: {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Szczegółowy dziennik transakcji
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"Transakcja: Zlecenie #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, Stan: {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Wiele strumieni z anulowaniem
async def multiple_streams():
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

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Odebrano zdarzenie")

    try:
        # Uruchom wiele strumieni równolegle
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Zatrzymaj wszystkie po 30 sekundach
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Użycie zdarzenia anulowania do kontrolowanego zamknięcia
async def stream_with_cancellation():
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

    async def handle_keyboard_interrupt():
        """Czekaj na Ctrl+C i wyzwól anulowanie"""
        try:
            await asyncio.Event().wait()  # Czekaj w nieskończoność
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Utwórz zadanie do obsługi przerwania z klawiatury
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Strumień z obsługą anulowania
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nKontrolowane zatrzymywanie strumienia...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Zobacz także

* **Informacje o koncie:** [account_summary](../1.%20Account_Information/account_summary.md) - pobierz bieżący stan konta
* **Pozycje:** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - pobierz migawkę bieżących pozycji
* **Informacje o symbolu:** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - pobierz migawkę bieżącej ceny
