## positions_total — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `positions_total()` do pobrania **bieżącej liczby otwartych pozycji** na koncie i porównania jej z określoną wartością docelową.

Ten scenariusz jest typowy dla zarządzania ryzykiem i kontroli stanu handlu:

* ograniczanie maksymalnej liczby pozycji
* utrzymywanie określonej liczby transakcji
* kontrolowanie przeciążenia konta

Metoda jest używana wyłącznie jako źródło rzeczywistego stanu.

---

## Sygnatura metody

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* metoda jest asynchroniczna i wywoływana z `await`
* nie przyjmuje filtrów ani parametrów
* zwraca **tylko liczbę otwartych pozycji**
* nie wykonuje sprawdzeń ani porównań

---

## 🧩 Przykład kodu — Porównanie liczby pozycji z wartością docelową

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Dokładnie na celu: {current} pozycji")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} powyżej celu ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} poniżej celu ({current}/{target_positions})")

    return result
```

Ten przykład pokazuje praktyczne sprawdzenie stanu handlu względem określonego limitu.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie bieżącej liczby pozycji

```python
data = await account.positions_total()
current = data.total_positions
```

Na tym kroku:

* wykonywane jest jedno żądanie asynchroniczne
* serwer zwraca liczbę **otwartych** pozycji
* nie są przesyłane żadne dodatkowe informacje

Metoda zwraca bieżący stan, a nie historię.

---

### 2️⃣ Porównanie z wartością docelową

```python
difference = current - target_positions
```

Tutaj zaczyna się logika użytkownika:

* obliczane jest odchylenie od wartości docelowej
* wartość dodatnia oznacza przekroczenie limitu
* wartość ujemna oznacza niewystarczającą liczbę pozycji

---

### 3️⃣ Tworzenie statusu

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Status jest w pełni definiowany przez użytkownika:

* `exact` — bieżąca liczba zgadza się z celem
* `above` — więcej pozycji niż potrzeba
* `below` — mniej pozycji niż wymagane

API nie interpretuje wyniku.

---

### 4️⃣ Reagowanie na wynik

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Na tym kroku:

* podejmowana jest decyzja
* wykonywane jest logowanie
* w razie potrzeby można tu umieścić logikę handlową (zamykanie / otwieranie pozycji)

---

### 5️⃣ Zwrócenie zagregowanego wyniku

```python
return result
```

Funkcja zwraca strukturę z już zinterpretowanym stanem.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`positions_total()`**:

* zwraca tylko liczbę otwartych pozycji
* nie wie, co oznacza „cel” lub „limit”
* nie podejmuje decyzji

**Kod użytkownika**:

* ustawia wartość docelową
* porównuje bieżący stan z celem
* interpretuje wynik
* podejmuje dalsze działania

---

## Podsumowanie

Ten przykład ilustruje prosty, ale ważny wzorzec kontroli stanu:

> **pobierz bieżącą wartość → porównaj z celem → podejmij decyzję**

Metoda `positions_total()` dostarcza rzeczywisty stan konta, a cała logika kontroli i zarządzania jest implementowana po stronie użytkownika.
