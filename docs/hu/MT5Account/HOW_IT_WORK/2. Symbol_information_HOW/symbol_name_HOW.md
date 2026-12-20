## symbol_name — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja, hogyan kérhetsz le **kereskedési szimbólumneveket index alapján** az alacsony szintű aszinkron `symbol_name()` metódussal, és hogyan építhetsz hibatűrő szimbólumlistát.

Maga a `symbol_name()` nagyon egyszerű — adott indexhez visszaadja a szimbólum nevét. Gyakorlatban szinte mindig **párban a `symbols_total()`-lal** és ciklusban használod.

---

## Metódus szignatúra

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `index` — szimbólum indexe (a számozás `0`-tól indul)
* `selected` határozza meg, honnan jön a lista:

  * `True` — csak a Market Watch szimbólumai
  * `False` — minden elérhető szimbólum
* A metódus objektumot ad vissza a szimbólumnévvel

---

## 🧩 Kódpélda — biztonságos szimbólumlista lekérése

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
                print(f"Error getting symbol at index {i}: {e}")
                continue

        print(f"Successfully retrieved {len(symbols)} out of {total} symbols")

    except Exception as e:
        print(f"Error getting symbol count: {e}")

    return symbols
```

Ez a példa hibatűrő módot mutat a szimbólumlista bejárására.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Szimbólumok számának lekérése

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

Ebben a lépésben:

* külön alacsony szintű hívás fut
* a szerver visszaadja a szimbólumok összes számát
* ez az érték határozza meg a ciklus felső határát

Enélkül nem használhatod helyesen a `symbol_name()`-et.

---

### 2️⃣ Indexek bejárása

```python
for i in range(total):
```

A kód minden lehetséges indexen végigmegy:

* minden index egy szimbólumnak felel meg
* a sorrendet a szerver határozza meg

Az indexek nem stabil azonosítók a szimbólumokhoz.

---

### 3️⃣ Szimbólumnév index alapján

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a szerver visszaadja a névvel a megadott indexhez tartozó szimbólumot
* a név a `symbol_data.name` mezőben érhető el

A metódus további szimbóluminformációt nem ad vissza.

---

### 4️⃣ Helyi hibakezelés

```python
except Exception as e:
    print(f"Error getting symbol at index {i}: {e}")
    continue
```

Itt fontos védőlogika fut:

* egy szimbólum lekérésének hibája nem állítja meg az egész folyamatot
* a problémás index kimarad
* a ciklus folytatódik

Ez különösen nagy szimbólumlistáknál fontos.

---

### 5️⃣ Szimbólumszám hiba kezelése

```python
except Exception as e:
    print(f"Error getting symbol count: {e}")
```

Ha az összesített szám nem kérhető le:

* további iteráció lehetetlen
* a függvény üres listát ad vissza

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`symbol_name()`**:

* index alapján adja vissza a szimbólumnevet
* nem ismeri a szimbólumok összesített számát
* nem kezeli a lista iterációját
* nem kezeli az iterációs hibákat

**`get_symbols_safe()`**:

* lekéri a szimbólumok számát
* kezeli a ciklust
* kezeli a hibákat
* összeállítja a végső listát

---

## Összefoglalás

Ez a példa a szokásos mintát illusztrálja index alapú alacsony szintű metódusoknál:

> **méret lekérése → iteráció → hibakezelés → eredmény összegyűjtése**

A `symbol_name()` minimális adathozzáférést ad, az iteráció és rugalmasság logikája a felhasználói kód oldalán marad.