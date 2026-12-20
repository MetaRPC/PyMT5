# Ottenere gli ID dei ticket degli ordini e delle posizioni aperti

> **Richiesta:** ID dei ticket di tutti gli ordini e le posizioni attualmente aperti (alternativa leggera ai dettagli completi).

**Informazioni sull'API:**

* **API di basso livello:** `MT5Account.opened_orders_tickets(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.AccountHelper`
* **Definizione Proto:** `OpenedOrdersTickets` (definito in `mt5-term-api-account-helper.proto`)

### RPC

* **Servizio:** `mt5_term_api.AccountHelper`
* **Metodo:** `OpenedOrdersTickets(OpenedOrdersTicketsRequest) -> OpenedOrdersTicketsReply`
* **Client di basso livello (generato):** `AccountHelperStub.OpenedOrdersTickets(request, metadata, timeout)`

## 💬 Solo l'essenziale

* **Che cos'è.** Ottieni solo gli ID dei ticket degli ordini e delle posizioni aperti senza i dettagli completi.
* **Perché ti serve.** Controllo leggero di quali ordini/posizioni esistono. Più efficiente di `opened_orders()`.
* **Quando usarlo.** Usalo quando ti servono solo gli ID dei ticket. Usa `opened_orders()` per i dettagli completi.

---

## 🎯 Scopo

Usalo per ottenere solo gli ID dei ticket:

* Verificare quali ordini/posizioni sono attualmente aperti
* Tenere traccia degli ID dei ticket per interrogazioni successive
* Monitorare in modo efficiente gli ordini nuovi/chiusi
* Payload più leggero rispetto a `opened_orders()` completo
* Controllo rapido dell'esistenza prima di recuperare i dettagli completi

