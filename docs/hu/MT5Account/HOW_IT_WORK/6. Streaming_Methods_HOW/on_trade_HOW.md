## on_trade — hogyan működik

---

## 📌 Áttekintés

Az `on_trade()` alacsony szintű streamelő metódus **minden számlakereskedési esemény** valós idejű feliratkozására.

Egységes streamet ad a következő változásokról:

* pozíciók
* rendelések
* dealek

A metódus nem választja szét az eseményeket külön streamekre és nem végez üzleti logikát. Csak **rögzíti a kereskedési állapot változásának tényét**; az értelmezés és reakció teljes egészében a felhasználói oldalon marad.

Ebben a példában az `on_trade()` **univerzális kereskedési naplóként** szolgál, minden eseménytípust követve és megjelenítve.

---

## Metódus szignatúra

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Fő jellemzők:

* aszinkron streamelő metódus (`async for`)
* számla kereskedési eseményeinek streamje
* pozíciókat, rendeléseket és dealeket egyesít
* nincs beépített időkorlát
* `cancellation_event`-tel vagy külső megszakítással állítható meg

---

## 🧩 Kódpélda — kereskedési eseménynapló

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index: {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index: {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index: {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index: {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index: {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index: {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total events logged: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopping logger. Total events: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Feliratkozás kereskedési eseményekre

```python
async for trade_data in account.on_trade():
```

Feliratkozás a kereskedési változások streamjére:

* a szerver bármilyen kereskedési eseményről küld frissítést
* a stream folyamatosan fut
* minden iteráció **változáscsomag**, nem egyetlen esemény

---

### 2️⃣ Eseménykonténer `event_data`

```python
event = trade_data.event_data
```

Az `event_data` típus szerint csoportosított változáslistákat tartalmaz:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Minden lista lehet üres vagy több elemet is tartalmazhat.

---

### 3️⃣ Események listaként való feldolgozása

```python
for pos in event.new_positions:
```

Egy kereskedési frissítés **több azonos típusú eseményt** is tartalmazhat.

Ezért:

* a feldolgozás mindig ciklusokkal történik
* nem feltételezhető egy objektum frissítésenként
* a kód ellenáll a magas kereskedési aktivitásnak

---

### 4️⃣ Eseménytények naplózása

Minden észlelt eseménynél:

* helyi idő rögzítése
* eseményszámláló növelése
* eseménytípus és index kiírása

Napló példa:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Eseményszámláló

```python
event_count += 1
```

A számláló:

* stream aktivitás figyelésére
* hibakeresési statisztikára
* periodikus naplóállapot kiírására szolgál

```python
if event_count % 10 == 0:
```

Minden 10. eseménynél köztes összefoglaló jelenik meg.

---

### 6️⃣ Stream leállítása

Ebben a példában a stream végtelennek tekinthető:

* leállítás kézzel (`Ctrl+C`)
* `KeyboardInterrupt` explicit elkapása
* kapcsolat rendben bezárása

---

## Végső felelősségi modell

**`on_trade()`**:

* kereskedési eseményeket szállít
* pozíciókat, rendeléseket és dealeket egyesít
* nem értelmezi a változásokat
* nem hoz kereskedési döntést

**Felhasználói kód**:

* kiválasztja, mely eseményeket dolgozza fel
* reakció- vagy naplólogikát implementál
* kezeli a stream élettartamát

---

## Összefoglalás

Ez a példa az egységes kereskedési esemény-stream mintáját mutatja:

**feliratkozás → trade események → típus szerinti osztályozás → kategóriánkénti feldolgozás**

Lényeg:

* az `on_trade()` minden kereskedési aktivitás egységes streamjét adja (pozíciók, rendelések, dealek)
* egy frissítés több eseménytípust is tartalmazhat egyszerre
* a felhasználói kód felelős:
  * az eseménylisták bejárásáért (`new_positions`, `disappeared_positions` stb.)
  * eseménytípusok osztályozásáért
  * típusonkénti üzleti logikáért
  * változások naplózásáért vagy kezeléséért

Az API átfogó kereskedési eseményforrásként működik, egy streamben egyesítve a pozíciókat, rendeléseket és dealeket; az eseménykezelés és üzleti logika teljes egészében a felhasználói oldalon marad.