# MT5Account - Informacje o koncie - Przegląd

> Saldo konta, equity, depozyt, dźwignia, waluta i inne właściwości konta. Użyj tej strony, aby wybrać właściwe API do uzyskania dostępu do stanu konta.

## 📁 Co się tutaj znajduje

* **[account_summary](./account_summary.md)** - **wszystkie informacje o koncie** naraz (saldo, equity, dźwignia, kredyt, czas serwera itd.). **ZALECANE**
* **[account_info_double](./account_info_double.md)** - **pojedyncza wartość double** z konta (saldo, equity, depozyt, zysk, kredyt, poziom depozytu itd.).
* **[account_info_integer](./account_info_integer.md)** - **pojedyncza wartość całkowita** z konta (login, dźwignia, tryb handlu, limit zleceń, zezwolenie na handel itd.).
* **[account_info_string](./account_info_string.md)** - **pojedyncza wartość tekstowa** z konta (nazwa, serwer, waluta, firma).

---

## 📚 Samouczki krok po kroku

Chcesz szczegółowych wyjaśnień z analizą kodu linia po linii? Sprawdź te przewodniki:

* **[account_summary - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Jak to działa](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 W prostych słowach

* **account_summary** - **kompleksowe rozwiązanie** do pełnej migawki konta (saldo, equity, dźwignia, waluta itd.).
* **account_info_double** - pobierz **jedną właściwość numeryczną**, gdy potrzebujesz tylko salda lub depozytu.
* **account_info_integer** - pobierz **jedną właściwość całkowitą**, taką jak numer login lub dźwignia.
* **account_info_string** - pobierz **jedną właściwość tekstową**, taką jak nazwa konta lub waluta.

> Zasada ogólna: potrzebujesz **pełnej migawki** - `account_summary()`; potrzebujesz **jednej konkretnej wartości** - `account_info_*` (double/integer/string).

---

## Szybki wybór

| Jeśli potrzebujesz                                   | Użyj                      | Zwraca                     | Główne dane wejściowe               |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Pełna migawka konta (wszystkie wartości)             | `account_summary`         | AccountSummaryData         | *(brak)*                            |
| Jedna wartość numeryczna (saldo, equity, depozyt itd.) | `account_info_double`   | Pojedynczy `float`         | Enum właściwości (BALANCE, EQUITY itd.) |
| Jedna wartość całkowita (login, dźwignia itd.)       | `account_info_integer`    | Pojedynczy `int`           | Enum właściwości (LOGIN, LEVERAGE itd.) |
| Jedna wartość tekstowa (nazwa, waluta, serwer itd.)  | `account_info_string`     | Pojedynczy `str`           | Enum właściwości (NAME, CURRENCY itd.) |

---

## ℹ️ Odsyłacze i pułapki

* **Poziom depozytu** - użyj `account_info_double(ACCOUNT_MARGIN_LEVEL)`, aby uzyskać wartość procentową.
* **Wolny depozyt** - użyj `account_info_double(ACCOUNT_MARGIN_FREE)` dla dostępnego depozytu.
* **account_summary** zawiera podstawowe informacje (saldo, equity, dźwignia); dla depozytu użyj `account_info_double`.
* Metody **account_info_*** są lżejsze, jeśli potrzebujesz tylko jednej właściwości.
* **Waluta** wpływa na sposób obliczania zysków - zawsze sprawdzaj walutę konta.
* **Dźwignia** określa wymagania depozytowe - wyższa dźwignia = mniejszy wymagany depozyt.
* **Deadline/timeout** - Pamiętaj, aby ustawić odpowiedni deadline dla wywołań asynchronicznych.

---

## 🟢 Minimalne fragmenty

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Pobierz pełną migawkę konta
summary = await account.account_summary()

print(f"Saldo: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Dźwignia: 1:{summary.account_leverage}")
```

```python
# Pobierz pojedynczą właściwość - saldo konta
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Saldo: ${balance:.2f}")
```

```python
# Pobierz dźwignię konta
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Dźwignia: 1:{leverage}")
```

```python
# Pobierz walutę konta
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Waluta: {currency}")
```

```python
# Sprawdź kondycję konta
summary = await account.account_summary()

# Pobierz poziom depozytu (account_summary nie zawiera depozytu, potrzebne osobne wywołanie)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Poziom depozytu krytyczny!")
elif margin_level < 200:
    print("[WARNING] Niski poziom depozytu")
else:
    print("[OK] Zdrowy poziom depozytu")
```

```python
# Zweryfikuj konto przed handlem
summary = await account.account_summary()

# Sprawdź, czy handel jest dozwolony
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Handel jest wyłączony na tym koncie")

# Sprawdź minimalne saldo
if summary.account_balance < 100:
    raise ValueError(f"Saldo zbyt niskie: ${summary.account_balance:.2f}")

print(f"[OK] Konto gotowe do handlu")
print(f"   Saldo: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Dźwignia: 1:{summary.account_leverage}")
```

```python
# Monitoruj equity konta w czasie rzeczywistym
async def monitor_equity(interval: float = 5.0):
    """Monitoruj equity co N sekund"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"Pływający P/L: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Pobierz wszystkie szczegóły konta do logowania
async def log_account_details():
    """Zarejestruj pełne informacje o koncie"""
    summary = await account.account_summary()

    # Pobierz dodatkowe informacje o depozycie
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"SZCZEGÓŁY KONTA")
    print(f"{'='*60}")
    print(f"Login:            #{summary.account_login}")
    print(f"Nazwa:            {summary.account_user_name}")
    print(f"Broker:           {summary.account_company_name}")
    print(f"Tryb:             {mode}")
    print(f"Waluta:           {summary.account_currency}")
    print(f"Dźwignia:         1:{summary.account_leverage}")
    print(f"")
    print(f"Saldo:            ${summary.account_balance:,.2f}")
    print(f"Equity:           ${summary.account_equity:,.2f}")
    print(f"Kredyt:           ${summary.account_credit:,.2f}")
    print(f"Wolny depozyt:    ${free_margin:,.2f}")
    print(f"Poziom depozytu:  {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Zobacz także

* **Informacje o symbolu:** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - pobierz dane symbolu/rynku
* **Pozycje i zlecenia:** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - zarządzaj pozycjami i zleceniami
* **Handel:** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - składaj transakcje i zarządzaj nimi
