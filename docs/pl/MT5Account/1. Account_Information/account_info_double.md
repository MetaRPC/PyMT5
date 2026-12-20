# Pobieranie właściwości double konta

> **Żądanie:** konkretna właściwość konta typu double z terminala **MT5** przy użyciu identyfikatora właściwości.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.account_info_double(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountInformation`
* **Definicja Proto:** `AccountInfoDouble` (zdefiniowano w `mt5-term-api-account-information.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountInformation`
* **Metoda:** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Klient niskiego poziomu (wygenerowany):** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera konkretną właściwość konta typu double według ID (saldo, equity, depozyt itd.).
* **Dlaczego jest potrzebna.** Pobierz pojedyncze metryki konta bez pobierania wszystkich danych. Przydatne do ukierunkowanych kontroli.
* **Kiedy używać.** Użyj `account_summary()` dla wielu właściwości. Użyj tej metody do zapytań o pojedynczą właściwość.

---

## 🎯 Cel

Użyj jej, aby odpytać konkretne właściwości numeryczne konta:

* Sprawdź saldo konta przed handlem
* Monitoruj wykorzystanie depozytu i poziom depozytu
* Zweryfikuj dostępność wolnego depozytu
* Śledź pływający zysk/stratę
* Monitoruj poziomy margin call i stop out

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [account_info_double - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Sygnatura metody

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Wiadomość żądania:**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                               | Opis                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Identyfikator właściwości określający, którą właściwość pobrać |
| `deadline`    | `datetime` (optional)             | Deadline dla wywołania gRPC (data i czas UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                        |

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Z deadline (zalecane)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Ze zdarzeniem anulowania
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Później: cancel_event.set()

# 3. Bez deadline (używa domyślnego timeout, jeśli skonfigurowano)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Wynik

| Pole              | Typ       | Typ Python  | Opis                                             |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | Wartość żądanej właściwości konta                |

**Wartość zwracana:** Metoda bezpośrednio zwraca `float` (wyodrębniony z `AccountInfoDoubleData.requested_value`).

---

## 🧱 Powiązane wyliczenia (z Proto)

> **💡 Uwaga:** Tabele pokazują uproszczone nazwy stałych dla czytelności.
> W kodzie Python możesz użyć formy pełnej lub skróconej:
>
> **Format pełny:** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Format skrócony:** `account_info_pb2.ACCOUNT_BALANCE`
>
> Obie formy są prawidłowe w Python protobuf. Zalecamy **format skrócony** dla uproszczenia.

### `AccountInfoDoublePropertyType`

Zdefiniowano w `mt5-term-api-account-information.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Saldo konta w walucie depozytu |
| `ACCOUNT_CREDIT` | 1 | Kredyt konta w walucie depozytu |
| `ACCOUNT_PROFIT` | 2 | Bieżący zysk konta w walucie depozytu |
| `ACCOUNT_EQUITY` | 3 | Equity konta w walucie depozytu |
| `ACCOUNT_MARGIN` | 4 | Wykorzystany depozyt konta w walucie depozytu |
| `ACCOUNT_MARGIN_FREE` | 5 | Wolny depozyt konta w walucie depozytu |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Poziom depozytu konta w procentach |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Poziom margin call (w % lub walucie depozytu) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Poziom stop out depozytu (w % lub walucie depozytu) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Depozyt początkowy (zarezerwowany dla zleceń oczekujących) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Depozyt utrzymaniowy (zarezerwowane minimalne equity) |
| `ACCOUNT_ASSETS` | 11 | Bieżące aktywa konta |
| `ACCOUNT_LIABILITIES` | 12 | Bieżące zobowiązania konta |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Bieżąca kwota zablokowanej prowizji |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Dostęp do stałych bezpośrednio
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# lub użyj pełnej nazwy wyliczenia
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Typy właściwości:** Poziomy margin call i stop out mogą być w procentach lub walucie depozytu, w zależności od ustawień konta.
* **Bezpieczeństwo wątków:** Wszystkie metody asynchroniczne można bezpiecznie wywoływać równolegle z wielu zadań asyncio.

---

## 🔗 Przykłady użycia

### 1) Pobierz saldo konta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Utwórz instancję konta
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Najpierw połącz się
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Ustaw deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Pobierz saldo
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Saldo konta: ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Pobierz bieżące equity

```python
async def get_equity(account: MT5Account) -> float:
    """Pobierz bieżące equity konta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Użycie:
equity = await get_equity(account)
print(f"Bieżące equity: ${equity:.2f}")
```

### 3) Sprawdź poziom depozytu przed handlem

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Sprawdza, czy poziom depozytu jest powyżej minimalnego progu.

    Argumenty:
        account: instancja MT5Account
        min_level: minimalny wymagany poziom depozytu (%)

    Zwraca:
        True, jeśli poziom depozytu jest wystarczający

    Zgłasza:
        ValueError: jeśli poziom depozytu jest poniżej minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Poziom depozytu: {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Poziom depozytu {margin_level:.2f}% jest poniżej minimum {min_level:.2f}%"
        )

    return True

# Użycie:
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Handel bezpieczny")
except ValueError as e:
    print(f"[ERROR] Nie można handlować: {e}")
```

### 4) Pobierz wolny depozyt

```python
async def get_free_margin(account: MT5Account) -> float:
    """Pobierz dostępny wolny depozyt"""
    # Bez deadline - używa domyślnego timeout
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Użycie:
free_margin = await get_free_margin(account)
print(f"Wolny depozyt: ${free_margin:.2f}")
```

### 5) Monitoruj pływający zysk/stratę

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Monitoruj pływający P/L co N sekund"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] Pływający P/L: {sign}${profit:.2f}")

        except Exception as e:
            print(f"Błąd: {e}")

        await asyncio.sleep(interval)

# Użycie:
# await monitor_profit(account, interval=5.0)  # Aktualizuj co 5 sekund
```

### 6) Sprawdź wiele właściwości sekwencyjnie

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Pobierz pełne informacje o depozycie"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Pobierz wykorzystany depozyt
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Pobierz wolny depozyt
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Pobierz poziom depozytu
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Użycie:
info = await get_margin_info(account)
print(f"Informacje o depozycie:")
print(f"  Wykorzystany: ${info.used_margin:.2f}")
print(f"  Wolny: ${info.free_margin:.2f}")
print(f"  Poziom: {info.margin_level:.2f}%")

# Uwaga: Dla lepszej wydajności użyj zamiast tego account_summary()
# aby pobrać wszystkie właściwości w jednym wywołaniu
```

### 7) Ze zdarzeniem anulowania

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Pobierz saldo z obsługą anulowania"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Operacja anulowana")
        raise

# Użycie:
cancel_event = asyncio.Event()

# Rozpocznij operację
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Anuluj po 1 sekundzie
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Anulowano przez użytkownika")
```

---

## 🔧 Typowe wzorce

### Bezpieczne sprawdzenie przed handlem

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Sprawdza, czy konto ma wystarczający wolny depozyt do handlu.

    Argumenty:
        account: instancja MT5Account
        required_margin: wymagany depozyt dla transakcji

    Zwraca:
        True, jeśli dostępny jest wystarczający depozyt
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Niewystarczający depozyt: potrzeba ${required_margin:.2f}, dostępne ${free_margin:.2f}")
        return False

    print(f"[OK] Wystarczający depozyt: ${free_margin:.2f} dostępne")
    return True
```

### System ostrzeżeń o poziomie depozytu

```python
async def check_margin_warning(account: MT5Account):
    """Sprawdź poziom depozytu i ostrzeż, jeśli jest zbyt niski"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Poziom depozytu {level:.2f}% - Stop out nieuchronny!")
    elif level < 200:
        print(f"[WARNING] Poziom depozytu {level:.2f}% - Strefa margin call")
    elif level < 500:
        print(f"[CAUTION] Poziom depozytu {level:.2f}% - Monitoruj uważnie")
    else:
        print(f"[OK] Poziom depozytu {level:.2f}%")
```

### Sprawdzenie kondycji konta

```python
async def check_account_health(account: MT5Account):
    """Kompleksowe sprawdzenie kondycji konta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Pobierz wszystkie krytyczne metryki
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Raport kondycji konta:")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")
    print(f"  Pływający P/L: ${profit:+.2f}")
    print(f"  Poziom depozytu: {margin_level:.2f}%")

    # Ocena kondycji
    if margin_level > 500 and equity >= balance:
        print("  Status: [HEALTHY]")
    elif margin_level > 200:
        print("  Status: [MODERATE]")
    else:
        print("  Status: [RISKY]")
```

---

## 📚 Zobacz także

* [account_summary](./account_summary.md) - Pobierz wszystkie właściwości konta w jednym wywołaniu (ZALECANE)
* [account_info_integer](./account_info_integer.md) - Pobierz konkretne właściwości całkowite konta
* [account_info_string](./account_info_string.md) - Pobierz konkretne właściwości tekstowe konta
