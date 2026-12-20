## symbol_is_synchronized — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `symbol_is_synchronized()` do ustalenia, **czy symbol jest gotowy do użycia**, oraz jak na jej podstawie zaimplementować oczekiwanie na synchronizację symbolu z serwerem.

Synchronizacja symbolu oznacza, że:

* terminal wczytał dane instrumentu
* symbol jest dostępny do pobierania notowań, sesji i ticków

Zanim synchronizacja się zakończy, wiele metod rynkowych może zwracać puste lub nieprawidłowe dane.

---

## Sygnatura metody

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `symbol` — nazwa symbolu handlowego
* Metoda zwraca obiekt z flagą synchronizacji
* Metoda nie inicjuje synchronizacji, jedynie raportuje bieżący stan

---

## 🧩 Przykład kodu — Oczekiwanie na synchronizację symbolu

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} już zsynchronizowany")
        return True

    print(f"Wybieranie {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} zsynchronizowany po {attempt + 1} próbie/próbach")
            return True

        print(f"Próba {attempt + 1}/{max_retries}: wciąż czekam...")

    print(f"Nie udało się zsynchronizować {symbol} po {max_retries} próbach")
    return False
```

Ten przykład pokazuje typowy wzorzec: **sprawdź → zainicjuj → czekaj → sprawdź ponownie**.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Sprawdzanie bieżącego stanu synchronizacji

```python
result = await account.symbol_is_synchronized(symbol)
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* serwer raportuje, czy symbol jest zsynchronizowany
* wynik jest dostępny w polu `result.synchronized`

Jeśli wartość to `True`, nie jest wymagana żadna dodatkowa praca.

---

### 2️⃣ Wybieranie symbolu w terminalu

```python
await account.symbol_select(symbol, True)
```

Jeśli symbol nie jest jeszcze zsynchronizowany:

* zostaje wymuszenie wybrany (dodany) do Market Watch
* uruchamia to proces wczytywania danych dla symbolu

Ważne: synchronizacja nie następuje natychmiast.

---

### 3️⃣ Powtarzane sprawdzenia z oczekiwaniem

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Zaimplementowane jest oczekiwanie z rosnącym opóźnieniem:

* pierwsza próba — po 0,5 sekundy
* opóźnienie stopniowo się później zwiększa

Daje to serwerowi czas na zakończenie wczytywania danych.

---

### 4️⃣ Sprawdzanie wyniku po oczekiwaniu

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Po każdej pauzie:

* wykonywane jest ponowne sprawdzenie
* jeśli synchronizacja jest zakończona, funkcja zwraca `True`

---

### 5️⃣ Obsługa nieudanej synchronizacji

```python
print(f"Nie udało się zsynchronizować {symbol} po {max_retries} próbach")
return False
```

Jeśli po wszystkich próbach symbol nie jest zsynchronizowany:

* uznaje się go za niedostępny
* nie jest wykonywana dalsza praca z nim

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`symbol_is_synchronized()`**:

* raportuje bieżący stan synchronizacji symbolu
* nie inicjuje wczytywania danych
* nie czeka na zakończenie synchronizacji

**`ensure_symbol_synchronized()`**:

* decyduje, co zrobić, gdy brak synchronizacji
* inicjuje wybranie symbolu
* implementuje oczekiwanie i ponowne próby
* podejmuje ostateczną decyzję

---

## Podsumowanie

Ten przykład ilustruje typowy wzorzec pracy ze stanami w niskopoziomowym API:

> **sprawdź stan → zainicjuj akcję → sprawdź ponownie → decyzja**

Metoda `symbol_is_synchronized()` dostarcza jedynie informacji o bieżącym stanie, a cała logika oczekiwania i zarządzania procesem synchronizacji jest implementowana po stronie kodu użytkownika.
