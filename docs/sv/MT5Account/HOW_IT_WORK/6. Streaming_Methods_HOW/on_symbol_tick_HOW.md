## on_symbol_tick — Så fungerar det

---

## 📌 Översikt

`on_symbol_tick()` är en lågnivåmetod för streaming som är avsedd att ta emot **rådata för tick i realtid** för en eller flera symboler.

Metoden ger tillgång till varje marknads-tick (bid / ask), men **utför inga beräkningar och håller inget tillstånd**. Alla härledda mätvärden, analyser och handelslogik implementeras uteslutande på användarsidan.

I detta exempel används tick-strömmen för att **samla in statistik över bid-ask-spread** under en bestämd tidsperiod.

---

## Metodsignatur

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Viktiga egenskaper:

* asynkron metod för streaming (`async for`)
* returnerar en ström av tick-uppdateringar
* har ingen inbyggd stoppmekanism
* livslängden styrs helt av användaren

---

## 🧩 Kodexempel — Spåra statistik över bid-ask-spread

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

        print("\n=== Spread-statistik ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Mottagna ticks: {len(values)}")
            print(f"  Genomsnittlig spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min spread: {min(values) * 10000:.1f} pips")
            print(f"  Max spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Detaljerad förklaring

---

### 1️⃣ Förbereda datalagring

```python
spreads = defaultdict(list)
```

En struktur skapas för att ackumulera användardata:

* nyckel — namnet på handelssymbolen
* värde — lista över registrerade spread-värden

Metoden `on_symbol_tick()` **aggregerar inte data och lagrar ingen historik**, så all statistik samlas in manuellt.

---

### 2️⃣ Hantera strömmens livslängd

```python
cancel_event = asyncio.Event()
```

Strömmen har ingen inbyggd mekanism för att avslutas.

Strömmens livslängd styrs helt av användaren via `cancellation_event`.

---

### 3️⃣ Avslutning baserad på asynkron timer

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Hjälpkorutin:

* körs parallellt med tick-bearbetningen
* väntar det angivna tidsintervallet
* avslutar strömmen korrekt utan exceptions

---

### 4️⃣ Prenumerera på tick-strömmen

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

I detta stadium:

* skapas en prenumeration för de angivna symbolerna
* börjar servern skicka tick-uppdateringar
* motsvarar varje loop-iteration en marknads-tick

Metoden returnerar en **händelseström**, inte marknadens tillstånd.

---

### 5️⃣ Tick-bearbetning på användarsidan

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Det är här all affärslogik utförs:

* beräkning av härledda värden
* dataaggregering
* förberedelse av analyser

API:et fungerar uteslutande som datakälla i denna process.

---

### 6️⃣ Avsluta strömmen och efterbearbeta

Efter att `cancel_event` har satts:

* avslutas dataströmmen korrekt
* går användarkoden vidare till analys
* utförs eventuella nödvändiga beräkningar

---

### 7️⃣ Efterbearbetning och utskrift av statistik

```python
print("\n=== Spread-statistik ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Mottagna ticks: {len(values)}")
    print(f"  Genomsnittlig spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min spread: {min(values) * 10000:.1f} pips")
    print(f"  Max spread: {max(values) * 10000:.1f} pips")
```

I detta stadium är strömmen redan avslutad, och koden arbetar **uteslutande med ackumulerade data**.

Följande utförs här:

* iteration genom alla symboler som ticks mottogs för
* analys av de insamlade spread-värdena
* beräkning av aggregerade mätvärden

---

#### Antal mottagna ticks

```python
len(values)
```

Visar:

* hur många marknadshändelser som togs emot
* strömmens faktiska täthet
* en indirekt bedömning av symbolens likviditet under den valda perioden

---

#### Genomsnittlig spread

```python
avg_spread = sum(values) / len(values)
```

Genomsnittsvärdet beräknas **efter att strömmen har avslutats**:

* API:et tillhandahåller inga färdiga aggregat
* beräkningarna utförs på användarsidan
* formeln kan ändras efter behov

Omvandling till pips:

```python
avg_spread * 10000
```

— detta är en användarkonvention, inte en del av API:et.

---

#### Minsta och största spread

```python
min(values)
max(values)
```

Gör det möjligt att:

* bedöma intervallet för spreadens variation
* identifiera extremvärden
* jämföra beteendet hos olika symboler

---

## Slutgiltig ansvarsmodell

**`on_symbol_tick()`**:

* levererar råa marknadshändelser
* tolkar inga data
* hanterar ingen livslängd
* lagrar ingen historik

**Användarkoden**:

* hanterar prenumerationen
* bestämmer bearbetningens varaktighet
* beräknar mätvärden
* bygger analyser eller strategier

---

## Sammanfattning

Detta exempel illustrerar mönstret för streaming av rådata:

**prenumerera → ta emot råa ticks → ackumulera data → beräkna statistik**

Viktiga punkter:

* `on_symbol_tick()` levererar råa marknads-ticks (bid/ask), inte härledda mätvärden
* varje tick är en atomär marknadshändelse
* användarkoden ansvarar för att:
  * lagra tick-historiken
  * beräkna härledda värden (spread, genomsnitt, min/max)
  * bestämma strömmens livslängd
  * efterbearbeta ackumulerade data

API:et fungerar enbart som datakälla, medan all analys, aggregering och tolkning helt och hållet förblir på användarsidan.