---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**-> [opened_orders_tickets - Come funziona](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**

---

## Firma del metodo

```python
async def opened_orders_tickets(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersTicketsData
```

**Messaggio di richiesta:**

```protobuf
message OpenedOrdersTicketsRequest {
  // Empty - no parameters needed
}
```

**Messaggio di risposta:**

```protobuf
message OpenedOrdersTicketsReply {
  oneof response {
    OpenedOrdersTicketsData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersTicketsData {
  repeated int64 opened_orders_tickets = 1;
  repeated int64 opened_position_tickets = 2;
}
```

---

## 🔽 Input

| Parametro     | Tipo                    | Descrizione                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (opzionale)  | Scadenza per la chiamata gRPC (datetime UTC)           |
| `cancellation_event` | `asyncio.Event` (opzionale) | Evento per annullare l'operazione           |

**Nessun parametro aggiuntivo** - questo metodo restituisce solo gli ID dei ticket.

**Opzioni di deadline:**

```python
from datetime import datetime, timedelta, timezone

# Con deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
data = await account.opened_orders_tickets(deadline=deadline)

# Senza deadline
data = await account.opened_orders_tickets()
```

---

## ⬆️ Output - `OpenedOrdersTicketsData`

| Campo                       | Tipo                | Tipo Python    | Descrizione                                      |
| --------------------------- | ------------------- | -------------- | ------------------------------------------------ |
| `opened_orders_tickets`     | `repeated int64`    | `list[int]`    | Lista degli ID dei ticket degli ordini pendenti  |
| `opened_position_tickets`   | `repeated int64`    | `list[int]`    | Lista degli ID dei ticket delle posizioni aperte |

**Valore di ritorno:** il metodo restituisce un oggetto `OpenedOrdersTicketsData` con entrambe le liste accessibili come attributi.

---

## 🧱 Enum correlati (da proto)

Nessun enum usato da questo metodo.

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori.
* **Leggero:** vengono restituiti solo gli ID dei ticket - payload molto più piccolo rispetto a `opened_orders()`.
* **Due liste separate:** i ticket degli ordini e i ticket delle posizioni sono in liste separate.
* **Connessione necessaria:** devi prima chiamare `connect_by_host_port()` o `connect_by_server_name()`.
* **Thread safety:** è sicuro chiamarlo in modo simultaneo da più task asyncio.
* **Gestione UUID:** l'UUID dell'istanza del terminal viene generato automaticamente dal server se non fornito. Per un controllo esplicito (ad esempio, negli scenari di streaming), passa `id_=uuid4()` al costruttore.

---

## 🔗 Esempi di utilizzo

### 1) Ottenere tutti gli ID dei ticket

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
        data = await account.opened_orders_tickets(deadline=deadline)

        print(f"Ticket degli ordini: {data.opened_orders_tickets}")
        print(f"Ticket delle posizioni: {data.opened_position_tickets}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Verificare se un ticket esiste

```python
async def ticket_exists(account: MT5Account, ticket: int) -> bool:
    """Controlla se l'ID del ticket esiste tra gli ordini/posizioni aperti"""
    data = await account.opened_orders_tickets()

    exists = (
        ticket in data.opened_orders_tickets or
        ticket in data.opened_position_tickets
    )

    if exists:
        print(f"[OK] Ticket #{ticket} trovato")
    else:
        print(f"[INFO] Ticket #{ticket} non trovato")

    return exists

# Utilizzo:
if await ticket_exists(account, 123456):
    print("Ordine/posizione ancora aperto")
```

### 3) Monitorare i cambiamenti dei ticket

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    """Monitora i cambiamenti negli ID dei ticket"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(data.opened_orders_tickets + data.opened_position_tickets)

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nuovo ticket: #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket chiuso: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilizzo:
# await monitor_tickets(account, interval=5.0)
```

### 4) Ottenere tutti i ticket combinati

```python
async def get_all_tickets(account: MT5Account) -> list[int]:
    """Ottieni tutti i ticket degli ordini e delle posizioni combinati"""
    data = await account.opened_orders_tickets()

    all_tickets = list(data.opened_orders_tickets) + list(data.opened_position_tickets)

    print(f"[OK] Ticket totali: {len(all_tickets)}")
    return all_tickets

# Utilizzo:
tickets = await get_all_tickets(account)
print(f"Tutti i ticket: {tickets}")
```

### 5) Confrontare con uno snapshot precedente

```python
async def compare_tickets(
    account: MT5Account,
    previous_orders: list[int],
    previous_positions: list[int]
) -> dict:
    """Confronta i ticket attuali con uno snapshot precedente"""
    data = await account.opened_orders_tickets()

    result = {
        "new_orders": list(set(data.opened_orders_tickets) - set(previous_orders)),
        "closed_orders": list(set(previous_orders) - set(data.opened_orders_tickets)),
        "new_positions": list(set(data.opened_position_tickets) - set(previous_positions)),
        "closed_positions": list(set(previous_positions) - set(data.opened_position_tickets))
    }

    if result["new_orders"]:
        print(f"[+] Nuovi ordini: {result['new_orders']}")
    if result["closed_orders"]:
        print(f"[-] Ordini chiusi: {result['closed_orders']}")
    if result["new_positions"]:
        print(f"[+] Nuove posizioni: {result['new_positions']}")
    if result["closed_positions"]:
        print(f"[-] Posizioni chiuse: {result['closed_positions']}")

    return result

# Utilizzo:
# prev_orders = [12345, 12346]
# prev_positions = [12347]
# changes = await compare_tickets(account, prev_orders, prev_positions)
```

---

## Pattern comuni

### Controllo rapido del conteggio

```python
async def get_tickets_count(account: MT5Account) -> dict:
    """Ottieni il conteggio di ordini e posizioni"""
    data = await account.opened_orders_tickets()
    return {
        "orders": len(data.opened_orders_tickets),
        "positions": len(data.opened_position_tickets),
        "total": len(data.opened_orders_tickets) + len(data.opened_position_tickets)
    }
```

### Operazioni sugli insiemi di ticket

```python
async def get_ticket_sets(account: MT5Account) -> tuple:
    """Ottieni gli ID dei ticket come insiemi per un confronto semplice"""
    data = await account.opened_orders_tickets()
    return (
        set(data.opened_orders_tickets),
        set(data.opened_position_tickets)
    )
```

---

## 📚 Vedi anche

* [opened_orders](./opened_orders.md) - Ottieni i dettagli completi di ordini e posizioni
* [positions_total](./positions_total.md) - Ottieni solo il conteggio (ancora più leggero)
* [positions_history](./positions_history.md) - Ottieni le posizioni storiche chiuse
