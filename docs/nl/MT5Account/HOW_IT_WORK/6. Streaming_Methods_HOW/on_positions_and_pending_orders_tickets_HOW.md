## on_positions_and_pending_orders_tickets — Hoe het werkt

---

## 📌 Overzicht

Dit voorbeeld demonstreert een **compleet gebruiksscenario** van de streaming low-level methode `on_positions_and_pending_orders_tickets()` voor het volgen van wijzigingen in de trading-status van het account en het omzetten van deze wijzigingen in door de gebruiker gedefinieerde gebeurtenissen.

Kernidee van het voorbeeld:

> De server **rapporteert niet wat er precies is gebeurd** — ze geeft alleen de huidige status terug.
> Alle interpretatie wordt aan de clientkant uitgevoerd.

---

## Methodesignatuur

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Codevoorbeeld — Logger van ticketwijzigingen naar een bestand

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

## 🟢 Gedetailleerde stapsgewijze uitleg

---

### 1️⃣ Initialisatie van de gebruikersstatus

```python
prev_positions = set()
prev_orders = set()
```

De gebruikerscode maakt vooraf **lokale status** aan, die voor de vergelijking zal worden gebruikt.

De API-methode **bewaart geen historie** en heeft geen kennis van eerdere aanroepen.

---

### 2️⃣ Het logbestand openen

```python
with open('ticket_changes.log', 'w') as logfile:
```

Dit is puur een verantwoordelijkheid van de gebruiker:

* het bestandsformaat
* de opslagmethode
* het schrijfbeleid

De API neemt hier niet aan deel.

---

### 3️⃣ Abonneren op de streaming-updates

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

In dit stadium:

* wordt er een langlopende stream gemaakt
* verzendt de server periodiek een **volledige momentopname**
* loopt de lus door totdat deze wordt geannuleerd

---

### 4️⃣ De huidige momentopname ontvangen

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Elke update bevat:

* de volledige lijst met ticket-ID's van posities
* de volledige lijst met ticket-ID's van openstaande orders

Dit is **status**, geen gebeurtenis.

---

### 5️⃣ De diff-logica van de gebruiker

```python
current_positions - prev_positions
prev_positions - current_positions
```

Hier gebeurt het belangrijkste werk van de gebruiker:

* bepalen wat er is verschenen
* bepalen wat er is verdwenen

De API doet dit **opzettelijk** niet voor de gebruiker.

---

### 6️⃣ De diff als gebeurtenissen interpreteren

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

In dit stadium doet de gebruiker het volgende:

* betekenis geven aan de wijzigingen
* eigen gebeurtenistypes introduceren
* beslissen wat als belangrijk wordt beschouwd

---

### 7️⃣ Het resultaat vastleggen

```python
logfile.write(...)
logfile.flush()
```

Het verwerkingsresultaat:

* wordt opgeslagen
* kan verder worden doorgegeven
* kan worden gebruikt voor auditing

---

### 8️⃣ De basisstatus bijwerken

```python
prev_positions = current_positions
prev_orders = current_orders
```

Dit sluit de verwerkingslus af en bereidt de code voor op de volgende momentopname.

---

## Rol van de low-level methode

**`on_positions_and_pending_orders_tickets()`**:

* geeft de huidige status van de ticket-ID's terug
* analyseert de wijzigingen niet
* classificeert de gebeurtenissen niet

**Gebruikerslogica**:

* bewaart de status
* berekent de diff
* interpreteert de gebeurtenissen
* beslist wat ermee te doen

---

## Samenvatting

Deze methode is de basis voor het bouwen van **statusgebaseerde logica**:

* loggers
* audit
* alerts
* synchronisatie met externe systemen

Ze blijft bewust low-level en delegeert alle semantiek aan de gebruiker.
