## on_symbol_tick — Hoe het werkt

---

## 📌 Overzicht

`on_symbol_tick()` is een low-level streaming-methode die is ontworpen om **ruwe tick-gegevens in real-time** te ontvangen voor een of meerdere symbolen.

De methode geeft toegang tot elke markttick (bid / ask), maar **voert geen berekeningen uit en houdt geen status bij**. Alle afgeleide metrieken, analyse en trading-logica worden uitsluitend aan de gebruikerskant geïmplementeerd.

In dit voorbeeld wordt de tick-stream gebruikt om **statistieken over de bid-ask-spread te verzamelen** over een vaste tijdsperiode.

---

## Methodesignatuur

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Belangrijkste kenmerken:

* asynchrone streaming-methode (`async for`)
* geeft een stream van tick-updates terug
* heeft geen ingebouwd stopmechanisme
* de levensduur wordt volledig door de gebruiker bepaald

---

## 🧩 Codevoorbeeld — Statistieken over de bid-ask-spread bijhouden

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

        print("\n=== Spread-statistieken ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Ticks ontvangen: {len(values)}")
            print(f"  Gemiddelde spread: {avg_spread * 10000:.1f} pips")
            print(f"  Min. spread: {min(values) * 10000:.1f} pips")
            print(f"  Max. spread: {max(values) * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Gedetailleerde uitleg

---

### 1️⃣ De dataopslag voorbereiden

```python
spreads = defaultdict(list)
```

Er wordt een structuur gemaakt om gebruikersgegevens te verzamelen:

* sleutel — de naam van het trading-symbool
* waarde — de lijst met geregistreerde spread-waarden

De methode `on_symbol_tick()` **aggregeert de gegevens niet en bewaart geen historie**, dus alle statistieken worden handmatig verzameld.

---

### 2️⃣ De levensduur van de stream beheren

```python
cancel_event = asyncio.Event()
```

De stream heeft geen ingebouwd beëindigingsmechanisme.

De levensduur van de stream wordt volledig door de gebruiker bepaald via `cancellation_event`.

---

### 3️⃣ Asynchrone beëindiging met een timer

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Hulp-coroutine:

* loopt parallel met de verwerking van de ticks
* wacht het opgegeven tijdsinterval af
* beëindigt de stream correct, zonder exceptions

---

### 4️⃣ Abonneren op de tick-stream

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

In dit stadium:

* wordt er een abonnement gemaakt voor de opgegeven symbolen
* begint de server tick-updates te verzenden
* komt elke iteratie van de lus overeen met één markttick

De methode geeft een **event-stream** terug, geen marktstatus.

---

### 5️⃣ Verwerking van de ticks aan de gebruikerskant

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Hier wordt alle bedrijfslogica uitgevoerd:

* de berekening van afgeleide waarden
* de aggregatie van gegevens
* de voorbereiding van de analyse

De API fungeert in dit proces uitsluitend als databron.

---

### 6️⃣ Beëindiging van de stream en naverwerking

Nadat `cancel_event` is gezet:

* wordt de datastream correct beëindigd
* gaat de gebruikerscode verder met de analyse
* worden de benodigde berekeningen uitgevoerd

---

### 7️⃣ Naverwerking en uitvoer van de statistieken

```python
print("\n=== Spread-statistieken ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Ticks ontvangen: {len(values)}")
    print(f"  Gemiddelde spread: {avg_spread * 10000:.1f} pips")
    print(f"  Min. spread: {min(values) * 10000:.1f} pips")
    print(f"  Max. spread: {max(values) * 10000:.1f} pips")
```

In dit stadium is de stream al voltooid en werkt de code **uitsluitend met de verzamelde gegevens**.

Hier wordt het volgende uitgevoerd:

* iteratie door alle symbolen waarvoor ticks zijn ontvangen
* analyse van de verzamelde spread-waarden
* berekening van geaggregeerde metrieken

---

#### Aantal ontvangen ticks

```python
len(values)
```

Toont:

* hoeveel marktgebeurtenissen zijn ontvangen
* de werkelijke dichtheid van de stream
* een indirecte beoordeling van de liquiditeit van het symbool voor de geselecteerde periode

---

#### Gemiddelde spread

```python
avg_spread = sum(values) / len(values)
```

De gemiddelde waarde wordt **na afronding van de stream** berekend:

* de API levert geen kant-en-klare aggregaties
* de berekeningen worden aan de gebruikerskant uitgevoerd
* de formule kan voor elke behoefte worden aangepast

Conversie naar pips:

```python
avg_spread * 10000
```

— dit is een conventie van de gebruiker, geen onderdeel van de API.

---

#### Minimale en maximale spread

```python
min(values)
max(values)
```

Maakt het mogelijk om:

* het bereik van de spread-schommelingen te beoordelen
* extreme waarden te identificeren
* het gedrag van verschillende symbolen te vergelijken

---

## Uiteindelijk verantwoordelijkheidsmodel

**`on_symbol_tick()`**:

* levert ruwe marktgebeurtenissen
* interpreteert de gegevens niet
* beheert de levensduur niet
* bewaart geen historie

**Gebruikerscode**:

* beheert het abonnement
* bepaalt de verwerkingsduur
* berekent de metrieken
* bouwt de analyse of strategieën op

---

## Samenvatting

Dit voorbeeld illustreert het patroon van het streamen van ruwe gegevens:

**abonneren → ruwe ticks ontvangen → gegevens verzamelen → statistieken berekenen**

Belangrijkste punten:

* `on_symbol_tick()` levert ruwe markttikken (bid/ask), geen afgeleide metrieken
* elke tick is een atomaire marktgebeurtenis
* de gebruikerscode is verantwoordelijk voor:
  * het bewaren van de tick-historie
  * het berekenen van afgeleide waarden (spread, gemiddelden, min/max)
  * het bepalen van de levensduur van de stream
  * de naverwerking van de verzamelde gegevens

De API fungeert puur als databron, terwijl alle analyse, aggregatie en interpretatie volledig aan de gebruikerskant blijven.
