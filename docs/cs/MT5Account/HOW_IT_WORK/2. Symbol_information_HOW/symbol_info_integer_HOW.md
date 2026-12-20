## symbol_info_integer — Jak to funguje

---

## 📌 Přehled

Tento příklad ukazuje, jak získat **celočíselné vlastnosti obchodního symbolu** pomocí nízkoúrovňové asynchronní metody `symbol_info_integer()`.

Metoda se používá ke čtení parametrů symbolu, které jsou v MetaTraderu reprezentovány jako celá čísla: počet desetinných míst, spread, obchodní režimy a další číselné charakteristiky.

Každé volání metody vyžádá **jednu konkrétní celočíselnou vlastnost jednoho symbolu**.

---

## Signatura metody

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Klíčové body:

* Metoda je asynchronní a musí být volána s `await`
* `symbol` — název obchodního symbolu (např. `"EURUSD"`)
* `property` určuje, **kterou celočíselnou vlastnost symbolu** získat
* `deadline` a `cancellation_event` řídí dobu provádění
* Metoda vrací objekt s hodnotou celočíselné vlastnosti

---

## 🧩 Příklad kódu — Získání digits a spreadu

```python
# Získat digits (desetinná místa)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Získat spread v points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

V tomto příkladu se `symbol_info_integer()` používá k získání parametrů, které přímo ovlivňují výpočty cen a obchodní podmínky symbolu.

---

## 🟢 Podrobné vysvětlení

---

### 1️⃣ Požadavek na počet desetinných míst

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

V tomto kroku se provede jedno asynchronní volání.

* Název symbolu je předán metodě
* Druhý argument určuje typ celočíselné vlastnosti (`SYMBOL_DIGITS`)
* Terminál vrátí objekt odpovědi s výsledkem

Samotná číselná hodnota se nachází v poli `result.value`.

---

### 2️⃣ Použití získané hodnoty

```python
print(f"Digits: {result.value}")
```

* `result.value` — počet desetinných míst
* Typ hodnoty — `int`
* Hodnotu lze přímo použít ve výpočtech cen

V této fázi nedochází k žádným dalším voláním API.

---

### 3️⃣ Požadavek na spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

Metoda je volána znovu pro stejný symbol, ale s jinou vlastností.

Důležité:

* Každé volání získá **přesně jednu vlastnost**
* Hodnoty se automaticky neukládají do mezipaměti
* Každá vlastnost se vyžádá samostatným voláním

---

### 4️⃣ Práce s hodnotou spreadu

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread v points
* Hodnota je celé číslo
* Používá se přímo, bez převodů

---

## Shrnutí

V tomto příkladu se `symbol_info_integer()` používá jako zdroj celočíselných parametrů obchodního symbolu.

Metoda se volá zvlášť pro každou požadovanou vlastnost a veškerá logika používání získaných hodnot zůstává na straně volajícího kódu.
