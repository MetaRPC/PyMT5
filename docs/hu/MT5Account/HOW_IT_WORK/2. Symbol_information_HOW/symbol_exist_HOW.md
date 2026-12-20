## symbol_exist — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan ellenőrizheted **létezik-e egy kereskedési szimbólum a terminálban** az alacsony szintű aszinkron `symbol_exist()` metódussal.

A metódus alapvető bemenet-validálásra szolgál: feliratkozás, kereskedés vagy szimbólumparaméterek betöltése előtt.

Csak egy kérdésre válaszol:

> *Ismert-e a terminálnak ilyen nevű szimbólum?*

---

## Metódus szignatúra

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel kell hívni
* `symbol` — szimbólumnév sztringként (pl. `"EURUSD"`)
* A `deadline` és `cancellation_event` a végrehajtás idejét szabályozza
* A metódus objektumot ad vissza a szimbólum létezéséről

---

## 🧩 Kódpélda — több szimbólum ellenőrzése

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'exists' if exists else 'not found'}")

    return results
```

Ebben a példában a `symbol_exist()` egy szimbólumlistát ellenőriz sorban.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Végigiterálás a szimbólumlistán

```python
for symbol in symbols:
```

A függvény sztringek listáján megy végig; minden elem egy kereskedési szimbólumnév.

Az ellenőrzések **sorban**, szimbólumonként futnak.

---

### 2️⃣ Szimbólum létezésének ellenőrzése

```python
data = await account.symbol_exist(symbol=symbol)
```

Ebben a lépésben egy aszinkron hívás fut.

* A szimbólumnév átadásra kerül a metódusnak
* A terminál ellenőrzi, ismert-e a szimbólum
* Az eredmény válaszobjektumként érkezik

A metódus nem dob hibát, ha nincs ilyen szimbólum — ez az információ a válasz adataiban van.

---

### 3️⃣ Az ellenőrzés eredményének kinyerése

```python
results[symbol] = data.exists
```

A válaszobjektum tartalmazza az `exists` mezőt.

* `True` — a szimbólum létezik
* `False` — nem található

Csak ez a tény kerül a szótárba, további szimbólumadatok nélkül.

---

### 4️⃣ Eredmények feldolgozása

```python
for symbol, exists in results.items():
```

Minden ellenőrzés után külön feldolgozás következik.

Ez lehetővé teszi:

* előbb adatgyűjtés
* majd döntés vagy megjelenítés

---

### 5️⃣ Információ megjelenítése

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'exists' if exists else 'not found'}")
```

Itt a szokásos alkalmazáslogika fut:

* Emberi olvasható státusz
* Szimbólumnév és ellenőrzés eredménye kiírásra kerül

Ez a kód nem befolyásolja magát az ellenőrzést — csak kényelem.

---

## Összefoglalás

Ebben a példában a `symbol_exist()` egyszerű módja a szimbólumnevek helyességének ellenőrzésének.

A metódust szimbólumonként külön hívod, létezési információt ad vissza; az eredmény feldolgozása a hívó kód oldalán marad.