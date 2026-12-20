## symbol_info_double — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **liczbową właściwość symbolu handlowego** za pomocą niskopoziomowej metody asynchronicznej `symbol_info_double()`.

Metoda służy do odczytu parametrów symbolu reprezentowanych w MetaTraderze jako liczby zmiennoprzecinkowe: swapy, spready, krok ceny, minimalne odległości oraz inne charakterystyki handlowe.

Każde wywołanie metody pobiera **jedną konkretną liczbową właściwość jednego symbolu**.

---

## Sygnatura metody

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* `symbol` — nazwa symbolu handlowego (np. `"GBPUSD"`)
* `property` określa, **którą liczbową właściwość symbolu** pobrać
* `deadline` i `cancellation_event` kontrolują czas wykonania
* Metoda zwraca obiekt z wartością liczbowej właściwości

---

## 🧩 Przykład kodu — Pobieranie stawek swap dla symbolu

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Pobierz swap długi
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Pobierz swap krótki
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap dla {symbol}:")
    print(f"  Długi: {long_swap_data.value:.2f}")
    print(f"  Krótki: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

W tym przykładzie `symbol_info_double()` jest używana do pobrania wartości swap dla pozycji długich i krótkich jednego symbolu.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Żądanie liczbowej właściwości symbolu

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Na tym kroku wykonywane jest jedno wywołanie asynchroniczne.

* Nazwa symbolu jest przekazywana do metody
* Drugi argument określa typ liczbowej właściwości
* Wykonywane jest żądanie do terminala

Wynikiem jest obiekt odpowiedzi zawierający wartość właściwości.

---

### 2️⃣ Powtórne wywołanie dla innej właściwości

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

Metoda jest wywoływana ponownie, ale z inną wartością `property`.

Ważne:

* Każde wywołanie pobiera **dokładnie jedną właściwość**
* Wartości nie są buforowane
* Każdy parametr jest pobierany osobnym żądaniem

---

### 3️⃣ Wyodrębnianie wartości liczbowej

```python
long_swap_data.value
short_swap_data.value
```

Zwrócony obiekt zawiera pole `value`.

* To pole przechowuje wartość liczbową właściwości
* Typem wartości jest `float`

Po wyodrębnieniu `.value` można pracować z liczbą jak ze zwykłą wartością Pythona.

---

### 4️⃣ Użycie pobranych danych

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Pobrane wartości są łączone w słownik.

Robi się to wyłącznie dla wygody kodu wywołującego — metoda `symbol_info_double()`:

* Nie łączy właściwości
* Nie interpretuje wartości
* Nie wie, jak zostaną użyte

---

## Podsumowanie

W tym przykładzie `symbol_info_double()` jest używana jako źródło liczbowych parametrów symbolu handlowego.

Metoda jest wywoływana tyle razy, ile właściwości trzeba pobrać, a cała logika przetwarzania i łączenia danych wykonywana jest po stronie użytkownika.
