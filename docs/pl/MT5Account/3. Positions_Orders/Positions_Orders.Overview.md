# MT5Account - Pozycje i zlecenia - Przegląd

> Zarządzaj otwartymi pozycjami, zleceniami oczekującymi i historycznymi danymi handlowymi. Odpytuj wartości tick i analizuj wyniki handlowe.

## 📁 Co się tu znajduje

* **[positions_total](./positions_total.md)** - **tylko liczba** otwartych pozycji (lekkie sprawdzenie).
* **[opened_orders](./opened_orders.md)** - **pełne szczegóły** wszystkich zleceń oczekujących i otwartych pozycji.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **tylko identyfikatory ticketów** otwartych zleceń/pozycji (lżejsze niż pełne szczegóły).
* **[order_history](./order_history.md)** - **historyczne zlecenia i transakcje** w zakresie czasu z paginacją.
* **[positions_history](./positions_history.md)** - **historyczne zamknięte pozycje** filtrowane według czasu otwarcia.
* **[tick_value_with_size](./tick_value_with_size.md)** - **wartości tick i rozmiary kontraktów** dla wielu symboli (do obliczania P&L).

---

## 📚 Samouczki krok po kroku

Chcesz szczegółowych wyjaśnień z analizą kodu linia po linii? Sprawdź te przewodniki:

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 Prostymi słowami

* **positions_total** - szybka **liczba** otwartych pozycji (bez szczegółów).
* **opened_orders** - pobierz **kompletną migawkę** wszystkich zleceń oczekujących i otwartych pozycji.
* **opened_orders_tickets** - pobierz **tylko identyfikatory ticketów** (wydajniejsze niż pełne szczegóły).
* **order_history** - pobierz **wcześniejsze zlecenia/transakcje** w zakresie dat.
* **positions_history** - pobierz **zamknięte pozycje** z danymi o zysku/stracie.
* **tick_value_with_size** - pobierz **wartości tick** do obliczania zysku na pip.

> Praktyczna zasada: potrzebujesz **tylko liczby** - `positions_total()`; potrzebujesz **identyfikatorów ticketów** - `opened_orders_tickets()`; potrzebujesz **pełnych szczegółów** - `opened_orders()`; potrzebujesz **historii** - `order_history()` lub `positions_history()`.

---

## Szybki wybór

| Jeśli potrzebujesz                                   | Użyj                      | Zwraca                     | Kluczowe dane wejściowe             |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Liczby otwartych pozycji                             | `positions_total`         | PositionsTotalData (liczba)| *(brak)*                            |
| Pełnych szczegółów otwartych zleceń/pozycji          | `opened_orders`           | OpenedOrdersData (listy)   | Tryb sortowania (opcjonalnie)       |
| Tylko identyfikatorów ticketów otwartych elementów   | `opened_orders_tickets`   | Listy identyfikatorów ticketów | *(brak)*                        |
| Historycznych zleceń w zakresie czasu                | `order_history`           | OrdersHistoryData          | from_dt, to_dt, tryb sortowania, strona |
| Historycznych zamkniętych pozycji                    | `positions_history`       | PositionsHistoryData       | sort_type, zakres czasu otwarcia, strona |
| Wartości tick i rozmiarów kontraktów                 | `tick_value_with_size`    | TickValueWithSizeData      | Lista nazw symboli                  |

---

## ℹ️ Odniesienia i pułapki

* **positions_total** - najszybszy sposób sprawdzenia, czy istnieją jakiekolwiek pozycje (tylko liczba, bez szczegółów).
* **opened_orders vs opened_orders_tickets** - użyj wersji z ticketami dla lżejszego ładunku, gdy potrzebujesz tylko identyfikatorów.
* **order_history vs positions_history** - order_history pobiera zlecenia/transakcje; positions_history pobiera zamknięte pozycje.
* **Paginacja** - order_history i positions_history obsługują paginację dla dużych zbiorów danych (użyj parametrów page i size).
* **Filtry czasu** - order_history używa czasu zamknięcia; positions_history używa czasu otwarcia.
* **Wartość tick** - potrzebna do obliczania P&L na pip/tick; pomnóż przez ruch w pipach i rozmiar lota.
* **Rozmiar kontraktu** - zwykle 100 000 dla głównych par forex, 100 dla metali (zależy od symbolu).

---

## 🟢 Minimalne fragmenty kodu

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Pobierz liczbę otwartych pozycji
data = await account.positions_total()
print(f"Otwarte pozycje: {data.total_positions}")
```

```python
# Pobierz wszystkie otwarte zlecenia i pozycje
data = await account.opened_orders()

print(f"Zlecenia oczekujące: {len(data.opened_orders)}")
print(f"Otwarte pozycje: {len(data.position_infos)}")

# Pokaż pozycje
for pos in data.position_infos:
    print(f"Pozycja #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Pobierz tylko identyfikatory ticketów (lekkie)
data = await account.opened_orders_tickets()

print(f"Tickety zleceń: {data.opened_orders_tickets}")
print(f"Tickety pozycji: {data.opened_position_tickets}")
```

```python
# Pobierz historię zleceń z ostatnich 7 dni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Łączna liczba zleceń: {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Transakcja: ${item.history_deal.profit:.2f}")
```

```python
# Pobierz zamknięte pozycje z ostatnich 30 dni
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Zamknięte pozycje: {len(data.history_positions)}")
print(f"Zysk całkowity: ${total_profit:+.2f}")
```

```python
# Pobierz wartości tick dla symboli
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Wartość tick=${info.TradeTickValue:.2f}, "
          f"Rozmiar kontraktu={info.TradeContractSize:.0f}")
```

```python
# Sprawdź, czy można otworzyć nową pozycję (limit pozycji)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[WARNING] Osiągnięto limit pozycji!")
else:
    print(f"[OK] Można otworzyć jeszcze {max_positions - data.total_positions} pozycję(e)")
```

```python
# Oblicz całkowity pływający P&L
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"Całkowity pływający P&L: ${total_profit:+.2f}")

if total_profit < 0:
    print("[WARNING] Konto w drawdown")
```

```python
# Monitoruj nowe pozycje
async def monitor_positions(interval: float = 5.0):
    """Monitoruj zmiany pozycji"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Nowa pozycja: #{ticket}")
        for ticket in closed:
            print(f"[-] Zamknięta pozycja: #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analizuj wyniki handlowe
async def analyze_performance(days: int = 30):
    """Analizuj wyniki handlowe z ostatnich N dni"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nWyniki (ostatnie {days} dni):")
    print(f"  Łączna liczba transakcji: {total}")
    print(f"  Wygrane: {wins} ({win_rate:.1f}%)")
    print(f"  Przegrane: {losses}")
    print(f"  Zysk netto: ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Oblicz zysk na pip do ustalenia wielkości pozycji
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Oblicz wielkość pozycji na podstawie ryzyka"""
    # Pobierz wartość tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Nie znaleziono symbolu {symbol}")

    info = data.symbol_tick_size_infos[0]

    # Zakładając 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticków na pip

    # Oblicz rozmiar lota
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Ustalanie wielkości pozycji dla {symbol}:")
    print(f"  Ryzyko: ${risk_amount:.2f}")
    print(f"  SL: {sl_pips} pips")
    print(f"  Rozmiar lota: {lots:.2f}")

    return lots

# Użycie:
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Zobacz także

* **Informacje o koncie:** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - pobierz saldo konta, equity, dźwignię
* **Informacje o symbolu:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - pobierz ceny i parametry symboli
* **Operacje handlowe:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - składaj i zarządzaj transakcjami
