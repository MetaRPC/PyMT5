## tick_value_with_size — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `tick_value_with_size()` használatát egy instrumentum **tick értékének és tick méretének** lekérésére, és ezen adatok felhasználását **elfogadható Stop Loss távolság** számításához adott maximális veszteségre.

A metódus instrumentum piaci paramétereinek forrása; minden kockázatszámítás a felhasználói kód oldalán történik.

---

## Metódus szignatúra

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* a metódus aszinkron, `await`-tel hívandó
* szimbólumlista (akkor is, ha csak egy kell)
* tick érték és tick méret paramétereket ad vissza
* nem végez kockázat- vagy SL-számítást

---

## 🧩 Kódpélda — Stop Loss távolság számítása

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculate maximum SL distance for given max loss"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbol {symbol} not found")

    info = data.symbol_tick_size_infos[0]

    # Calculate pips allowed
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nStop Loss Calculation for {symbol}:")
    print(f"  Volume: {lots} lots")
    print(f"  Max Loss: ${max_loss:.2f}")
    print(f"  Profit per pip: ${profit_per_pip:.2f}")
    print(f"  Max SL distance: {max_pips:.1f} pips")

    return max_pips
```

Ez a példa teljes felhasználói szintű Stop Loss paraméter-számítást mutat piaci adatok alapján.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Instrumentum tick paramétereinek lekérése

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

Ebben a lépésben:

* egy aszinkron kérés fut
* a szerver instrumentumparamétereket ad vissza
* adat `symbol_tick_size_infos` listaként érkezik

A metódus nem tudja, hogyan használod az értékeket.

---

### 2️⃣ Szimbólumadat elérhetőségének ellenőrzése

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbol {symbol} not found")
```

Felhasználói szintű védelem:

* ellenőrzi, jött-e adat a szervertől
* hiány esetén leáll a számítás

---

### 3️⃣ Szimbólumadat kinyerése

```python
info = data.symbol_tick_size_infos[0]
```

Minden elem tartalmazza:

* `TradeTickValue` — egy tick értéke
* tick méret és szerződés paramétereket

Te választod, mely mezőket használod.

---

### 4️⃣ Pip érték számítása

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

Itt kezdődik az üzleti logika:

* a tick érték skálázódik
* figyelembe veszi a lot méretet
* pip méretre vonatkozó feltételezés

Az API ezt nem számítja ki.

---

### 5️⃣ Elfogadható Stop Loss távolság

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

Ebben a lépésben:

* a maximális veszteség pipre váltódik
* nullával való osztás ellen véd

Teljes egészében felhasználói döntés.

---

### 6️⃣ Kimenet és visszatérés

```python
return max_pips
```

A függvény már értelmezett, kereskedési döntéshez használható értéket ad vissza.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`tick_value_with_size()`**:

* tick érték és méret paramétereket ad vissza
* nem ismeri a pozíció volumenét
* nem ismeri az elfogadható kockázatot
* nem számít Stop Losst

**Felhasználói kód**:

* megadja a volumenét és kockázatot
* elvégzi az összes számítást
* kereskedési döntést hoz

---

## Összefoglalás

Ez a példa alap kockázati mintát mutat:

> **piaci paraméterek → kockázat számítása → kereskedési szintek**

A `tick_value_with_size()` forrásadatot ad; a kockázatkezelés teljes egészében a felhasználói oldalon marad.