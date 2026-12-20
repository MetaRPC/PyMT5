## symbol_params_many — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `symbol_params_many()` használatát **minden szimbólum paramétereinek** lapozott betöltésével.

A `symbol_params_many()` több szimbólum adatának kötegelt lekérésére készült. Mivel a szimbólumok száma nagy lehet, az API **lapozást** használ.

---

## Metódus szignatúra

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* A kérés paraméterei `SymbolParamsManyRequest` objektumban mennek
* A lapozás beállításai a kérésben vannak
* Hívásonként egy adatlap érkezik vissza

---

## 🧩 Kódpélda — minden lap bejárása

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Page {page_number}: Retrieved {len(data.symbol_infos)} symbols")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total symbols retrieved: {len(all_symbols)}")
    return all_symbols
```

Ebben a példában a `symbol_params_many()` ciklusban hívódik, hogy sorban minden lap lejöjjön.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Lapozási paraméterek inicializálása

```python
page_number = 0
items_per_page = 100
```

* `page_number` — lap sorszáma (`0`-tól indul)
* `items_per_page` — legfeljebb ennyi szimbólum egy lapon

A lapméretet te választod a sebesség és adatmennyiség egyensúlya alapján.

---

### 2️⃣ Kérés összeállítása

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

A ciklus minden lépésénél:

* új kérés objektum készül
* az aktuális lap paraméterei kerülnek bele

A metódus nem tárol lapozási állapotot — minden lapkezelés a felhasználói kódon van.

---

### 3️⃣ Egy lap adatainak lekérése

```python
data = await account.symbol_params_many(request)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a szerver egy lap szimbólumait adja vissza
* a válasz tartalmazza:

  * az aktuális lap szimbólumparamétereit
  * a szimbólumok összes számát (`symbols_total`)

---

### 4️⃣ Eredmények gyűjtése

```python
all_symbols.extend(data.symbol_infos)
```

A lekért adat a teljes listához adódik.

Az API nem aggregál lapokat automatikusan — ezt manuálisan csinálod.

---

### 5️⃣ Kilépési feltételek a ciklusból

```python
if len(all_symbols) >= data.symbols_total:
    break
```

A ciklus akkor áll meg, ha:

* az összegyűjtött szimbólumok száma eléri a teljes darabszámot

---

```python
if len(data.symbol_infos) == 0:
    break
```

További biztonsági ellenőrzés:

* ha a szerver üres lapot adott
* további kérések értelmetlenek

---

### 6️⃣ Következő lap

```python
page_number += 1
```

Az aktuális lap feldolgozása után növeled a sorszámot és folytatod a ciklust.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`symbol_params_many()`**:

* egy lap szimbólumparamétereit adja vissza
* jelzi a szimbólumok összes számát
* nem kezeli a lapozást
* nem aggregál adatot

**`get_all_symbols()`**:

* kezeli a lapszámokat
* összegyűjti az eredményeket
* meghatározza a leállási feltételeket
* összeállítja a végső listát

---

## Összefoglalás

Ez a példa a lapozott alacsony szintű metódusok szokásos mintáját mutatja:

> **lap kérése → feldolgozás → feltételek → következő lap**

A `symbol_params_many()` lapokra bontva ad hozzáférést; az iteráció és aggregáció a felhasználói kód oldalán marad.