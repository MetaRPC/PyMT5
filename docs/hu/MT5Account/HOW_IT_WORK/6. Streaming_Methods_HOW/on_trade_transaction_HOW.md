## on_trade_transaction — hogyan működik

---

## 📌 Áttekintés

Az `on_trade_transaction()` alacsony szintű streamelő metódus **atomi kereskedési tranzakciók** valós idejű fogadására.

Minden tranzakció **egy konkrét kereskedési műveletet vagy állapotátmenetet** tükröz, például:

* rendelés megjelenése
* rendelés állapotváltozása
* végrehajtás
* zárás

Ellentétben az aggregált kereskedési streamekkel, ez a metódus **auditálásra, hibakeresésre és teljes eseménytörténet helyreállítására** készült.

Ebben a példában az `on_trade_transaction()` **rendelés életciklus követésére** szolgál, minden állapot rögzítésével `order_ticket` szerint.

---

## Metódus szignatúra

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Fő jellemzők:

* aszinkron stream (`async for`)
* atomi kereskedési tranzakciókat ad vissza
* nem aggregál eseményeket
* nem tárol történetet
* részletes kereskedési folyamat elemzésére tervezve

---

## 🧩 Kódpélda — rendelés életciklus követő

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[LIFECYCLE] Order #{tx.order_ticket}:")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. State: {state['state']}, "
                          f"Type: {state['type']}, "
                          f"Price: {state['price']}")

    except KeyboardInterrupt:
        print("\nStopping lifecycle tracker...")
        print(f"\nTracked {len(order_states)} orders")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Feliratkozás a trade transaction streamre

```python
async for tx_data in account.on_trade_transaction():
```

Feliratkozás az alacsony szintű kereskedési streamre:

* a szerver minden kereskedési tranzakciót küld
* az események bekövetkezéskor érkeznek
* a stream nem aggregál és nem szűr

Minden ciklusiteráció **egy atomi esemény**.

---

### 2️⃣ Tranzakció kinyerése

```python
tx = tx_data.trade_transaction
```

A `trade_transaction` egyetlen kereskedési műveletet ír le, és tartalmazza:

* rendelés azonosító (`order_ticket`)
* aktuális rendelésállapot (`order_state`)
* művelet típusa
* ár és volumen

Ez a kereskedési történet minimális egysége.

---

### 3️⃣ Rendelés-tranzakciók szűrése

```python
if tx.order_ticket > 0:
```

Nem minden kereskedési tranzakció rendeléshez kapcsolódik.

A szűrés lehetővé teszi:

* szolgáltatási és irreleváns események kizárását
* fókusz a rendelés életciklusára
* különböző kereskedési entitások keveredésének elkerülését

---

### 4️⃣ Rendeléstörténet inicializálása

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

Az `order_ticket` első megjelenésekor:

* új bejegyzés készül
* állapottörténet gyűjtése indul
* a következő események sorban hozzáadódnak

---

### 5️⃣ Rendelésállapot rögzítése

```python
order_states[tx.order_ticket].append({...})
```

Minden tranzakció életciklus-lépésként mentődik:

* rendelés állapota
* művelet típusa
* ügylet paraméterei

Az `on_trade_transaction()` nem tárol történetet — ez a felhasználó feladata.

---

### 6️⃣ Életciklus helyreállítása

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

Minden új eseménynél a teljes rendeléstörténet megjelenik:

* látszik az átmenetek sorozata
* kényelmes a rendelés viselkedésének elemzéséhez
* hasznos diagnosztikához és auditáláshoz

Ez diagnosztikai technika, nem kötelező minta.

---

### 7️⃣ Stream leállítása

Ebben a példában a stream korlátlanul fut:

* leállítás kézzel (`Ctrl+C`)
* `KeyboardInterrupt` elkapása
* kapcsolat rendben bezárása

---

## Végső felelősségi modell

**`on_trade_transaction()`**:

* atomi kereskedési tranzakciókat szállít
* a kereskedési folyamat minden lépését tükrözi
* nem aggregál és nem értelmez eseményeket
* nem tárol történetet

**Felhasználói kód**:

* csoportosítja a tranzakciókat
* helyreállítja az életciklusokat
* auditálást és elemzést végez
* diagnosztikai eszközöket épít

---

## Összefoglalás

Ez a példa a tranzakciószintű eseményforrás mintáját mutatja:

**feliratkozás → atomi események → entitás szerinti csoportosítás → életciklus helyreállítása**

Lényeg:

* az `on_trade_transaction()` atomi trade eseményeket ad, nem aggregált állapotot
* minden esemény egy lépés a kereskedési folyamatban
* a felhasználói kód felelős:
  * események csoportosításáért (`order_ticket` szerint)
  * sorrend megőrzéséért
  * magasabb szintű jelentés helyreállításáért (rendelés életciklus)

Az API tisztán tényforrásként működik; az értelmezés, történetépítés és elemzés teljes egészében a felhasználói oldalon marad.