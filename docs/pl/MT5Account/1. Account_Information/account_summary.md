# Pobieranie pełnego podsumowania konta

> **Żądanie:** pełna migawka konta ze **wszystkimi istotnymi właściwościami** w jednym wywołaniu (saldo, equity, dźwignia, waluta, czas serwera itd.).

**Informacje o API:**

* **API niskiego poziomu:** `MT5Account.account_summary(...)` (zdefiniowano w `package/MetaRpcMT5/mt5_account.py`)
* **Usługa gRPC:** `mt5_term_api.AccountHelper`
* **Definicja Proto:** `AccountSummary` (zdefiniowano w `mt5-term-api-account-helper.proto`)

### RPC

* **Usługa:** `mt5_term_api.AccountHelper`
* **Metoda:** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Klient niskiego poziomu (wygenerowany):** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 Tylko to, co najważniejsze

* **Czym jest.** Pobierz pełną migawkę konta ze wszystkimi istotnymi właściwościami w jednym wywołaniu.
* **Dlaczego jest potrzebna.** Najbardziej wydajny sposób na pobranie wielu właściwości konta (saldo, equity, dźwignia itd.).
* **Kiedy używać.** Użyj tej metody do ogólnych informacji o koncie. Użyj metod `account_info_*` tylko dla pojedynczych konkretnych właściwości.

---

## 🎯 Cel

Użyj jej, aby uzyskać kompleksowe informacje o koncie:

* **ZALECANA** metoda do uzyskania przeglądu konta
* Pobierz saldo, equity, kredyt w jednym wywołaniu
* Sprawdź login, nazwę, serwer, firmę konta
* Pobierz dźwignię i tryb handlu (demo/real)
* Pobierz walutę konta
* Pobierz czas serwera z przesunięciem UTC
* Wydajne - jedna runda komunikacji zamiast wielu wywołań

---

## 📚 Samouczek

