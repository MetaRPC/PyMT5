# Przewodnik po streamingu gRPC i zarządzaniu subskrypcjami

> **Kompletny przewodnik** po pracy z subskrypcjami w czasie rzeczywistym w PyMT5

Ten dokument obejmuje:

- ✅ **Jak poprawnie subskrybować** strumienie danych rynkowych
- ✅ **Jak zatrzymywać subskrypcje** bez wycieków zasobów
- ✅ **Częste wzorce** od prostych do zaawansowanych
- ✅ **Architekturę** i wbudowane mechanizmy bezpieczeństwa
- ✅ **Rozwiązywanie problemów** i dobre praktyki

---

## Spis treści

1. [Szybki start - Prosta subskrypcja](#szybki-start-prosta-subskrypcja)
2. [Dostępne metody streamingu](#dostępne-metody-streamingu)
3. [Kompletne wzorce (Prosty → Zaawansowany)](#kompletne-wzorce-prosty-zaawansowany)
4. [Problem: Dlaczego strumienie wymagają zarządzania](#problem-dlaczego-strumienie-wymagają-zarządzania)
5. [Rozwiązania i dobre praktyki](#rozwiązania-i-dobre-praktyki)
6. [Zaawansowane przykłady z enumami](#zaawansowane-przykłady-z-enumami)
7. [Wiele równoczesnych strumieni](#wiele-równoczesnych-strumieni)
8. [Architektura i bezpieczeństwo](#uwagi-o-architekturze)
9. [Rozwiązywanie problemów](#rozwiązywanie-problemów-i-wycieki-zadań-async)

---

## Szybki start - Prosta subskrypcja

### 1️⃣ Najprostszy wzorzec (Auto-timeout)

**Użyj asyncio.wait_for** - automatycznie zatrzymuje się po upływie czasu:

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Konfiguracja połączenia
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Strumieniuj przez 10 sekund - zatrzymuje się automatycznie!
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream zakończony")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(main())
```

**Kiedy używać:** Szybkie przykłady, testowanie, krótkie sesje monitorowania

---

### 2️⃣ Wzorzec ręcznej kontroli

**Dla pełnej kontroli** - to ty decydujesz, kiedy zatrzymać:

```python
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

    # ✅ Utwórz zdarzenie anulowania
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Cena: {tick.bid:.5f}")

    # Uruchom monitorowanie w tle
    monitor_task = asyncio.create_task(monitor_prices())

    # ... wykonuj inną pracę ...

    # Zatrzymaj w razie potrzeby
    await asyncio.sleep(5)
    cancel_event.set()  # Zasygnalizuj strumieniowi zatrzymanie
    await asyncio.sleep(0.5)  # Daj strumieniowi czas na sprzątanie

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(main())
```

**Kiedy używać:** Długoterminowe monitorowanie, usługi w tle, aplikacje produkcyjne

---

## Dostępne metody streamingu

### MT5Account (Niskopoziomowe strumienie)

Wszystkie metody streamingu zwracają **generatory asynchroniczne**, które zwracają obiekty danych.

| Metoda | Opis | Zwraca (generator asynchroniczny) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Ticki cenowe w czasie rzeczywistym dla symboli | `OnSymbolTickData` |
| `on_trade()` | Zdarzenia handlowe (zlecenia wykonane, zmodyfikowane itp.) | `OnTradeData` |
| `on_position_profit()` | Aktualizacje P&L pozycji | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickety zleceń/pozycji | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Niskopoziomowe zdarzenia transakcji handlowych | `OnTradeTransactionData` |

**Wszystkie obsługują parametr `cancellation_event` dla eleganckiego zatrzymywania!**

**Dokumentacja:**

- [Przegląd metod streamingu](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Przykłady:**

- `examples/1_lowlevel/03_streaming_methods.py` - Niskopoziomowe przykłady streamingu

- `examples/2_service/05_service_streaming.py` - Przykłady streamingu średniego poziomu

---

## Kompletne wzorce (Prosty → Zaawansowany)

### Wzorzec 1: Szybki przykład (5-10 sekund)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Auto-timeout - idealny do testowania
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(quick_stream_example())
# Zatrzymuje się po 5 tickach lub 10 sekundach automatycznie ✅
```

---

### Wzorzec 2: Streaming ograniczony liczbą zdarzeń

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Osiągnięto maks. liczbę zdarzeń ({max_events}) - zatrzymywanie")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Poczekaj na eleganckie sprzątanie
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(event_limited_streaming())
```

---

### Wzorzec 3: Zatrzymanie na podstawie warunku

```python
async def condition_based_stop():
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

    try:
        # ✅ Zatrzymaj, gdy zostanie spełniony konkretny warunek
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Cena: {tick.bid:.5f}")

            # Zatrzymaj, jeśli cena przekroczy próg
            if tick.bid > 1.10000:
                print("Osiągnięto cenę docelową!")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(condition_based_stop())
```

---

### Wzorzec 4: Usługa w tle z ręczną kontrolą

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Uruchom monitorowanie w tle"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Wewnętrzna pętla monitorowania"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Przetwarzaj każdy tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Twoja logika tutaj...

    async def stop(self):
        """Zatrzymaj monitorowanie elegancko"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Daj czas na sprzątanie
            await self.task

# Użycie:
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Monitorowanie... Naciśnij Ctrl+C, aby zatrzymać")
    await asyncio.sleep(30)  # Monitoruj przez 30 sekund

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(main())
```

---

## Problem: Dlaczego strumienie wymagają zarządzania

Podczas pracy ze streamingiem gRPC w PyMT5 zrozumienie cyklu życia strumienia jest kluczowe:

**Subskrypcje strumieni** (`on_symbol_tick`, `on_trade` itp.) to **aktywne zadania async z połączeniami sieciowymi**, które działają dalej, aż zostaną jawnie zatrzymane.

---

## Wyjaśnienie problemu

### Co się dzieje bez właściwego sprzątania

```python
# ❌ ŹLE: Strumień działa w nieskończoność
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLEM: Strumień nadal działa w tle!
                   # ❌ PROBLEM: Połączenie gRPC nie zostało zamknięte!

    # ❌ Strumień nadal zużywa zasoby
    # ❌ Połączenie sieciowe pozostaje otwarte
    # ❌ Pamięć stopniowo się gromadzi
```

**Rezultat:**

- Zadanie async w tle nadal zużywa zasoby
- Terminal MT5 nadal wysyła aktualizacje
- **Wyciek zadań async** - zadania gromadzą się w pętli zdarzeń
- Połączenie sieciowe pozostaje otwarte
- Wiele porzuconych strumieni = **poważny wyciek zasobów**

---

## Rozwiązania i dobre praktyki

## Rozwiązanie 1: Zawsze używaj cancellation_event ✅

### Wzorzec 1: Utwórz cancellation_event wcześnie

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ KLUCZOWE: Utwórz zdarzenie anulowania
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Przekaż do strumienia
        ):
            tick = tick_data.symbol_tick
            print(f"Cena: {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ POPRAWNIE: Zasygnalizuj zatrzymanie
                break

    finally:
        # ✅ KLUCZOWE: Daj strumieniowi czas na sprzątanie
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(proper_cancellation())
```

### Wzorzec 2: Timeout z asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Cena: {tick_data.symbol_tick.bid:.5f}")

        # ✅ Automatycznie zatrzymuje się po 30 sekundach
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Strumień osiągnął timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(timeout_pattern())
```

---

## Rozwiązanie 2: Zawsze sprzątaj w bloku finally ✅

**KLUCZOWE:** Zawsze rozłączaj i czekaj na sprzątanie strumienia

### ✅ POPRAWNIE - Właściwe sprzątanie

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Przetwarzaj dane...
            pass

    finally:
        # ✅ KLUCZOWE: Właściwa sekwencja sprzątania
        # Krok 1: Zasygnalizuj wszystkim strumieniom zatrzymanie
        cancel_event.set()

        # Krok 2: Poczekaj na eleganckie sprzątanie (0.5-1.0 sekundy)
        await asyncio.sleep(0.5)

        # Krok 3: Zamknij kanał gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(proper_cleanup())
```

---

## Częste błędy przy streamingu

### ❌ Błąd 1: Brak zdarzenia anulowania

```python
# ❌ ŹLE: Brak sposobu na eleganckie zatrzymanie strumienia
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Jeśli chcesz zatrzymać - NIE MOŻESZ zrobić tego elegancko!
```

**Poprawka:**
```python
# ✅ POPRAWNIE: Można zatrzymać elegancko w dowolnym momencie
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # Teraz można wywołać cancel_event.set(), aby zatrzymać
```

---

### ❌ Błąd 2: Break bez sprzątania

```python
# ❌ ŹLE: Break nie sprząta zasobów
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Strumień nadal działa!

    # ❌ Brak sprzątania - wyciek zasobów!
```

**Poprawka:**
```python
# ✅ POPRAWNIE: Właściwe sprzątanie w finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Czas na sprzątanie
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")
```

---

### ❌ Błąd 3: Brak rozłączenia

```python
# ❌ ŹLE: Kanał nigdy nie zamknięty
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Przetwarzaj...
        pass

    # ❌ Zapomniano rozłączyć - wyciek połączenia!
```

**Poprawka:**
```python
# ✅ POPRAWNIE: Zawsze rozłączaj w finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Przetwarzaj...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ KLUCZOWE: zamyka kanał gRPC
```

---

## Zaawansowane przykłady z enumami

### Przykład 1: Filtrowanie zdarzeń handlowych według typu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Monitoruj zdarzenia handlowe i filtruj według typu, używając enumów protobuf.
    Pokazuje, jak pracować z SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Użycie enumów protobuf do filtrowania
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Monitorowanie transakcji handlowych (filtrowane według typu)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtruj według typu transakcji, używając enumów
                if tx.type == ORDER_ADD:
                    print(f"[NOWE ZLECENIE] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Cena={tx.price:.5f}, Wolumen={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ZLECENIE USUNIĘTE] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NOWA TRANSAKCJA] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Cena={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(filter_trade_events())
```

---

### Przykład 2: Sortowanie i filtrowanie pozycji według zysku

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Monitoruj zyski pozycji i sortuj według P&L.
    Pokazuje zaawansowane przetwarzanie danych ze streamingiem.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Monitorowanie pozycji (sortowane według zysku)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Zbierz wszystkie zaktualizowane pozycje
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Sortuj według zysku (malejąco - zwycięzcy najpierw)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[AKTUALIZACJA] Łącznie pozycji: {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Zysk':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Pokaż 5 najlepszych zwycięzców i 5 najgorszych przegranych
            for pos in positions_sorted[:5]:  # 5 najlepszych zwycięzców
                status = "✅ ZYSK" if pos.profit > 0 else "❌ STRATA"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... pominięto środkowe pozycje ...")

            for pos in positions_sorted[-5:]:  # 5 najgorszych przegranych
                status = "✅ ZYSK" if pos.profit > 0 else "❌ STRATA"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Oblicz statystyki
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"Łączny P&L: {total_profit:+.2f} | Wygrane: {winners} | Przegrane: {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Przykład 3: Filtrowanie zleceń według stanu i typu

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Monitoruj zdarzenia handlowe i filtruj zlecenia według stanu i typu.
    Pokazuje złożone filtrowanie z użyciem wielu enumów.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Zdefiniuj wartości enum do filtrowania
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Monitorowanie zleceń oczekujących (filtrowane według stanu)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Przetwarzaj nowe zlecenia - filtruj tylko oczekujące zlecenia limit
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NOWE OCZEKUJĄCE] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Przetwarzaj zlecenia ze zmienionym stanem - pokaż tylko zrealizowane lub anulowane
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[ZREALIZOWANE] Zlecenie #{current.ticket} zostało zrealizowane: "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[ANULOWANE] Zlecenie #{current.ticket} zostało anulowane: "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(filter_orders_by_state())
```

---

### Przykład 4: Agregacja ticków wielu symboli z sortowaniem

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agreguj ticki z wielu symboli i sortuj według spreadu.
    Pokazuje zaawansowane przetwarzanie danych z wieloma symbolami.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Śledź najnowszy tick dla każdego symbolu
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Monitorowanie {len(symbols)} symboli, sortowanie według spreadu...")
        print("-" * 80)

        update_interval = 5  # Drukuj posortowane wyniki co 5 ticków
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Zaktualizuj najnowszy tick dla symbolu
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Co N ticków pokaż posortowane podsumowanie
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Podsumowanie ticków (sortowane według spreadu):")
                print("-" * 80)
                print(f"{'Lp.':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticki':<8}")
                print("-" * 80)

                # ✅ Oblicz spready i posortuj
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Sortuj według spreadu (rosnąco - najciaśniejsze najpierw)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Wyświetl posortowane wyniki
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Dla par 4-cyfrowych
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Otrzymano łącznie ticków: {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Wiele równoczesnych strumieni

### Przykład: Uruchamianie wielu strumieni jednocześnie

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Uruchom wiele metod streamingu jednocześnie.
    Pokazuje właściwe zarządzanie wieloma strumieniami.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Pojedyncze zdarzenie anulowania dla WSZYSTKICH strumieni
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Monitoruj dane ticków"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[BŁĄD TICK] {e}")

    async def stream_trades():
        """Monitoruj zdarzenia handlowe"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Otrzymano zdarzenie: {trade_data.type}")
        except Exception as e:
            print(f"[BŁĄD TRADE] {e}")

    async def stream_profits():
        """Monitoruj zyski pozycji"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} pozycji zaktualizowanych")
        except Exception as e:
            print(f"[BŁĄD PROFIT] {e}")

    async def auto_stop(duration: float):
        """Automatyczne zatrzymanie po czasie"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Automatyczne zatrzymanie po {duration} sekundach...")
        cancel_event.set()

    try:
        print("Uruchamianie wielu równoczesnych strumieni...")
        print("-" * 60)

        # ✅ Uruchom wszystkie strumienie jednocześnie
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Zatrzymaj wszystkie po 30 sekundach
        )

    finally:
        # ✅ Upewnij się, że zdarzenie anulowania jest ustawione
        cancel_event.set()

        # ✅ Poczekaj, aż wszystkie strumienie posprzątają
        await asyncio.sleep(0.5)

        # ✅ Rozłącz (zamyka kanał)
        try:
            await account.disconnect()
            print("[GOTOWE] Wszystkie strumienie zatrzymane elegancko")
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Uwagi o architekturze

### Jak działa streaming w Pythonie w MT5Account

**🔑 Kluczowe zrozumienie:**

**WSZYSTKIE metody streamingu** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) wewnętrznie używają **tego samego ukrytego mechanizmu**: `execute_stream_with_reconnect`.

Dlatego:
- Zachowanie pętli while dotyczy **WSZYSTKICH** operacji streamingu
- Mechanizm `cancellation_event` jest wymagany dla **WSZYSTKICH** metod streamingu
- Zasady sprzątania zasobów są **identyczne** dla wszystkich operacji streamingu

**Użytkownicy nie widzą tego bezpośrednio** - gdy wywołujesz `account.on_symbol_tick()`, wewnętrznie wywołuje ono `execute_stream_with_reconnect`, które zawiera nieskończoną pętlę ponownego łączenia.

**Przepływ danych:**

```
Kod użytkownika (pętla async for)
    ↓
Generator asynchroniczny (zwraca dane)
    ↓
execute_stream_with_reconnect (zadanie async w tle)
    ↓
gRPC ClientStream
    ↓
Sieć (do terminala MT5)
```

**Propagacja anulowania:**
```
Kod użytkownika → cancellation_event → generator asynchroniczny → wywołanie gRPC → Sieć
```

**Gdy ustawisz cancellation_event:**

1. Użytkownik wywołuje `cancel_event.set()` w swoim kodzie
2. Pętla while sprawdza warunek przy następnej iteracji:
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Po .set() → oba warunki False → pętla ZATRZYMUJE SIĘ
   ```
3. Bieżąca iteracja się kończy (async for zwraca ostatnie dane)
4. Blok `finally` się wykonuje → `stream.cancel()` zamyka strumień gRPC ✅
5. Pętla przerywa (brak nowych tworzonych strumieni)
6. Połączenie sieciowe się zamyka
7. Zasoby zwolnione ✅

**Kluczowy wniosek:** Pętla while sprawdza `cancellation_event.is_set()` **przy każdej iteracji**. Wywołanie `.set()` sprawia, że pętla kończy się po zakończeniu bieżącego strumienia.

### Mechanizm sprzątania MT5Account

⚠️ **Ważne:** Ten mechanizm jest **wewnętrzny dla WSZYSTKICH metod streamingu**. Gdy wywołujesz dowolną metodę streamingu (`on_symbol_tick`, `on_trade` itp.), w rzeczywistości używasz `execute_stream_with_reconnect` za kulisami.

Metoda `execute_stream_with_reconnect` ma wbudowaną logikę ponownego łączenia z automatycznym sprzątaniem strumienia:

```python
# W MT5Account (rzeczywista struktura)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ KLUCZOWE: Nieskończona pętla ponownego łączenia
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Zwróć dane użytkownikowi
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Błąd sieci → spróbuj połączyć ponownie
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ ZAWSZE zamyka bieżący strumień gRPC

        # Logika ponownego łączenia
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ Pętla kontynuuje → tworzy NOWY strumień
        else:
            break  # Wyjście tylko tutaj
```

**Co to oznacza:**

✅ **Co ROBI:**
- Automatycznie zamyka bieżący strumień gRPC (w bloku `finally`)
- Obsługuje błędy sieci z automatycznym ponownym łączeniem
- Sprząta zasoby dla każdego pojedynczego strumienia

⚠️ **Czego NIE ROBI:**
- **Zatrzymuje pętli ponownego łączenia** bez `cancellation_event`
- **Zapobiega tworzeniu nowych strumieni**

**Kluczowe zrozumienie:**

```python
# ❌ BEZ cancellation_event:
async for tick in account.on_symbol_tick(["EURUSD"]):  # Brak cancellation_event!
    if count >= 10:
        break  # Użytkownik przerywa → bieżący strumień się zamyka ✅
                # ALE pętla while kontynuuje → tworzy NOWY strumień ❌
                # → WYCIEK: osierocony strumień działa dalej

# ✅ Z cancellation_event:
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Zatrzymuje pętlę while ✅
        break               # Bieżący strumień się zamyka ✅
                            # → CZYSTO: brak nowych tworzonych strumieni
```

**Podsumowanie:**

- ✅ `stream.cancel()` sprząta **bieżący** strumień
- ❌ **Tylko** `cancellation_event.set()` zatrzymuje **pętlę while ponownego łączenia**
- 🔑 **Jak to działa**: `while cancellation_event is None or not cancellation_event.is_set()` sprawdza przy każdej iteracji
- 🔴 **Bez cancellation_event** → warunek while jest zawsze True → pętla działa w nieskończoność → **WYCIEK**
- 🔴 **Z cancellation_event, ale bez .set()** → warunek while pozostaje True → pętla działa w nieskończoność → **WYCIEK**
- ✅ **Z cancellation_event.set()** → warunek while staje się False → pętla się zatrzymuje → **CZYSTO**
- ✅ **MUSISZ wywołać `disconnect()`**, aby zwolnić połączenie gRPC (zamyka ono kanał)

---

## Zalecenia

### ✅ RÓB:

1. **Zawsze używaj `cancellation_event`** z metodami streamingu
2. **Zawsze wywołuj `cancel_event.set()`** przed wyjściem
3. **Zawsze używaj bloków `try/finally`** do sprzątania
4. **Zawsze czekaj 0.5-1.0 sekundy** po ustawieniu cancellation_event
5. **Zawsze rozłączaj** w bloku finally: `await account.disconnect()`
6. **Używaj `asyncio.wait_for()`** dla automatycznych timeoutów
7. **Używaj `asyncio.gather()`**, aby uruchamiać wiele strumieni jednocześnie

### ❌ NIE RÓB:

1. **Nigdy nie rozpoczynaj streamingu bez cancellation_event**
2. **Nigdy nie przerywaj pętli bez ustawienia cancellation_event**
3. **Nigdy nie zapominaj o bloku finally** z kodem sprzątającym
4. **Nigdy nie pomijaj okresu oczekiwania** po anulowaniu
5. **Nigdy nie zostawiaj otwartego kanału** po streamingu
6. **Nigdy nie ignoruj wyjątków** ze strumieni

---

## Rozwiązywanie problemów i wycieki zadań async

### Sprawdzanie wycieków zadań

```python
import asyncio

async def check_task_leaks():
    # Przed streamingiem
    before = len(asyncio.all_tasks())
    print(f"Zadania przed: {before}")

    # Twój kod streamingu tutaj...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Ostrzeżenie przy rozłączaniu: {e}")

    # Po streamingu (poczekaj chwilę na sprzątanie)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Zadania po: {after}")
    print(f"Wyciekłe zadania: {after - before}")
    # Powinno być 0-1, jeśli poprawnie posprzątane

asyncio.run(check_task_leaks())
```

### Debugowanie oczekujących zadań

```python
import asyncio

async def debug_pending_tasks():
    # Pobierz wszystkie zadania
    tasks = asyncio.all_tasks()

    print(f"Łącznie oczekujących zadań: {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Zadanie {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  WCIĄŻ DZIAŁA!")
        print()
```

### Częste wzorce wycieków

1. **Brak użycia cancellation_event:**
   ```python
   # ❌ Wyciek: strumień nigdy się nie zatrzymuje
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Zapomniano o parametrze cancellation_event
       pass
   ```

2. **Brak ustawienia cancellation_event:**
   ```python
   # ❌ Wyciek: strumień działa dalej po break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Zapomniano cancel_event.set()
   ```

3. **Brak zamknięcia kanału:**
   ```python
   # ❌ Wyciek: połączenie pozostaje otwarte
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Zapomniano await account.disconnect()
   ```

---

## Zobacz także

* **[Przegląd metod streamingu](../MT5Account/MT5Account.Master.Overview.md)** - Pełna dokumentacja metod streamingu
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Dokumentacja streamingu ticków
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Dokumentacja zdarzeń handlowych
* **[Dokumentacja Python asyncio](https://docs.python.org/3/library/asyncio.html)** - Oficjalny przewodnik po asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Oficjalny przewodnik po gRPC Python

---

**Pamiętaj:** Strumienie to potężne narzędzia do danych rynkowych w czasie rzeczywistym, ale wymagają właściwego zarządzania cyklem życia. Opanuj cancellation_event, zawsze sprzątaj w blokach finally, a twój kod streamingu będzie solidny i wolny od wycieków. Udanego streamingu! 🚀
