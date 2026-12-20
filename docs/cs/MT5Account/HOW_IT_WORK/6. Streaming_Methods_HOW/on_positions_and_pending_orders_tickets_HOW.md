## on_positions_and_pending_orders_tickets — Jak to funguje

---

## 📌 Přehled

Tento příklad demonstruje **kompletní scénář použití** streamovací nízkoúrovňové metody `on_positions_and_pending_orders_tickets()` pro sledování změn obchodního stavu účtu a transformaci těchto změn na uživatelsky definované události.

Klíčová myšlenka příkladu:

> Server **nehlásí, co přesně se stalo** — vrací pouze aktuální stav.
> Veškerá interpretace probíhá na straně klienta.

---

## Signatura metody

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Příklad kódu — Logger změn ticketů do souboru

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

## 🟢 Podrobné vysvětlení krok za krokem

---

### 1️⃣ Inicializace uživatelského stavu

```python
prev_positions = set()
prev_orders = set()
```

Uživatelský kód si předem vytváří **lokální stav**, který se použije pro porovnání.

Metoda API **neukládá historii** a nemá žádné povědomí o předchozích voláních.

---

### 2️⃣ Otevření souboru logu

```python
with open('ticket_changes.log', 'w') as logfile:
```

Toto je čistě odpovědnost uživatele:

* formát souboru
* způsob ukládání
* zásady zápisu

API se na tom nepodílí.

---

### 3️⃣ Přihlášení k odběru streamovaných aktualizací

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

V této fázi:

* se vytvoří dlouhodobě žijící stream
* server pravidelně posílá **úplný snímek**
* smyčka pokračuje až do zrušení

---

### 4️⃣ Příjem aktuálního snímku

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Každá aktualizace obsahuje:

* úplný seznam ID ticketů pozic
* úplný seznam ID ticketů čekajících pokynů

Toto je **stav**, nikoli událost.

---

### 5️⃣ Uživatelská diff logika

```python
current_positions - prev_positions
prev_positions - current_positions
```

Zde probíhá klíčová uživatelská práce:

* určení, co se objevilo
* určení, co zmizelo

API to za uživatele **záměrně** nedělá.

---

### 6️⃣ Interpretace diffu jako událostí

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

V této fázi uživatel:

* dává změnám význam
* zavádí vlastní typy událostí
* rozhoduje, co je považováno za důležité

---

### 7️⃣ Zaznamenání výsledku

```python
logfile.write(...)
logfile.flush()
```

Výsledek zpracování:

* se uloží
* lze jej předat dál
* lze jej použít pro audit

---

### 8️⃣ Aktualizace základního stavu

```python
prev_positions = current_positions
prev_orders = current_orders
```

Tím se uzavírá smyčka zpracování a kód se připravuje na další snímek.

---

## Role nízkoúrovňové metody

**`on_positions_and_pending_orders_tickets()`**:

* vrací aktuální stav ID ticketů
* neanalyzuje změny
* neklasifikuje události

**Uživatelská logika**:

* ukládá stav
* počítá diff
* interpretuje události
* rozhoduje, co s nimi dělat

---

## Shrnutí

Tato metoda je základem pro budování **logiky založené na stavu**:

* loggery
* audit
* alerty
* synchronizace externích systémů

Záměrně zůstává nízkoúrovňovou a veškerou sémantiku deleguje na uživatele.
