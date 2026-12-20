## symbol_is_synchronized — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `symbol_is_synchronized()` használatát annak megállapítására, **készen áll-e a szimbólum használatra**, és hogyan valósítható meg a szerverrel való szinkronizációra várás.

Szimbólum szinkronizációja azt jelenti, hogy:

* a terminál betöltötte az instrumentum adatait
* a szimbólum elérhető jegyzések, sessionök és tickek lekérésére

A szinkronizáció befejezése előtt sok piaci metódus üres vagy hibás adatot adhat vissza.

---

## Metódus szignatúra

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* `symbol` — kereskedési szimbólumnév
* A metódus objektumot ad vissza szinkronizációs jelzővel
* A metódus nem indít szinkronizációt, csak az aktuális állapotot jelzi

---

## 🧩 Kódpélda — várakozás szimbólum szinkronizációjára

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} already synchronized")
        return True

    print(f"Selecting {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronized after {attempt + 1} attempt(s)")
            return True

        print(f"Attempt {attempt + 1}/{max_retries}: still waiting...")

    print(f"Failed to synchronize {symbol} after {max_retries} attempts")
    return False
```

Ez a példa a szokásos mintát mutatja: **ellenőrzés → indítás → várakozás → újraellenőrzés**.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Aktuális szinkronizációs állapot ellenőrzése

```python
result = await account.symbol_is_synchronized(symbol)
```

Ebben a lépésben:

* egy aszinkron hívás fut
* a szerver jelzi, szinkronizált-e a szimbólum
* az eredmény a `result.synchronized` mezőben van

Ha az érték `True`, további munka nem kell.

---

### 2️⃣ Szimbólum kiválasztása a terminálban

```python
await account.symbol_select(symbol, True)
```

Ha a szimbólum még nincs szinkronizálva:

* kényszerítve kiválasztod (hozzáadod) a Market Watch-hoz
* ez elindítja az adatbetöltést

Fontos: a szinkronizáció nem azonnali.

---

### 3️⃣ Ismételt ellenőrzés várakozással

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Növekvő késleltetéssel vársz:

* első próbálkozás — 0,5 másodperc után
* a késleltetés fokozatosan nő

Így a szerver befejezheti az adatbetöltést.

---

### 4️⃣ Eredmény ellenőrzése várakozás után

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Minden szünet után:

* újra ellenőrzés fut
* ha kész a szinkronizáció, a függvény `True`-t ad vissza

---

### 5️⃣ Sikertelen szinkronizáció kezelése

```python
print(f"Failed to synchronize {symbol} after {max_retries} attempts")
return False
```

Ha minden próbálkozás után sem szinkronizált:

* nem elérhetőnek tekinted
* nem folytatod a munkát vele

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`symbol_is_synchronized()`**:

* jelzi a szimbólum aktuális szinkronizációs állapotát
* nem indít adatbetöltést
* nem vár a szinkronizáció befejezésére

**`ensure_symbol_synchronized()`**:

* dönt arról, mi történjen szinkronizáció hiányában
* elindítja a szimbólum kiválasztását
* várakozást és újrapróbálkozást implementál
* meghozza a végső döntést

---

## Összefoglalás

Ez a példa tipikus állapotkezelési mintát mutat alacsony szintű API-nál:

> **állapot ellenőrzése → művelet → újraellenőrzés → döntés**

A `symbol_is_synchronized()` csak az aktuális állapotról ad információt; a várakozás és a folyamat kezelése a felhasználói kód oldalán marad.