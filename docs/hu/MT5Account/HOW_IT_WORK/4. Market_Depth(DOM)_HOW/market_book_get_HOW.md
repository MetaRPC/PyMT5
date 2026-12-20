## market_book_get — hogyan működik

---

## 📌 Áttekintés

Ez a példa bemutatja az alacsony szintű aszinkron `market_book_get()` használatát a **Depth of Market (DOM) aktuális pillanatképének** lekérésére és **egyéni likviditás-számítások** végzésére BUY és SELL oldal szerint.

Ebben a forgatókönyvben a DOM a pillanatnyi piaci állapot forrása; minden elemzés és értelmezés a kliensen történik.

---

## Metódus szignatúra

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Fontos:

* a metódus aszinkron, `await`-tel hívandó
* **aktuális DOM pillanatképet** ad vissza, nem frissítési streamet
* nem aggregál és nem elemzi az adatot
* feltételezi, hogy a DOM feliratkozás már nyitva van

---

## 🧩 Kódpélda — összesített likviditás számítása

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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
        symbol = "EURUSD"

        # 1. Open DOM
        await account.market_book_add(symbol)

        # 2. Get current DOM snapshot
        dom_data = await account.market_book_get(symbol)

        # 3. Calculate total volume by side
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Total DOM levels: {len(dom_data.mql_book_infos)}")
        print(f"  BUY side volume: {buy_volume:.2f} lots")
        print(f"  SELL side volume: {sell_volume:.2f} lots")
        print(f"  Total volume: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Strong BUY side liquidity")
            elif sell_percent > 60:
                print("  [SIGNAL] Strong SELL side liquidity")
            else:
                print("  [SIGNAL] Balanced liquidity")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Ez a példa teljes felhasználói szintű likviditás-számítást mutat DOM adatok alapján.

---

## 🟢 Részletes magyarázat

---

### 1️⃣ DOM megnyitása

```python
await account.market_book_add(symbol)
```

Ebben a lépésben:

* a terminál elkezdi fenntartani a szimbólum order bookját
* enélkül a `market_book_get` üres adatot adhat vissza

---

### 2️⃣ DOM pillanatkép lekérése

```python
dom_data = await account.market_book_get(symbol)
```

A metódus visszaadja:

* `mql_book_infos` szintlistát
* minden elem egy order book szintet jelent

Ez **pillanatnyi pillanatkép**, nem stream.

---

### 3️⃣ Rendelések oldal szerinti szétválasztása

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

A rendelés típusa határozza meg a piaci oldalt:

* SELL — kínálati likviditás
* BUY — keresleti likviditás

A típus értelmezése a felhasználóé.

---

### 4️⃣ Volumen aggregálása

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

Ebben a lépésben:

* oldalanként összeadódnak a volumenek
* az API nem aggregál

---

### 5️⃣ Felhasználói szintű elemzés

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

A küszöbértékek:

* a felhasználó választja
* az API-ban nincs rögzített érték

---

## Az alacsony szintű metódus szerepe

Egyértelmű felelősségi határ:

**`market_book_get()`**:

* az aktuális order book állapotot adja vissza
* nem tárol történetet
* nem számít likviditást
* nem generál jeleket

**Felhasználói kód**:

* aggregál volumeneket
* százalékokat számol
* értelmezi a kínálat és kereslet egyensúlyát

---

## Összefoglalás

Ez a példa a DOM elemzési mintáját mutatja:

> **order book pillanatkép → szintek aggregálása → likviditás értékelése → következtetés**

A `market_book_get()` nyers DOM adatot ad; az elemzés és jelek teljes egészében a felhasználói oldalon készülnek.