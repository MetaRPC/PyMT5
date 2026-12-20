## on_symbol_tick — hogyan működik

---

## 📌 Áttekintés

Az `on_symbol_tick()` alacsony szintű streamelő metódus **nyers tick adatok valós idejű** fogadására egy vagy több szimbólumhoz.

Minden piaci tickhez (bid / ask) hozzáférést ad, de **nem számol és nem tart fenn állapotot**. Minden származtatott mutató, elemzés és kereskedési logika kizárólag a felhasználói oldalon van.

Ebben a példában a tick stream **bid-ask spread statisztikák** gyűjtésére szolgál fix időtartam alatt.

---

## Metódus szignatúra

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Fő jellemzők:

* aszinkron streamelő metódus (`async for`)
* tick frissítések streamjét adja
* nincs beépített leállítás
* az élettartamot teljes egészében a felhasználó vezérli

---

## 🧩 Kódpélda — bid-ask spread statisztikák

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after(seconds: int):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        asyncio.create_task(stop_after(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        print("\n=== Spread Statistics ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks received: {len(values)}")
            print(f"  Average spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min(values) * 10000:.1f} pips")
            print(f"  Max spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Adattárolás előkészítése

```python
spreads = defaultdict(list)
```

Felhasználói adatok gyűjtésére készül struktúra:

* kulcs — szimbólumnév
* érték — rögzített spread értékek listája

Az `on_symbol_tick()` **nem aggregál és nem tárol történetet**, a statisztikát manuálisan gyűjtöd.

---

### 2️⃣ Stream élettartam kezelése

```python
cancel_event = asyncio.Event()
```

A streamnek nincs beépített leállítási mechanizmusa.

Az élettartamot a `cancellation_event`-tel teljes egészében te vezérled.

---

### 3️⃣ Időzítő alapú aszinkron leállítás

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Segéd coroutine:

* párhuzamosan fut a tick feldolgozással
* megadott időt vár
* kivétel nélkül leállítja a streamet

---

### 4️⃣ Feliratkozás a tick streamre

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

Ebben a szakaszban:

* feliratkozás a megadott szimbólumokra
* a szerver tick frissítéseket küld
* minden ciklusiteráció egy piaci tick

A metódus **eseménystreamet** ad, nem piaci állapotot.

---

### 5️⃣ Tick feldolgozás felhasználói oldalon

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Itt fut minden üzleti logika:

* származtatott értékek számítása
* adat aggregálása
* elemzés előkészítése

Az API ebben a folyamatban kizárólag adatforrás.

---

### 6️⃣ Stream leállása és utófeldolgozás

A `cancel_event` beállítása után:

* az adatstream rendben leáll
* a felhasználói kód az elemzésre lép
* szükséges számítások lefutnak

---

### 7️⃣ Utófeldolgozás és statisztika kiírása

```python
print("\n=== Spread Statistics ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks received: {len(values)}")
    print(f"  Average spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min spread: {min(values) * 10000:.1f} pips")
    print(f"  Max spread: {max(values) * 10000:.1f} pips")
```

Ebben a szakaszban a stream már kész; a kód **kizárólag a felgyűjtött adattal** dolgozik.

Itt történik:

* bejárás minden olyan szimbólumon, amelyről tick érkezett
* a gyűjtött spread értékek elemzése
* aggregált mutatók számítása

---

#### Fogadott tickek száma

```python
len(values)
```

Mutatja:

* hány piaci esemény érkezett
* a stream tényleges sűrűségét
* közvetett likviditás-értékelést a választott időszakra

---

#### Átlagos spread

```python
avg_spread = sum(values) / len(values)
```

Az átlag **a stream befejezése után** számolódik:

* az API nem ad kész aggregátumokat
* a számítás a felhasználói oldalon van
* a képlet tetszőleges igényhez módosítható

Pipre váltás:

```python
avg_spread * 10000
```

— felhasználói konvenció, nem része az API-nak.

---

#### Minimális és maximális spread

```python
min(values)
max(values)
```

Lehetővé teszi:

* a spread ingadozás tartományának értékelését
* szélső értékek azonosítását
* különböző szimbólumok összehasonlítását

---

## Végső felelősségi modell

**`on_symbol_tick()`**:

* nyers piaci eseményeket szállít
* nem értelmezi az adatot
* nem kezeli az élettartamot
* nem tárol történetet

**Felhasználói kód**:

* kezeli a feliratkozást
* meghatározza a feldolgozás időtartamát
* mutatókat számol
* elemzést vagy stratégiát épít

---

## Összefoglalás

Ez a példa a nyers adat streamelési mintáját mutatja:

**feliratkozás → nyers tickek → adat gyűjtése → statisztika számítása**

Lényeg:

* az `on_symbol_tick()` nyers piaci tickeket ad (bid/ask), nem származtatott mutatókat
* minden tick atomi piaci esemény
* a felhasználói kód felelős:
  * tick történet tárolásáért
  * származtatott értékekért (spread, átlag, min/max)
  * a stream élettartamáért
  * a felgyűjtött adat utófeldolgozásáért

Az API tisztán adatforrás; az elemzés, aggregáció és értelmezés teljes egészében a felhasználói oldalon marad.