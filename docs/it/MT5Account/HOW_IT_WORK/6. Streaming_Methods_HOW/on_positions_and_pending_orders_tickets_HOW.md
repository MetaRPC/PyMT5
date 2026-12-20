## on_positions_and_pending_orders_tickets — Come funziona

---

## 📌 Panoramica

Questo esempio illustra uno **scenario di utilizzo completo** del metodo di streaming di basso livello `on_positions_and_pending_orders_tickets()` per tracciare le variazioni dello stato di trading del conto e trasformare queste variazioni in eventi definiti dall'utente.

Idea chiave dell'esempio:

> Il server **non riporta cosa è esattamente accaduto** — restituisce solo lo stato corrente.
> Tutta l'interpretazione viene eseguita sul lato client.

---

## Firma del metodo

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Esempio di codice — Logger delle variazioni dei ticket su file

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

## 🟢 Spiegazione dettagliata passo dopo passo

---

### 1️⃣ Inizializzazione dello stato dell'utente

```python
prev_positions = set()
prev_orders = set()
```

Il codice dell'utente crea in anticipo uno **stato locale**, che verrà usato per il confronto.

Il metodo dell'API **non memorizza la cronologia** e non ha conoscenza delle chiamate precedenti.

---

### 2️⃣ Apertura del file di log

```python
with open('ticket_changes.log', 'w') as logfile:
```

Questa è una responsabilità esclusivamente dell'utente:

* il formato del file
* il metodo di archiviazione
* la policy di scrittura

L'API non partecipa a questo.

---

### 3️⃣ Iscriversi agli aggiornamenti in streaming

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

In questa fase:

* viene creato uno stream di lunga durata
* il server invia periodicamente un'**istantanea completa**
* il ciclo continua fino alla cancellazione

---

### 4️⃣ Ricevere l'istantanea corrente

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Ogni aggiornamento contiene:

* la lista completa degli ID dei ticket delle posizioni
* la lista completa degli ID dei ticket degli ordini pendenti

Questo è **stato**, non un evento.

---

### 5️⃣ Logica di diff dell'utente

```python
current_positions - prev_positions
prev_positions - current_positions
```

È qui che avviene il lavoro principale dell'utente:

* determinare cosa è apparso
* determinare cosa è scomparso

L'API **intenzionalmente** non lo fa al posto dell'utente.

---

### 6️⃣ Interpretare il diff come eventi

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

In questa fase l'utente:

* attribuisce un significato alle variazioni
* introduce tipi di eventi personalizzati
* decide cosa viene considerato importante

---

### 7️⃣ Registrare il risultato

```python
logfile.write(...)
logfile.flush()
```

Il risultato dell'elaborazione:

* viene salvato
* può essere trasmesso ad altri sistemi
* può essere usato per l'audit

---

### 8️⃣ Aggiornare lo stato di base

```python
prev_positions = current_positions
prev_orders = current_orders
```

Questo chiude il ciclo di elaborazione e prepara il codice per l'istantanea successiva.

---

## Il ruolo del metodo di basso livello

**`on_positions_and_pending_orders_tickets()`**:

* restituisce lo stato corrente degli ID dei ticket
* non analizza le variazioni
* non classifica gli eventi

**Logica dell'utente**:

* memorizza lo stato
* calcola il diff
* interpreta gli eventi
* decide cosa farne

---

## Riepilogo

Questo metodo è la base per costruire una **logica basata sullo stato**:

* logger
* audit
* alert
* sincronizzazione con sistemi esterni

Rimane deliberatamente di basso livello e delega tutta la semantica all'utente.
