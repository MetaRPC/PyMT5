## order_modify — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody `order_modify()` do **modyfikacji parametrów już istniejącego zlecenia**, konkretnie — **zmiany ceny wejścia zlecenia oczekującego**.

Ważne, by zrozumieć:

* zlecenie **już istnieje**
* ma `ticket`
* metoda **nie tworzy nowego zlecenia**
* metoda **nie otwiera pozycji**

Jest używana, gdy trzeba dostosować wcześniej złożone zlecenie do bieżącej sytuacji rynkowej.

---

## Sygnatura metody

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* wykonuje rzeczywistą akcję handlową
* działa z istniejącym zleceniem według `ticket`
* modyfikuje **tylko jawnie określone parametry**

---

## 🧩 Przykład kodu — Modyfikacja ceny zlecenia oczekującego

```python
# Pobierz bieżącą cenę instrumentu
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Oblicz nową cenę (15 pips poniżej rynku)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Utwórz żądanie modyfikacji zlecenia
request = OrderModifyRequest(
    ticket=789012,      # ticket istniejącego zlecenia oczekującego
    stop_loss=0,        # SL nie jest zmieniany
    take_profit=0,      # TP nie jest zmieniany
    price=new_price     # nowa cena wejścia
)

result = await account.order_modify(request)
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie bieżącej ceny rynkowej

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Na tym kroku:

* żądany jest ostatni tick dla symbolu
* używana jest bieżąca cena Bid
* API zwraca jedynie dane rynkowe, bez logiki handlowej

Cena jest używana jako podstawa do obliczenia nowej ceny zlecenia.

---

### 2️⃣ Obliczanie nowej ceny dla zlecenia oczekującego

```python
new_price = current_bid - (15 * pip_size)
```

Jest to handlowa logika użytkownika:

* zlecenie jest przesuwane poniżej bieżącej ceny
* typowy scenariusz dla BUY LIMIT
* wielkość przesunięcia (15 pips) jest ustalana przez strategię

API nie uczestniczy w tym kroku.

---

### 3️⃣ Tworzenie OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Najważniejsze informacje:

* `ticket` — identyfikator modyfikowanego zlecenia
* **zmieniany jest tylko parametr `price`**
* parametry SL i TP są jawnie wskazane jako niezmienione

Metoda `order_modify()` nie czyni założeń i nie zmienia parametrów, które nie zostały przekazane.

---

### 4️⃣ Wysyłanie polecenia modyfikacji

```python
result = await account.order_modify(request)
```

Na tym etapie:

* do serwera wysyłane jest polecenie handlowe
* serwer sprawdza poprawność nowej ceny
* uwzględniane są ograniczenia brokera i reguły handlu

Zlecenie zostaje albo zmodyfikowane, albo operacja zostaje odrzucona.

---

### 5️⃣ Wynik operacji

Odpowiedź zawiera:

* kod wykonania operacji
* opis wyniku
* zaktualizowane informacje o zleceniu

Wynik **musi zostać sprawdzony** przez kod użytkownika.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_modify()`**:

* przyjmuje żądanie modyfikacji zlecenia
* próbuje zastosować zmiany na serwerze
* zwraca wynik techniczny
* nie oblicza logiki handlowej

**Kod użytkownika**:

* decyduje, kiedy i dlaczego zmienić zlecenie
* oblicza nową cenę
* wybiera parametry do modyfikacji
* analizuje wynik operacji

---

## Podsumowanie

Metoda `order_modify()` jest używana do **precyzyjnej modyfikacji parametrów istniejącego zlecenia**.

Prawidłowy wzorzec użycia:

> **pobierz dane rynkowe → oblicz nowe parametry → wyślij modyfikację → sprawdź wynik**

Jest to kluczowe narzędzie do dynamicznego zarządzania zleceniami oczekującymi w zautomatyzowanych strategiach handlowych.
