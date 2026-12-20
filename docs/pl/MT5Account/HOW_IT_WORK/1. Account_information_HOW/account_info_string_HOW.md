## account_info_string — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **właściwość tekstową konta handlowego** za pomocą niskopoziomowej metody asynchronicznej `account_info_string()`.

Metoda służy do pobierania wartości reprezentowanych w MetaTraderze jako tekst: nazwa serwera, nazwa konta, waluta depozytu oraz inne parametry tekstowe.

Metoda wykonuje **jedno żądanie** i zwraca **jedną wartość tekstową (`str`)**.

---

## Sygnatura metody

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* `property_id` określa, **którą właściwość tekstową** pobrać
* `deadline` i `cancellation_event` kontrolują czas wykonania
* Wynik zwracany jest jako zwykły łańcuch tekstowy Pythona (`str`)

---

## 🧩 Przykład kodu — Weryfikacja połączenia z serwerem

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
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
```

W tym przykładzie `account_info_string()` jest używana do pobrania nazwy serwera, a następnie weryfikacji, czy konto jest połączone z oczekiwanym środowiskiem handlowym.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Żądanie właściwości tekstowej

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

Na tym kroku pobierana jest pojedyncza właściwość tekstowa konta.

* `ACCOUNT_SERVER` określa, **którą wartość pobrać**
* Metoda asynchronicznie oczekuje na odpowiedź
* Wynikiem jest zwykły łańcuch tekstowy Pythona

Co tutaj NIE następuje:

* Brak walidacji zawartości tekstu
* Brak normalizacji wielkości liter
* Brak interpretacji wartości

Metoda po prostu zwraca wartość tekstową otrzymaną z terminala.

---

### 2️⃣ Praca z pobranym tekstem

```python
if server.lower() != expected_server.lower():
```

Po otrzymaniu wartości zaczyna się logika aplikacji użytkownika.

W tym przykładzie:

* `server` — rzeczywista nazwa serwera otrzymana z terminala
* `expected_server` — nazwa serwera oczekiwana przez użytkownika lub strategię

Obie wartości są zamieniane na małe litery, aby porównanie nie uwzględniało wielkości liter.

---

### 3️⃣ Reakcja na wynik weryfikacji

```python
print(f"[WARNING] Połączono z {server}, oczekiwano {expected_server}")
return False
```

Jeśli serwer się nie zgadza:

* Wyświetlane jest ostrzeżenie
* Funkcja zwraca `False`

Jest to świadoma decyzja w kodzie aplikacji. Sama metoda `account_info_string()`:

* Nie wie, który serwer jest uznawany za poprawny
* Nie podejmuje decyzji o ważności połączenia

---

```python
print(f"[OK] Potwierdzono: połączono z {server}")
return True
```

Jeśli serwer się zgadza:

* Wyświetlane jest potwierdzenie
* Funkcja zwraca `True`

---

## Podsumowanie

W tym przykładzie `account_info_string()` jest używana jako proste źródło tekstowych parametrów konta.

Metoda zwraca jedną wartość tekstową, podczas gdy cała logika weryfikacji i reakcja na wynik należą w całości do kodu wywołującego.
