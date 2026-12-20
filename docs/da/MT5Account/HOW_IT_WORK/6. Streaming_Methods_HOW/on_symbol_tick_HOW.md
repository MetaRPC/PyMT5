## on_symbol_tick — Sådan fungerer det

---

## 📌 Overblik

`on_symbol_tick()` er en lav-niveau-streaming-metode designet til at modtage **rå tick-data i realtid** for et eller flere symboler.

Metoden giver adgang til hvert markeds-tick (bid / ask), men **udfører ingen beregninger og vedligeholder ingen tilstand**. Alle afledte metrikker, analyser og handelslogik implementeres udelukkende på brugersiden.

I dette eksempel bruges tick-strømmen til at **indsamle statistik over bid-ask-spread** over en fast tidsperiode.

---

## Metodesignatur

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Nøglefunktioner:

* asynkron streaming-metode (`async for`)
* returnerer en strøm af tick-opdateringer
* har ingen indbygget stop-mekanisme
* levetiden styres fuldt ud af brugeren

---

## 🧩 Kodeeksempel — Spor statistik over bid-ask-spread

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
            print(f"  Modtagne ticks: {len(values)}")
            print(f"  Gennemsnitlig spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. spread: {min(values) * 10000:.1f} pips")
            print(f"  Max. spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Forberedelse af datalagring

```python
spreads = defaultdict(list)
```

Der oprettes en struktur til at akkumulere brugerdata:

* nøgle — handelssymbolets navn
* værdi — liste over registrerede spread-værdier

Metoden `on_symbol_tick()` **aggregerer ikke og gemmer ingen historik**, så al statistik indsamles manuelt.

---

### 2️⃣ Styring af strømmens levetid

```python
cancel_event = asyncio.Event()
```

Strømmen har ingen indbygget afslutningsmekanisme.

Strømmens levetid styres fuldt ud af brugeren via `cancellation_event`.

---

### 3️⃣ Asynkron timer-baseret afslutning

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Hjælpe-coroutine:

* kører parallelt med tick-behandlingen
* venter det angivne tidsinterval
* afslutter strømmen korrekt uden undtagelser

---

### 4️⃣ Abonnér på tick-strømmen

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

På dette stadie:

* oprettes et abonnement for de angivne symboler
* begynder serveren at sende tick-opdateringer
* svarer hver løkke-iteration til ét markeds-tick

Metoden returnerer en **begivenhedsstrøm**, ikke markedstilstand.

---

### 5️⃣ Tick-behandling på brugersiden

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Det er her, al forretningslogik udføres:

* beregning af afledte værdier
* dataaggregering
* forberedelse af analyser

API'et fungerer i denne proces udelukkende som en datakilde.

---

### 6️⃣ Afslutning af strøm og efterbehandling

Efter at `cancel_event` er sat:

* afsluttes datastrømmen korrekt
* går brugerkoden videre til analyse
* udføres alle nødvendige beregninger

---

### 7️⃣ Efterbehandling og udskrift af statistik

```python
print("\n=== Spread-statistik ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Modtagne ticks: {len(values)}")
    print(f"  Gennemsnitlig spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min. spread: {min(values) * 10000:.1f} pips")
    print(f"  Max. spread: {max(values) * 10000:.1f} pips")
```

På dette stadie er strømmen allerede afsluttet, og koden arbejder **udelukkende med akkumulerede data**.

Følgende udføres her:

* iteration gennem alle symboler, for hvilke der blev modtaget ticks
* analyse af indsamlede spread-værdier
* beregning af aggregerede metrikker

---

#### Antal modtagne ticks

```python
len(values)
```

Viser:

* hvor mange markedsbegivenheder der blev modtaget
* strømmens faktiske tæthed
* en indirekte vurdering af symbolets likviditet for den valgte periode

---

#### Gennemsnitlig spread

```python
avg_spread = sum(values) / len(values)
```

Gennemsnitsværdien beregnes **efter strømmens afslutning**:

* API'et leverer ingen færdige aggregater
* beregninger udføres på brugersiden
* formlen kan ændres efter ethvert behov

Konvertering til pips:

```python
avg_spread * 10000
```

— dette er en brugerkonvention, ikke en del af API'et.

---

#### Minimum- og maksimum-spread

```python
min(values)
max(values)
```

Giver mulighed for at:

* vurdere spændet i spread-udsving
* identificere ekstreme værdier
* sammenligne forskellige symbolers adfærd

---

## Endelig ansvarsmodel

**`on_symbol_tick()`**:

* leverer rå markedsbegivenheder
* fortolker ikke data
* styrer ikke levetid
* gemmer ingen historik

**Brugerkode**:

* styrer abonnementet
* bestemmer behandlingens varighed
* beregner metrikker
* bygger analyser eller strategier

---

## Opsummering

Dette eksempel illustrerer mønstret for streaming af rå data:

**abonnér → modtag rå ticks → akkumulér data → beregn statistik**

Nøglepunkter:

* `on_symbol_tick()` leverer rå markeds-ticks (bid/ask), ikke afledte metrikker
* hvert tick er en atomisk markedsbegivenhed
* brugerkoden er ansvarlig for:
  * at gemme tick-historik
  * at beregne afledte værdier (spread, gennemsnit, min/max)
  * at bestemme strømmens levetid
  * at efterbehandle de akkumulerede data

API'et fungerer udelukkende som en datakilde, mens al analyse, aggregering og fortolkning helt og holdent forbliver på brugersiden.
