# Strömma tickets för positioner och väntande ordrar

> **Begäran:** prenumerera på periodiska uppdateringar av ticket-ID:n för positioner och väntande ordrar.

**API-information:**

* **Python-API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definierad i `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-tjänst:** `mt5_term_api.SubscriptionService`
* **Proto-definition:** `OnPositionsAndPendingOrdersTickets` (definierad i `mt5-term-api-subscriptions.proto`)

### RPC

* **Tjänst:** `mt5_term_api.SubscriptionService`
* **Metod:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Klient på låg nivå (genererad):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Bara det väsentliga

* **Vad det är.** Periodisk ström av ticket-ID:n för öppna positioner och väntande ordrar.
* **Varför du behöver det.** Lättviktig övervakning av positioner/ordrar, upptäck ändringar utan fullständiga data.
* **Periodiska uppdateringar.** Ögonblicksbild skickas vid angivna intervall (t.ex. var 1000:e ms).

---

## 🎯 Syfte

Använd det för att:

* Övervaka ändringar i antal positioner och ordrar
* Upptäck när nya positioner öppnas (nya tickets dyker upp)
* Upptäck när positioner stängs (tickets försvinner)
* Lättviktigt alternativ till `on_trade` när du bara behöver ticket-ID:n
* Följ tickets livscykel utan att hämta fullständiga positionsdata
* Bygg effektiva system för ändringsdetektering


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
        Prenumererar på uppdateringar av ticket-ID:n för positioner och väntande ordrar.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: ögonblicksbild av tickets.
        """
```

**Begäranmeddelande:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Indata

| Parameter            | Typ                            | Beskrivning                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Pollingintervall i millisekunder              |
| `cancellation_event` | `Optional[asyncio.Event]`      | Händelse för att avbryta strömning (valfri)   |

---

## ⬆️ Utdata - Asynkron generator

Returnerar en asynkron generator som producerar `OnPositionsAndPendingOrdersTicketsData`-objekt.

**OnPositionsAndPendingOrdersTicketsData-fält:**

| Fält                          | Typ                           | Beskrivning                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Lista med ticket-ID:n för öppna positioner |
| `pending_order_tickets`       | `repeated uint64`             | Lista med ticket-ID:n för väntande ordrar |
| `server_time`                 | `google.protobuf.Timestamp`   | Serverns tidsstämpel                 |
| `terminal_instance_guid_id`   | `str`                         | Identifierare för terminalinstansen  |


---

## 📚 Tutorial

För en detaljerad förklaring rad för rad med exempel, se:
**[OnPositionsAndPendingOrdersTickets - Hur det fungerar](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Anteckningar och tips

* **Automatisk återanslutning:** alla strömmande `MT5Account`-metoder har inbyggt skydd mot tillfälliga gRPC-fel med automatisk återanslutning via `execute_stream_with_reconnect`.
* **Asynkron generator:** metoden returnerar en asynkron generator - använd `async for` för att konsumera data.
* **Periodiska ögonblicksbilder:** varje uppdatering är en fullständig ögonblicksbild (inte inkrementella ändringar).
* **Lättviktig:** returnerar endast ticket-ID:n - använd detta när du inte behöver fullständiga positions-/orderdata.
* **Ändringsdetektering:** jämför ticket-listor mellan uppdateringar för att upptäcka nya/stängda positioner.
* **Pollingintervall:** välj intervall efter dina behov - kortare = tätare uppdateringar.
* **Resurseffektiv:** mycket lättare än `on_trade` eller `on_position_profit`.

---

## 🔗 Användningsexempel

### 1) Övervaka ändringar i tickets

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
        # Fråga varje sekund
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Upptäck nya positioner
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Positioner: {new_positions}")

            # Upptäck stängda positioner
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Positioner: {closed_positions}")

            # Upptäck nya väntande ordrar
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Ordrar: {new_orders}")

            # Upptäck borttagna väntande ordrar
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Ordrar: {removed_orders}")

            # Visa aktuellt tillstånd
            print(f"[STATUS] Positioner: {len(current_positions)}, "
                  f"Ordrar: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Stoppar monitorn...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Varna vid ändringar i antal positioner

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

            # Varna vid ändringar
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} position(er) ÖPPNADE")
                print(f"   Totalt positioner: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} position(er) STÄNGDE")
                print(f"   Återstående positioner: {current_count}")
                print(f"   Tickets: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nStoppar varningar...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Följ statistik för positioner/ordrar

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

            # Uppdatera maxantal
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Räkna öppnade/stängda
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Skriv ut statistik
        print("\n" + "=" * 60)
        print("TICKET-STATISTIKRAPPORT")
        print("=" * 60)
        print(f"Varaktighet:          {duration_seconds} sekunder")
        print(f"Mottagna uppdateringar:  {stats['updates']}")
        print(f"Max positioner:     {stats['max_positions']}")
        print(f"Max ordrar:        {stats['max_orders']}")
        print(f"Totalt öppnade:      {stats['total_opened']}")
        print(f"Totalt stängda:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Följ i 5 minuter
asyncio.run(track_ticket_statistics(300))
```

### 4) Begränsare för antal positioner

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
                print(f"\n[WARNING] Positionsgräns nådd!")
                print(f"   Aktuella positioner: {position_count}/{max_positions}")
                print(f"   Tickets: {list(update.position_tickets)}")
                print(f"   [BLOCK] Nya positioner bör blockeras\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positioner: {position_count}/{max_positions} "
                      f"({available} lediga platser)")

    except KeyboardInterrupt:
        print("\nStoppar begränsaren...")

    finally:
        await account.channel.close()

# Varna när 5 eller fler positioner är öppna
asyncio.run(position_count_limiter(5))
```

### 5) Logga ändringar i tickets till fil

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

                # Logga nya positioner
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position öppnad: {ticket}")

                # Logga stängda positioner
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position stängd: {ticket}")

                # Logga nya ordrar
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order skapad: {ticket}")

                # Logga borttagna ordrar
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Order borttagen: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nStoppar loggaren...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Lättviktig panel för positionsövervakning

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
            # Rensa skärmen
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POSITIONSÖVERVAKNINGSPANEL")
            print("=" * 70)
            print(f"Körtid:     {runtime}")
            print(f"Servertid: {server_time}")
            print(f"Senaste uppdatering: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nÖppna positioner: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ingen)")

            print(f"\nVäntande ordrar: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ingen)")

            print("\n" + "=" * 70)
            print("Tryck Ctrl+C för att stoppa")

    except KeyboardInterrupt:
        print("\n\nStoppar panelen...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Se även

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Hämta ögonblicksbild av tickets (engångs)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hämta fullständiga positionsdata (engångs)
* [OnTrade](./on_trade.md) - Strömma detaljerade handelshändelser
* [OnPositionProfit](./on_position_profit.md) - Strömma uppdateringar av positioners vinst
