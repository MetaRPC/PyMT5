## symbol_info_margin_rate — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **wymagania depozytu dla symbolu handlowego** w zależności od kierunku transakcji za pomocą niskopoziomowej metody asynchronicznej `symbol_info_margin_rate()`.

W przeciwieństwie do parametrów symbolu, które nie zależą od kierunku (liczba miejsc dziesiętnych, spread, swap itd.), wymagania depozytu mogą **różnić się dla BUY i SELL**.

Metoda jest używana, gdy trzeba zrozumieć:

* Ile depozytu jest wymagane do otwarcia pozycji
* Czy warunki są takie same dla kupna i sprzedaży
* Jak typ konta lub instrument wpływa na obliczenia depozytu

---

## Sygnatura metody

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* `symbol` — nazwa symbolu handlowego (np. `"XAUUSD"`)
* `order_type` określa kierunek transakcji (`BUY`, `SELL` itd.)
* `deadline` i `cancellation_event` kontrolują czas wykonania
* Metoda zwraca obiekt ze współczynnikami depozytu

---

## 🧩 Przykład kodu — Porównanie depozytu dla BUY i SELL

```python
# Pobierz stawki depozytu dla BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Pobierz stawki depozytu dla SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Stawki depozytu XAUUSD:")
print(f"  BUY  - Początkowy: {buy_rates.initial_margin_rate}, Utrzymaniowy: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Początkowy: {sell_rates.initial_margin_rate}, Utrzymaniowy: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Takie same stawki depozytu w obu kierunkach (konto hedgingowe)")
else:
    print("  Różne stawki depozytu (sprawdź typ konta)")
```

W tym przykładzie metoda jest wywoływana dwukrotnie dla tego samego symbolu, ale z różnymi kierunkami transakcji.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Żądanie parametrów depozytu dla BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

Na tym kroku:

* Wykonywane jest jedno wywołanie asynchroniczne
* Nazwa symbolu i typ zlecenia BUY są przekazywane do terminala
* Zwracany jest obiekt z parametrami depozytu dla kupna

Zwrócony obiekt zawiera współczynniki, których terminal używa przy obliczaniu depozytu dla pozycji BUY.

---

### 2️⃣ Żądanie parametrów depozytu dla SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

Metoda jest wywoływana ponownie:

* Ten sam symbol
* Ta sama metoda
* Inny kierunek transakcji

Wynikiem jest drugi obiekt z parametrami depozytu — tym razem dla pozycji SELL.

Każde wywołanie:

* Jest niezależne
* Jest wykonywane osobnym żądaniem
* Zwraca dane tylko dla wskazanego kierunku

---

### 3️⃣ Praca z pobranymi danymi

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Oba obiekty (`buy_rates` i `sell_rates`) zawierają te same pola:

* `initial_margin_rate` — współczynnik depozytu początkowego
* `maintenance_margin_rate` — współczynnik depozytu utrzymaniowego

Są to wartości liczbowe, które można:

* Porównywać
* Zapisywać w logach
* Wykorzystywać we własnych obliczeniach

---

### 4️⃣ Porównanie wymagań depozytu

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

Zaczyna się logika aplikacji.

W przykładzie porównywany jest **depozyt początkowy** dla BUY i SELL:

* Jeśli wartości są równe — warunki depozytu są symetryczne
* Jeśli się różnią — wymagania zależą od kierunku transakcji

To porównanie nie jest częścią API — jest decyzją kodu użytkownika.

---

### 5️⃣ Interpretacja wyników

```python
print("Takie same stawki depozytu w obu kierunkach (konto hedgingowe)")
```

Gdy wartości są zgodne, zwykle można wywnioskować, że:

* Konto działa w trybie hedgingowym
* Wymagania depozytu są takie same dla BUY i SELL

---

```python
print("Różne stawki depozytu (sprawdź typ konta)")
```

Jeśli wartości się różnią:

* Depozyt zależy od kierunku pozycji
* Może to być związane z typem konta lub instrumentem

Kod nie czyni żadnych założeń, jedynie odnotowuje fakt różnicy.

---

## Podsumowanie

W tym przykładzie `symbol_info_margin_rate()` jest używana do pobrania i porównania wymagań depozytu dla jednego symbolu w różnych kierunkach transakcji.

Metoda zwraca współczynniki depozytu dla wskazanego symbolu i typu zlecenia, a cała logika analizy i interpretacji pozostaje po stronie kodu wywołującego.
