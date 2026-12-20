## market_book_add / market_book_get / market_book_release — hogyan működik

---

## 📌 Áttekintés

Ez a példa a **Depth of Market (DOM) teljes életciklusát** mutatja be:

1. DOM feliratkozás egy szimbólumra
2. az aktuális order book állapot periodikus lekérése
3. szintek megjelenítése
4. feliratkozás helyes lezárása

Itt a DOM **élő piaci állapot**, amely idővel frissül; az alacsony szintű metódusok adatforrást és vezérlő műveleteket adnak.

---

## Használt metódusok

Ez a példa három alacsony szintű metódust használ:

```python
market_book_add(symbol)
market_book_get(symbol)
market_book_release(symbol)
```

Szerepük:

* `market_book_add` — DOM megnyitása és feliratkozás regisztrálása
* `market_book_get` — aktuális order book pillanatkép
* `market_book_release` — DOM bezárása és erőforrások felszabadítása

---

## 🧩 Kódpélda — feliratkozás és DOM monitorozás

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """Subscribe and monitor DOM for specified duration"""

    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # 1. Subscribe to DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Could not subscribe to {symbol} DOM")
            return

        print(f"[SUBSCRIBED] Monitoring {symbol} DOM for {duration} seconds\n")

        start_time = asyncio.get_event_loop().time()

        # 2. Periodically read DOM snapshot
        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            print("\033[2J\033[H")  # clear screen

            print(f"=== {symbol} Market Depth ===")
            print(f"Total levels: {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(
                    f"{entry_type:<10} "
                    f"{book_entry.price:<15.5f} "
                    f"{book_entry.volume_real:<15.2f}"
                )

            await asyncio.sleep(1)

        # 3. Unsubscribe from DOM
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Stopped monitoring {symbol} DOM")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 🟢 Részletes magyarázat

---

### 1️⃣ Feliratkozás a DOM-ra

```python
result = await account.market_book_add(symbol)
```

Ebben a lépésben:

* a terminál megnyitja a szimbólum order bookját
* a szerver elkezdi fenntartani a DOM állapotot
* művelet sikerességét jelző flag érkezik

Enélkül a `market_book_get` nem működik.

---

### 2️⃣ Monitorozó ciklus

```python
while (asyncio.get_event_loop().time() - start_time) < duration:
```

A ciklus:

* a megadott ideig fut
* rendszeresen kéri az aktuális DOM állapotot
* nem tárol történetet — csak aktuális pillanatkép

---

### 3️⃣ Aktuális order book állapot

```python
dom_data = await account.market_book_get(symbol)
```

A metódus visszaadja:

* a szintek listáját
* minden szinten ár, volumen és típus

Ez **a piaci állapot pillanatképe az aktuális időpontban**.

---

### 4️⃣ Szintek megjelenítése

```python
for book_entry in dom_data.mql_book_infos[:10]:
```

A felhasználói kód:

* eldönti, hány szintet mutat
* értelmezi a rendelés típusát (BUY / SELL)
* formázza a kimenetet

Az API nem vesz részt a vizualizációban.

---

### 5️⃣ Feliratkozás lezárása

```python
await account.market_book_release(symbol)
```

Fontos:

* a DOM-ot explicit módon be kell zárni
* ez felszabadítja az erőforrásokat a szerveren és a terminálban
* enélkül a feliratkozás aktív marad

---

## Az alacsony szintű metódusok szerepe

Egyértelmű felelősségi határ:

**`market_book_add`**:

* megnyitja a DOM-ot
* regisztrálja a feliratkozást

**`market_book_get`**:

* aktuális order book pillanatképet ad
* nem streamel adatot

**`market_book_release`**:

* bezárja a DOM-ot
* felszabadít erőforrásokat

**Felhasználói kód**:

* meghatározza a lekérdezési gyakoriságot
* formázza az adatot
* eldönti, meddig figyelje a piacot

---

## Összefoglalás

Ez a példa a szokásos DOM mintát illusztrálja:

> **feliratkozás → rendszeres állapotlekérés → feldolgozás → helyes leiratkozás**

Az alacsony szintű metódusok a DOM hozzáférést vezérlik; a monitorozás és adathasználat logikája a felhasználói oldalon marad.