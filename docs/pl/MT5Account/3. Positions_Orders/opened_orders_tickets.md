# Pobieranie identyfikatorów ticketów otwartych zleceń i pozycji

> **Żądanie:** identyfikatory ticketów wszystkich aktualnie otwartych zleceń i pozycji (lekka alternatywa dla pełnych szczegółów).

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.opened_orders_tickets(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja proto:** `OpenedOrdersTickets` (zdefiniowana w `mt5-term-api-account-helper.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Klient niskiego poziomu (generowany):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Tylko najważniejsze

* **Co to jest.** Pobierz tylko identyfikatory ticketów otwartych zleceń i pozycji bez pełnych szczegółów.
* **Dlaczego jest potrzebne.** Lekkie sprawdzenie, jakie zlecenia/pozycje istnieją. Wydajniejsze niż `opened_orders()`.
* **Kiedy używać.** Używaj tego, gdy potrzebujesz tylko identyfikatorów ticketów. Użyj `opened_orders()` dla pełnych szczegółów.

---

## 🎯 Cel

Użyj tego, aby uzyskać tylko identyfikatory ticketów:

* Sprawdź, które zlecenia/pozycje są aktualnie otwarte
* Śledź identyfikatory ticketów do późniejszych zapytań
* Wydajnie monitoruj nowe/zamknięte zlecenia
* Lżejszy ładunek niż pełne `opened_orders()`
* Szybkie sprawdzenie istnienia przed pobraniem pełnych szczegółów

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**-> [opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Sygnatura metody

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Wiadomość żądania:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Wiadomość odpowiedzi:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Dane wejściowe

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcjonalnie)| Termin dla wywołania gRPC (data i czas UTC)            |
| `cancellation_event` | `asyncio.Event` (opcjonalnie) | Zdarzenie anulujące operację                 |

**Brak dodatkowych parametrów** - ta metoda zwraca tylko identyfikatory ticketów.

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone

# Z terminem
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Bez terminu
data = await account.opened_orders_tickets()
```

---

## ⬆️ Dane wyjściowe - `OpenedOrdersTicketsData`

| Field                       | Type                | Python Type    | Description                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Lista identyfikatorów ticketów zleceń oczekujących |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Lista identyfikatorów ticketów otwartych pozycji   |

**Wartość zwracana:** metoda zwraca obiekt `OpenedOrdersTicketsData` z obiema listami dostępnymi jako atrybuty.

---

## 🧱 Powiązane enumy (z proto)

Ta metoda nie używa enumów.

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC.
* **Lekkie:** zwracane są tylko identyfikatory ticketów - znacznie mniejszy ładunek niż `opened_orders()`.
* **Dwie oddzielne listy:** tickety zleceń i tickety pozycji znajdują się w osobnych listach.
* **Wymagane połączenie:** najpierw musisz wywołać `connect_by_host_port()` lub `connect_by_server_name()`.
* **Bezpieczeństwo wątków:** można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.

---

## 🔗 Przykłady użycia

### 1) Pobierz wszystkie identyfikatory ticketów

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Tickety zleceń: {data.opened_orders_tickets}")
        print(f"Tickety pozycji: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sprawdź, czy ticket istnieje

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Sprawdź, czy identyfikator ticketu istnieje wśród otwartych zleceń/pozycji"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Znaleziono ticket #{ticket}")
    else:
        print(f"[INFO] Nie znaleziono ticketu #{ticket}")

    return exists

# Użycie:
if await ticket_exists(account, 123456):
    print("Zlecenie/pozycja nadal otwarte")
```

### 3) Monitoruj zmiany ticketów

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitoruj zmiany w identyfikatorach ticketów"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nowy ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Zamknięty ticket: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Użycie:
# await monitor_tickets(account, interval=5.0)
```

### 4) Pobierz wszystkie tickety połączone

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Pobierz wszystkie tickety zleceń i pozycji połączone"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Łączna liczba ticketów: {len(all_tickets)}")
    return all_tickets

# Użycie:
tickets = await get_all_tickets(account)
print(f"Wszystkie tickety: {tickets}")
```

### 5) Porównaj z poprzednią migawką

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Porównaj bieżące tickety z poprzednią migawką"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nowe zlecenia: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Zamknięte zlecenia: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nowe pozycje: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Zamknięte pozycje: {result['closed_positions']}")

    return result

# Użycie:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Typowe wzorce

### Szybkie sprawdzenie liczby

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Pobierz liczbę zleceń i pozycji"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Operacje na zbiorach ticketów

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Pobierz identyfikatory ticketów jako zbiory dla łatwego porównania"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Zobacz także

* [opened_orders](./opened_orders.md) - Pobierz pełne szczegóły zleceń i pozycji
* [positions_total](./positions_total.md) - Pobierz tylko liczbę (jeszcze lżejsze)
* [positions_history](./positions_history.md) - Pobierz historyczne zamknięte pozycje
