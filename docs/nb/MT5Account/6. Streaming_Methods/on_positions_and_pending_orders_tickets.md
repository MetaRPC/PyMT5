# Stream tickets for posisjoner og ventende ordre

> **Forespørsel:** abonner på periodiske oppdateringer av ticket-ID-er for posisjoner og ventende ordre.

**API-informasjon:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definert i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjeneste:** `mt5_term_api.SubscriptionService`
* **Proto-definisjon:** `OnPositionsAndPendingOrdersTickets` (definert i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjeneste:** `mt5_term_api.SubscriptionService`
* **Metode:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Lavnivåklient (generert):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Det viktigste

* **Hva det er.** Periodisk stream av ticket-ID-er for åpne posisjoner og ventende ordre.
* **Hvorfor du trenger det.** Lettvekts overvåking av posisjoner/ordre, oppdag endringer uten full data.
* **Periodiske oppdateringer.** Øyeblikksbilde sendes med angitt intervall (f.eks. hvert 1000 ms).

---

## 🎯 Formål

Bruk den til å:

* Overvåke endringer i antall posisjoner og ordre
* Oppdage når nye posisjoner åpnes (nye tickets dukker opp)
* Oppdage når posisjoner lukkes (tickets forsvinner)
* Lettvekts alternativ til `on_trade` når du bare trenger ticket-ID-er
* Følge ticket-livssyklus uten å hente full posisjonsdata
* Bygge effektive systemer for endringsdeteksjon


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
        Abonnerer på oppdateringer av ticket-ID-er for posisjoner og ventende ordre.

        Gir:
            OnPositionsAndPendingOrdersTicketsData: Øyeblikksbilde av tickets.
        """
```

**Forespørselsmelding:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Avspørringsintervall i millisekunder
}
```

---

## 🔽 Inndata

| Parameter            | Type                           | Beskrivelse                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Avspørringsintervall i millisekunder          |
| `cancellation_event` | `Optional[asyncio.Event]`      | Hendelse for å avbryte strømming (valgfritt)  |

---

## ⬆️ Utdata - async-generator

Returnerer en async-generator som gir `OnPositionsAndPendingOrdersTicketsData`-objekter.

**Felt i OnPositionsAndPendingOrdersTicketsData:**

| Felt                          | Type                          | Beskrivelse                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Liste med ticket-ID-er for åpne posisjoner |
| `pending_order_tickets`       | `repeated uint64`             | Liste med ticket-ID-er for ventende ordre |
| `server_time`                 | `google.protobuf.Timestamp`   | Servertidsstempel                    |
| `terminal_instance_guid_id`   | `str`                         | Identifikator for terminalinstans    |


---

## 📚 Veiledning

For en detaljert linje-for-linje-forklaring med eksempler, se:
**[OnPositionsAndPendingOrdersTickets - Slik virker det](../HOW_IT_WORK/6.%20Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Merknader og tips

* **Automatisk ny tilkobling:** Alle strømmemetoder i `MT5Account` har innebygd beskyttelse mot forbigående gRPC-feil, med automatisk ny tilkobling via `execute_stream_with_reconnect`.
* **Async-generator:** Metoden returnerer en async-generator - bruk `async for` for å konsumere data.
* **Periodiske øyeblikksbilder:** Hver oppdatering er et komplett øyeblikksbilde (ikke inkrementelle endringer).
* **Lettvekts:** Returnerer bare ticket-ID-er - bruk denne når du ikke trenger full posisjons-/ordredata.
* **Endringsdeteksjon:** Sammenlign ticket-lister mellom oppdateringer for å oppdage nye/lukkede posisjoner.
* **Avspørringsintervall:** Velg intervall etter behov - kortere = hyppigere oppdateringer.
* **Ressurseffektiv:** Mye lettere enn `on_trade` eller `on_position_profit`.

---

## 🔗 Brukseksempler

### 1) Overvåk ticket-endringer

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
        # Spør hvert sekund
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Oppdag nye posisjoner
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Posisjoner: {new_positions}")

            # Oppdag lukkede posisjoner
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Posisjoner: {closed_positions}")

            # Oppdag nye ventende ordre
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Ordre: {new_orders}")

            # Oppdag fjernede ventende ordre
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Ordre: {removed_orders}")

            # Vis gjeldende tilstand
            print(f"[STATUS] Posisjoner: {len(current_positions)}, "
                  f"Ordre: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Stopper overvåking...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Varsle ved endring i antall posisjoner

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

            # Varsle ved endringer
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} posisjon(er) ÅPNET")
                print(f"   Totalt antall posisjoner: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} posisjon(er) LUKKET")
                print(f"   Gjenværende posisjoner: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nStopper varsler...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Følg statistikk for posisjoner/ordre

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

            # Oppdater maksantall
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Tell åpnede/lukkede
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Skriv ut statistikk
        print("\n" + "=" * 60)
        print("RAPPORT FOR TICKET-STATISTIKK")
        print("=" * 60)
        print(f"Varighet:          {duration_seconds} sekunder")
        print(f"Oppdateringer mottatt:  {stats['updates']}")
        print(f"Maks posisjoner:     {stats['max_positions']}")
        print(f"Maks ordre:        {stats['max_orders']}")
        print(f"Totalt åpnet:      {stats['total_opened']}")
        print(f"Totalt lukket:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Følg i 5 minutter
asyncio.run(track_ticket_statistics(300))
```

### 4) Begrenser for antall posisjoner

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
                print(f"\n[WARNING] Posisjonsgrensen er nådd!")
                print(f"   Gjeldende posisjoner: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] Nye posisjoner bør blokkeres\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Posisjoner: {position_count}/{max_positions} "
                      f"({available} ledige plasser)")

    except KeyboardInterrupt:
        print("\nStopper begrenseren...")

    finally:
        await account.channel.close()

# Varsle når 5 eller flere posisjoner er åpne
asyncio.run(position_count_limiter(5))
```

### 5) Logger ticket-endringer til fil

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

                # Logg nye posisjoner
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posisjon åpnet: {ticket}")

                # Logg lukkede posisjoner
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Posisjon lukket: {ticket}")

                # Logg nye ordre
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordre opprettet: {ticket}")

                # Logg fjernede ordre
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

### 6) Lettvekts dashbord for posisjonsovervåking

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
            # Tøm skjermen
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBORD FOR POSISJONSOVERVÅKING")
            print("=" * 70)
            print(f"Kjøretid:     {runtime}")
            print(f"Servertid: {server_time}")
            print(f"Siste oppdatering: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nÅpne posisjoner: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ingen)")

            print(f"\nVentende ordre: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ingen)")

            print("\n" + "=" * 70)
            print("Trykk Ctrl+C for å stoppe")

    except KeyboardInterrupt:
        print("\n\nStopper dashbord...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Se også

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Hent ticket-øyeblikksbilde (én gang)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hent full posisjonsdata (én gang)
* [OnTrade](./on_trade.md) - Stream detaljerte handelshendelser
* [OnPositionProfit](./on_position_profit.md) - Stream oppdateringer av posisjonsresultat
