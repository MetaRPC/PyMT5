## on_positions_and_pending_orders_tickets — hogyan működik

---

## 📌 Áttekintés

Ez a példa a streamelő alacsony szintű `on_positions_and_pending_orders_tickets()` **teljes használati forgatókönyvét** mutatja: a számla kereskedési állapotának változásainak követése és e változások felhasználó által definiált eseményekké alakítása.

A példa kulcsgondolata:

> A szerver **nem mondja meg, mi történt pontosan** — csak az aktuális állapotot adja vissza.
> Minden értelmezés a kliensen történik.

---

## Metódus szignatúra

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Kódpélda — ticket változások naplózása fájlba

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Részletes lépésenkénti magyarázat

---

### 1️⃣ Felhasználói állapot inicializálása

```python
prev_positions = set()
prev_orders = set()
```

A felhasználói kód előre **helyi állapotot** hoz létre az összehasonlításhoz.

Az API metódus **nem tárol történetet** és nem ismeri az előző hívásokat.

---

### 2️⃣ Naplófájl megnyitása

```python
with open('ticket_changes.log', 'w') as logfile:
```

Ez tisztán felhasználói felelősség:

* fájlformátum
* tárolási mód
* írási politika

Az API nem vesz részt ebben.

---

### 3️⃣ Feliratkozás stream frissítésekre

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

Ebben a szakaszban:

* hosszú életű stream jön létre
* a szerver időnként **teljes pillanatképet** küld
* a ciklus leállításig fut

---

### 4️⃣ Aktuális pillanatkép fogadása

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Minden frissítés tartalmazza:

* a pozíció ticket ID-k teljes listáját
* a függő rendelés ticket ID-k teljes listáját

Ez **állapot**, nem esemény.

---

### 5️⃣ Felhasználói diff logika

```python
current_positions - prev_positions
prev_positions - current_positions
```

Itt történik a kulcsfelhasználói munka:

* megállapítod, mi jelent meg
* megállapítod, mi tűnt el

Az API **szándékosan** nem végzi el ezt helyetted.

---

### 6️⃣ A diff értelmezése eseményként

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Ebben a lépésben a felhasználó:

* jelentést ad a változásoknak
* saját eseménytípusokat vezet be
* eldönti, mi számít fontosnak

---

### 7️⃣ Eredmény rögzítése

```python
logfile.write(...)
logfile.flush()
```

A feldolgozás eredménye:

* elmentődik
* továbbadható
* auditálásra használható

---

### 8️⃣ Alapállapot frissítése

```python
prev_positions = current_positions
prev_orders = current_orders
```

Ez lezárja a feldolgozási ciklust és előkészíti a következő pillanatképet.

---

## Az alacsony szintű metódus szerepe

**`on_positions_and_pending_orders_tickets()`**:

* visszaadja a ticket ID-k aktuális állapotát
* nem elemzi a változásokat
* nem osztályoz eseményeket

**Felhasználói logika**:

* tárolja az állapotot
* kiszámítja a diffet
* értelmezi az eseményeket
* eldönti, mit tesz velük

---

## Összefoglalás

Ez a metódus alapja az **állapot alapú logikák** építésének:

* naplók
* audit
* riasztások
* külső rendszerek szinkronizálása

Szándékosan alacsony szintű marad, és minden szemantikát a felhasználóra bíz.