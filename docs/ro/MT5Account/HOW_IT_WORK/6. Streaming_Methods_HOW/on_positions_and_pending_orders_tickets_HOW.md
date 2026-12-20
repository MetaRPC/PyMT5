## on_positions_and_pending_orders_tickets — Cum funcționează

---

## 📌 Prezentare generală

Exemplul arată cum se folosește metoda de streaming de nivel jos `on_positions_and_pending_orders_tickets()` pentru a urmări schimbările din cont și a le înregistra ca evenimente definite de aplicație.

Fluxul transmite identificatorii existenți la momentul citirii:

> Serverul trimite starea curentă a pozițiilor și a ordinelor în așteptare.
> Aplicația compară două actualizări succesive pentru a identifica schimbările.

---

## Semnătura metodei

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Exemplu de cod — Jurnalul pozițiilor și al ordinelor în așteptare

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Marcaj temporal,Eveniment,Identificator\n")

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

## 🟢 Explicație pas cu pas

---

### 1️⃣ Inițializarea stării locale

```python
prev_positions = set()
prev_orders = set()
```

Codul clientului creează două mulțimi locale pentru comparațiile ulterioare.

Aplicația păstrează starea anterioară între actualizări. La prima citire, mulțimile goale fac ca toate pozițiile și ordinele existente să fie înregistrate ca intrări noi.

---

### 2️⃣ Deschiderea fișierului jurnal

```python
with open('ticket_changes.log', 'w') as logfile:
```

Aplicația stabilește:

* formatul fișierului
* locul de stocare
* momentul scrierii pe disc

Exemplul scrie evenimentele într-un fișier local.

---

### 3️⃣ Abonarea la fluxul de actualizări

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

La abonare:

* se deschide un flux de durată
* serverul trimite periodic **starea completă a identificatorilor**
* bucla continuă până când fluxul se încheie sau este anulat

---

### 4️⃣ Citirea stării curente

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Fiecare actualizare include:

* lista completă a identificatorilor pozițiilor
* lista completă a identificatorilor ordinelor în așteptare

Listele descriu starea contului la momentul citirii.

---

### 5️⃣ Compararea cu starea anterioară

```python
current_positions - prev_positions
prev_positions - current_positions
```

Diferențele dintre mulțimi arată:

* ce identificatori au apărut
* ce identificatori au dispărut

Comparația se face în aplicația client.

---

### 6️⃣ Înregistrarea diferențelor ca evenimente

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

Codurile din jurnal indică, în ordine:

* apariția unei poziții sau dispariția ei
* apariția unui ordin în așteptare sau dispariția lui
* diferența dintre două citiri, fără a indica motivul dispariției unui ordin

---

### 7️⃣ Scrierea în jurnal

```python
logfile.write(...)
logfile.flush()
```

Evenimentele înregistrate:

* se scriu în fișierul local
* pot fi transmise mai departe
* pot fi consultate la audit

---

### 8️⃣ Actualizarea stării de referință

```python
prev_positions = current_positions
prev_orders = current_orders
```

Aplicația păstrează starea curentă pentru comparația cu următoarea actualizare.

---

## Rolul metodei de nivel jos

**`on_positions_and_pending_orders_tickets()`**:

* furnizează listele curente de identificatori
* trimite starea completă la fiecare actualizare
* lasă identificarea evenimentelor în sarcina aplicației

**Codul clientului**:

* păstrează starea anterioară
* calculează diferențele dintre mulțimi
* atribuie coduri evenimentelor
* stabilește cum sunt folosite acestea

---

## Rezumat

Metoda oferă starea necesară pentru funcții precum:

* jurnalizarea
* auditul
* notificările
* sincronizarea cu sisteme externe

Aplicația decide cum interpretează schimbările între două actualizări.
