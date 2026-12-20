## symbol_info_double — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **egy kereskedési szimbólum numerikus tulajdonságát** az alacsony szintű aszinkron `symbol_info_double()` metódussal.

A metódus olyan szimbólumparamétereket olvas, amelyek MetaTraderben lebegőpontos számként jelennek meg: swapok, spreadek, árlépés, minimális távolságok és egyéb kereskedési jellemzők.

Minden hívás **egy konkrét numerikus tulajdonságot kér egy szimbólumhoz**.

---

## Metódus szignatúra

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév (pl. `"GBPUSD"`)
* `property` határozza meg, **melyik numerikus tulajdonságot** kéred
* A `deadline` és `cancellation_event` a végrehajtás idejét szabályozza
* A metódus objektumot ad vissza a numerikus értékkel

---

## 🧩 Kódpélda — swap ráták egy szimbólumhoz

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Get long swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Get short swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap for {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Ebben a példában a `symbol_info_double()` long és short swap értékeket kér le egy szimbólumhoz.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Numerikus szimbólumtulajdonság kérése

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

Ebben a lépésben egy aszinkron hívás fut.

* A szimbólumnév átadódik a metódusnak
* A második argumentum a numerikus tulajdonság típusát adja meg
* Kérés megy a terminálnak

Az eredmény válaszobjektum a tulajdonság értékével.

---

### 2️⃣ Ismételt hívás más tulajdonsághoz

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

A metódus újra hívódik, más `property` értékkel.

Fontos:

* Minden hívás **pontosan egy tulajdonságot** kér
* Az értékek nincsenek gyorsítótárazva
* Minden paraméter külön kéréssel érkezik

---

### 3️⃣ Numerikus érték kinyerése

```python
long_swap_data.value
short_swap_data.value
```

A visszaadott objektum `value` mezőt tartalmaz.

* Ez a mező a numerikus tulajdonság értékét tárolja
* Az érték típusa `float`

A `.value` kinyerése után sima Python számként dolgozhatsz vele.

---

### 4️⃣ A lekért adatok használata

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Az értékek egy szótárba kerülnek össze.

Ez csak a hívó kód kényelme — a `symbol_info_double()`:

* Nem fűz össze tulajdonságokat
* Nem értelmezi az értékeket
* Nem tudja, hogyan használod majd

---

## Összefoglalás

Ebben a példában a `symbol_info_double()` numerikus kereskedési szimbólumparaméterek forrása.

Annyiszor hívod, ahány tulajdonságot kell lekérni; az összes feldolgozás és összeállítás a felhasználói oldalon történik.