## order_check — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody `order_check()` do **weryfikacji wykonalności żądania handlowego** przed jego faktycznym wysłaniem do serwera.

Metoda jest używana na etapie *walidacji przed transakcją* i odpowiada na kluczowe pytanie:

> „Czy serwer zaakceptuje taką transakcję teraz, w obecnych warunkach?”

Ważne: `order_check()` **nie otwiera transakcji** i **nie zmienia stanu konta**. Jest używana wyłącznie do weryfikacji.

---

## Sygnatura metody

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* przyjmuje niemal kompletne żądanie handlowe
* wykonuje walidację po stronie serwera
* nie tworzy zlecenia i nie rezerwuje środków

---

## 🧩 Przykład kodu — Sprawdzanie wielu wolumenów

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Sprawdzanie wolumenów dla EURUSD BUY:")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Depozyt: ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Wolny: ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[FAIL] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Iterowanie po potencjalnych wolumenach

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Tutaj kod użytkownika:

* definiuje możliwe rozmiary pozycji
* nie wie z góry, które są akceptowalne
* używa `order_check()` jako narzędzia weryfikacji

---

### 2️⃣ Tworzenie żądania handlowego

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Ważne:

* struktura żądania odpowiada rzeczywistemu zleceniu
* ustawiane są wszystkie krytycznie ważne parametry
* jest to transakcja *planowana*, a nie rzeczywista

---

### 3️⃣ Walidacja zlecenia po stronie serwera

```python
result = await account.order_check(request)
```

Na tym etapie serwer sprawdza:

* poprawność parametrów
* wystarczalność środków
* ograniczenia handlowe brokera
* bieżące warunki rynkowe
* możliwość wykonania (filling, deviation)

Nie następują żadne zmiany stanu konta.

---

### 4️⃣ Analiza wyniku walidacji

```python
result.mql_trade_check_result.returned_code
```

Interpretacja:

* `0` — zlecenie może zostać wykonane
* wartość niezerowa — zlecenie zostanie odrzucone

Dodatkowo zwracane są:

* obliczony depozyt
* wolny depozyt po transakcji
* tekstowy komentarz wyjaśniający powód odrzucenia

---

### 5️⃣ Ustalenie zakresu akceptowalnych wolumenów

Iterując po wolumenach, kod użytkownika:

* znajduje maksymalny akceptowalny wolumen
* widzi, gdzie zaczyna się odrzucanie
* otrzymuje dokładny powód ograniczenia

Jest to ostatni etap przed faktycznym handlem.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_check()`**:

* waliduje żądanie handlowe na serwerze
* zwraca techniczny wynik walidacji
* nie podejmuje decyzji handlowych

**Kod użytkownika**:

* tworzy parametry transakcji
* iteruje po wolumenach
* interpretuje wynik
* decyduje, czy wysłać zlecenie

---

## Podsumowanie

Ten przykład ilustruje ostatni bezpieczny krok przed handlem:

> **sprawdź wykonalność → przeanalizuj wynik → podejmij decyzję**

Metoda `order_check()` jest przeznaczona do ścisłej walidacji przed transakcją i powinna być używana **przed `order_send()`**, zwłaszcza przy dynamicznym doborze wolumenu oraz w handlu zautomatyzowanym.
