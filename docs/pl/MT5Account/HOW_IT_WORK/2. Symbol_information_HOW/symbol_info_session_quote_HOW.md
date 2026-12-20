## symbol_info_session_quote — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobrać **sesje notowań** dla symbolu handlowego za pomocą niskopoziomowej metody asynchronicznej `symbol_info_session_quote()`.

Metoda służy do ustalenia, **w jakich godzinach terminal publikuje notowania** dla konkretnego symbolu w danym dniu tygodnia.

Ważne:

* Dotyczy to *notowań*, a nie dostępności handlu
* Sesje mogą różnić się w zależności od dnia tygodnia
* Jeden dzień może mieć wiele sesji

---

## Sygnatura metody

```python
async def symbol_info_session_quote(
    symbol: str,
    day_of_week: DayOfWeek,
    session_index: int,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* `symbol` — nazwa symbolu handlowego (np. `"EURUSD"`)
* `day_of_week` — konkretny dzień tygodnia
* `session_index` — indeks sesji w obrębie dnia (numeracja zaczyna się od `0`)
* Metoda zwraca obiekt z czasem rozpoczęcia i zakończenia sesji

---

## 🧩 Przykład kodu — Pobieranie wszystkich tygodniowych sesji notowań

```python
days = {
    market_info_pb2.SUNDAY: "niedziela",
    market_info_pb2.MONDAY: "poniedziałek",
    market_info_pb2.TUESDAY: "wtorek",
    market_info_pb2.WEDNESDAY: "środa",
    market_info_pb2.THURSDAY: "czwartek",
    market_info_pb2.FRIDAY: "piątek",
    market_info_pb2.SATURDAY: "sobota"
}

print("Sesje notowań EURUSD:")
for day_enum, day_name in days.items():
    try:
        session = await account.symbol_info_session_quote(
            symbol="EURUSD",
            day_of_week=day_enum,
            session_index=0
        )

        from_hours = getattr(session, "from").seconds // 3600
        from_mins = (getattr(session, "from").seconds % 3600) // 60
        to_hours = session.to.seconds // 3600
        to_mins = (session.to.seconds % 3600) // 60

        print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
    except Exception:
        print(f"  {day_name:10s} Brak sesji")
```

W tym przykładzie dla każdego dnia tygodnia żądana jest **pierwsza sesja notowań (`session_index = 0`)**.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Iterowanie po dniach tygodnia

```python
for day_enum, day_name in days.items():
```

Kod sekwencyjnie iteruje po wszystkich dniach tygodnia.

* `day_enum` jest używany przy wywołaniu API
* `day_name` jest używany wyłącznie do sformatowanego wyświetlania

Każdy dzień jest przetwarzany niezależnie.

---

### 2️⃣ Żądanie sesji notowań

```python
session = await account.symbol_info_session_quote(
    symbol="EURUSD",
    day_of_week=day_enum,
    session_index=0
)
```

Na tym kroku wykonywane jest jedno wywołanie asynchroniczne.

Metoda odpowiada na pytanie:

> *Czy dla tego symbolu i tego dnia istnieje sesja notowań o indeksie 0?*

Jeśli sesja istnieje:

* Zwracany jest obiekt z czasem rozpoczęcia i zakończenia

Jeśli sesja nie istnieje:

* Serwer zwraca błąd
* Sterowanie przechodzi do bloku `except`

---

### 3️⃣ Format czasu sesji

```python
from_hours = getattr(session, "from").seconds // 3600
from_mins = (getattr(session, "from").seconds % 3600) // 60
```

Czas rozpoczęcia i zakończenia sesji jest zwracany jako **liczba sekund od początku dnia**.

Konwersja do formatu `HH:MM` wykonywana jest w całości po stronie kodu użytkownika.

API zwraca jedynie surowe wartości czasu.

---

### 4️⃣ Wyświetlanie informacji o sesji

```python
print(f"  {day_name:10s} {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

Jeśli sesja istnieje:

* Wyświetlany jest dzień tygodnia
* Wyświetlany jest przedział notowań

To jest wyłącznie wizualna reprezentacja danych.

---

### 5️⃣ Obsługa braku sesji

```python
except Exception:
    print(f"  {day_name:10s} Brak sesji")
```

Jeśli dla danego dnia nie ma sesji notowań o indeksie `0`:

* wyjątek zostaje przechwycony
* Wyświetlany jest komunikat `Brak sesji`

Brak sesji traktowany jest jako normalna sytuacja.

---

## Podsumowanie

W tym przykładzie `symbol_info_session_quote()` jest używana do pobrania informacji o sesjach notowań dla symbolu handlowego.

Metoda zwraca czas rozpoczęcia i zakończenia jednej sesji dla wskazanego dnia tygodnia i indeksu, a cała logika iterowania po dniach, formatowania czasu i obsługi braku sesji pozostaje po stronie kodu użytkownika.
