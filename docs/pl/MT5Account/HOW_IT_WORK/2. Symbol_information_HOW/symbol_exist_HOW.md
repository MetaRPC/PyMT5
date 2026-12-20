## symbol_exist — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak sprawdzić, **czy symbol handlowy istnieje w terminalu**, za pomocą niskopoziomowej metody asynchronicznej `symbol_exist()`.

Metoda służy do podstawowej walidacji danych wejściowych: przed subskrypcją, przed handlem lub przed wczytaniem parametrów symbolu.

Odpowiada tylko na jedno pytanie:

> *Czy symbol o tej nazwie jest znany terminalowi?*

---

## Sygnatura metody

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i musi być wywoływana z `await`
* `symbol` — nazwa symbolu jako łańcuch tekstowy (np. `"EURUSD"`)
* `deadline` i `cancellation_event` kontrolują czas wykonania
* Metoda zwraca obiekt z informacją o istnieniu symbolu

---

## 🧩 Przykład kodu — Sprawdzanie wielu symboli

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'istnieje' if exists else 'nie znaleziono'}")

    return results
```

W tym przykładzie `symbol_exist()` jest używana do sekwencyjnego sprawdzania listy symboli.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Iterowanie po liście symboli

```python
for symbol in symbols:
```

Funkcja iteruje po liście łańcuchów tekstowych, z których każdy jest nazwą symbolu handlowego.

Sprawdzenia są wykonywane **sekwencyjnie**, osobno dla każdego symbolu.

---

### 2️⃣ Sprawdzanie istnienia symbolu

```python
data = await account.symbol_exist(symbol=symbol)
```

Na tym kroku wykonywane jest jedno wywołanie asynchroniczne.

* Nazwa symbolu jest przekazywana do metody
* Terminal sprawdza, czy taki symbol jest znany
* Wynik jest zwracany jako obiekt odpowiedzi

Metoda nie zgłasza błędu, jeśli symbol nie zostanie znaleziony — ta informacja jest zwracana w danych odpowiedzi.

---

### 3️⃣ Wyodrębnianie wyniku sprawdzenia

```python
results[symbol] = data.exists
```

Obiekt odpowiedzi zawiera pole `exists`.

* `True` — symbol istnieje
* `False` — symbol nie został znaleziony

W słowniku zapisywany jest tylko ten fakt, bez dodatkowych informacji o symbolu.

---

### 4️⃣ Przetwarzanie wyników

```python
for symbol, exists in results.items():
```

Po zakończeniu wszystkich sprawdzeń wyniki są przetwarzane osobno.

Pozwala to:

* Najpierw zebrać dane
* Następnie podejmować decyzje lub wyświetlać informacje

---

### 5️⃣ Wyświetlanie informacji

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'istnieje' if exists else 'nie znaleziono'}")
```

Używana jest tutaj zwykła logika aplikacji:

* Tworzony jest czytelny dla człowieka status
* Wyświetlane są nazwa symbolu i wynik sprawdzenia

Ten kod nie wpływa na samo sprawdzenie — służy jedynie wygodzie.

---

## Podsumowanie

W tym przykładzie `symbol_exist()` jest używana jako prosty sposób weryfikacji poprawności nazw symboli.

Metoda jest wywoływana osobno dla każdego symbolu, zwraca informację o jego istnieniu, a cała logika przetwarzania wyników pozostaje po stronie kodu wywołującego.
