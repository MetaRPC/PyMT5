## market_book_release — Jak to działa

---

## 📌 Przegląd

Metoda `market_book_release()` jest przeznaczona do **jawnego zakończenia pracy z głębokością rynku (DOM)** dla symbolu.

Nie istnieje w celu pobierania danych ani analizy rynku, lecz do **prawidłowego zarządzania cyklem życia DOM jako zasobu**.

Ta metoda musi być wywoływana **zawsze** po zakończeniu pracy z arkuszem zleceń.

---

## Dlaczego istnieje market_book_release

DOM **nie jest jednorazowym żądaniem**, lecz aktywnym zasobem:

* jest otwierany przez wywołanie `market_book_add()`
* utrzymywany przez serwer i terminal
* zużywa zasoby
* istnieje w czasie

`market_book_release()` jest potrzebna, aby **jawnie poinformować system**, że:

> „Ten arkusz zleceń nie jest już potrzebny, zasoby można zwolnić”

Bez tego wywołania DOM jest uznawany za aktywny.

---

## Sygnatura metody

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* metoda jest asynchroniczna
* działa w ramach już nawiązanego połączenia
* nie zwraca danych rynkowych
* nie zamyka połączenia z serwerem

---

## 🧩 Przykład kodu — Gwarantowane anulowanie subskrypcji przez menedżer kontekstu

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Nie udało się zasubskrybować DOM dla {symbol}")

        print(f"[SUBSCRIBED] DOM {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM {symbol}")
```

Ten przykład pokazuje prawidłowy wzorzec użycia `market_book_release()`.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Otwieranie DOM

```python
await account.market_book_add(symbol)
```

DOM jest przełączany w stan aktywny:

* terminal zaczyna utrzymywać arkusz zleceń
* dane stają się dostępne przez `market_book_get()`

---

### 2️⃣ Praca z arkuszem zleceń wewnątrz kontekstu

```python
yield
```

W tym bloku:

* DOM jest gwarantowanie otwarty
* można bezpiecznie żądać jego stanu
* kod użytkownika może zakończyć się w dowolny sposób

---

### 3️⃣ Automatyczne anulowanie subskrypcji

```python
await account.market_book_release(symbol)
```

Ten kod jest wykonywany **zawsze**:

* przy normalnym wyjściu
* przy `return`
* przy wyjątku

Jest to kluczowa gwarancja prawidłowego zwolnienia zasobów.

---

## Co market_book_release robi, a czego NIE robi

**Robi:**

* zamyka DOM dla symbolu
* zwalnia zasoby terminala i serwera
* kończy subskrypcję arkusza zleceń

**NIE robi:**

* nie zamyka połączenia
* nie kończy sesji handlowej
* nie wpływa na inne symbole
* nie zwraca danych

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`market_book_release()`**:

* zarządza cyklem życia DOM
* kończy pracę z zasobem

**Kod użytkownika**:

* decyduje, kiedy DOM nie jest już potrzebny
* gwarantuje wywołanie zwolnienia
* definiuje architekturę (try/finally, menedżer kontekstu itd.)

---

## Podsumowanie

Metoda `market_book_release()` została stworzona w jednym konkretnym celu:

> **jawnie i bezpiecznie zakończ pracę z arkuszem zleceń**

Nie jest opcjonalna i powinna być traktowana jako **obowiązkowy krok** w każdej pracy z DOM.

Prawidłowy wzorzec użycia:

> **otwórz DOM → pracuj → zawsze zwolnij zasób**
