# Pobieranie właściwości tekstowych konta

> **Żądanie:** konkretna właściwość konta typu string z terminala **MT5** przy użyciu identyfikatora właściwości.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.account_info_string(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountInformation`
* **Definicja Proto:** `AccountInfoString` (zdefiniowano w `mt5-term-api-account-information.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountInformation`
* **Metoda:** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Klient niskiego poziomu (wygenerowany):** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera konkretną właściwość konta typu string według ID (nazwa, serwer, waluta, firma).
* **Dlaczego jest potrzebna.** Pobierz pojedyncze tekstowe właściwości konta bez pobierania wszystkich danych. Przydatne do logowania i konfiguracji.
* **Kiedy używać.** Użyj `account_summary()` dla wielu właściwości. Użyj tej metody do zapytań o pojedynczą właściwość.

---

## 🎯 Cel

Użyj jej, aby odpytać konkretne właściwości tekstowe konta:

* Pobierz nazwę właściciela konta
* Pobierz nazwę serwera handlowego
* Pobierz walutę konta (USD, EUR itd.)
* Pobierz nazwę brokera/firmy
* Zweryfikuj połączenie z serwerem
* Zarejestruj szczegóły konta

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [account_info_string - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Sygnatura metody

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Wiadomość żądania:**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                               | Opis                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Identyfikator właściwości określający, którą właściwość pobrać |
| `deadline`    | `datetime` (optional)             | Deadline dla wywołania gRPC (data i czas UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                        |

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Z deadline (zalecane)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Ze zdarzeniem anulowania
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Bez deadline (używa domyślnego timeout, jeśli skonfigurowano)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Wynik

| Pole              | Typ      | Typ Python  | Opis                                             |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | Wartość żądanej właściwości konta                |

**Wartość zwracana:** Metoda bezpośrednio zwraca `str` (wyodrębniony z `AccountInfoStringData.requested_value`).

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** W kodzie Python należy używać pełnej ścieżki klasy enum dla bezpieczeństwa typów i przejrzystości:
>
> **Zalecane:** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Również prawidłowe:** `account_info_pb2.ACCOUNT_CURRENCY` (dostęp bezpośredni)
>
> Zalecamy **format pełny** dla lepszego wsparcia IDE i uniknięcia pomyłek między różnymi typami właściwości.

### `AccountInfoStringPropertyType`

Zdefiniowano w `mt5-term-api-account-information.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Nazwa klienta |
| `ACCOUNT_SERVER` | 1 | Nazwa serwera handlowego |
| `ACCOUNT_CURRENCY` | 2 | Waluta konta (USD, EUR itd.) |
| `ACCOUNT_COMPANY` | 3 | Nazwa firmy obsługującej konto |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Zalecane: użyj pełnej ścieżki klasy enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Również prawidłowe: dostęp bezpośredni (ale mniej czytelny)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Uwagi i wskazówki

* **Preferuj account_summary:** Dla wielu właściwości użyj zamiast tego `account_summary()`, aby uniknąć wielu rund komunikacji.
* **Wymagane połączenie:** Musisz wywołać `connect_by_host_port()` lub `connect_by_server_name()` przed użyciem tej metody.
* **Format waluty:** Waluta jest zwracana jako 3-literowy kod (USD, EUR, GBP itd.).

---

## 🔗 Przykłady użycia

### 1) Pobierz walutę konta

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

        # Pobierz walutę
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Waluta konta: {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Pobierz nazwę właściciela konta

```python
async def get_account_name(account: MT5Account) -> str:
    """Pobierz nazwę właściciela konta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Użycie:
name = await get_account_name(account)
print(f"Nazwa konta: {name}")
```

### 3) Pobierz nazwę serwera handlowego

```python
async def get_server_name(account: MT5Account) -> str:
    """Pobierz nazwę serwera handlowego"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Użycie:
server = await get_server_name(account)
print(f"Serwer handlowy: {server}")
```

### 4) Pobierz nazwę firmy brokera

```python
async def get_broker_name(account: MT5Account) -> str:
    """Pobierz nazwę brokera/firmy"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Użycie:
broker = await get_broker_name(account)
print(f"Broker: {broker}")
```

### 5) Zarejestruj szczegóły konta

```python
async def log_account_details(account: MT5Account):
    """Zarejestruj wszystkie właściwości tekstowe konta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Pobierz wszystkie właściwości tekstowe
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Zarejestruj szczegóły
    print(f"=" * 50)
    print(f"Szczegóły konta:")
    print(f"  Właściciel: {name}")
    print(f"  Serwer: {server}")
    print(f"  Waluta: {currency}")
    print(f"  Broker: {company}")
    print(f"=" * 50)

# Użycie:
await log_account_details(account)
```

### 6) Zweryfikuj połączenie z serwerem

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Sprawdza, czy jesteśmy połączeni z oczekiwanym serwerem.

    Argumenty:
        account: instancja MT5Account
        expected_server: oczekiwana nazwa serwera

    Zwraca:
        True, jeśli połączono z właściwym serwerem
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Połączono z {server}, oczekiwano {expected_server}")
        return False

    print(f"[OK] Potwierdzono: połączono z {server}")
    return True

# Użycie:
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Nieprawidłowy serwer!")
```

### 7) Formatowanie na podstawie waluty

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formatuje saldo z symbolem waluty konta.

    Argumenty:
        account: instancja MT5Account
        balance: kwota salda

    Zwraca:
        Sformatowany tekst salda
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Mapuj kody walut na symbole
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Formatuj na podstawie waluty
    if currency == "JPY":
        # JPY nie używa miejsc po przecinku
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Użycie:
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Saldo: {formatted}")  # Wyjście: Saldo: $10000.50
```

### 8) Wygeneruj nagłówek sesji

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Pobierz pełne informacje o sesji do logowania"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Pobierz wszystkie właściwości tekstowe
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Użycie:
session = await get_session_info(account)
print(f"Sesja rozpoczęta: {session.timestamp}")
print(f"Konto: {session.account_name}")
print(f"Broker: {session.broker} ({session.server})")
print(f"Waluta: {session.currency}")
```

---

## Typowe wzorce

### Identyfikacja konta

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Generuje unikalny identyfikator konta do logowania.

    Zwraca:
        Tekst identyfikatora: "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Użycie:
account_id = await get_account_identifier(account)
print(f"Handel jako: {account_id}")
# Wyjście: Handel jako: John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Walidator waluty

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Sprawdza, czy waluta konta znajduje się na liście dozwolonych.

    Argumenty:
        account: instancja MT5Account
        allowed_currencies: lista dozwolonych kodów walut (np. ["USD", "EUR"])

    Zwraca:
        True, jeśli waluta jest dozwolona
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Waluta {currency} niedozwolona. Dozwolone: {allowed_currencies}")
        return False

    print(f"[OK] Waluta {currency} jest prawidłowa")
    return True

# Użycie:
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Waluta konta nieobsługiwana")
```

### Sprawdzanie środowiska serwera

```python
async def get_environment(account: MT5Account) -> str:
    """
    Określa środowisko (produkcja/demo) na podstawie nazwy serwera.

    Zwraca:
        "PRODUCTION", "DEMO" lub "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Użycie:
env = await get_environment(account)
print(f"Środowisko: {env}")

if env == "PRODUCTION":
    print("[WARNING] Handel na serwerze PRODUKCYJNYM!")
```

---

## 📚 Zobacz także

* [account_summary](./account_summary.md) - Pobierz wszystkie właściwości konta w jednym wywołaniu (ZALECANE)
* [account_info_double](./account_info_double.md) - Pobierz konkretne właściwości double konta
* [account_info_integer](./account_info_integer.md) - Pobierz konkretne właściwości całkowite konta
