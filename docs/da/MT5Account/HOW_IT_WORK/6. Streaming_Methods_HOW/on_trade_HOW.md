## on_trade — Sådan fungerer det

---

## 📌 Overblik

`on_trade()` er en lav-niveau-streaming-metode til at abonnere på **alle kontoens handelsbegivenheder** i realtid.

Den leverer en samlet strøm af ændringer relateret til:

* positioner
* ordrer
* handler

Metoden opdeler ikke begivenheder i forskellige strømme og udfører ingen forretningslogik. Den **registrerer kun det faktum, at handelstilstanden har ændret sig**, og overlader fortolkning og reaktion helt til brugersiden.

I dette eksempel bruges `on_trade()` som en **universel handelslogger**, der sporer og viser alle typer handelsbegivenheder.

---

## Metodesignatur

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Nøglefunktioner:

* asynkron streaming-metode (`async for`)
* returnerer en strøm af kontoens handelsbegivenheder
* kombinerer positioner, ordrer og handler
* har ingen indbygget timeout
* kan stoppes via `cancellation_event` eller ekstern afbrydelse

---

## 🧩 Kodeeksempel — Logger over handelsbegivenheder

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
                print(f"\n--- Samlet antal loggede begivenheder: {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nStopper logger. Samlet antal begivenheder: {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Detaljeret forklaring

---

### 1️⃣ Abonnér på handelsbegivenheder

```python
async for trade_data in account.on_trade():
```

Der oprettes et abonnement på strømmen af handelsændringer:

* serveren sender opdateringer ved enhver handelsbegivenhed
* strømmen kører kontinuerligt
* hver iteration er en **batch af ændringer**, ikke en enkelt begivenhed

---

### 2️⃣ Begivenhedscontaineren `event_data`

```python
event = trade_data.event_data
```

`event_data` indeholder lister over ændringer grupperet efter type:

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Hver liste kan være tom eller indeholde flere elementer.

---

### 3️⃣ Behandling af begivenheder som lister

```python
for pos in event.new_positions:
```

En enkelt handelsopdatering kan omfatte **flere begivenheder af samme type**.

Derfor:

* udføres behandling altid via løkker
* kan man ikke antage ét objekt per opdatering
* er koden robust over for høj handelsaktivitet

---

### 4️⃣ Logning af begivenhedsfakta

For hver registreret begivenhed:

* registreres den lokale tid
* øges begivenhedstælleren
* vises begivenhedstypen og dens index

Logeksempel:

```
[2026-02-05 12:01:22] NEW_POSITION | Index: 123456
```

---

### 5️⃣ Begivenhedstæller

```python
event_count += 1
```

Tælleren bruges til:

* overvågning af strømmens aktivitet
* debug-statistik
* periodisk udskrift af loggerens tilstand

```python
if event_count % 10 == 0:
```

For hver 10. begivenhed vises en mellemliggende opsummering.

---

### 6️⃣ Afslutning af strøm

I dette eksempel betragtes strømmen som uendelig:

* afslutningen sker manuelt (`Ctrl+C`)
* `KeyboardInterrupt` fanges eksplicit
* forbindelsen lukkes korrekt

---

## Endelig ansvarsmodel

**`on_trade()`**:

* leverer handelsbegivenheder
* kombinerer positioner, ordrer og handler
* fortolker ikke ændringer
* træffer ingen handelsbeslutninger

**Brugerkode**:

* vælger hvilke begivenheder der skal behandles
* implementerer reaktions- eller logningslogik
* styrer strømmens levetid

---

## Opsummering

Dette eksempel illustrerer mønstret for streaming af samlede handelsbegivenheder:

**abonnér → modtag handelsbegivenheder → klassificér efter type → behandl hver kategori**

Nøglepunkter:

* `on_trade()` leverer en samlet strøm af al handelsaktivitet (positioner, ordrer, handler)
* hver opdatering kan indeholde flere begivenhedstyper samtidig
* brugerkoden er ansvarlig for:
  * at iterere gennem begivenhedslister (`new_positions`, `disappeared_positions`, osv.)
  * at klassificere begivenhedstyper
  * at implementere forretningslogik per begivenhedstype
  * at logge eller reagere på ændringer

API'et fungerer som en omfattende kilde til handelsbegivenheder, der kombinerer positioner, ordrer og handler i en enkelt strøm, mens al begivenhedshåndtering og forretningslogik helt og holdent forbliver på brugersiden.
