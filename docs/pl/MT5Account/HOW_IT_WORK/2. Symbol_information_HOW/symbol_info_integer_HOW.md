## symbol_info_integer — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **całkowitoliczbowe właściwości symbolu handlowego** za pomocą niskopoziomowej metody asynchronicznej `symbol_info_integer()`.

Metoda służy do odczytu parametrów symbolu reprezentowanych w MetaTraderze jako liczby całkowite: liczba miejsc dziesiętnych, spread, tryby handlu oraz inne charakterystyki liczbowe.

Każde wywołanie metody pobiera **jedną konkretną całkowitoliczbową właściwość jednego symbolu**.

---

## Sygnatura metody

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* `symbol` — nazwa symbolu handlowego (np. `"EURUSD"`)
* `property` określa, **którą całkowitoliczbową właściwość symbolu** pobrać
* `deadline` i `cancellation_event` kontrolują czas wykonania
* Metoda zwraca obiekt z całkowitoliczbową wartością właściwości

---

## 🧩 Przykład kodu — Pobieranie liczby miejsc dziesiętnych i spreadu

```python
# Pobierz liczbę miejsc dziesiętnych
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Miejsca dziesiętne: {result.value}")

# Pobierz spread w points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

W tym przykładzie `symbol_info_integer()` jest używana do pobrania parametrów, które bezpośrednio wpływają na obliczenia cen i warunki handlu symbolem.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Żądanie liczby miejsc dziesiętnych

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Na tym kroku wykonywane jest jedno wywołanie asynchroniczne.

* Nazwa symbolu jest przekazywana do metody
* Drugi argument określa typ całkowitoliczbowej właściwości (`SYMBOL_DIGITS`)
* Terminal zwraca obiekt odpowiedzi z wynikiem

Sama wartość liczbowa znajduje się w polu `result.value`.

---

### 2️⃣ Użycie pobranej wartości

```python
print(f"Miejsca dziesiętne: {result.value}")
```

* `result.value` — liczba miejsc dziesiętnych
* Typ wartości — `int`
* Wartość można wykorzystać bezpośrednio w obliczeniach cen

Na tym etapie nie następują żadne dodatkowe wywołania API.

---

### 3️⃣ Żądanie spreadu

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metoda jest wywoływana ponownie dla tego samego symbolu, ale z inną właściwością.

Ważne:

* Każde wywołanie pobiera **dokładnie jedną właściwość**
* Wartości nie są buforowane automatycznie
* Każda właściwość jest pobierana osobnym wywołaniem

---

### 4️⃣ Praca z wartością spreadu

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread w points
* Wartość jest liczbą całkowitą
* Używana bezpośrednio, bez konwersji

---

## Podsumowanie

W tym przykładzie `symbol_info_integer()` jest używana jako źródło całkowitoliczbowych parametrów symbolu handlowego.

Metoda jest wywoływana osobno dla każdej potrzebnej właściwości, a cała logika wykorzystania pobranych wartości pozostaje po stronie kodu wywołującego.
