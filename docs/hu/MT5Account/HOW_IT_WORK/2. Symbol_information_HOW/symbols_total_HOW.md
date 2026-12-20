## symbols_total — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `symbols_total()` metódus használatát **a kereskedési szimbólumok számának** lekérésére és a Market Watch kihasználtság számítására.

A `symbols_total()` csak numerikus értéket ad vissza — a szimbólumok összesített számát. Minden elemzés és értelmezés a felhasználói kód oldalán történik.

---

## Metódus szignatúra

```python
async def symbols_total(
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `selected_only=True` — csak a Market Watch szimbólumai
* `selected_only=False` — minden elérhető szimbólum a szerveren
* A metódus objektumot ad vissza `total` numerikus mezővel

---

## 🧩 Kódpélda — Market Watch kihasználtság

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"Market Watch Usage:")
    print(f"  Using {used} of {total} symbols ({usage_pct:.1f}%)")

    return result
```

Ebben a példában a metódust kétszer hívod különböző paraméterrel: az összes szimbólum és a Market Watch-ban lévők számának összehasonlításához.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Összes szimbólum száma

```python
all_data = await account.symbols_total(selected_only=False)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a szerver visszaadja a platformon elérhető összes szimbólum számát
* az érték az `all_data.total` mezőben van

---

### 2️⃣ Market Watch szimbólumok száma

```python
mw_data = await account.symbols_total(selected_only=True)
```

Itt a metódust más adatszeletre használod:

* csak a Market Watch-hoz hozzáadott szimbólumok számítanak
* az eredmény szintén a `mw_data.total` mezőben van

---

### 3️⃣ Numerikus értékek kinyerése

```python
total = all_data.total
used = mw_data.total
```

Ebben a lépésben:

* már nincs API használat
* sima számkezelés következik Pythonban

---

### 4️⃣ Kihasználtság százalék számítása

```python
usage_pct = (used / total * 100) if total > 0 else 0
```

A felhasználói kód:

* védekezik nullával való osztás ellen
* kiszámítja a Market Watch-hoz adott szimbólumok arányát

---

### 5️⃣ Eredmény összeállítása

```python
result = {
    "total_available": total,
    "in_market_watch": used,
    "usage_percent": usage_pct
}
```

A `symbols_total()` csak számot ad vissza; az eredmény struktúráját teljes egészében a felhasználó állítja össze.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`symbols_total()`**:

* a szimbólumszámot adja vissza
* nem hasonlít össze értékeket
* nem számol százalékot
* nem von le következtetéseket

**`calculate_mw_usage()`**:

* különböző paraméterekkel hívja a metódust
* összehasonlítja az eredményeket
* számításokat végez
* statisztikát készít

---

## Összefoglalás

Ez a példa egy egyszerű, de fontos mintát illusztrál az alacsony szintű API-val való munkában:

> **numerikus értékek lekérése → számítás → eredmény értelmezése**

A `symbols_total()` alapadatot szolgáltat; minden elemzés és következtetés a felhasználói kód oldalán marad.