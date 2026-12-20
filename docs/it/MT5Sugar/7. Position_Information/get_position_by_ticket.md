# Ottenere una posizione tramite ticket (`get_position_by_ticket`)

> **Metodo Sugar:** restituisce una posizione specifica tramite il numero di ticket.

**Informazioni sull'API:**

* **Metodo:** `sugar.get_position_by_ticket(ticket)`
* **Restituisce:** oggetto posizione o `None` se non trovata
* **Livello:** HIGH (MT5Sugar)

---

## Firma del metodo

```python
async def get_position_by_ticket(self, ticket: int)
```

---

## 🔽 Parametri di ingresso

| Parametro | Tipo | Obbligatorio | Valore predefinito | Descrizione |
|-----------|------|----------|---------|-------------|
| `ticket` | `int` | Sì | - | Numero di ticket della posizione da trovare |

---

## Valore restituito

| Tipo | Descrizione |
|------|-------------|
| `PositionInfo \| None` | Oggetto posizione se trovata, `None` se non trovata |

---

## 🏛️ Concetti essenziali

**Cosa fa:**

- Cerca la posizione con il numero di ticket specifico
- Restituisce tutte le informazioni della posizione se trovata
- Restituisce `None` se la posizione non viene trovata
- Cerca tra tutte le posizioni aperte

**Comportamento principale:**