Aby uzyskać szczegółowe wyjaśnienie linia po linii z przykładami, zobacz:
**-> [account_summary - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Sygnatura metody

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Wiadomość żądania:**

```protobuf
message AccountSummaryRequest {
  // Puste - nie są potrzebne żadne parametry
}
```

**Wiadomość odpowiedzi:**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Dane wejściowe

| Parametr      | Typ                     | Opis                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Deadline dla wywołania gRPC (data i czas UTC)         |
| `cancellation_event` | `asyncio.Event` (optional) | Zdarzenie do anulowania operacji                 |

**Nie wymaga property_id** - ta metoda zwraca wszystkie dostępne właściwości.

**Opcje deadline:**

```python
from datetime import datetime, timedelta, timezone

# 1. Z deadline (zalecane)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Ze zdarzeniem anulowania
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Bez deadline (używa domyślnego timeout, jeśli skonfigurowano)
summary = await account.account_summary()
```

---

## ⬆️ Wynik - `AccountSummaryData`

| Pole                                   | Typ                         | Typ Python  | Opis                                                 |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Numer konta                                          |
| `account_balance`                      | `double`                    | `float`     | Saldo konta w walucie depozytu                       |
| `account_equity`                       | `double`                    | `float`     | Equity konta (saldo + pływający zysk/strata)         |
| `account_user_name`                    | `string`                    | `str`       | Nazwa właściciela konta                              |
| `account_leverage`                     | `int64`                     | `int`       | Dźwignia konta (np. 100 dla 1:100)                  |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Tryb handlu: 0=DEMO, 1=CONTEST, 2=REAL              |
| `account_company_name`                 | `string`                    | `str`       | Nazwa brokera/firmy                                  |
| `account_currency`                     | `string`                    | `str`       | Waluta konta (USD, EUR itd.)                         |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Bieżący czas serwera                                 |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Przesunięcie strefy czasowej serwera względem UTC (w minutach) |
| `account_credit`                       | `double`                    | `float`     | Kredyt konta w walucie depozytu                      |
| `account_margin`                       | `double`                    | `float`     | Aktualnie wykorzystany depozyt (waluta depozytu)     |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Przesunięcie strefy czasowej serwera względem UTC (w sekundach) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Bieżący czas serwera w UTC                           |
| `account_margin_free`                  | `double`                    | `float`     | Dostępny wolny depozyt (waluta depozytu)             |
| `account_margin_level`                 | `double`                    | `float`     | Poziom depozytu w procentach                         |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Tryb obliczania depozytu                             |
| `account_trade_allowed`                | `bool`                      | `bool`      | Czy handel jest dozwolony na koncie                  |
| `account_trade_expert`                 | `bool`                      | `bool`      | Czy handel za pomocą Expert Advisora jest dozwolony  |
| `terminal_connected`                   | `bool`                      | `bool`      | Czy terminal jest połączony z serwerem               |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Czy handel jest dozwolony w terminalu                |

**Wartość zwracana:** Metoda zwraca obiekt `AccountSummaryData` ze wszystkimi polami dostępnymi jako atrybuty.

---

## 🧱 Powiązane wyliczenia (z Proto)

> **Uwaga:** Tabele pokazują uproszczone nazwy stałych dla czytelności.
> W kodzie Python użyj pełnej ścieżki enum z modułu account_helper.

### `MrpcEnumAccountTradeMode`

Zdefiniowano w `mt5-term-api-account-helper.proto`.

| Stała | Wartość | Opis |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Konto demo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Konto konkursowe |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Konto rzeczywiste |

**Użycie w Python:**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Dostęp do stałych
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Sprawdź tryb konta
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Konto rzeczywiste - zachowaj ostrożność!")
```

---

## 🧩 Uwagi i wskazówki

* **ZALECANA metoda:** To najbardziej wydajny sposób na uzyskanie informacji o koncie - użyj jej zamiast wielu wywołań `account_info_*`.
* **Automatyczne ponowne połączenie:** Wszystkie metody `MT5Account` mają wbudowaną ochronę przed przejściowymi błędami gRPC z automatycznym ponownym połączeniem przez `execute_with_reconnect`.
* **Domyślny timeout:** Jeśli `deadline` ma wartość `None`, metoda będzie czekać w nieskończoność (lub do przekroczenia timeout serwera).
* **Wymagane połączenie:** Musisz wywołać `connect_by_host_port()` lub `connect_by_server_name()` przed użyciem tej metody.
* **Informacje o depozycie w zestawie:** Ta metoda już zwraca `account_margin`, `account_margin_free` i `account_margin_level` (oraz `account_margin_mode`) — nie są potrzebne osobne wywołania `account_info_double()` dla tych danych.
* **Czas serwera:** Pole `server_time` jest protobufowym Timestamp - konwertuj za pomocą `.ToDatetime()` lub `.seconds`.

---

## 🔗 Przykłady użycia

### 1) Pobierz pełne podsumowanie konta

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # Pobierz podsumowanie
        summary = await account.account_summary(deadline=deadline)

        # Dostęp do pól
        print(f"Podsumowanie konta:")
        print(f"  Login: {summary.account_login}")
        print(f"  Nazwa: {summary.account_user_name}")
        print(f"  Saldo: ${summary.account_balance:.2f}")
        print(f"  Equity: ${summary.account_equity:.2f}")
        print(f"  Kredyt: ${summary.account_credit:.2f}")
        print(f"  Waluta: {summary.account_currency}")
        print(f"  Dźwignia: 1:{summary.account_leverage}")
        print(f"  Broker: {summary.account_company_name}")

        # Tryb handlu
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Tryb: {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Wyświetl sformatowane informacje o koncie

```python
async def print_account_info(account: MT5Account):
    """Wyświetl ładnie sformatowane informacje o koncie"""
    summary = await account.account_summary()

    # Określ typ konta
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Oblicz pływający P/L
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMACJE O KONCIE")
    print(f"{'='*60}")
    print(f"Konto:       #{summary.account_login} ({summary.account_user_name})")
    print(f"Typ:         {mode}")
    print(f"Broker:      {summary.account_company_name}")
    print(f"Waluta:      {summary.account_currency}")
    print(f"Dźwignia:    1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:       ${summary.account_balance:,.2f}")
    print(f"Kredyt:      ${summary.account_credit:,.2f}")
    print(f"Equity:      ${summary.account_equity:,.2f}")
    print(f"Pływający:   ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Użycie:
await print_account_info(account)
```

### 3) Sprawdź kondycję konta

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Kompleksowe sprawdzenie kondycji konta.

    Zwraca:
        Słownik z metrykami kondycji i statusem
    """
    summary = await account.account_summary()

    # Oblicz metryki
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Określ status kondycji
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Ocena kondycji
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Kondycja konta: {status}")
    print(f"  Saldo: ${balance:,.2f}")
    print(f"  Equity: ${equity:,.2f}")
    print(f"  P/L: ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Użycie:
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Konto wymaga uwagi!")
```

### 4) Pobierz czas serwera

```python
async def get_server_time(account: MT5Account):
    """Pobierz czas serwera i informacje o strefie czasowej"""
    summary = await account.account_summary()

    # Bieżący czas serwera w UTC (jednoznaczny, ze świadomością strefy czasowej)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Przesunięcie strefy czasowej serwera względem UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Lokalny czas zegarowy serwera = UTC serwera + przesunięcie
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Czas serwera (UTC): {server_utc}")
    print(f"Przesunięcie UTC: {tz_offset_hours:+.1f} godz.")
    print(f"Czas lokalny serwera: {server_local}")

    return server_utc

# Użycie:
server_time = await get_server_time(account)
```

### 5) Zweryfikuj konto przed handlem

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Sprawdza, czy konto jest gotowe do handlu.

    Zwraca:
        True, jeśli konto przejdzie wszystkie kontrole
    """
    summary = await account.account_summary()

    # Kontrola 1: Minimalne saldo
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Saldo zbyt niskie: ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Kontrola 2: Equity > Saldo (bez dużych strat)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Duże straty: ${pnl:.2f}")
        return False

    # Kontrola 3: Rozsądna dźwignia
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Nietypowa dźwignia: 1:{summary.account_leverage}")

    # Kontrola 4: Obsługiwana waluta
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Nieobsługiwana waluta: {summary.account_currency}")

    print(f"[OK] Walidacja konta zakończona pomyślnie:")
    print(f"   Saldo: ${summary.account_balance:.2f}")
    print(f"   Equity: ${summary.account_equity:.2f}")
    print(f"   Dźwignia: 1:{summary.account_leverage}")

    return True

# Użycie:
if await validate_for_trading(account):
    # Rozpocznij handel
    pass
else:
    print("Nie można handlować na tym koncie")
```

### 6) Zarejestruj rozpoczęcie sesji

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Zarejestruj rozpoczęcie sesji z pełnymi szczegółami konta"""
    summary = await account.account_summary()

    # Skonfiguruj logowanie
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Pobierz nazwę trybu
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Zarejestruj informacje o sesji
    logging.info("=" * 60)
    logging.info("SESJA HANDLOWA ROZPOCZĘTA")
    logging.info(f"Konto: #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker: {summary.account_company_name}")
    logging.info(f"Tryb: {mode}")
    logging.info(f"Saldo: {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Dźwignia: 1:{summary.account_leverage}")

    # Czas serwera
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Czas serwera: {server_time}")
    logging.info("=" * 60)

# Użycie:
await log_session_start(account)
```

### 7) Monitoruj equity konta

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Monitoruje zmiany equity konta.

    Argumenty:
        account: instancja MT5Account
        interval: interwał aktualizacji w sekundach
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Oblicz zmianę
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Pływający: ${floating:+,.2f} | "
                      f"Zmiana: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Pływający: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Błąd: {e}")

        await asyncio.sleep(interval)

# Użycie:
# await monitor_equity(account, interval=10.0)  # Aktualizuj co 10 sekund
```

### 8) Porównaj wiele kont

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Pobierz podsumowania dla wielu kont.

    Argumenty:
        accounts: lista instancji MT5Account

    Zwraca:
        Lista obiektów AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Wyświetl porównanie
    print("\nPorównanie kont:")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Użycie:
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Typowe wzorce

### Sprawdzenie inicjalizacji konta

```python
async def initialize_account(account: MT5Account):
    """Zainicjuj i sprawdź połączenie konta"""
    # Połącz
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Pobierz podsumowanie, aby zweryfikować połączenie
    summary = await account.account_summary()

    print(f"[OK] Połączono z kontem #{summary.account_login}")
    print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")

    # Zwróć podsumowanie do dalszego użycia
    return summary
```

### Ocena ryzyka

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Oceń poziom ryzyka handlu"""
    summary = await account.account_summary()

    # Oblicz czynniki ryzyka
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Ocena ryzyka
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Sprawdź bieżące straty
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Ocena ryzyka: {risk}")
    print(f"  Dźwignia: 1:{leverage}")
    print(f"  Saldo: ${balance:.2f}")
    print(f"  Equity: ${equity:.2f}")

    return risk
```

---

## 📚 Zobacz także

* [account_info_double](./account_info_double.md) - Pobierz konkretne właściwości double konta (depozyt itd.)
* [account_info_integer](./account_info_integer.md) - Pobierz konkretne właściwości całkowite konta
* [account_info_string](./account_info_string.md) - Pobierz konkretne właściwości tekstowe konta
