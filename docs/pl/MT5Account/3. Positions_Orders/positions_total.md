# Pobieranie całkowitej liczby otwartych pozycji

> **Żądanie:** całkowita liczba aktualnie otwartych pozycji na koncie handlowym.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.positions_total(...)` (zdefiniowane w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.TradeFunctions`
* **Definicja proto:** `PositionsTotal` (zdefiniowana w `mt5-term-api-trade-functions.proto`)
* **Enumy w tej metodzie:** 0 enumów (tylko prosta liczba)

### RPC

* **Usługa:** `mt5_term_api.TradeFunctions`
* **Metoda:** `PositionsTotal(Empty) -> PositionsTotalReply`
* **Klient niskiego poziomu (generowany):** `TradeFunctionsStub.PositionsTotal(request, metadata, timeout)`

## 💬 Tylko najważniejsze

* **Co to jest.** Pobierz całkowitą liczbę otwartych pozycji bez pobierania szczegółowych danych pozycji.
* **Dlaczego jest potrzebne.** Szybkie sprawdzenie otwartych pozycji. Przydatne do zarządzania ryzykiem i logiki handlowej.
* **Kiedy używać.** Używaj tego, gdy potrzebujesz tylko liczby. Użyj `opened_orders()` dla pełnych szczegółów pozycji.

---

## 🎯 Cel

Użyj tego, aby uzyskać prostą liczbę otwartych pozycji:

* Sprawdź, czy istnieją jakiekolwiek otwarte pozycje
* Monitoruj liczbę pozycji przed złożeniem nowych transakcji
* Zaimplementuj limity pozycji (maks. jednoczesnych pozycji)
* Szybkie sprawdzenie stanu bez ładowania pełnych danych pozycji
* Wydajne - minimalny transfer danych

---

## 📚 Samouczek

Szczegółowe wyjaśnienie linia po linii z przykładami znajdziesz tutaj:
**-> [positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**

---

## Sygnatura metody

```python
async def positions_total(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> trade_functions_pb2.PositionsTotalData
```

**Wiadomość żądania:**

```protobuf
message Empty {
  // No parameters needed
}
```

**Wiadomość odpowiedzi:**

```protobuf
message PositionsTotalReply {
  oneof response {
    PositionsTotalData data = 1;
    Error error = 2;
  }
}

message PositionsTotalData {
  int32 total_positions = 1;
}
```

---

## 🔽 Dane wejściowe

| Parameter     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opcjonalnie)| Termin dla wywołania gRPC (data i czas UTC)            |
| `cancellation_event` | `asyncio.Event` (opcjonalnie) | Zdarzenie anulujące operację                 |

**Brak dodatkowych parametrów** - ta metoda zwraca tylko całkowitą liczbę.

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Z terminem (zalecane)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
result = await account.positions_total(deadline=deadline)

# 2. Ze zdarzeniem anulowania
cancel_event = asyncio.Event()
result = await account.positions_total(cancellation_event=cancel_event)

# 3. Bez terminu (używa domyślnego timeoutu, jeśli skonfigurowano)
result = await account.positions_total()
```

---

## ⬆️ Dane wyjściowe - `PositionsTotalData`

| Field             | Type    | Python Type | Description                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `total_positions` | `int32` | `int`       | Całkowita liczba aktualnie otwartych pozycji     |

**Wartość zwracana:** metoda zwraca obiekt `PositionsTotalData` z polem `total_positions` dostępnym jako atrybut.

**Dostęp do liczby:**

```python
data = await account.positions_total()
count = data.total_positions
print(f"Otwarte pozycje: {count}")
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem poprzez `execute_with_reconnect`.
* **Domyślny timeout:** jeśli `deadline` jest `None`, metoda będzie czekać w nieskończoność (lub do upływu limitu czasu serwera).
* **Lekkie:** ta metoda zwraca tylko liczbę - użyj `opened_orders()`, aby uzyskać pełne szczegóły pozycji.
* **Wymagane połączenie:** przed użyciem tej metody musisz wywołać `connect_by_host_port()` lub `connect_by_server_name()`.
* **Liczba w czasie rzeczywistym:** liczba odzwierciedla bieżący stan w momencie wywołania.
* **Bezpieczeństwo wątków:** wszystkie metody asynchroniczne można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.

