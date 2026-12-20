## account_info_integer — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **całkowitoliczbowe właściwości konta** za pomocą niskopoziomowej metody asynchronicznej `account_info_integer()`.

Metoda służy do pobierania wartości reprezentowanych w MetaTraderze jako liczby całkowite: czy handel jest dozwolony, wielkość dźwigni, login konta, tryb handlu oraz inne flagi lub parametry.

W przeciwieństwie do `account_info_double()` ta metoda zawsze zwraca **liczbę całkowitą (`int`)**.

---

## Sygnatura metody

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Najważniejsze informacje:**

* Metoda jest asynchroniczna i wywoływana z `await`.
* `property_id` określa, **którą całkowitoliczbową właściwość** konta pobrać.
* `deadline` i `cancellation_event` kontrolują czas wykonania wywołania.
* Wynik zwracany jest jako zwykły `int` Pythona.

---

## 🧩 Przykład kodu — Wstępna walidacja konta przed handlem

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Sprawdzenie: czy handel jest dozwolony na koncie
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Handel jest wyłączony na tym koncie")
        return False

    # Sprawdzenie: czy dźwignia jest skonfigurowana poprawnie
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

W tym przykładzie `account_info_integer()` jest używana jako źródło **flag i parametrów** potrzebnych do podstawowej walidacji gotowości konta do handlu.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Sprawdzanie zezwolenia na handel

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Tutaj zgłaszane jest żądanie o pojedynczą całkowitoliczbową właściwość konta — flagę wskazującą, czy handel jest dozwolony.

* metoda wykonuje wywołanie asynchroniczne
* wartość zwracana jest liczbą całkowitą (`int`)

W praktyce wartość ta jest używana jako flaga logiczna:

* `0` — handel jest wyłączony
* wartość niezerowa — handel jest dozwolony

Sama metoda **nie interpretuje** tej wartości — zwraca jedynie liczbę.

---

### 2️⃣ Użycie wartości w logice aplikacji

```python
if not trade_allowed:
    print("[ERROR] Handel jest wyłączony na tym koncie")
    return False
```

Na tym etapie zaczyna się zwykła logika użytkownika:

* wartość otrzymana z `account_info_integer()` jest używana w warunku
* gdy handel jest wyłączony, wykonanie funkcji zostaje zakończone

Ta decyzja jest całkowicie **poza odpowiedzialnością niskopoziomowego API**.

---

### 3️⃣ Sprawdzanie dźwigni

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Tutaj wykonywane jest drugie wywołanie tej samej metody, ale z innym `property_id`.

Ważne:

* każde wywołanie pobiera **dokładnie jedną właściwość**
* metoda nie buforuje wartości
* każda wartość jest pobierana niezależnie

---

### 4️⃣ Zastosowanie sprawdzenia

```python
if leverage < 1:
    print("[ERROR] Nieprawidłowe ustawienie dźwigni")
    return False
```

Otrzymana wartość jest używana bezpośrednio:

* porównywana z oczekiwanym progiem
* gdy wartość jest nieprawidłowa, wykonanie zostaje przerwane

Jak w poprzednim przypadku:

* metoda nie wie, która dźwignia jest uznawana za akceptowalną
* interpretacja wartości należy do kodu wywołującego

---

## Podsumowanie

W tym przykładzie `account_info_integer()` jest używana jako proste źródło całkowitoliczbowych parametrów konta.

Metoda jest wywoływana wielokrotnie z różnymi wartościami `property_id`, a cała logika podejmowania decyzji budowana jest na podstawie zwróconych wartości.

Takie podejście pozwala:

* oddzielić pobieranie danych od interpretacji
* ponownie wykorzystywać niskopoziomowe API w różnych strategiach
* jawnie kontrolować zachowanie logiki handlowej
