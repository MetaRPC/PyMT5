# Pobieranie właściwości całkowitych konta

> **Żądanie:** konkretna właściwość konta typu integer z terminala **MT5** przy użyciu identyfikatora właściwości.

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.account_info_integer(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountInformation`
* **Definicja Proto:** `AccountInfoInteger` (zdefiniowano w `mt5-term-api-account-information.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountInformation`
* **Metoda:** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Klient niskiego poziomu (wygenerowany):** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobiera konkretną właściwość konta typu integer według ID (login, dźwignia, tryb handlu itd.).
* **Dlaczego jest potrzebna.** Pobierz pojedyncze ustawienia konta bez pobierania wszystkich danych. Przydatne do kontroli konfiguracji.
* **Kiedy używać.** Użyj `account_summary()` dla wielu właściwości. Użyj tej metody do zapytań o pojedynczą właściwość.

---

## 🎯 Cel

Użyj jej, aby odpytać konkretne właściwości całkowite konta:

* Pobierz numer login konta
* Sprawdź dźwignię konta
* Zweryfikuj uprawnienia handlowe (handel dozwolony, expert dozwolony)
* Sprawdź tryb handlu konta (demo/real/contest)
* Pobierz maksymalny limit zleceń oczekujących
* Zweryfikuj tryb obliczania depozytu
* Sprawdź ustawienia zamknięcia FIFO i hedge

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [account_info_integer - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Sygnatura metody

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Wiadomość żądania:**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Wiadomość odpowiedzi:**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                               | Opis                                                    |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Identyfikator właściwości określający, którą właściwość pobrać |
| `deadline`    | `datetime` (optional)             | Deadline dla wywołania gRPC (data i czas UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                        |

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Z deadline (zalecane)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Ze zdarzeniem anulowania
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Bez deadline (używa domyślnego timeout, jeśli skonfigurowano)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Wynik

| Pole              | Typ     | Typ Python  | Opis                                             |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | Wartość żądanej właściwości konta                |

**Wartość zwracana:** Metoda bezpośrednio zwraca `int` (wyodrębniony z `AccountInfoIntegerData.requested_value`).

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** Tabele pokazują uproszczone nazwy stałych dla czytelności.
> W kodzie Python możesz użyć formy pełnej lub skróconej:
>
> **Format pełny:** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Format skrócony:** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Obie formy są prawidłowe w Python protobuf. Zalecamy **format skrócony** dla uproszczenia.

### `AccountInfoIntegerPropertyType`

Zdefiniowano w `mt5-term-api-account-information.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Numer konta |
| `ACCOUNT_TRADE_MODE` | 1 | Tryb handlu konta (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Dźwignia konta |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Maksymalna dozwolona liczba aktywnych zleceń oczekujących |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Tryb ustawiania minimalnego dozwolonego depozytu |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Handel dozwolony dla bieżącego konta |
| `ACCOUNT_TRADE_EXPERT` | 6 | Handel dozwolony dla Expert Advisora |
| `ACCOUNT_MARGIN_MODE` | 7 | Tryb obliczania depozytu |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Liczba cyfr po przecinku dla waluty konta |
| `ACCOUNT_FIFO_CLOSE` | 9 | Flaga, że pozycję można zamknąć tylko zgodnie z regułą FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Hedging jest dozwolony |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Dostęp do stałych bezpośrednio
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# lub użyj pełnej nazwy wyliczenia
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Uwagi i wskazówki

* **Automatyczne ponowne połączenie:** Wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Preferuj account_summary:** Dla wielu właściwości użyj zamiast tego `account_summary()`, aby uniknąć wielu rund komunikacji.
* **Wymagane połączenie:** Musisz wywołać `connect_by_host_port()` lub `connect_by_server_name()` przed użyciem tej metody.
* **Wartości logiczne:** Właściwości takie jak `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` zwracają 1 (true) lub 0 (false).
* **Bezpieczeństwo wątków:** Wszystkie metody asynchroniczne można bezpiecznie wywoływać równolegle z wielu zadań asyncio.
* **Obsługa UUID:** UUID instancji terminala jest automatycznie generowany przez serwer, jeśli nie zostanie podany. 
  Dla jawnej kontroli (np. w scenariuszach strumieniowych) przekaż `id_=uuid4()` do konstruktora.

---

## 🔗 Przykłady użycia

### 1) Pobierz dźwignię konta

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

        # Pobierz dźwignię
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Dźwignia konta: 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Pobierz numer login konta

```python
async def get_account_login(account: MT5Account) -> int:
    """Pobierz numer login konta"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Użycie:
login = await get_account_login(account)
print(f"Login konta: {login}")
```

### 3) Sprawdź, czy handel jest dozwolony

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Sprawdza, czy handel jest dozwolony dla tego konta.

    Zwraca:
        True, jeśli handel jest dozwolony; False w przeciwnym razie
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Zwraca 1 (true) lub 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Handel jest dozwolony")
    else:
        print("[ERROR] Handel jest wyłączony")

    return is_allowed

# Użycie:
if await is_trading_allowed(account):
    # Składaj zlecenia
    pass
else:
    print("Nie można handlować na tym koncie")
```

### 4) Sprawdź uprawnienia Expert Advisora

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Sprawdź, czy Expert Advisory mogą handlować"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Użycie:
if await is_ea_allowed(account):
    print("[OK] Expert Advisory mogą handlować")
else:
    print("[ERROR] Expert Advisory są wyłączone")
```

### 5) Pobierz maksymalny limit zleceń oczekujących

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Pobierz maksymalną dozwoloną liczbę zleceń oczekujących"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Użycie:
max_orders = await get_max_pending_orders(account)
print(f"Maksymalna liczba zleceń oczekujących: {max_orders}")

if max_orders == 0:
    print("[WARNING] Brak limitu zleceń oczekujących (lub nieograniczony)")
```

### 6) Sprawdź typ konta (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Pobierz tryb handlu konta.

    Zwraca:
        "DEMO", "CONTEST" lub "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Mapuj na czytelne nazwy
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Typ konta: {mode_name}")

    return mode_name

# Użycie:
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Działanie na koncie demo")
elif account_type == "REAL":
    print("[CRITICAL] Działanie na koncie rzeczywistym - zachowaj ostrożność!")
```

### 7) Sprawdź ustawienia hedgingu

```python
async def check_hedging_settings(account: MT5Account):
    """Sprawdź, czy hedging i zamknięcie FIFO są włączone"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Sprawdź, czy hedging jest dozwolony
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Sprawdź regułę zamknięcia FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Ustawienia hedgingu:")
    print(f"  Hedging dozwolony: {'Tak' if hedge_allowed else 'Nie'}")
    print(f"  Zamknięcie FIFO: {'Włączone' if fifo_close else 'Wyłączone'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Użycie:
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Można otwierać przeciwne pozycje na tym samym symbolu")
else:
    print("[INFO] Nie można stosować hedgingu - tylko tryb netting")
```

---

## Typowe wzorce

### Walidacja przed transakcją

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Sprawdza, czy konto jest gotowe do handlu.

    Zwraca:
        True, jeśli konto jest gotowe do handlu
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Sprawdź, czy handel jest dozwolony
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel jest wyłączony na tym koncie")
        return False

    # Sprawdź, czy dźwignia jest rozsądna
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Nieprawidłowe ustawienie dźwigni")
        return False

    print(f"[OK] Konto gotowe do handlu (Dźwignia: 1:{leverage})")
    return True
```

### Sprawdzanie typu konta

```python
async def require_demo_account(account: MT5Account):
    """Upewnij się, że działamy na koncie demo (kontrola bezpieczeństwa)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Ten skrypt wymaga konta DEMO! Bieżący tryb: {trade_mode}"
        )

    print("[OK] Potwierdzono: działanie na koncie DEMO")
```

---

## 📚 Zobacz także

* [account_summary](./account_summary.md) - Pobierz wszystkie właściwości konta w jednym wywołaniu (ZALECANE)
* [account_info_double](./account_info_double.md) - Pobierz konkretne właściwości double konta
* [account_info_string](./account_info_string.md) - Pobierz konkretne właściwości tekstowe konta