---

## 🔗 Przykłady użycia

### 1) Pobierz całkowitą liczbę otwartych pozycji

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    # Utwórz instancję konta
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Najpierw połącz
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Ustaw termin
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Pobierz całkowitą liczbę pozycji
        data = await account.positions_total(deadline=deadline)

        print(f"Całkowita liczba otwartych pozycji: {data.total_positions}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Sprawdź, czy są otwarte jakiekolwiek pozycje

```python
async def has_open_positions(account: MT5Account) -> bool:
    """
    Sprawdź, czy istnieją jakiekolwiek otwarte pozycje.

    Returns:
        True, jeśli istnieją otwarte pozycje
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    data = await account.positions_total(deadline=deadline)

    has_positions = data.total_positions > 0

    if has_positions:
        print(f"[OK] {data.total_positions} otwarta(e) pozycja(e)")
    else:
        print("[OK] Brak otwartych pozycji")

    return has_positions

# Użycie:
if await has_open_positions(account):
    print("Konto ma aktywne pozycje")
else:
    print("Konto jest bez pozycji")
```

### 3) Kontroler limitu pozycji

```python
async def check_position_limit(account: MT5Account, max_positions: int = 5) -> bool:
    """
    Sprawdź, czy bieżąca liczba pozycji jest poniżej limitu.

    Args:
        account: instancja MT5Account
        max_positions: maksymalna dozwolona liczba otwartych pozycji

    Returns:
        True, jeśli można otworzyć więcej pozycji
    """
    data = await account.positions_total()

    current = data.total_positions

    if current >= max_positions:
        print(f"[WARNING] Osiągnięto limit pozycji: {current}/{max_positions}")
        return False

    remaining = max_positions - current
    print(f"[OK] Można otworzyć jeszcze {remaining} pozycję(e)")
    return True

# Użycie:
if await check_position_limit(account, max_positions=5):
    # Złóż nowe zlecenie
    pass
else:
    print("Nie można otworzyć nowej pozycji - osiągnięto limit")
```

### 4) Monitoruj liczbę pozycji

```python
async def monitor_positions(account: MT5Account, interval: float = 5.0):
    """
    Monitoruj liczbę pozycji co N sekund.

    Args:
        account: instancja MT5Account
        interval: interwał aktualizacji w sekundach
    """
    previous_count = None

    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
            data = await account.positions_total(deadline=deadline)

            count = data.total_positions

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Otwarto pozycję: {count} łącznie")
                else:
                    print(f"[-] Zamknięto pozycję: {count} łącznie")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Pozycje: {count}")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Użycie:
# await monitor_positions(account, interval=5.0)  # Aktualizacja co 5 sekund
```

### 5) Walidacja przed transakcją

```python
async def validate_can_trade(account: MT5Account, max_positions: int = 10) -> bool:
    """
    Sprawdź, czy konto może przyjąć nowe pozycje.

    Args:
        account: instancja MT5Account
        max_positions: maksymalna dozwolona liczba jednoczesnych pozycji

    Returns:
        True, jeśli handel jest dozwolony
    """
    # Pobierz liczbę pozycji
    data = await account.positions_total()
    count = data.total_positions

    # Sprawdź limit pozycji
    if count >= max_positions:
        print(f"[ERROR] Przekroczono limit pozycji: {count}/{max_positions}")
        return False

    print(f"[OK] Bieżące pozycje: {count}/{max_positions}")
    return True

# Użycie:
if await validate_can_trade(account, max_positions=10):
    # Złóż zlecenie
    pass
else:
    print("Handel zablokowany - zbyt wiele pozycji")
```

### 6) Czekaj na zamknięcie pozycji

```python
async def wait_for_all_closed(
    account: MT5Account,
    timeout_seconds: int = 300,
    check_interval: float = 2.0
):
    """
    Czekaj, aż wszystkie pozycje zostaną zamknięte.

    Args:
        account: instancja MT5Account
        timeout_seconds: maksymalny czas oczekiwania
        check_interval: jak często sprawdzać

    Raises:
        TimeoutError: jeśli pozycje nie zamkną się w limicie czasu
    """
    import time
    start_time = time.time()

    print("Oczekiwanie na zamknięcie wszystkich pozycji...")

    while True:
        # Sprawdź timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            data = await account.positions_total()
            raise TimeoutError(
                f"Timeout: {data.total_positions} pozycja(e) nadal otwarte po {timeout_seconds}s"
            )

        # Pobierz liczbę pozycji
        data = await account.positions_total()
        count = data.total_positions

        if count == 0:
            print("[OK] Wszystkie pozycje zamknięte")
            return

        print(f"[INFO] Oczekiwanie... {count} pozycja(e) nadal otwarte")
        await asyncio.sleep(check_interval)

# Użycie:
try:
    await wait_for_all_closed(account, timeout_seconds=300)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 7) System alertów o liczbie pozycji

```python
async def position_alert_system(
    account: MT5Account,
    warning_threshold: int = 8,
    critical_threshold: int = 10,
    interval: float = 10.0
):
    """
    Zgłaszaj alert, gdy liczba pozycji osiągnie progi.

    Args:
        account: instancja MT5Account
        warning_threshold: ostrzegaj przy tej liczbie
        critical_threshold: wartość krytyczna przy tej liczbie
        interval: interwał sprawdzania w sekundach
    """
    while True:
        try:
            data = await account.positions_total()
            count = data.total_positions

            if count >= critical_threshold:
                print(f"[CRITICAL] {count} pozycji - na limicie!")
            elif count >= warning_threshold:
                print(f"[WARNING] {count} pozycji - zbliżanie się do limitu")
            else:
                print(f"[OK] {count} pozycji")

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Użycie:
# await position_alert_system(account, warning_threshold=8, critical_threshold=10)
```

### 8) Porównaj liczbę pozycji z celem

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    """
    Porównaj bieżącą liczbę pozycji z celem.

    Args:
        account: instancja MT5Account
        target_positions: docelowa liczba pozycji

    Returns:
        Słownik z danymi porównania
    """
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Dokładnie na celu: {current} pozycji")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} powyżej celu ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} poniżej celu ({current}/{target_positions})")

    return result

# Użycie:
result = await compare_with_target(account, target_positions=5)
print(f"Status: {result['status']}")
```

---

## Typowe wzorce

### Szybkie sprawdzenie pozycji

```python
async def is_flat(account: MT5Account) -> bool:
    """Sprawdź, czy konto nie ma otwartych pozycji"""
    data = await account.positions_total()
    return data.total_positions == 0
```

### Zabezpieczenie limitu pozycji

```python
async def can_open_position(
    account: MT5Account,
    max_concurrent: int = 10
) -> bool:
    """Sprawdź, czy można otworzyć kolejną pozycję"""
    data = await account.positions_total()
    return data.total_positions < max_concurrent
```

### Sprawdzenie ryzyka przed handlem

```python
async def pre_trade_risk_check(account: MT5Account) -> bool:
    """Kompleksowe sprawdzenie ryzyka przed handlem"""
    data = await account.positions_total()

    # Nie więcej niż 10 jednoczesnych pozycji
    if data.total_positions >= 10:
        print("[ERROR] Zbyt wiele otwartych pozycji")
        return False

    print(f"[OK] Sprawdzenie ryzyka zaliczone ({data.total_positions} pozycji)")
    return True
```

---

## 📚 Zobacz także

* [opened_orders](./opened_orders.md) - Pobierz pełne szczegóły wszystkich otwartych zleceń i pozycji
* [opened_orders_tickets](./opened_orders_tickets.md) - Pobierz tylko identyfikatory ticketów (lżejsze niż opened_orders)
* [positions_history](./positions_history.md) - Pobierz historyczne zamknięte pozycje
