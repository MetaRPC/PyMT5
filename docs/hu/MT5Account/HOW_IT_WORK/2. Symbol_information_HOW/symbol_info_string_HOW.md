## symbol_info_string — hogyan működik (SYMBOL_PATH)

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `symbol_info_string()` használatát szimbólum sztring tulajdonságának lekérésére és az alkalmazáskódban történő feldolgozására.

A példa a `SYMBOL_PATH` tulajdonságot használja, amely a szimbólum helyét írja le a MetaTrader terminál Market Watch hierarchiájában.

---

## Metódus szignatúra

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév
* `property` megadja, melyik sztring tulajdonságot kéred
* A metódus objektumot ad vissza a sztring értékkel

---

## 🧩 Kódpélda — szimbólumút lekérése és feldolgozása

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Symbol Path: {path}")
print(f"Hierarchy: {' > '.join(folders)}")
```

Ebben a példában a `symbol_info_string()` lekéri a szimbólum útvonalát, majd a sztring szétbontása külön szintekre történik.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Szimbólum sztring tulajdonságának kérése

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a szimbólumnév és a sztring tulajdonság típusa megy a terminálnak
* válaszobjektum érkezik vissza

A metódus maga nem értelmezi az értéket — csak a szimbólumhoz tartozó sztringet adja vissza.

---

### 2️⃣ Érték kinyerése

```python
path = result.value
```

Itt:

* `result.value` — sima Python sztring
* példa érték:

```
Forex\\Majors\\EURUSD
```

E sor után az API része kész, tovább csak a helyi értéket használod.

---

### 3️⃣ Sztring feldolgozása szintekre

```python
folders = path.split("\\")
```

A szintek elválasztója a `\\` karakter.

Az eredmény sztringlista:

```python
["Forex", "Majors", "EURUSD"]
```

A sztring feldolgozása teljes egészében a felhasználói kód oldalán történik.

---

### 4️⃣ Ember által olvasható megjelenítés

```python
print(f"Hierarchy: {' > '.join(folders)}")
```

Ez a lépés nem kapcsolódik az API-hoz.

Csak erre kell:

* a hierarchia vizuális megjelenítésére
* hibakeresésre
* felületi kimenetre

---

## Mit jelent a SYMBOL_PATH

A `SYMBOL_PATH` sztring leírás arról, **hol van a szimbólum a MetaTrader terminál Market Watch fájájában**.

Az útvonal utolsó eleme mindig maga a szimbólum; az előtte lévők a csoportok, amelyekben megjelenik.

Például:

```
Forex\\Majors\\EURUSD
```

azt jelenti:

> az `EURUSD` szimbólum a `Majors` csoportban van, amely a `Forex` csoport alatt

---

## Fontos megjegyzés

A `SYMBOL_PATH` szerkezete:

* nincs szabványosítva
* brókernként eltérhet
* mélysége is változó lehet

Ezért az útvonalat **leíró metadatának** tekintsd, nem merev formátumnak.

---

## Összefoglalás

Ebben a példában a `symbol_info_string()` szimbólum sztring tulajdonságát adja vissza, amit az alkalmazáskód dolgoz fel.

A metódus értelmezés nélkül adja a sztringet; az érték elemzése és felhasználása teljes egészében a felhasználói oldalon marad.