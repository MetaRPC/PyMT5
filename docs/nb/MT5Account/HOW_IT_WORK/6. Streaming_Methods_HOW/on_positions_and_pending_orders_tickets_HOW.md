## on_positions_and_pending_orders_tickets — Slik virker det

---

## 📌 Oversikt

Dette eksempelet viser et **komplett bruksscenario** for lavnivå stream-metoden `on_positions_and_pending_orders_tickets()` til å følge endringer i kontoens handelstilstand og omforme disse endringene til brukerdefinerte hendelser.

Hovedideen i eksempelet:

> Serveren **rapporterer ikke hva som faktisk skjedde** — den returnerer bare gjeldende tilstand.
> All tolkning utføres på klientsiden.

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

## 🧩 Kodeeksempel — Logger for ticket-endringer til fil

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

## 🟢 Detaljert steg-for-steg-forklaring

---

### 1️⃣ Initialisere brukertilstand

```python
prev_positions = set()
prev_orders = set()
```

Brukerkoden oppretter **lokal tilstand** på forhånd, som skal brukes til sammenligning.

API-metoden **lagrer ikke historikk** og har ingen kunnskap om tidligere kall.

---

### 2️⃣ Åpne loggfilen

```python
with open('ticket_changes.log', 'w') as logfile:
```

Dette er rent brukeransvar:

* filformat
* lagringsmetode
* skriveretningslinjer

API-et deltar ikke i dette.

---

### 3️⃣ Abonnere på stream-oppdateringer

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

På dette stadiet:

* opprettes en langlivet stream
* serveren sender periodisk et **fullstendig øyeblikksbilde**
* løkken fortsetter til avbrudd

---

### 4️⃣ Motta gjeldende øyeblikksbilde

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Hver oppdatering inneholder:

* fullstendig liste med ticket-ID-er for posisjoner
* fullstendig liste med ticket-ID-er for ventende ordrer

Dette er **tilstand**, ikke en hendelse.

---

### 5️⃣ Brukerens differanselogikk

```python
current_positions - prev_positions
prev_positions - current_positions
```

Her skjer det sentrale brukerarbeidet:

* avgjøre hva som dukket opp
* avgjøre hva som forsvant

API-et gjør **bevisst** ikke dette for brukeren.

---

### 6️⃣ Tolke differansen som hendelser

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

På dette stadiet gjør brukeren følgende:

* gir mening til endringene
* innfører egne hendelsestyper
* avgjør hva som regnes som viktig

---

### 7️⃣ Registrere resultatet

```python
logfile.write(...)
logfile.flush()
```

Behandlingsresultatet:

* lagres
* kan sendes videre
* kan brukes til revisjon

---

### 8️⃣ Oppdatere grunntilstanden

```python
prev_positions = current_positions
prev_orders = current_orders
```

Dette lukker behandlingssløyfen og klargjør koden for neste øyeblikksbilde.

---

## Rollen til lavnivåmetoden

**`on_positions_and_pending_orders_tickets()`**:

* returnerer gjeldende tilstand for ticket-ID-er
* analyserer ikke endringer
* klassifiserer ikke hendelser

**Brukerlogikk**:

* lagrer tilstand
* beregner differansen
* tolker hendelser
* avgjør hva som skal gjøres med dem

---

## Oppsummering

Denne metoden er grunnlaget for å bygge **tilstandsbasert logikk**:

* loggere
* revisjon
* varsler
* synkronisering med eksterne systemer

Den forblir bevisst på lavnivå og overlater all semantikk til brukeren.
