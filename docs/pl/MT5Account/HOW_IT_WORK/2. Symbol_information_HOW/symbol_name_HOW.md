## symbol_name — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak pobierać **nazwy symboli handlowych według indeksu** za pomocą niskopoziomowej metody asynchronicznej `symbol_name()` oraz jak na jej podstawie bezpiecznie zbudować listę symboli z obsługą błędów.

Sama metoda `symbol_name()` jest bardzo prosta — zwraca nazwę symbolu dla podanego indeksu. W praktyce jednak jest niemal zawsze używana **w parze z `symbols_total()`** oraz wewnątrz pętli.

---

## Sygnatura metody

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `index` — indeks symbolu (numeracja zaczyna się od `0`)
* `selected` określa, skąd pobierana jest lista symboli:

  * `True` — tylko symbole z Market Watch
  * `False` — wszystkie dostępne symbole
* Metoda zwraca obiekt z nazwą symbolu

---

## 🧩 Przykład kodu — Bezpieczne pobieranie listy symboli

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Błąd przy pobieraniu symbolu o indeksie {i}: {e}")
                continue

        print(f"Pomyślnie pobrano {len(symbols)} z {total} symboli")

    except Exception as e:
        print(f"Błąd przy pobieraniu liczby symboli: {e}")

    return symbols
```

Ten przykład pokazuje odporny na błędy sposób iterowania po liście symboli.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie liczby symboli

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Na tym kroku:

* wykonywane jest osobne wywołanie niskopoziomowe
* serwer zwraca całkowitą liczbę symboli
* ta wartość jest używana jako granica pętli

Bez tego kroku nie można poprawnie użyć `symbol_name()`.

---

### 2️⃣ Iterowanie po indeksach

```python
for i in range(total):
```

Kod iteruje po wszystkich możliwych indeksach:

* każdy indeks odpowiada jednemu symbolowi
* kolejność jest określana przez serwer

Indeksy nie są stabilnymi identyfikatorami symboli.

---

### 3️⃣ Pobieranie nazwy symbolu według indeksu

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* serwer zwraca nazwę symbolu dla podanego indeksu
* nazwa jest dostępna w polu `symbol_data.name`

Metoda nie zwraca żadnych dodatkowych informacji o symbolu.

---

### 4️⃣ Lokalna obsługa błędów

```python
except Exception as e:
    print(f"Błąd przy pobieraniu symbolu o indeksie {i}: {e}")
    continue
```

Tutaj zaimplementowana jest ważna logika ochronna:

* błąd pobrania jednego symbolu nie przerywa całego procesu
* problematyczny indeks jest po prostu pomijany
* pętla jest kontynuowana

Jest to szczególnie ważne przy pracy z dużymi listami symboli.

---

### 5️⃣ Obsługa błędu pobierania liczby symboli

```python
except Exception as e:
    print(f"Błąd przy pobieraniu liczby symboli: {e}")
```

Jeśli nie udało się pobrać całkowitej liczby symboli:

* dalsza iteracja jest niemożliwa
* funkcja zwraca pustą listę

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`symbol_name()`**:

* zwraca nazwę symbolu według indeksu
* nie zna całkowitej liczby symboli
* nie zarządza iterowaniem po liście
* nie obsługuje błędów iteracji

**`get_symbols_safe()`**:

* pobiera liczbę symboli
* zarządza pętlą
* obsługuje błędy
* tworzy ostateczną listę

---

## Podsumowanie

Ten przykład ilustruje standardowy wzorzec pracy z niskopoziomowymi metodami opartymi na indeksach:

> **pobierz rozmiar → iteruj → obsłuż błędy → zbierz wynik**

Metoda `symbol_name()` zapewnia minimalny dostęp do danych, a cała logika iterowania i odporności jest implementowana po stronie kodu użytkownika.
