## symbol_info_tick — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `symbol_info_tick()` használatát egy szimbólum aktuális tickjének lekérésére és a **piaci adatok egyéni ellenőrzésére kereskedés előtt**.

A tick a legfrissebb elérhető piaci információ (Bid, Ask, idő stb.). Önmagában nem garantálja, hogy az adat alkalmas kereskedésre, ezért a példa rögtön mutatja, hogyan validálod ezt a felhasználói oldalon.

---

## Metódus szignatúra

```python
async def symbol_info_tick(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév
* A metódus objektumot ad vissza az utolsó ismert tickkel
* A metódus nem ellenőrzi az adatok helyességét

---

## 🧩 Kódpélda — tick ellenőrzése kereskedés előtt

```python
async def validate_tick(account, symbol: str) -> bool:
    try:
        tick = await account.symbol_info_tick(symbol)

        if tick.bid <= 0 or tick.ask <= 0:
            print(f"Invalid prices: bid={tick.bid}, ask={tick.ask}")
            return False

        spread = tick.ask - tick.bid
        if spread <= 0:
            print(f"Invalid spread: {spread}")
            return False

        if tick.time_utc > 0:
            current_time = datetime.now(timezone.utc).timestamp()
            age = current_time - tick.time_utc

            if age > 10:
                print(f"Tick too old: {age} seconds")
                return False

        print("Tick validation passed")
        return True

    except Exception as e:
        print(f"Validation error: {e}")
        return False
```

Ez a példa tipikus biztonsági ellenőrzést mutat, amelyet **kereskedési művelet küldése előtt** futtatsz.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Utolsó tick lekérése

```python
tick = await account.symbol_info_tick(symbol)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a terminál visszaadja a szimbólum utolsó ismert tickjét
* a `tick` objektum árakat és időt tartalmaz

A metódus az adatot változtatás nélkül adja vissza.

---

### 2️⃣ Bid és Ask árak ellenőrzése

```python
if tick.bid <= 0 or tick.ask <= 0:
```

Érvényes árak jelenlétét ellenőrzöd:

* `<= 0` érték érvényes jegyzés hiányát jelzi
* ilyen adattal nem kereskedhetsz

---

### 3️⃣ Spread ellenőrzése

```python
spread = tick.ask - tick.bid
if spread <= 0:
```

Az árak logikai helyességét nézed:

* az Ask nagyobb kell legyen, mint a Bid
* a spread pozitív kell legyen

---

### 4️⃣ Tick frissességének ellenőrzése

```python
if tick.time_utc > 0:
    current_time = datetime.now(timezone.utc).timestamp()
    age = current_time - tick.time_utc
```

A tick idejét összeveted az aktuális idővel:

* `tick.time_utc` — Unix időbélyeg
* a tick kora másodpercben számolódik

---

```python
if age > 10:
```

A példa saját szabályt használ:

* a 10 másodpercnél régebbi tick nem alkalmas kereskedésre

Ez nem API-szabály, hanem alkalmazáskódbeli döntés.

---

### 5️⃣ Sikeres validáció

```python
print("Tick validation passed")
return True
```

Ha minden ellenőrzés átmegy, a tick érvényesnek számít.

---

### 6️⃣ Hibakezelés

```python
except Exception:
    return False
```

Bármilyen hiba a tick lekérése vagy ellenőrzése közben kereskedés tiltást jelent.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`symbol_info_tick()`**:

* visszaadja az utolsó ticket
* nem ellenőrzi helyességét
* nem értékeli az adat frissességét

**`validate_tick()`**:

* ellenőrzi az árakat
* ellenőrzi a spreadet
* ellenőrzi a tick korát
* dönt arról, engedélyezett-e a kereskedés

---

## Összefoglalás

Ez a példa az alacsony szintű API alapmintáját mutatja:

> **alacsony szintű adat → egyéni validáció → kereskedési döntés**

A `symbol_info_tick()` nyers piaci adatot ad; az értelmezés és validáció teljes egészében a felhasználói kód oldalán marad.