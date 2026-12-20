## symbol_info_string — Jak to działa (SYMBOL_PATH)

---

## 📌 Przegląd

Ten przykład pokazuje, jak użyć niskopoziomowej metody asynchronicznej `symbol_info_string()` do pobrania tekstowej właściwości symbolu i jej sparsowania na poziomie kodu aplikacji.

Przykład używa właściwości `SYMBOL_PATH`, która opisuje położenie symbolu w hierarchii Market Watch terminala MetaTrader.

---

## Sygnatura metody

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Najważniejsze informacje:

* Metoda jest asynchroniczna i wywoływana z `await`
* `symbol` — nazwa symbolu handlowego
* `property` określa, którą tekstową właściwość symbolu pobrać
* Metoda zwraca obiekt zawierający wartość tekstowej właściwości

---

## 🧩 Przykład kodu — Pobieranie i parsowanie ścieżki symbolu

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Ścieżka symbolu: {path}")
print(f"Hierarchia: {' > '.join(folders)}")
```

W tym przykładzie metoda `symbol_info_string()` jest używana do pobrania ścieżki symbolu, po czym łańcuch tekstowy jest dzielony na osobne poziomy.

---

## 🟢 Szczegółowe wyjaśnienie

---

### 1️⃣ Żądanie tekstowej właściwości symbolu

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Na tym kroku:

* wykonywane jest jedno wywołanie asynchroniczne
* nazwa symbolu i typ tekstowej właściwości są przekazywane do terminala
* zwracany jest obiekt odpowiedzi

Sama metoda nie interpretuje wartości — zwraca jedynie łańcuch tekstowy powiązany z symbolem.

---

### 2️⃣ Wyodrębnianie wartości

```python
path = result.value
```

Tutaj:

* `result.value` — zwykły łańcuch tekstowy Pythona
* przykładowa wartość:

```
Forex\\Majors\\EURUSD
```

Po tej linii praca z API jest zakończona, dalej używana jest tylko wartość lokalna.

---

### 3️⃣ Parsowanie łańcucha na poziomy

```python
folders = path.split("\\")
```

Separatorem poziomów jest znak `\\`.

Wynikiem jest lista łańcuchów tekstowych:

```python
["Forex", "Majors", "EURUSD"]
```

Parsowanie łańcucha wykonywane jest w całości po stronie kodu użytkownika.

---

### 4️⃣ Reprezentacja czytelna dla człowieka

```python
print(f"Hierarchia: {' > '.join(folders)}")
```

Ten krok nie jest związany z API.

Jest potrzebny jedynie do:

* wizualnego wyświetlenia hierarchii
* debugowania
* prezentacji w interfejsie

---

## Co oznacza SYMBOL_PATH

`SYMBOL_PATH` to tekstowy opis **tego, gdzie symbol znajduje się w drzewie Market Watch** terminala MetaTrader.

Ostatni element ścieżki zawsze odpowiada samemu symbolowi, natomiast wszystkie poprzednie elementy to grupy, w których jest on wyświetlany.

Na przykład:

```
Forex\\Majors\\EURUSD
```

oznacza:

> symbol `EURUSD` znajduje się w grupie `Majors`, która mieści się w grupie `Forex`

---

## Ważna uwaga

Struktura `SYMBOL_PATH`:

* nie jest ustandaryzowana
* może różnić się między brokerami
* może mieć różną głębokość

Dlatego ścieżkę należy traktować jako **metadane opisowe**, a nie jako ścisły format.

---

## Podsumowanie

W tym przykładzie `symbol_info_string()` jest używana do pobrania tekstowej właściwości symbolu i jej sparsowania w kodzie aplikacji.

Metoda zwraca łańcuch tekstowy bez interpretacji, a cała logika analizy i wykorzystania wartości pozostaje w całości po stronie użytkownika.
