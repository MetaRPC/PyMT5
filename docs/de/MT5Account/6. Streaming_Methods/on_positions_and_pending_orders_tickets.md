# Positions- und Pending-Order-Tickets streamen

> **Anfrage:** Abonniere periodische Updates der Ticket-IDs von Positionen und Pending-Orders.

**API-Informationen:**

* **Python-API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definiert in `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-Dienst:** `mt5_term_api.SubscriptionService`
* **Proto-Definition:** `OnPositionsAndPendingOrdersTickets` (definiert in `mt5-term-api-subscriptions.proto`)

### RPC

* **Dienst:** `mt5_term_api.SubscriptionService`
* **Methode:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Low-Level-Client (generiert):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Das Wichtigste

* **Worum es geht.** Periodischer Stream von Ticket-IDs für offene Positionen und Pending-Orders.
* **Wozu es dient.** Leichtgewichtige Überwachung von Positionen/Orders, Änderungen ohne vollständige Daten erkennen.
* **Periodische Updates.** Momentaufnahme wird in festgelegten Intervallen gesendet (z. B. alle 1000 ms).

---

## 🎯 Zweck

Verwende es, um:

* Änderungen der Positions- und Order-Anzahl zu überwachen
* das Eröffnen neuer Positionen zu erkennen (neue Tickets erscheinen)
* das Schließen von Positionen zu erkennen (Tickets verschwinden)
* eine leichtgewichtige Alternative zu `on_trade` zu nutzen, wenn du nur Ticket-IDs brauchst
* den Lebenszyklus von Tickets zu verfolgen, ohne vollständige Positionsdaten abzurufen
* effiziente Systeme zur Änderungserkennung zu bauen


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
        Subscribes to updates of position and pending order ticket IDs.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Snapshot of tickets.
        """
```

**Anfrage-Nachricht:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Abfrageintervall in Millisekunden
}
```

---

## 🔽 Eingabe

| Parameter            | Typ                            | Beschreibung                                  |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Abfrageintervall in Millisekunden             |
| `cancellation_event` | `Optional[asyncio.Event]`      | Event zum Abbrechen des Streams (optional)    |

---

## ⬆️ Ausgabe – Async-Generator

Gibt einen Async-Generator zurück, der `OnPositionsAndPendingOrdersTicketsData`-Objekte liefert (yield).

**Felder von OnPositionsAndPendingOrdersTicketsData:**

| Feld                          | Typ                           | Beschreibung                         |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Liste der Ticket-IDs offener Positionen |
| `pending_order_tickets`       | `repeated uint64`             | Liste der Ticket-IDs von Pending-Orders |
| `server_time`                 | `google.protobuf.Timestamp`   | Server-Zeitstempel                   |
| `terminal_instance_guid_id`   | `str`                         | Kennung der Terminal-Instanz         |


---

## 📚 Tutorial

Eine ausführliche zeilenweise Erklärung mit Beispielen findest du hier:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Hinweise & Tipps

* **Automatische Wiederverbindung:** Alle Streaming-Methoden von `MT5Account` sind gegen vorübergehende gRPC-Fehler geschützt und verbinden sich automatisch neu über `execute_stream_with_reconnect`.
* **Async-Generator:** Die Methode gibt einen Async-Generator zurück – nutze `async for`, um die Daten zu konsumieren.
* **Periodische Momentaufnahmen:** Jedes Update ist eine vollständige Momentaufnahme (keine inkrementellen Änderungen).
* **Leichtgewichtig:** Liefert nur Ticket-IDs – nutze dies, wenn du keine vollständigen Positions-/Orderdaten brauchst.
* **Änderungserkennung:** Vergleiche die Ticket-Listen zwischen Updates, um neue/geschlossene Positionen zu erkennen.
* **Abfrageintervall:** Wähle das Intervall nach Bedarf – kürzer = häufigere Updates.
* **Ressourcenschonend:** Deutlich leichter als `on_trade` oder `on_position_profit`.

---

## 🔗 Anwendungsbeispiele

### 1) Ticketänderungen überwachen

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
        # Jede Sekunde abfragen
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Neue Positionen erkennen
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Positionen: {new_positions}")

            # Geschlossene Positionen erkennen
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Positionen: {closed_positions}")

            # Neue Pending-Orders erkennen
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Orders: {new_orders}")

            # Entfernte Pending-Orders erkennen
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Orders: {removed_orders}")

            # Aktuellen Zustand anzeigen
            print(f"[STATUS] Positionen: {len(current_positions)}, "
                  f"Orders: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Stoppe Monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Alarm bei Änderung der Positionsanzahl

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

            # Bei Änderungen warnen
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} Position(en) ERÖFFNET")
                print(f"   Positionen gesamt: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} Position(en) GESCHLOSSEN")
                print(f"   Verbleibende Positionen: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nStoppe Alarme...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Positions-/Order-Statistik verfolgen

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

            # Maximalwerte aktualisieren
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Eröffnete/geschlossene zählen
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Statistik ausgeben
        print("\n" + "=" * 60)
        print("TICKET-STATISTIKBERICHT")
        print("=" * 60)
        print(f"Dauer:          {duration_seconds} Sekunden")
        print(f"Empfangene Aktualisierungen:  {stats['updates']}")
        print(f"Max. Positionen:     {stats['max_positions']}")
        print(f"Max. Orders:        {stats['max_orders']}")
        print(f"Gesamt eröffnet:      {stats['total_opened']}")
        print(f"Gesamt geschlossen:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# 5 Minuten lang verfolgen
asyncio.run(track_ticket_statistics(300))
```

### 4) Begrenzer für die Positionsanzahl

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
                print(f"\n[WARNING] Positionslimit erreicht!")
                print(f"   Aktuelle Positionen: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] Neue Positionen sollten blockiert werden\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positionen: {position_count}/{max_positions} "
                      f"({available} Plätze verfügbar)")

    except KeyboardInterrupt:
        print("\nStoppe Begrenzer...")

    finally:
        await account.channel.close()

# Alarm, wenn 5 oder mehr Positionen offen sind
asyncio.run(position_count_limiter(5))
```

### 5) Logger für Ticketänderungen in Datei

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

                # Neue Positionen protokollieren
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position eröffnet: {ticket}")

                # Geschlossene Positionen protokollieren
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position geschlossen: {ticket}")

                # Neue Orders protokollieren
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order erstellt: {ticket}")

                # Entfernte Orders protokollieren
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order entfernt: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nStoppe Logger...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Leichtgewichtiges Positions-Monitor-Dashboard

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
            # Bildschirm leeren
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POSITIONS-MONITOR-DASHBOARD")
            print("=" * 70)
            print(f"Laufzeit:     {runtime}")
            print(f"Serverzeit: {server_time}")
            print(f"Letzte Aktualisierung: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nOffene Positionen: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (keine)")

            print(f"\nAusstehende Orders: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (keine)")

            print("\n" + "=" * 70)
            print("Drücken Sie Ctrl+C zum Stoppen")

    except KeyboardInterrupt:
        print("\n\nStoppe Dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Siehe auch

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Ticket-Momentaufnahme abrufen (einmalig)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Vollständige Positionsdaten abrufen (einmalig)
* [OnTrade](./on_trade.md) - Detaillierte Handelsereignisse streamen
* [OnPositionProfit](./on_position_profit.md) - Positions-Gewinn-Updates streamen
