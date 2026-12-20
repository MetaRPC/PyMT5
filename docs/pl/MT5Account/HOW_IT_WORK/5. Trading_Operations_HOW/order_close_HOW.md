## order_close — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody `order_close()` do **faktycznego zamknięcia już otwartej pozycji handlowej**.

W przeciwieństwie do metod obliczeniowych i walidacyjnych, `order_close()` inicjuje **rzeczywistą operację handlową**, która:

* zmienia stan konta
* zamyka pozycję
* fiksuje wynik finansowy

Metoda jest używana, gdy pozycja już istnieje i znany jest jej `ticket`.

---

## Sygnatura metody

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* wykonuje operację handlową
* działa z konkretnym ticketem
* zwraca wynik wykonania

---

## 🧩 Przykład kodu — Zamknięcie całej pozycji

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = zamknij pozycję całkowicie
    slippage=20      # maksymalny dopuszczalny poślizg
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCESS] Pozycja zamknięta")
else:
    print(f"[FAILED] Kod: {result.returned_code}")
    print(f"Opis: {result.returned_code_description}")
```

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Wskazanie ticketu pozycji

```python
ticket=123456
```

Ticket jednoznacznie identyfikuje pozycję:

* metoda nie wyszukuje pozycji automatycznie
* nie sprawdza wcześniej jej istnienia
* odpowiedzialność za poprawność ticketu spoczywa na użytkowniku

Jeśli ticket jest nieprawidłowy — serwer zwróci błąd.

---

### 2️⃣ Pełne zamknięcie pozycji przez `volume = 0`

```python
volume=0
```

Cecha parametru:

* `0` oznacza **pełne zamknięcie pozycji**
* serwer sam określa bieżący wolumen pozycji
* nie ma potrzeby znać rzeczywistego rozmiaru

Jeśli podasz `volume > 0`, zostanie wykonane **częściowe zamknięcie**.

---

### 3️⃣ Kontrola poślizgu

```python
slippage=20
```

Ten parametr ustawia:

* maksymalne dopuszczalne odchylenie ceny
* ochronę przed niekorzystnym wykonaniem
* ograniczenie handlowe, a nie logikę API

Jeśli cena przesunęła się poza dopuszczalny zakres — zamknięcie może zostać odrzucone.

---

### 4️⃣ Wykonanie operacji handlowej

```python
result = await account.order_close(request)
```

Na tym etapie:

* do serwera wysyłane jest polecenie handlowe
* następuje próba zamknięcia pozycji po cenie rynkowej
* stan konta może się zmienić

Jest to **niebezpieczna operacja** w tym sensie, że wpływa na wynik handlu.

---

### 5️⃣ Sprawdzanie wyniku wykonania

```python
result.returned_code
```

Kod zwrotny określa wynik operacji:

* `10009` — pomyślne wykonanie
* dowolna inna wartość — odrzucenie

Dodatkowo zwracany jest tekstowy opis powodu odrzucenia.

Sprawdzenie wyniku jest obowiązkową częścią prawidłowego użycia metody.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`order_close()`**:

* wysyła polecenie zamknięcia pozycji
* próbuje je wykonać na serwerze
* zwraca wynik techniczny

**Kod użytkownika**:

* wybiera pozycję do zamknięcia
* określa wolumen zamknięcia
* ustawia dopuszczalny poślizg
* analizuje wynik
* podejmuje dalsze decyzje

---

## Podsumowanie

Metoda `order_close()` jest używana do **jawnego i kontrolowanego zamykania pozycji**.

Prawidłowy wzorzec użycia:

> **utwórz żądanie → wyślij → sprawdź wynik → działaj dalej**

Jest to podstawowy element składowy systemów handlu zautomatyzowanego, zarządzania ryzykiem oraz strategii wyjścia z rynku.
