## positions_total — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `positions_total()` használatát a **nyitott pozíciók aktuális számának** lekérésére és egy megadott célértékhez viszonyítására.

Ez tipikus kockázatkezeléshez és kereskedési állapot ellenőrzéshez:

* maximális pozíciószám korlátozása
* meghatározott ügyletszám fenntartása
* számla túlterhelésének elkerülése

A metódus kizárólag aktuális állapot forrásaként szolgál.

---

## Metódus szignatúra

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* a metódus aszinkron, `await`-tel hívandó
* nem fogad szűrőket vagy paramétereket
* **csak a nyitott pozíciók számát** adja vissza
* nem végez ellenőrzést vagy összehasonlítást

---

## 🧩 Kódpélda — pozíciószám összevetése célértékkel

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exactly at target: {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} above target ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} below target ({current}/{target_positions})")

    return result
```

Ez a példa gyakorlati ellenőrzést mutat a kereskedési állapotra egy megadott limithez képest.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Aktuális pozíciószám lekérése

```python
data = await account.positions_total()
current = data.total_positions
```

Ebben a lépésben:

* egy aszinkron kérés fut
* a szerver a **nyitott** pozíciók számát adja vissza
* további információ nem érkezik

A metódus aktuális állapotot ad, nem történetet.

---

### 2️⃣ Összehasonlítás a célértékkel

```python
difference = current - target_positions
```

Itt kezdődik a felhasználói logika:

* kiszámolódik az eltérés a célértéktől
* pozitív érték — limit felett
* negatív érték — kevesebb pozíció, mint kellene

---

### 3️⃣ Státusz összeállítása

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

A státusz teljes egészében felhasználói:

* `exact` — egyezik a cél
* `above` — több pozíció, mint kell
* `below` — kevesebb, mint kell

Az API nem értelmezi az eredményt.

---

### 4️⃣ Reakció az eredményre

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

Ebben a lépésben:

* döntés születik
* naplózás történik
* szükség esetén kereskedési logika is lehet (zárás / nyitás)

---

### 5️⃣ Aggregált eredmény visszaadása

```python
return result
```

A függvény már értelmezett állapotot tartalmazó struktúrát ad vissza.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`positions_total()`**:

* csak a nyitott pozíciók számát adja vissza
* nem tudja, mi a „cél” vagy „limit”
* nem hoz döntést

**Felhasználói kód**:

* megadja a célértéket
* összeveti az aktuális állapotot
* értelmezi az eredményt
* további lépéseket tesz

---

## Összefoglalás

Ez a példa egyszerű, de fontos állapotellenőrzési mintát mutat:

> **aktuális érték → összevetés célértékkel → döntés**

A `positions_total()` a számla tényleges állapotát adja; az ellenőrzés és kezelés a felhasználói oldalon marad.