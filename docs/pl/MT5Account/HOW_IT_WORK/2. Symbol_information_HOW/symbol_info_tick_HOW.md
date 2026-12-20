## symbol_info_tick — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `symbol_info_tick()` do pobrania bieżącego ticku dla symbolu i wykonania **własnej walidacji danych rynkowych przed handlem**.

Tick to najnowsze dostępne informacje rynkowe (Bid, Ask, czas itd.). Sam w sobie nie gwarantuje, że dane nadają się do handlu, dlatego przykład od razu pokazuje, jak te dane są walidowane po stronie użytkownika.

---

## Sygnatura metody

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `symbol` — nazwa symbolu handlowego
* Metoda zwraca obiekt z ostatnim znanym tickiem
* Metoda nie wykonuje sprawdzeń poprawności danych

---

## 🧩 Przykład kodu — Walidacja ticku przed handlem

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Nieprawidłowe ceny: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Nieprawidłowy spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick zbyt stary: {age} sekund")
                return False

        print("Walidacja ticku zakończona powodzeniem")
        return True

    except Exception as e:
        print(f"Błąd walidacji: {e}")
        return False
```

Ten przykład pokazuje typowe sprawdzenie bezpieczeństwa wykonywane **przed wysłaniem operacji handlowych**.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobranie ostatniego ticku

```python
tick = await account.symbol_info_tick(symbol)
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* terminal zwraca ostatni znany tick dla symbolu
* obiekt `tick` zawiera ceny i czas

Metoda zwraca dane „tak jak są”, bez interpretacji.

---

### 2️⃣ Sprawdzanie cen Bid i Ask

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Sprawdzana jest obecność prawidłowych cen:

* wartości `<= 0` wskazują na brak prawidłowych notowań
* takich danych nie można użyć do handlu

---

### 3️⃣ Sprawdzanie spreadu

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Tutaj sprawdzana jest logiczna poprawność cen:

* Ask musi być większe niż Bid
* spread musi być dodatni

---

### 4️⃣ Sprawdzanie świeżości ticku

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

Czas ticku jest porównywany z bieżącym czasem:

* `tick.time_utc` — znacznik czasu Unix
* wiek ticku jest obliczany w sekundach

---

```python
if age > 10:
```

Przykład stosuje własną regułę:

* tick starszy niż 10 sekund jest uznawany za nieodpowiedni do handlu

Nie jest to reguła API, lecz decyzja kodu aplikacji.

---

### 5️⃣ Pomyślna walidacja

```python
print("Walidacja ticku zakończona powodzeniem")
return True
```

Jeśli wszystkie sprawdzenia przejdą pomyślnie, tick jest uznawany za prawidłowy.

---

### 6️⃣ Obsługa błędów

```python
except Exception:
    return False
```

Każdy błąd przy pobieraniu lub sprawdzaniu ticku prowadzi do zakazu handlu.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`symbol_info_tick()`**:

* zwraca ostatni tick
* nie sprawdza jego poprawności
* nie ocenia świeżości danych

**`validate_tick()`**:

* sprawdza ceny
* sprawdza spread
* sprawdza wiek ticku
* podejmuje decyzję, czy handel jest dozwolony

---

## Podsumowanie

Ten przykład ilustruje podstawowy wzorzec pracy z niskopoziomowym API:

> **dane niskopoziomowe → własna walidacja → decyzja handlowa**

Metoda `symbol_info_tick()` dostarcza surowych danych rynkowych, a cała logika ich interpretacji i walidacji pozostaje po stronie użytkownika.
