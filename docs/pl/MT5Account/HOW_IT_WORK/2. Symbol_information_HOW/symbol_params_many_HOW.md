## symbol_params_many — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `symbol_params_many()` do pobrania **parametrów wszystkich symboli** z wykorzystaniem wczytywania stronicowanego.

Metoda `symbol_params_many()` jest przeznaczona do zbiorczego pobierania informacji dla wielu symboli naraz. Ponieważ liczba symboli może być duża, API używa **stronicowania**.

---

## Sygnatura metody

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* Parametry żądania są przekazywane przez obiekt `SymbolParamsManyRequest`
* Ustawienia stronicowania są określane w żądaniu
* Metoda zwraca jedną stronę danych na wywołanie

---

## 🧩 Przykład kodu — Iterowanie po wszystkich stronach

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Strona {page_number}: pobrano {len(data.symbol_infos)} symboli")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Łącznie pobrano symboli: {len(all_symbols)}")
    return all_symbols
```

W tym przykładzie metoda `symbol_params_many()` jest używana wewnątrz pętli do sekwencyjnego pobierania wszystkich stron.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Inicjalizacja parametrów stronicowania

```python
page_number = 0
items_per_page = 100
```

* `page_number` określa numer strony (numeracja zaczyna się od `0`)
* `items_per_page` określa maksymalną liczbę symboli na stronę

Rozmiar strony jest wybierany przez użytkownika na podstawie równowagi między szybkością a ilością danych.

---

### 2️⃣ Tworzenie żądania

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

Na każdym kroku pętli:

* tworzony jest nowy obiekt żądania
* ustawiane są w nim parametry bieżącej strony

Metoda nie przechowuje stanu stronicowania — całe zarządzanie stronami spoczywa po stronie kodu użytkownika.

---

### 3️⃣ Pobieranie jednej strony danych

```python
data = await account.symbol_params_many(request)
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* serwer zwraca jedną stronę symboli
* odpowiedź zawiera:

  * listę parametrów symboli dla bieżącej strony
  * całkowitą liczbę symboli (`symbols_total`)

---

### 4️⃣ Gromadzenie wyników

```python
all_symbols.extend(data.symbol_infos)
```

Pobrane dane są dodawane do ogólnej listy.

API nie agreguje stron automatycznie — robi się to ręcznie w kodzie użytkownika.

---

### 5️⃣ Warunki wyjścia z pętli

```python
if len(all_symbols) >= data.symbols_total:
    break
```

Pętla kończy się, gdy:

* liczba zebranych symboli osiągnie całkowitą liczbę

---

```python
if len(data.symbol_infos) == 0:
    break
```

Dodatkowe sprawdzenie bezpieczeństwa:

* jeśli serwer zwrócił pustą stronę
* dalsze żądania nie mają sensu

---

### 6️⃣ Przejście do następnej strony

```python
page_number += 1
```

Po przetworzeniu bieżącej strony numer jest zwiększany i pętla jest kontynuowana.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`symbol_params_many()`**:

* zwraca jedną stronę parametrów symboli
* raportuje całkowitą liczbę symboli
* nie zarządza stronicowaniem
* nie agreguje danych

**`get_all_symbols()`**:

* zarządza numerami stron
* gromadzi wyniki
* określa warunki zakończenia
* tworzy ostateczną listę

---

## Podsumowanie

Ten przykład pokazuje standardowy wzorzec pracy ze stronicowanymi metodami niskopoziomowymi:

> **zażądaj strony → przetwórz dane → sprawdź warunki → zażądaj następnej strony**

Metoda `symbol_params_many()` zapewnia dostęp do danych stronami, a cała logika iterowania i agregacji jest implementowana po stronie kodu użytkownika.
