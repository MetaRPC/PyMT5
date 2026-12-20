# Stream positions- og afventende ordre-tickets

> **Anmodning:** abonner på periodiske opdateringer af positions- og afventende ordre-ticket-ID'er.

**API-information:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (defineret i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnPositionsAndPendingOrdersTickets` (defineret i `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Lav-niveau-klient (genereret):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Kun det væsentlige

* **Hvad det er.** Periodisk stream af ticket-ID'er for åbne positioner og afventende ordrer.
* **Hvorfor du har brug for det.** Letvægtsovervågning af positioner/ordrer, registrér ændringer uden fulde data.
* **Periodiske opdateringer.** Øjebliksbillede sendes med angivne intervaller (f.eks. hver 1000 ms).

---

## 🎯 Formål

Brug det til at:

* Overvåge ændringer i antal positioner og ordrer
* Registrere, når nye positioner åbnes (nye tickets dukker op)
* Registrere, når positioner lukkes (tickets forsvinder)
* Letvægtsalternativ til `on_trade`, når du kun har brug for ticket-ID'er
* Følge ticket-livscyklus uden at hente fulde positionsdata
* Bygge effektive systemer til ændringsregistrering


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
        Abonnerer på opdateringer af positions- og afventende ordre-ticket-ID'er.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Øjebliksbillede af tickets.
        """
```

**Request message:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Input

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Polling-interval i millisekunder              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event til at annullere streaming (valgfri)    |

---

## ⬆️ Output - Async Generator

Returnerer en async generator, der yielder `OnPositionsAndPendingOrdersTicketsData`-objekter.

**OnPositionsAndPendingOrdersTicketsData-felter:**

| Felt                          | Type                          | Beskrivelse                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Liste over åbne positions-ticket-ID'er |
| `pending_order_tickets`       | `repeated uint64`             | Liste over afventende ordre-ticket-ID'er |
| `server_time`                 | `google.protobuf.Timestamp`   | Server-timestamp                     |
| `terminal_instance_guid_id`   | `str`                         | Terminal-instans-identifikator       |


---

## 📚 Tutorial

For en detaljeret linje-for-linje-forklaring med eksempler, se:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Noter & tips

* **Automatisk genopkobling:** Alle `MT5Account`-streaming-metoder har indbygget beskyttelse mod forbigående gRPC-errors med automatisk genopkobling via `execute_stream_with_reconnect`.
* **Async generator:** Metoden returnerer en async generator - brug `async for` til at forbruge data.
* **Periodiske øjebliksbilleder:** Hver opdatering er et komplet øjebliksbillede (ikke inkrementelle ændringer).
* **Letvægts:** Returnerer kun ticket-ID'er - brug dette, når du ikke har brug for fulde positions-/ordredata.
* **Ændringsregistrering:** Sammenlign ticket-lister mellem opdateringer for at registrere nye/lukkede positioner.
* **Polling-interval:** Vælg interval efter dine behov - kortere = hyppigere opdateringer.
* **Resource-effektiv:** Meget lettere end `on_trade` eller `on_position_profit`.

---

## 🔗 Anvendelseseksempler

### 1) Overvåg ticket-ændringer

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
        # Poll hvert sekund
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Registrér nye positioner
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NY] Positioner: {new_positions}")

            # Registrér lukkede positioner
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[LUKKET] Positioner: {closed_positions}")

            # Registrér nye afventende ordrer
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NY] Ordrer: {new_orders}")

            # Registrér fjernede afventende ordrer
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[FJERNET] Ordrer: {removed_orders}")

            # Vis aktuel tilstand
            print(f"[STATUS] Positioner: {len(current_positions)}, "
                  f"Ordrer: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Stopper overvågning...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Alarm ved ændringer i positionsantal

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

            # Alarmér ved ændringer
            if current_count > prev_count:
                print(f"\n[ALARM] {current_count - prev_count} position(er) ÅBNET")
                print(f"   Positioner i alt: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALARM] {prev_count - current_count} position(er) LUKKET")
                print(f"   Resterende positioner: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nStopper alarmer...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Følg positions-/ordrestatistik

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

            # Opdatér maks.-antal
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Tæl åbnede/lukkede
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Udskriv statistik
        print("\n" + "=" * 60)
        print("RAPPORT OVER TICKET-STATISTIK")
        print("=" * 60)
        print(f"Varighed:          {duration_seconds} sekunder")
        print(f"Modtagne opdateringer: {stats['updates']}")
        print(f"Maks. positioner:  {stats['max_positions']}")
        print(f"Maks. ordrer:      {stats['max_orders']}")
        print(f"Totalt åbnet:      {stats['total_opened']}")
        print(f"Totalt lukket:     {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Følg i 5 minutter
asyncio.run(track_ticket_statistics(300))
```

### 4) Begrænser for positionsantal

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
                print(f"\n[ADVARSEL] Positionsgrænse nået!")
                print(f"   Aktuelle positioner: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOKÉR] Nye positioner bør blokeres\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positioner: {position_count}/{max_positions} "
                      f"({available} pladser tilgængelige)")

    except KeyboardInterrupt:
        print("\nStopper begrænser...")

    finally:
        await account.channel.close()

# Alarmér, når 5 eller flere positioner er åbne
asyncio.run(position_count_limiter(5))
```

### 5) Logger af ticket-ændringer til fil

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

                # Log nye positioner
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position åbnet: {ticket}")

                # Log lukkede positioner
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position lukket: {ticket}")

                # Log nye ordrer
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordre oprettet: {ticket}")

                # Log fjernede ordrer
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordre fjernet: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nStopper logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Letvægts-dashboard til positionsovervågning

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
            # Ryd skærm
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD TIL POSITIONSOVERVÅGNING")
            print("=" * 70)
            print(f"Køretid:     {runtime}")
            print(f"Servertid:   {server_time}")
            print(f"Sidste opdatering: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nÅbne positioner: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ingen)")

            print(f"\nAfventende ordrer: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ingen)")

            print("\n" + "=" * 70)
            print("Tryk Ctrl+C for at stoppe")

    except KeyboardInterrupt:
        print("\n\nStopper dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Se også

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Hent ticket-øjebliksbillede (engangs)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent fulde positionsdata (engangs)
* [OnTrade](./on_trade.md) - Stream detaljerede handelshændelser
* [OnPositionProfit](./on_position_profit.md) - Stream positions-profit-opdateringer
