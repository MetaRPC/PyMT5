## symbol_select — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `symbol_select()` használatát a **Market Watch tartalmának kezelésére** — szimbólumok hozzáadására és eltávolítására.

A példa egy gyakorlati feladatot valósít meg: a Market Watch kiürítése minden szimbólumról, kivéve egy előre definiált listát.

---

## Metódus szignatúra

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév
* `select=True` hozzáadja a szimbólumot a Market Watch-hoz
* `select=False` eltávolítja a szimbólumot a Market Watch-ból
* A metódus visszaadja a művelet eredményét

---

## 🧩 Kódpélda — Market Watch takarítás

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
                print(f"Removed: {symbol}")

    print(f"Removed {len(removed)} symbols from Market Watch")
    return removed
```

Ez a példa a `symbol_select()` gyakorlati használatát mutatja a megjelenített szimbólumlista kezelésére.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Kiválasztott szimbólumok száma

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

Ebben a lépésben:

* a Market Watch szimbólumainak száma kérdeződik le
* ez az érték határozza meg az iteráció határát

---

### 2️⃣ Szimbólumok bejárása index szerint

```python
for i in range(total):
```

A kód sorban végigmegy a Market Watch-ban jelenleg szereplő összes szimbólumon.

---

### 3️⃣ Szimbólumnév lekérése

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

Ebben a lépésben:

* index alapján megkapod a szimbólum nevét
* a név alapján döntesz az eltávolításról

---

### 4️⃣ Szimbólum eltávolítása a Market Watch-ból

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Ha a szimbólum nincs a `keep_symbols` listában:

* `symbol_select()` hívódik `select=False` értékkel
* parancs megy a terminálnak a szimbólum eltávolítására a Market Watch-ból

---

### 5️⃣ Művelet eredményének ellenőrzése

```python
if data.success:
```

A metódus `success` jelzővel rendelkező objektumot ad vissza:

* `True` — a művelet sikeresen lefutott
* `False` — a művelet nem fejeződött be

Az eredmény értelmezése a felhasználói kód dolga.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`symbol_select()`**:

* hozzáad vagy eltávolít egy szimbólumot a Market Watch-ból
* egy konkrét műveletet hajt végre
* visszaadja a művelet eredményét

**`cleanup_market_watch()`**:

* meghatározza, mely szimbólumok maradjanak
* kezeli a lista iterációját
* dönt az eltávolításról
* összesíti az eredményt

---

## Összefoglalás

Ez a példa az állapotkezelési mintát mutatja alacsony szintű API-n keresztül:

> **aktuális állapot → döntés → állapotváltás → eredmény ellenőrzése**

A `symbol_select()` atomi műveletként ad hozzá vagy távolít el szimbólumot; a Market Watch teljes kezelési logikája a felhasználói kód oldalán marad.