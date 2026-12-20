## symbol_info_session_trade — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak ustalić, **czy w danej chwili handel symbolem jest dozwolony**, za pomocą niskopoziomowej metody asynchronicznej `symbol_info_session_trade()`.

W przeciwieństwie do sesji notowań, sesje handlowe odpowiadają na inne pytanie:

> *Czy **możesz otwierać i zamykać transakcje** dla tego symbolu właśnie teraz?*

Jest to typowe sprawdzenie bezpieczeństwa wykonywane przed wysłaniem zleceń.

---

## Sygnatura metody

```python
async def symbol_info_session_trade(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `symbol` — nazwa symbolu handlowego
* `day_of_week` — dzień tygodnia, dla którego sprawdzana jest sesja handlowa
* `session_index` — indeks sesji handlowej w obrębie dnia (numeracja od `0`)
* Metoda zwraca obiekt z czasem rozpoczęcia i zakończenia sesji handlowej

---

## 🧩 Przykład kodu — Sprawdzanie, czy handel jest teraz dozwolony

```python
async def is_trading_allowed(account, symbol: str) -> bool:
    now = datetime.now(timezone.utc)

    day_of_week = now.weekday() + 1
    if day_of_week == 7:  # niedziela
        day_of_week = 0

    try:
        session = await account.symbol_info_session_trade(
            symbol=symbol,
            day_of_week=day_of_week,
            session_index=0
        )

        current_seconds = now.hour * 3600 + now.minute * 60 + now.second

        if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
            return True
        return False
    except Exception:
        return False
```

W tym przykładzie metoda jest używana do sprawdzenia **pojedynczej sesji handlowej** w bieżącej chwili.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Ustalenie bieżącego dnia tygodnia

```python
now = datetime.now(timezone.utc)
day_of_week = now.weekday() + 1
if day_of_week == 7:
    day_of_week = 0
```

Tutaj przygotowywane są dane do wywołania API.

* `datetime.weekday()` zwraca liczbę od `0` (poniedziałek) do `6` (niedziela)
* Enum `DayOfWeek` w MT5 używa:

  * `0` — niedziela
  * `1` — poniedziałek
  * …

Kod konwertuje wartość do formatu oczekiwanego przez metodę `symbol_info_session_trade()`.

---

### 2️⃣ Żądanie sesji handlowej

```python
session = await account.symbol_info_session_trade(
    symbol=symbol,
    day_of_week=day_of_week,
    session_index=0
)
```

Na tym kroku wykonywane jest jedno wywołanie asynchroniczne.

Metoda odpowiada na pytanie:

> *Czy dla tego symbolu i tego dnia istnieje sesja handlowa o indeksie 0?*

Jeśli sesja istnieje:

* zwracany jest obiekt z czasem rozpoczęcia i zakończenia handlu

Jeśli sesja nie istnieje:

* serwer zwraca błąd
* sterowanie przechodzi do bloku `except`

---

### 3️⃣ Konwersja bieżącego czasu do formatu API

```python
current_seconds = now.hour * 3600 + now.minute * 60 + now.second
```

Czas sesji handlowej jest zwracany jako **liczba sekund od początku dnia**.

Aby poprawnie porównać bieżący czas z granicami sesji, jest on konwertowany do tego samego formatu.

---

### 4️⃣ Sprawdzenie, czy czas mieści się w przedziale

```python
if getattr(session, "from").seconds <= current_seconds <= session.to.seconds:
    return True
```

To jest kluczowe sprawdzenie w przykładzie.

* jeśli bieżący czas mieści się w sesji handlowej
* handel uznaje się za dozwolony

Jeśli bieżący czas wypada poza przedziałem — handel jest zamknięty.

---

### 5️⃣ Obsługa braku sesji handlowej

```python
except Exception:
    return False
```

Jeśli:

* sesja handlowa nie istnieje
* dzień jest niehandlowy
* brak wskazanego indeksu sesji

Funkcja zwraca `False`.

Brak sesji handlowej traktowany jest jako normalna sytuacja.

---

## Podsumowanie

W tym przykładzie `symbol_info_session_trade()` jest używana do sprawdzenia, czy w bieżącej chwili handel symbolem jest dozwolony.

Metoda zwraca granice czasowe pojedynczej sesji handlowej, a cała logika ustalania bieżącego czasu, porównania i interpretacji wyniku wykonywana jest po stronie kodu użytkownika.
