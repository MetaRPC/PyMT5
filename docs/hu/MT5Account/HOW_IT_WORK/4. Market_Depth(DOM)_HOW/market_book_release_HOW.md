## market_book_release — hogyan működik

---

## 📌 Áttekintés

A `market_book_release()` metódus a **Depth of Market (DOM) munkájának explicit befejezésére** szolgál egy szimbólumhoz.

Nem adatlekérésre vagy piaci elemzésre van, hanem a **DOM helyes életciklus-kezelésére** erőforrásként.

Ezt a metódust **mindig** hívd meg, amikor végeztél az order bookkal.

---

## Miért létezik a market_book_release

A DOM **nem egyszeri kérés**, hanem aktív erőforrás:

* `market_book_add()` hívással nyílik meg
* a szerver és a terminál fenntartja
* erőforrást fogyaszt
* időben fennmarad

A `market_book_release()` arra kell, hogy **explicit jelezd a rendszernek**:

> „Erre az order bookra már nincs szükség, az erőforrások felszabadíthatók”

Enélkül a DOM aktívnak számít.

---

## Metódus szignatúra

```python
async def market_book_release(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* a metódus aszinkron
* meglévő kapcsolaton belül működik
* nem ad vissza piaci adatot
* nem zárja le a szerverkapcsolatot

---

## 🧩 Kódpélda — garantált leiratkozás context managerrel

```python
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Failed to subscribe to {symbol} DOM")

        print(f"[SUBSCRIBED] {symbol} DOM")
        yield
    finally:
        await account.market_book_release(symbol)
        print(f"[RELEASED] {symbol} DOM")
```

Ez a példa a `market_book_release()` helyes használati mintáját mutatja.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ DOM megnyitása

```python
await account.market_book_add(symbol)
```

A DOM aktív állapotba kerül:

* a terminál fenntartja az order bookot
* az adat a `market_book_get()`-en keresztül elérhető

---

### 2️⃣ Munka az order bookkal a kontextusban

```python
yield
```

Ebben a blokkban:

* a DOM biztosan nyitva van
* biztonságosan kérheted az állapotát
* a felhasználói kód bármilyen módon kiléphet

---

### 3️⃣ Automatikus leiratkozás

```python
await account.market_book_release(symbol)
```

Ez a kód **mindig** lefut:

* normál kilépésnél
* `return` esetén
* kivételnél is

Ez a kulcs a helyes erőforrás-felszabadításhoz.

---

## Mit csinál és mit NEM csinál a market_book_release

**Csinál:**

* bezárja a DOM-ot a szimbólumhoz
* felszabadít terminál- és szervererőforrásokat
* leállítja az order book feliratkozást

**NEM csinál:**

* nem zárja le a kapcsolatot
* nem szünteti meg a kereskedési munkamenetet
* nem érinti a többi szimbólumot
* nem ad vissza adatot

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`market_book_release()`**:

* a DOM életciklusát kezeli
* befejezi az erőforrás használatát

**Felhasználói kód**:

* eldönti, mikor nincs már szükség a DOM-ra
* garantálja a release hívást
* meghatározza az architektúrát (try/finally, context manager stb.)

---

## Összefoglalás

A `market_book_release()` egy konkrét célra készült:

> **explicit és biztonságos befejezés az order bookkal való munkának**

Nem opcionális; **kötelező lépésnek** tekintendő minden DOM használatnál.

Helyes minta:

> **DOM megnyitása → munka → erőforrás mindig felszabadítása**