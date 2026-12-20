# Stream dei ticket di posizioni e ordini pendenti

> **Richiesta:** iscriviti agli aggiornamenti periodici degli ID dei ticket di posizioni e ordini pendenti.

**Informazioni sull'API:**

* **API Python:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definito in `package/MetaRpcMT5/mt5_account.py`)
* **Servizio gRPC:** `mt5_term_api.SubscriptionService`
* **Definizione Proto:** `OnPositionsAndPendingOrdersTickets` (definito in `mt5-term-api-subscriptions.proto`)

### RPC

* **Servizio:** `mt5_term_api.SubscriptionService`
* **Metodo:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Client di basso livello (generato):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Solo l'essenziale

* **Che cos'è.** Stream periodico degli ID dei ticket per le posizioni aperte e gli ordini pendenti.
* **Perché ti serve.** Monitoraggio leggero di posizioni/ordini, rileva le variazioni senza i dati completi.
* **Aggiornamenti periodici.** Snapshot inviato a intervalli specificati (ad es. ogni 1000ms).

---

## 🎯 Scopo

Usalo per:

* Monitorare le variazioni del numero di posizioni e ordini
* Rilevare quando vengono aperte nuove posizioni (compaiono nuovi ticket)
* Rilevare quando le posizioni vengono chiuse (i ticket scompaiono)
* Alternativa leggera a `on_trade` quando ti servono solo gli ID dei ticket
* Seguire il ciclo di vita dei ticket senza recuperare i dati completi della posizione
* Costruire sistemi efficienti di rilevamento delle variazioni


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_positions_and_pending_orders_tickets(
        self,
        interval_ms: int,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Si iscrive agli aggiornamenti degli ID dei ticket di posizioni e ordini pendenti.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot dei ticket.
        """
```

**Messaggio di richiesta:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Input

| Parametro            | Tipo                           | Descrizione                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervallo di polling in millisecondi         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Evento per annullare lo streaming (opzionale) |

---

## ⬆️ Output - Generatore async

Restituisce un generatore async che produce oggetti `OnPositionsAndPendingOrdersTicketsData`.

**Campi di OnPositionsAndPendingOrdersTicketsData:**

| Campo                         | Tipo                          | Descrizione                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Lista degli ID dei ticket delle posizioni aperte |
| `pending_order_tickets`       | `repeated uint64`             | Lista degli ID dei ticket degli ordini pendenti |
| `server_time`                 | `google.protobuf.Timestamp`   | Timestamp del server                 |
| `terminal_instance_guid_id`   | `str`                         | Identificatore dell'istanza del terminal |


---

## 📚 Tutorial

Per una spiegazione dettagliata riga per riga con esempi, consulta:
**[OnPositionsAndPendingOrdersTickets - Come funziona](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Note e consigli

* **Riconnessione automatica:** tutti i metodi di streaming di `MT5Account` hanno una protezione integrata contro gli errori gRPC transitori con riconnessione automatica tramite `execute_stream_with_reconnect`.
* **Generatore async:** il metodo restituisce un generatore async - usa `async for` per consumare i dati.
* **Snapshot periodici:** ogni aggiornamento è uno snapshot completo (non variazioni incrementali).
* **Leggero:** restituisce solo gli ID dei ticket - usalo quando non ti servono i dati completi di posizione/ordine.
* **Rilevamento delle variazioni:** confronta le liste di ticket tra gli aggiornamenti per rilevare posizioni nuove/chiuse.
* **Intervallo di polling:** scegli l'intervallo in base alle tue esigenze - più breve = aggiornamenti più frequenti.
* **Efficiente nelle risorse:** molto più leggero di `on_trade` o `on_position_profit`.

---

## 🔗 Esempi di utilizzo

### 1) Monitorare le variazioni dei ticket

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_tickets():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        # Interroga ogni secondo
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Rileva le posizioni nuove
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Posizioni: {new_positions}")

            # Rileva le posizioni chiuse
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Posizioni: {closed_positions}")

            # Rileva i nuovi ordini pendenti
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Ordini: {new_orders}")

            # Rileva gli ordini pendenti rimossi
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Ordini: {removed_orders}")

            # Mostra lo stato attuale
            print(f"[STATUS] Posizioni: {len(current_positions)}, "
                  f"Ordini: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Arresto del monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Avvisare quando cambia il numero di posizioni

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def alert_on_position_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_count = 0

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            current_count = len(update.position_tickets)

            # Avvisa in caso di cambiamenti
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} posizione/i APERTA/E")
                print(f"   Posizioni totali: {current_count}")
                print(f"   Ticket: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} posizione/i CHIUSA/E")
                print(f"   Posizioni rimanenti: {current_count}")
                print(f"   Ticket: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nArresto degli avvisi...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Tracciare le statistiche di posizioni/ordini

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_ticket_statistics(duration_seconds=300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    stats = {
        'max_positions': 0,
        'max_orders': 0,
        'total_opened': 0,
        'total_closed': 0,
        'updates': 0,
    }

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Aggiorna i conteggi massimi
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Conta aperte/chiuse
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Mostra le statistiche
        print("\n" + "=" * 60)
        print("REPORT DELLE STATISTICHE DEI TICKET")
        print("=" * 60)
        print(f"Durata:            {duration_seconds} secondi")
        print(f"Aggiornamenti ricevuti: {stats['updates']}")
        print(f"Posizioni max:     {stats['max_positions']}")
        print(f"Ordini max:        {stats['max_orders']}")
        print(f"Totale aperte:     {stats['total_opened']}")
        print(f"Totale chiuse:     {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Traccia per 5 minuti
asyncio.run(track_ticket_statistics(300))
```

### 4) Limitatore del numero di posizioni

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def position_count_limiter(max_positions=5):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=500
        ):
            position_count = len(update.position_tickets)

            if position_count >= max_positions:
                print(f"\n[WARNING] Limite di posizioni raggiunto!")
                print(f"   Posizioni attuali: {position_count}/{max_positions}")
                print(f"   Ticket: {list(update.position_tickets)}")
                print(f"   [BLOCK] Le nuove posizioni dovrebbero essere bloccate\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Posizioni: {position_count}/{max_positions} "
                      f"({available} slot disponibili)")

    except KeyboardInterrupt:
        print("\nArresto del limitatore...")

    finally:
        await account.channel.close()

# Avvisa quando ci sono 5 o più posizioni aperte
asyncio.run(position_count_limiter(5))
```

### 5) Logger delle variazioni dei ticket su file

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    prev_positions = set()
    prev_orders = set()

    try:
        with open('ticket_changes.log', 'w') as logfile:
            logfile.write("Timestamp,Event,Ticket\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Registra le posizioni nuove
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posizione aperta: {ticket}")

                # Registra le posizioni chiuse
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posizione chiusa: {ticket}")

                # Registra gli ordini nuovi
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordine creato: {ticket}")

                # Registra gli ordini rimossi
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordine rimosso: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nArresto del logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Dashboard leggera di monitoraggio delle posizioni

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def position_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    start_time = datetime.now()

    try:
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            # Pulisci lo schermo
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD DI MONITORAGGIO DELLE POSIZIONI")
            print("=" * 70)
            print(f"Tempo di esecuzione: {runtime}")
            print(f"Orario del server:   {server_time}")
            print(f"Ultimo aggiornamento: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPosizioni aperte: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (nessuna)")

            print(f"\nOrdini pendenti: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (nessuno)")

            print("\n" + "=" * 70)
            print("Premi Ctrl+C per fermare")

    except KeyboardInterrupt:
        print("\n\nArresto della dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Vedi anche

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Ottieni uno snapshot dei ticket (una tantum)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Ottieni i dati completi della posizione (una tantum)
* [OnTrade](./on_trade.md) - Stream degli eventi di trade dettagliati
* [OnPositionProfit](./on_position_profit.md) - Stream degli aggiornamenti di profitto delle posizioni
