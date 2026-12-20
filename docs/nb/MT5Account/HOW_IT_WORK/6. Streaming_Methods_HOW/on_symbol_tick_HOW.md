## on_symbol_tick — Slik virker det

---

## 📌 Oversikt

`on_symbol_tick()` er en lavnivå stream-metode laget for å motta **rå tick-data i sanntid** for ett eller flere symboler.

Metoden gir tilgang til hver markedstick (bid / ask), men **utfører ingen beregninger og holder ingen tilstand**. Alle avledede måltall, analyser og handelslogikk implementeres utelukkende på brukersiden.

I dette eksempelet brukes tick-streamen til å **samle statistikk over bid-ask-spread** over en fast tidsperiode.

---

## Metodesignatur

```python
async def on_symbol_tick(
    symbols: list[str],
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnSymbolTickData]
```

Viktige egenskaper:

* asynkron stream-metode (`async for`)
* returnerer en stream med tick-oppdateringer
* har ingen innebygd stoppmekanisme
* levetiden styres fullt ut av brukeren

---

## 🧩 Kodeeksempel — Følge statistikk over bid-ask-spread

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

        print("\n=== Spread-statistikk ===")
        for symbol, values in spreads.items():
            avg_spread = sum(values) / len(values)
            print(f"\n{symbol}:")
            print(f"  Mottatte ticks: {len(values)}")
            print(f"  Gjennomsnittlig spread: {avg_spread * 10000:.1f} pip")
            print(f"  Min. spread: {min(values) * 10000:.1f} pip")
            print(f"  Maks. spread: {max(values) * 10000:.1f} pip")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

---

## 🟢 Detaljert forklaring

---

### 1️⃣ Forberede datalagring

```python
spreads = defaultdict(list)
```

Det opprettes en struktur for å samle brukerdata:

* nøkkel — navn på handelssymbolet
* verdi — liste med registrerte spread-verdier

Metoden `on_symbol_tick()` **aggregerer ikke og lagrer ikke historikk**, så all statistikk samles manuelt.

---

### 2️⃣ Styre streamens levetid

```python
cancel_event = asyncio.Event()
```

Streamen har ingen innebygd avslutningsmekanisme.

Streamens levetid styres fullt ut av brukeren via `cancellation_event`.

---

### 3️⃣ Asynkron tidsstyrt avslutning

```python
async def stop_after(seconds: int):
    await asyncio.sleep(seconds)
    cancel_event.set()
```

Hjelpekoroutine:

* kjører parallelt med tick-behandlingen
* venter det angitte tidsintervallet
* avslutter streamen på riktig måte uten unntak

---

### 4️⃣ Abonnere på tick-streamen

```python
async for tick_data in account.on_symbol_tick(
    symbols=symbols,
    cancellation_event=cancel_event
):
```

På dette stadiet:

* opprettes et abonnement for de angitte symbolene
* serveren begynner å sende tick-oppdateringer
* hver iterasjon i løkken tilsvarer én markedstick

Metoden returnerer en **hendelsesstream**, ikke markedstilstand.

---

### 5️⃣ Tick-behandling på brukersiden

```python
spread = tick.ask - tick.bid
spreads[tick.symbol].append(spread)
```

Her utføres all forretningslogikk:

* beregning av avledede verdier
* aggregering av data
* forberedelse av analyse

API-et fungerer utelukkende som datakilde i denne prosessen.

---

### 6️⃣ Avslutte streamen og etterbehandle

Etter at `cancel_event` er satt:

* datastreamen avsluttes på riktig måte
* brukerkoden går videre til analyse
* nødvendige beregninger utføres

---

### 7️⃣ Etterbehandling og utskrift av statistikk

```python
print("\n=== Spread-statistikk ===")
for symbol, values in spreads.items():
    avg_spread = sum(values) / len(values)
    print(f"\n{symbol}:")
    print(f"  Mottatte ticks: {len(values)}")
    print(f"  Gjennomsnittlig spread: {avg_spread * 10000:.1f} pip")
    print(f"  Min. spread: {min(values) * 10000:.1f} pip")
    print(f"  Maks. spread: {max(values) * 10000:.1f} pip")
```

På dette stadiet er streamen allerede ferdig, og koden arbeider **utelukkende med oppsamlede data**.

Her utføres følgende:

* gjennomgang av alle symboler som det ble mottatt ticks for
* analyse av innsamlede spread-verdier
* beregning av aggregerte måltall

---

#### Antall mottatte ticks

```python
len(values)
```

Viser:

* hvor mange markedshendelser som ble mottatt
* faktisk tetthet i streamen
* indirekte vurdering av symbolets likviditet for den valgte perioden

---

#### Gjennomsnittlig spread

```python
avg_spread = sum(values) / len(values)
```

Gjennomsnittsverdien beregnes **etter at streamen er ferdig**:

* API-et gir ikke ferdige aggregater
* beregningene utføres på brukersiden
* formelen kan endres etter behov

Omregning til pip:

```python
avg_spread * 10000
```

— dette er en brukerkonvensjon, ikke en del av API-et.

---

#### Minimum og maksimum spread

```python
min(values)
max(values)
```

Gjør det mulig å:

* vurdere spennet i spread-svingningene
* identifisere ekstreme verdier
* sammenligne oppførselen til ulike symboler

---

## Endelig ansvarsmodell

**`on_symbol_tick()`**:

* leverer rå markedshendelser
* tolker ikke dataene
* styrer ikke levetiden
* lagrer ikke historikk

**Brukerkode**:

* styrer abonnementet
* bestemmer hvor lenge behandlingen varer
* beregner måltall
* bygger analyse eller strategier

---

## Oppsummering

Dette eksempelet illustrerer mønsteret for streaming av rådata:

**abonner → motta rå ticks → samle data → beregn statistikk**

Viktige punkter:

* `on_symbol_tick()` leverer rå markedsticks (bid/ask), ikke avledede måltall
* hver tick er en atomisk markedshendelse
* brukerkoden har ansvar for:
  * å lagre tick-historikk
  * å beregne avledede verdier (spread, gjennomsnitt, min/maks)
  * å bestemme streamens levetid
  * å etterbehandle oppsamlede data

API-et fungerer utelukkende som datakilde, mens all analyse, aggregering og tolkning blir helt og holdent på brukersiden.
