## order_modify — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű `order_modify()` használatát **már létező rendelés paramétereinek módosítására**, konkrétan — **függő rendelés belépő árának megváltoztatására**.

Fontos:

* a rendelés **már létezik**
* van `ticket`je
* a metódus **nem hoz új rendelést**
* a metódus **nem nyit pozíciót**

Akkor hasznos, ha a korábban elhelyezett rendelést az aktuális piaci helyzethez kell igazítani.

---

## Metódus szignatúra

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Fontos:

* a metódus aszinkron
* valós kereskedési műveletet hajt végre
* meglévő rendeléssel dolgozik `ticket` alapján
* **csak explicit megadott paramétereket** módosít

---

## 🧩 Kódpélda — függő rendelés árának módosítása

```python
# Get current instrument price
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calculate new price (15 pips below market)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Form order modification request
request = OrderModifyRequest(
    ticket=789012,      # ticket of existing pending order
    stop_loss=0,        # SL is not changed
    take_profit=0,      # TP is not changed
    price=new_price     # new entry price
)

result = await account.order_modify(request)
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Aktuális piaci ár lekérése

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

Ebben a lépésben:

* az utolsó tick kérdeződik le
* az aktuális Bid ár kerül felhasználásra
* az API csak piaci adatot ad, kereskedési logika nélkül

Az ár az új rendelésár számításának alapja.

---

### 2️⃣ Új ár számítása függő rendeléshez

```python
new_price = current_bid - (15 * pip_size)
```

Felhasználói kereskedési logika:

* a rendelés az aktuális ár alá kerül
* tipikus BUY LIMIT forgatókönyv
* az eltolás mértéke (15 pip) a stratégia része

Az API nem vesz részt ebben a lépésben.

---

### 3️⃣ OrderModifyRequest összeállítása

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Fontos:

* `ticket` — a módosítandó rendelés azonosítója
* **csak a `price` paraméter változik**
* az SL és TP explicit módon változatlan

Az `order_modify()` nem feltételez és nem módosít olyan paramétert, amit nem adtál meg.

---

### 4️⃣ Módosítási parancs küldése

```python
result = await account.order_modify(request)
```

Ebben a szakaszban:

* kereskedési parancs megy a szervernek
* a szerver ellenőrzi az új ár érvényességét
* bróker korlátok és kereskedési szabályok érvényesek

A rendelés módosul, vagy a művelet elutasítódik.

---

### 5️⃣ Művelet eredménye

A válasz tartalmazza:

* végrehajtási kódot
* eredmény leírását
* frissített rendelésinformációt

Az eredményt **kötelező ellenőrizni** a felhasználói kódban.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`order_modify()`**:

* rendelésmódosítási kérést fogad
* megpróbálja alkalmazni a változásokat a szerveren
* technikai eredményt ad vissza
* nem számít kereskedési logikát

**Felhasználói kód**:

* eldönti, mikor és miért módosít
* kiszámítja az új árat
* kiválasztja a módosítandó paramétereket
* elemzi a művelet eredményét

---

## Összefoglalás

Az `order_modify()` **létező rendelés paramétereinek precíz módosítására** szolgál.

Helyes minta:

> **piaci adat lekérése → új paraméterek számítása → módosítás küldése → eredmény ellenőrzése**

Kulcseszköz a függő rendelések dinamikus kezeléséhez automatizált stratégiákban.