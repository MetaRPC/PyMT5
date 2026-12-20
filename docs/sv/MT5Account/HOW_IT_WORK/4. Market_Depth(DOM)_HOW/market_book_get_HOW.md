## market_book_get — Så fungerar det

---

## 📌 Översikt

Detta exempel visar hur du använder den asynkrona lågnivåmetoden `market_book_get()` för att hämta **en aktuell ögonblicksbild av marknadsdjupet (DOM)** och utföra **egna likviditetsberäkningar** för BUY- och SELL-sidorna.

I detta scenario används DOM som en källa för marknadens momentana tillstånd, medan all analys och tolkning utförs på klientsidan.

---

## Metodsignatur

```python
async def market_book_get(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Viktiga punkter:

* metoden är asynkron och anropas med `await`
* returnerar **den aktuella ögonblicksbilden av DOM**, inte en ström av uppdateringar
* aggregerar eller analyserar inte data
* förutsätter att DOM-prenumerationen redan är öppen

---

## 🧩 Kodexempel — Beräkna total likviditet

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

        # 1. Öppna DOM
        await account.market_book_add(symbol)

        # 2. Hämta en aktuell ögonblicksbild av DOM
        dom_data = await account.market_book_get(symbol)

        # 3. Beräkna total volym per sida
        sell_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2]
        )
        buy_volume = sum(
            e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3]
        )
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITY] {symbol}")
        print(f"  Totalt antal DOM-nivåer: {len(dom_data.mql_book_infos)}")
        print(f"  Volym på BUY-sidan: {buy_volume:.2f} lots")
        print(f"  Volym på SELL-sidan: {sell_volume:.2f} lots")
        print(f"  Total volym: {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100

            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Stark likviditet på BUY-sidan")
            elif sell_percent > 60:
                print("  [SIGNAL] Stark likviditet på SELL-sidan")
            else:
                print("  [SIGNAL] Balanserad likviditet")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

Detta exempel visar en komplett likviditetsberäkning på användarnivå baserad på DOM-data.

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Öppna DOM

```python
await account.market_book_add(symbol)
```

I detta steg:

* terminalen börjar upprätthålla orderboken för symbolen
* utan detta anrop kan `market_book_get` returnera tom data

---

### 2️⃣ Hämta en ögonblicksbild av DOM

```python
dom_data = await account.market_book_get(symbol)
```

Metoden returnerar:

* en lista med ordernivåer `mql_book_infos`
* varje element representerar en nivå i orderboken

Detta är **en momentan ögonblicksbild**, inte en ström.

---

### 3️⃣ Separera order efter sidor

```python
e.type in [0, 2]  # SELL
e.type in [1, 3]  # BUY
```

Order-typen bestämmer marknadssidan:

* SELL — likviditetserbjudanden
* BUY — likviditetsefterfrågan

Tolkningen av typen utförs av användaren.

---

### 4️⃣ Aggregering av volym

```python
sell_volume = sum(...)
buy_volume = sum(...)
```

I detta steg:

* summeras volymerna per sida
* API:et utför ingen aggregering

---

### 5️⃣ Analys på användarnivå

```python
if buy_percent > 60:
    ...
elif sell_percent > 60:
    ...
```

Tröskelvärden:

* väljs av användaren
* har inga fasta värden i API:et

---

## Lågnivåmetodens roll

Tydlig ansvarsgräns:

**`market_book_get()`**:

* returnerar orderbokens aktuella tillstånd
* lagrar ingen historik
* beräknar ingen likviditet
* genererar inga signaler

**Användarkod**:

* aggregerar volymer
* beräknar procentandelar
* tolkar balansen mellan utbud och efterfrågan

---

## Sammanfattning

Detta exempel illustrerar mönstret för DOM-analys:

> **hämta ögonblicksbild av orderboken → aggregera nivåer → utvärdera likviditet → dra slutsatser**

Metoden `market_book_get()` tillhandahåller rå DOM-data, medan all analys och alla signaler helt byggs på användarsidan.
