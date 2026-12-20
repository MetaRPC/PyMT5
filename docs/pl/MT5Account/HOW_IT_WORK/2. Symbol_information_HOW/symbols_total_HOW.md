## symbols_total — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `symbols_total()` do pobrania **liczby symboli handlowych** i obliczenia na tej podstawie wykorzystania Market Watch.

Metoda `symbols_total()` zwraca jedynie wartość liczbową — całkowitą liczbę symboli. Cała analityka i interpretacja wykonywane są po stronie kodu użytkownika.

---

## Sygnatura metody

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `selected_only=True` — liczy tylko symbole z Market Watch
* `selected_only=False` — liczy wszystkie symbole dostępne na serwerze
* Metoda zwraca obiekt z wartością liczbową `total`

---

## 🧩 Przykład kodu — Obliczanie wykorzystania Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Wykorzystanie Market Watch:")
    print(f"  Używane {used} z {total} symboli ({usage_pct:.1f}%)")

    return result
```

W tym przykładzie metoda jest wywoływana dwukrotnie z różnymi parametrami, aby porównać całkowitą liczbę symboli z liczbą symboli dodanych do Market Watch.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie całkowitej liczby symboli

```python
all_data = await account.symbols_total(selected_only=False)
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* serwer zwraca liczbę wszystkich symboli dostępnych na platformie
* wartość jest dostępna w polu `all_data.total`

---

### 2️⃣ Pobieranie liczby symboli w Market Watch

```python
mw_data = await account.symbols_total(selected_only=True)
```

Tutaj metoda jest używana ponownie, ale dla innego wycinka danych:

* liczone są tylko symbole dodane do Market Watch
* wynik jest również zwracany w polu `mw_data.total`

---

### 3️⃣ Wyodrębnianie wartości liczbowych

```python
total = all_data.total
used = mw_data.total
```

Na tym etapie:

* API nie jest już używane
* następuje zwykła praca z liczbami w Pythonie

---

### 4️⃣ Obliczanie procentowego wykorzystania

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

Kod użytkownika:

* zabezpiecza przed dzieleniem przez zero
* oblicza procent symboli dodanych do Market Watch

---

### 5️⃣ Tworzenie wyniku

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

Metoda `symbols_total()` zwraca jedynie liczbę, natomiast struktura wyniku jest w całości tworzona po stronie użytkownika.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`symbols_total()`**:

* zwraca liczbę symboli
* nie porównuje wartości
* nie oblicza procentów
* nie wyciąga wniosków

**`calculate_mw_usage()`**:

* wywołuje metodę z różnymi parametrami
* porównuje wyniki
* wykonuje obliczenia
* tworzy statystyki

---

## Podsumowanie

Ten przykład ilustruje prosty, ale ważny wzorzec pracy z niskopoziomowym API:

> **pobierz wartości liczbowe → wykonaj obliczenia → zinterpretuj wynik**

Metoda `symbols_total()` dostarcza podstawowych danych, a cała analityka i wnioski pozostają po stronie kodu użytkownika.