- Restituisce None (non un'eccezione) se non trovata
- Cerca solo tra le posizioni aperte (non quelle chiuse)
- Restituisce la prima corrispondenza (i ticket sono univoci)
- Oggetto posizione completo con tutti i campi

---

## ⚡ Cosa succede internamente

```
MT5Sugar.get_position_by_ticket()
    ↓ chiama
MT5Service.get_opened_orders(sort_mode=0)
    ↓ itera su position_infos
    ↓ cerca la corrispondenza del ticket
    ↓ restituisce la posizione o None
```

**Catena di chiamate:**

1. Sugar chiama Service.get_opened_orders()
2. Sugar itera sulla lista position_infos
3. Confronta ogni pos.ticket con il ticket cercato
4. Restituisce l'oggetto posizione in caso di corrispondenza
5. Restituisce None se non trova corrispondenze

**File correlati:**

- Sugar: `src/pymt5/mt5_sugar.py:1343`
- Service: `src/pymt5/mt5_service.py:742`

---

## Quando usarlo

**Usa `get_position_by_ticket()` quando:**

- Ti servono i dettagli di una posizione specifica
- Hai il numero di ticket da un'operazione precedente
- Controlli se una posizione specifica è ancora aperta
- Monitori un'operazione specifica

**Non usarlo quando:**

- Ti servono tutte le posizioni (usa `get_open_positions()`)
- Controlli solo l'esistenza (usa `has_open_position()`)
- Ti servono le posizioni per simbolo (usa `get_positions_by_symbol()`)

---

## 🔗 Esempi

### Esempio 1: controllare lo stato di una posizione

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_position():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Apri una posizione
    ticket = await sugar.buy_market(volume=0.1)
    print(f"Posizione aperta #{ticket}")

    # In seguito: ottieni i dettagli della posizione
    position = await sugar.get_position_by_ticket(ticket)

    if position:
        print(f"Posizione trovata:")
        print(f"  Simbolo: {position.symbol}")
        print(f"  Volume: {position.volume}")
        print(f"  Profitto: ${position.profit:.2f}")
    else:
        print(f"Posizione #{ticket} non trovata (già chiusa?)")
```

### Esempio 2: monitorare una posizione fino al target

```python
import asyncio

async def monitor_until_target():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Apri una posizione
    ticket = await sugar.buy_market(volume=0.1)
    target_profit = 50.0

    print(f"Monitoraggio della posizione #{ticket} fino a ${target_profit} di profitto")

    while True:
        position = await sugar.get_position_by_ticket(ticket)

        if position is None:
            print("Posizione chiusa (SL/TP raggiunto o chiusa manualmente)")
            break

        print(f"Profitto attuale: ${position.profit:.2f}")

        if position.profit >= target_profit:
            print("Target raggiunto, chiusura della posizione")
            await sugar.close_position(ticket)
            break

        await asyncio.sleep(5)
```

### Esempio 3: verificare più posizioni

```python
async def verify_positions():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Apri diverse posizioni
    tickets = []
    for _ in range(3):
        ticket = await sugar.buy_market(volume=0.01)
        tickets.append(ticket)

    # In seguito: verifica che siano ancora tutte aperte
    still_open = []
    closed = []

    for ticket in tickets:
        position = await sugar.get_position_by_ticket(ticket)

        if position:
            still_open.append(ticket)
        else:
            closed.append(ticket)

    print(f"Ancora aperte: {len(still_open)}")
    print(f"Chiuse: {len(closed)}")
```

---

## Insidie comuni

**Insidia 1: non controllare None**
```python
# ERRORE: va in crash se la posizione è chiusa
position = await sugar.get_position_by_ticket(ticket)
profit = position.profit  # AttributeError se None
```

**Soluzione:** controlla sempre None
```python
position = await sugar.get_position_by_ticket(ticket)

if position:
    profit = position.profit
else:
    print("Posizione non trovata")
```

**Insidia 2: usare il ticket sbagliato**
```python
# Ticket dalla creazione dell'ordine (ordine pendente)
order_ticket = await sugar.buy_limit(price=1.0840)

# ERRORE: il ticket dell'ordine pendente != ticket della posizione
position = await sugar.get_position_by_ticket(order_ticket)
# Restituisce None finché l'ordine non viene eseguito
```

**Soluzione:** distingui tra i ticket degli ordini e quelli delle posizioni
```python
# Quando l'ordine limit viene eseguito, diventa una posizione con lo STESSO ticket
order_ticket = await sugar.buy_limit(price=1.0840)

# Attendi l'esecuzione dell'ordine...
# Poi diventa una posizione
position = await sugar.get_position_by_ticket(order_ticket)
```

**Insidia 3: chiamate ripetute in un ciclo stretto**
```python
# Inefficiente: recupero ripetuto di tutte le posizioni
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    # Recupera TUTTE le posizioni a ogni iterazione
    await asyncio.sleep(0.1)  # 10 volte al secondo!
```

**Soluzione:** usa un intervallo di polling ragionevole
```python
while True:
    pos = await sugar.get_position_by_ticket(ticket)
    await asyncio.sleep(5)  # Una volta ogni 5 secondi
```

---

## Consigli utili

**Consiglio 1: metti in cache i dati della posizione**

```python
# Evita ricerche ripetute
position = await sugar.get_position_by_ticket(ticket)

if position:
    # Usa i dati in cache per più operazioni
    symbol = position.symbol
    volume = position.volume
    profit = position.profit

    print(f"{symbol}: {volume} lots = ${profit:.2f}")
```

**Consiglio 2: traccia la posizione attraverso le operazioni**
```python
# Apri e traccia la posizione
ticket = await sugar.buy_market(volume=0.1)
entry_price = (await sugar.get_position_by_ticket(ticket)).price_open

# Dopo un po'
position = await sugar.get_position_by_ticket(ticket)

if position:
    pips_moved = (position.price_current - entry_price) / 0.0001
    print(f"Spostata di {pips_moved:.1f} pips dall'ingresso")
```

**Consiglio 3: controlla più ticket in blocco**

```python
async def check_tickets(sugar, tickets):
    """Controlla più ticket in modo efficiente."""
    # Ottieni tutte le posizioni una sola volta
    all_positions = await sugar.get_open_positions()
    ticket_set = set(tickets)

    # Filtra in memoria
    found = [p for p in all_positions if p.ticket in ticket_set]

    return found

# Utilizzo
tickets = [123456, 123457, 123458]
positions = await check_tickets(sugar, tickets)
print(f"Trovate {len(positions)} di {len(tickets)} posizioni")
```

---

## 📚 Vedi anche

- [get_open_positions](get_open_positions.md) - Ottiene tutte le posizioni
- [get_positions_by_symbol](get_positions_by_symbol.md) - Filtra per simbolo
- [has_open_position](has_open_position.md) - Controlla se esistono posizioni
- [close_position](../6.%20Position_Management/close_position.md) - Chiude la posizione
