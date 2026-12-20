## order_send — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody `order_send()` do **faktycznego wysłania zlecenia handlowego** do serwera wraz z obsługą wyniku i logiką ponawiania.

Metoda `order_send()` jest kluczowym punktem całego łańcucha handlu:

* obliczenia i sprawdzenia są wykonywane przed nią
* stan konta może się zmienić po niej

To tutaj decyzja handlowa zamienia się w działanie.

---

## Sygnatura metody

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* wykonuje rzeczywistą operację handlową
* wysyła zlecenie do serwera
* zwraca wynik wykonania

---

## 🧩 Przykład kodu — Zlecenie z logiką ponawiania

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Zlecenie z ponawianiem",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[ATTEMPT {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCESS] Zlecenie wykonane przy próbie {attempt}")
        print(f"Transakcja: #{result.deal}, Cena: {result.price}")
        break
    else:
        print(f"[FAILED] Kod: {result.returned_code}")
        print(f"Powód: {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Tworzenie żądania handlowego

```python
request = OrderSendRequest(...)
```

Na tym etapie:

* tworzone jest kompletne zlecenie handlowe
* określane są wszystkie wymagane parametry
* żądanie w pełni opisuje przyszłą transakcję

Jest to ten sam obiekt, który jest używany w rzeczywistym handlu.

---

### 2️⃣ Wysyłanie zlecenia do serwera

```python
result = await account.order_send(request)
```

Przy każdym wywołaniu:

* żądanie jest wysyłane do serwera handlowego
* serwer próbuje wykonać zlecenie
* zwracany jest wynik wykonania

Ważne: brak wyjątku **nie oznacza powodzenia**.

---

### 3️⃣ Sprawdzanie wyniku wykonania

```python
result.returned_code
```

Kod zwrotny określa wynik operacji:

* `10009` — zlecenie wykonane pomyślnie
* dowolna inna wartość — odrzucenie

Dodatkowo serwer zwraca:

* numer transakcji (`deal`)
* cenę wykonania (`price`)
* tekstowy opis powodu odrzucenia

---

### 4️⃣ Logika ponawiania

```python
for attempt in range(...)
```

Logika ponawiania jest implementowana **w całości w kodzie użytkownika**:

* API nie ponawia automatycznie
* użytkownik decyduje, ile razy spróbować
* między próbami zachowywana jest pauza

Pozwala to dostosować się do zmieniających się warunków rynkowych.

---

### 5️⃣ Zakończenie pętli

Pętla kończy się:

* przy pomyślnym wykonaniu zlecenia
* lub po wyczerpaniu wszystkich prób

W obu przypadkach kod użytkownika zna dokładnie wynik operacji.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_send()`**:

* wysyła zlecenie handlowe
* próbuje je wykonać na serwerze
* zwraca wynik techniczny
* nie gwarantuje powodzenia
* nie ponawia prób

**Kod użytkownika**:

* tworzy decyzję handlową
* definiuje strategię ponawiania
* analizuje wynik
* zarządza ryzykiem powtarzanych wysyłek

---

## Podsumowanie

Metoda `order_send()` jest ostatnim krokiem łańcucha handlu:

> **obliczenie → walidacja → wysłanie → wynik**

Prawidłowe użycie zawsze zakłada:

* sprawdzanie `returned_code`
* obsługę odrzuceń
* świadome zarządzanie ponawianymi próbami

Takie podejście sprawia, że systemy handlowe są solidne i przewidywalne w rzeczywistych warunkach rynkowych.
