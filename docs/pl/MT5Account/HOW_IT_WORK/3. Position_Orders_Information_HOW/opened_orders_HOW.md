## opened_orders — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `opened_orders()` do pobrania **bieżącej migawki stanu konta handlowego**:

* listy zleceń oczekujących
* listy otwartych pozycji

Metoda służy do monitorowania konta, wyświetlania stanu handlu i podejmowania kolejnych decyzji.

---

## Sygnatura metody

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `sort_mode` wpływa **tylko na kolejność zleceń oczekujących**
* pozycje są zwracane bez sortowania
* Metoda zwraca jeden zagregowany obiekt stanu

---

## 🧩 Przykład kodu — Pobieranie otwartych zleceń i pozycji

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Zlecenia oczekujące: {len(data.opened_orders)}")
print(f"Otwarte pozycje: {len(data.position_infos)}")

# Pokaż pozycje
for pos in data.position_infos:
    print(
        f"Pozycja #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Pokaż zlecenia
for order in data.opened_orders:
    print(
        f"Zlecenie #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Ten przykład pokazuje pracę z wynikiem bez dodatkowego filtrowania lub przekształceń.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Wywołanie metody opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Na tym kroku:

* wykonywane jest jedno żądanie asynchroniczne
* serwer tworzy bieżący stan handlowy konta
* dane są zwracane jako jeden obiekt

Ten obiekt reprezentuje **migawkę stanu w konkretnym momencie w czasie**.

---

### 2️⃣ Struktura wyniku

Odpowiedź zawiera dwie niezależne listy:

```python
data.opened_orders     # zlecenia oczekujące
data.position_infos    # otwarte pozycje
```

Są to zasadniczo różne byty:

* pozycje — już otwarte transakcje
* zlecenia — instrukcje oczekujące na wykonanie

Są zwracane razem, ponieważ odzwierciedlają ten sam stan konta.

---

### 3️⃣ Liczenie zleceń i pozycji

```python
len(data.opened_orders)
len(data.position_infos)
```

Tutaj:

* listy są już utworzone przez serwer
* klient po prostu liczy elementy

Metoda nie filtruje ani nie ukrywa danych.

---

### 4️⃣ Iterowanie po otwartych pozycjach

```python
for pos in data.position_infos:
```

Każdy element listy pozycji zawiera zestaw pól, takich jak:

* `ticket` — identyfikator pozycji
* `symbol` — instrument handlowy
* `volume` — wolumen pozycji
* `price_open` — cena otwarcia
* `profit` — bieżący zysk lub strata

Kod użytkownika:

* wybiera potrzebne pola
* formatuje wyświetlanie
* decyduje, co uznać za istotne

---

### 5️⃣ Iterowanie po zleceniach oczekujących

```python
for order in data.opened_orders:
```

Zlecenia oczekujące:

* nie mają bieżącego zysku
* używają `volume_initial` zamiast `volume`
* istnieją oddzielnie od pozycji

To podkreśla, dlaczego metoda zwraca dwie różne listy.

---

### 6️⃣ Rola parametru sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Ważne:

* sortowanie dotyczy **tylko zleceń oczekujących**
* pozycje nie są sortowane
* sortowanie jest wykonywane po stronie serwera

Klient otrzymuje już uporządkowaną listę zleceń.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`opened_orders()`**:

* zwraca bieżący stan zleceń i pozycji
* agreguje dane po stronie serwera
* nie filtruje ich ani nie analizuje
* nie podejmuje decyzji handlowych

**Kod użytkownika**:

* decyduje, których pól użyć
* jak wyświetlić dane
* jakie działania wykonać następnie

---

## Podsumowanie

Ten przykład ilustruje podstawowy wzorzec pracy z agregującymi metodami niskopoziomowymi:

> **pobierz migawkę stanu → sparsuj dane → podejmij decyzję**

Metoda `opened_orders()` dostarcza bieżący stan handlowy, a cała logika analizy i kolejnych działań pozostaje po stronie kodu użytkownika.
