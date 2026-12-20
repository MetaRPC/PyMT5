# Stream van tickets van posities en pending orders

> **Verzoek:** abonneren op periodieke updates van ticket-ID's van posities en pending orders.

**API-informatie:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (gedefinieerd in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-service:** `mt5_term_api.SubscriptionService`
* **Proto-definitie:** `OnPositionsAndPendingOrdersTickets` (gedefinieerd in `mt5-term-api-subscriptions.proto`)

### RPC

* **Service:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Low-level client (gegenereerd):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Alleen het essentiële

* **Wat het is.** Periodieke stream van ticket-ID's voor open posities en pending orders.
* **Waarom je het nodig hebt.** Lichtgewicht monitoring van posities/orders, wijzigingen detecteren zonder de volledige gegevens.
* **Periodieke updates.** Een momentopname wordt op opgegeven intervallen verzonden (bijv. elke 1000 ms).

---

## 🎯 Doel

Gebruik het om:

* Wijzigingen in het aantal posities en orders te monitoren
* Te detecteren wanneer er nieuwe posities worden geopend (er verschijnen nieuwe tickets)
* Te detecteren wanneer posities worden gesloten (tickets verdwijnen)
* Een lichtgewicht alternatief voor `on_trade` te gebruiken wanneer je alleen ticket-ID's nodig hebt
* De levenscyclus van tickets te volgen zonder de volledige positiegegevens op te halen
* Efficiënte systemen voor wijzigingsdetectie te bouwen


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
        Abonneert op updates van ticket-ID's van posities en pending orders.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: momentopname van de tickets.
        """
```

**Verzoekbericht:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Invoer

| Parameter            | Type                           | Beschrijving                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Polling-interval in milliseconden             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event om de streaming te annuleren (optioneel) |

---

## ⬆️ Uitvoer - Async generator

Geeft een async generator terug die `OnPositionsAndPendingOrdersTicketsData`-objecten yield't.

**OnPositionsAndPendingOrdersTicketsData-velden:**

| Veld                          | Type                          | Beschrijving                         |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Lijst met ticket-ID's van open posities |
| `pending_order_tickets`       | `repeated uint64`             | Lijst met ticket-ID's van pending orders |
| `server_time`                 | `google.protobuf.Timestamp`   | Server-timestamp                     |
| `terminal_instance_guid_id`   | `str`                         | Identifier van de terminalinstantie  |


---

## 📚 Tutorial

Voor een gedetailleerde regel-voor-regel uitleg met voorbeelden, zie:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Opmerkingen & tips

* **Automatische herverbinding:** alle streaming-methoden van `MT5Account` hebben ingebouwde bescherming tegen tijdelijke gRPC-fouten met automatische herverbinding via `execute_stream_with_reconnect`.
* **Async generator:** de methode geeft een async generator terug - gebruik `async for` om gegevens te consumeren.
* **Periodieke momentopnames:** elke update is een volledige momentopname (geen incrementele wijzigingen).
* **Lichtgewicht:** geeft alleen ticket-ID's terug - gebruik dit wanneer je de volledige positie-/ordergegevens niet nodig hebt.
* **Wijzigingsdetectie:** vergelijk de ticketlijsten tussen updates om nieuwe/gesloten posities te detecteren.
* **Polling-interval:** kies het interval op basis van je behoeften - korter = frequentere updates.
* **Resource-efficiënt:** veel lichter dan `on_trade` of `on_position_profit`.

---

## 🔗 Gebruiksvoorbeelden

### 1) Ticketwijzigingen monitoren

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
        # Elke seconde pollen
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Nieuwe posities detecteren
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Posities: {new_positions}")

            # Gesloten posities detecteren
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Posities: {closed_positions}")

            # Nieuwe pending orders detecteren
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Orders: {new_orders}")

            # Verwijderde pending orders detecteren
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Orders: {removed_orders}")

            # De huidige status tonen
            print(f"[STATUS] Posities: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Monitor stoppen...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Waarschuwen bij wijzigingen in het aantal posities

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

            # Waarschuwen bij wijzigingen
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} positie(s) GEOPEND")
                print(f"   Totaal aantal posities: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} positie(s) GESLOTEN")
                print(f"   Resterende posities: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nWaarschuwingen stoppen...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Positie-/orderstatistieken bijhouden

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

            # De maximale aantallen bijwerken
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Geopende/gesloten tellen
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # De statistieken afdrukken
        print("\n" + "=" * 60)
        print("TICKET-STATISTIEKENRAPPORT")
        print("=" * 60)
        print(f"Duur:              {duration_seconds} seconden")
        print(f"Updates ontvangen: {stats['updates']}")
        print(f"Max. posities:     {stats['max_positions']}")
        print(f"Max. orders:       {stats['max_orders']}")
        print(f"Totaal geopend:    {stats['total_opened']}")
        print(f"Totaal gesloten:   {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 minuten lang bijhouden
asyncio.run(track_ticket_statistics(300))
```

### 4) Begrenzer voor het aantal posities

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
                print(f"\n[WARNING] Positielimiet bereikt!")
                print(f"   Huidige posities: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] Nieuwe posities moeten worden geblokkeerd\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Posities: {position_count}/{max_positions} "
                      f"({available} plekken beschikbaar)")

    except KeyboardInterrupt:
        print("\nBegrenzer stoppen...")

    finally:
        await account.channel.close()

# Waarschuwen wanneer er 5 of meer posities open zijn
asyncio.run(position_count_limiter(5))
```

### 5) Ticketwijzigingen naar een bestand loggen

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

                # Nieuwe posities loggen
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Positie geopend: {ticket}")

                # Gesloten posities loggen
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Positie gesloten: {ticket}")

                # Nieuwe orders loggen
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order aangemaakt: {ticket}")

                # Verwijderde orders loggen
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order verwijderd: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nLogger stoppen...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Lichtgewicht dashboard voor positiemonitoring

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
            # Scherm wissen
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POSITIE-MONITOR-DASHBOARD")
            print("=" * 70)
            print(f"Looptijd:     {runtime}")
            print(f"Servertijd:   {server_time}")
            print(f"Laatste update: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nOpen posities: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (geen)")

            print(f"\nPending orders: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (geen)")

            print("\n" + "=" * 70)
            print("Druk op Ctrl+C om te stoppen")

    except KeyboardInterrupt:
        print("\n\nDashboard stoppen...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Zie ook

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Momentopname van tickets ophalen (eenmalig)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Volledige positiegegevens ophalen (eenmalig)
* [OnTrade](./on_trade.md) - Gedetailleerde handelsevents streamen
* [OnPositionProfit](./on_position_profit.md) - Positiewinst-updates streamen
