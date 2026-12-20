## on_positions_and_pending_orders_tickets — Sådan fungerer det

---

## 📌 Overblik

Dette eksempel demonstrerer et **komplet brugsscenarie** for streaming-lav-niveau-metoden `on_positions_and_pending_orders_tickets()` til at spore ændringer i kontoens handelstilstand og omdanne disse ændringer til brugerdefinerede begivenheder.

Eksemplets nøgleidé:

> Serveren **rapporterer ikke, hvad der præcist skete** — den returnerer kun den aktuelle tilstand.
> Al fortolkning udføres på klientsiden.

---

## Metodesignatur

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Kodeeksempel — Logger over ticket-ændringer til fil

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Detaljeret trin-for-trin-forklaring

---

### 1️⃣ Initialisering af brugertilstand

```python
prev_positions = set()
prev_orders = set()
```

Brugerkoden opretter **lokal tilstand** på forhånd, som vil blive brugt til sammenligning.

API-metoden **gemmer ingen historik** og har ingen viden om tidligere kald.

---

### 2️⃣ Åbning af logfil

```python
with open('ticket_changes.log', 'w') as logfile:
```

Dette er udelukkende brugerens ansvar:

* filformat
* lagringsmetode
* skrivepolitik

API'et deltager ikke i dette.

---

### 3️⃣ Abonnér på streaming-opdateringer

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

På dette stadie:

* oprettes en langtidslevende stream
* sender serveren periodisk et **fuldt snapshot**
* fortsætter løkken indtil annullering

---

### 4️⃣ Modtagelse af aktuelt snapshot

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Hver opdatering indeholder:

* den fulde liste over positioners ticket-ID'er
* den fulde liste over pending orders' ticket-ID'er

Dette er **tilstand**, ikke en begivenhed.

---

### 5️⃣ Brugerens diff-logik

```python
current_positions - prev_positions
prev_positions - current_positions
```

Det er her, det centrale brugerarbejde sker:

* afgør hvad der er dukket op
* afgør hvad der er forsvundet

API'et gør dette **med vilje** ikke for brugeren.

---

### 6️⃣ Fortolkning af diff som begivenheder

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

På dette stadie gør brugeren følgende:

* giver mening til ændringerne
* introducerer tilpassede begivenhedstyper
* beslutter, hvad der betragtes som vigtigt

---

### 7️⃣ Registrering af resultat

```python
logfile.write(...)
logfile.flush()
```

Behandlingsresultatet:

* gemmes
* kan sendes videre
* kan bruges til revision

---

### 8️⃣ Opdatering af basistilstand

```python
prev_positions = current_positions
prev_orders = current_orders
```

Dette lukker behandlingsløkken og forbereder koden til det næste snapshot.

---

## Den lav-niveau-metodes rolle

**`on_positions_and_pending_orders_tickets()`**:

* returnerer den aktuelle tilstand af ticket-ID'er
* analyserer ikke ændringer
* klassificerer ikke begivenheder

**Brugerlogik**:

* gemmer tilstand
* beregner diff
* fortolker begivenheder
* beslutter, hvad der skal gøres med dem

---

## Opsummering

Denne metode er fundamentet for at bygge **tilstandsbaseret logik**:

* loggere
* revision
* alerts
* synkronisering med eksterne systemer

Den forbliver bevidst lav-niveau og delegerer al semantik til brugeren.
