## symbol_info_integer — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **egész számú szimbólumtulajdonságokat** az alacsony szintű aszinkron `symbol_info_integer()` metódussal.

A metódus olyan paraméterekhez használatos, amelyek MetaTraderben egészként jelennek meg: tizedesjegyek száma, spread, kereskedési módok és egyéb numerikus jellemzők.

Minden hívás **egy konkrét egész tulajdonságot** kér **egy** szimbólumhoz.

---

## Metódus szignatúra

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel kell hívni
* `symbol` — kereskedési szimbólumnév (pl. `"EURUSD"`)
* A `property` határozza meg, **melyik egész tulajdonságot** kéred
* A `deadline` és `cancellation_event` a végrehajtás idejét szabályozza
* A metódus objektumot ad vissza az egész értékkel

---

## 🧩 Kódpélda — digits és spread

```python
# Tizedesjegyek (digits)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")

# Spread pontban
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

Ebben a példában a `symbol_info_integer()` olyan paramétereket ad, amelyek közvetlenül befolyásolják az árszámítást és a kereskedési feltételeket.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Tizedesjegyek számának kérése

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

Ebben a lépésben egy aszinkron hívás fut.

* A szimbólumnév átadásra kerül
* A második argumentum az egész tulajdonság típusa (`SYMBOL_DIGITS`)
* A terminál válaszobjektumot ad vissza

A számérték a `result.value` mezőben van.

---

### 2️⃣ A lekért érték használata

```python
print(f"Digits: {result.value}")
```

* `result.value` — tizedesjegyek száma
* Típus — `int`
* Az érték közvetlenül használható árszámításban

Ebben a lépésben nincs további API hívás.

---

### 3️⃣ Spread kérése

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

A metódust ugyanarra a szimbólumra hívod újra, más tulajdonsággal.

Fontos:

* Minden hívás **pontosan egy** tulajdonságot kér
* Az értékek nem cache-elődnek automatikusan
* Minden tulajdonság külön hívással jön

---

### 4️⃣ A spread értékével való munka

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread pontban
* Az érték egész szám
* Közvetlenül használható, konverzió nélkül

---

## Összefoglalás

Ebben a példában a `symbol_info_integer()` egész számú kereskedési szimbólum-paraméterek forrása.

A metódust külön hívod minden szükséges tulajdonsághoz; a lekért értékek használatának logikája a hívó kód oldalán marad.