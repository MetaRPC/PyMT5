## symbol_select — Jak to działa

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `symbol_select()` do **zarządzania zawartością Market Watch** — dodawania i usuwania symboli.

Przykład realizuje praktyczne zadanie: oczyszczenie Market Watch ze wszystkich symboli poza wcześniej zdefiniowaną listą.

---

## Sygnatura metody

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `symbol` — nazwa symbolu handlowego
* `select=True` dodaje symbol do Market Watch
* `select=False` usuwa symbol z Market Watch
* Metoda zwraca wynik operacji

---

## 🧩 Przykład kodu — Czyszczenie Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Usunięto: {symbol}")

    print(f"Usunięto {len(removed)} symboli z Market Watch")
    return removed
```

Ten przykład pokazuje praktyczne wykorzystanie `symbol_select()` do zarządzania listą wyświetlanych symboli.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Pobieranie liczby wybranych symboli

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Na tym kroku:

* żądana jest liczba symboli w Market Watch
* ta wartość jest używana jako granica iteracji

---

### 2️⃣ Iterowanie po symbolach według indeksu

```python
for i in range(total):
```

Kod sekwencyjnie iteruje po wszystkich symbolach aktualnie dodanych do Market Watch.

---

### 3️⃣ Pobieranie nazwy symbolu

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Na tym kroku:

* nazwa symbolu jest pobierana według indeksu
* nazwa jest używana do podjęcia decyzji o usunięciu

---

### 4️⃣ Usuwanie symbolu z Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Jeśli symbol nie znajduje się na liście `keep_symbols`:

* `symbol_select()` jest wywoływana z `select=False`
* do terminala wysyłane jest polecenie usunięcia symbolu z Market Watch

---

### 5️⃣ Sprawdzanie wyniku operacji

```python
if data.success:
```

Metoda zwraca obiekt z flagą `success`:

* `True` — operacja zakończona pomyślnie
* `False` — operacja nie została zakończona

Kod użytkownika decyduje, jak zinterpretować wynik.

---

## Rola metody niskopoziomowej

Wyraźna granica odpowiedzialności:

**`symbol_select()`**:

* dodaje lub usuwa symbol z Market Watch
* wykonuje jedną konkretną operację
* zwraca wynik operacji

**`cleanup_market_watch()`**:

* określa, które symbole zachować
* zarządza iterowaniem po liście
* decyduje o usunięciu
* agreguje wynik

---

## Podsumowanie

Ten przykład ilustruje wzorzec zarządzania stanem przez niskopoziomowe API:

> **pobierz bieżący stan → podejmij decyzję → zmień stan → sprawdź wynik**

Metoda `symbol_select()` wykonuje atomową operację dodania lub usunięcia symbolu, a cała logika zarządzania Market Watch jest implementowana po stronie kodu użytkownika.
