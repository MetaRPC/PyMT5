## on_positions_and_pending_orders_tickets — Så fungerar det

---

## 📌 Översikt

Detta exempel visar ett **fullständigt användningsscenario** för lågnivåmetoden för streaming `on_positions_and_pending_orders_tickets()` för att spåra ändringar i kontots handelstillstånd och omvandla dessa ändringar till användardefinierade händelser.

Exemplets huvudidé:

> Servern **rapporterar inte exakt vad som hände** — den returnerar bara det aktuella tillståndet.
> All tolkning utförs på klientsidan.

---

## Metodsignatur

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Kodexempel — Logger för ticketändringar till fil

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

## 🟢 Detaljerad förklaring steg för steg

---

### 1️⃣ Initiera användartillståndet

```python
prev_positions = set()
prev_orders = set()
```

Användarkoden skapar i förväg ett **lokalt tillstånd** som kommer att användas för jämförelse.

API-metoden **lagrar ingen historik** och känner inte till tidigare anrop.

---

### 2️⃣ Öppna loggfilen

```python
with open('ticket_changes.log', 'w') as logfile:
```

Detta är helt och hållet användarens ansvar:

* filformat
* lagringsmetod
* skrivpolicy

API:et deltar inte i detta.

---

### 3️⃣ Prenumerera på strömmande uppdateringar

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

I detta stadium:

* skapas en långlivad stream
* skickar servern periodvis en **fullständig ögonblicksbild**
* loopen fortsätter tills den avbryts

---

### 4️⃣ Ta emot den aktuella ögonblicksbilden

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Varje uppdatering innehåller:

* en fullständig lista över ticket-ID:n för positioner
* en fullständig lista över ticket-ID:n för pending orders

Detta är **tillstånd**, inte en händelse.

---

### 5️⃣ Användarens diff-logik

```python
current_positions - prev_positions
prev_positions - current_positions
```

Det är här det centrala användararbetet sker:

* avgöra vad som tillkommit
* avgöra vad som försvunnit

API:et gör **avsiktligt** inte detta åt användaren.

---

### 6️⃣ Tolka diffen som händelser

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

I detta stadium gör användaren följande:

* ger ändringarna en innebörd
* inför egna händelsetyper
* avgör vad som anses viktigt

---

### 7️⃣ Registrera resultatet

```python
logfile.write(...)
logfile.flush()
```

Bearbetningsresultatet:

* sparas
* kan skickas vidare
* kan användas för granskning

---

### 8️⃣ Uppdatera bastillståndet

```python
prev_positions = current_positions
prev_orders = current_orders
```

Detta sluter bearbetningsloopen och förbereder koden för nästa ögonblicksbild.

---

## Lågnivåmetodens roll

**`on_positions_and_pending_orders_tickets()`**:

* returnerar det aktuella tillståndet för ticket-ID:n
* analyserar inga ändringar
* klassificerar inga händelser

**Användarlogiken**:

* lagrar tillstånd
* beräknar diffen
* tolkar händelser
* avgör vad som ska göras med dem

---

## Sammanfattning

Denna metod är grunden för att bygga **tillståndsbaserad logik**:

* loggrar
* granskning
* varningar
* synkronisering med externa system

Den förblir avsiktligt på låg nivå och överlåter all semantik till användaren.
