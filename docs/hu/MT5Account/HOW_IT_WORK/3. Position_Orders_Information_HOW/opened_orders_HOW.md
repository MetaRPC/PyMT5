## opened_orders — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `opened_orders()` használatát a **kereskedési számla aktuális pillanatképének** lekérésére:

* függőben lévő rendelések listája
* nyitott pozíciók listája

A metódus számlamonitorozásra, kereskedési állapot megjelenítésére és további döntésekhez használatos.

---

## Metódus szignatúra

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* A metódus aszinkron, `await`-tel hívandó
* A `sort_mode` **csak a függő rendelések sorrendjét** befolyásolja
* a pozíciók rendezés nélkül érkeznek
* A metódus egy aggregált állapotobjektumot ad vissza

---

## 🧩 Kódpélda — nyitott rendelések és pozíciók

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Pending orders: {len(data.opened_orders)}")
print(f"Open positions: {len(data.position_infos)}")

# Show positions
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Show orders
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Ez a példa további szűrés vagy transzformáció nélkül dolgozik az eredménnyel.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Az opened_orders metódus hívása

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

Ebben a lépésben:

* egy aszinkron kérés fut
* a szerver összeállítja a számla aktuális kereskedési állapotát
* az adat egy objektumként érkezik

Ez az objektum **pillanatkép egy adott időpontról**.

---

### 2️⃣ Eredmény szerkezete

A válasz két független listát tartalmaz:

```python
data.opened_orders     # pending orders
data.position_infos    # open positions
```

Ez két különböző entitás:

* pozíciók — már megnyitott ügyletek
* rendelések — végrehajtásra váró utasítások

Együtt azért jönnek, mert ugyanazt a számlaállapotot tükrözik.

---

### 3️⃣ Rendelések és pozíciók számlálása

```python
len(data.opened_orders)
len(data.position_infos)
```

Itt:

* a listákat a szerver már összeállította
* a kliens csak megszámolja az elemeket

A metódus nem szűr és nem rejti el az adatot.

---

### 4️⃣ Nyitott pozíciók bejárása

```python
for pos in data.position_infos:
```

A pozíciólista minden eleme mezőket tartalmaz, például:

* `ticket` — pozíció azonosító
* `symbol` — instrumentum
* `volume` — pozíció volumen
* `price_open` — nyitóár
* `profit` — aktuális profit vagy veszteség

A felhasználói kód:

* kiválasztja a szükséges mezőket
* formázza a kimenetet
* dönt arról, mi fontos

---

### 5️⃣ Függő rendelések bejárása

```python
for order in data.opened_orders:
```

Függő rendeléseknél:

* nincs aktuális profit
* `volume` helyett `volume_initial` van
* különállnak a pozícióktól

Ez hangsúlyozza, miért két külön lista érkezik.

---

### 6️⃣ A sort_mode paraméter szerepe

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Fontos:

* a rendezés **csak a függő rendelésekre** vonatkozik
* a pozíciók nincsenek rendezve
* a rendezés a szerveren történik

A kliens már rendezett rendeléslistát kap.

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`opened_orders()`**:

* visszaadja a rendelések és pozíciók aktuális állapotát
* a szerveren aggregál
* nem szűr és nem elemzi
* nem hoz kereskedési döntést

**Felhasználói kód**:

* eldönti, mely mezőket használja
* hogyan jeleníti meg az adatot
* milyen további lépéseket tesz

---

## Összefoglalás

Ez a példa az aggregáló alacsony szintű metódusok alapmintáját mutatja:

> **állapot pillanatkép → adat feldolgozása → döntés**

Az `opened_orders()` az aktuális kereskedési állapotot adja; az elemzés és a további lépések a felhasználói kód oldalán maradnak.