# Streamování ticketů pozic a čekajících pokynů

> **Požadavek:** přihlásit se k odběru periodických aktualizací ID ticketů pozic a čekajících pokynů.

**Informace o API:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definováno v `package/MetaRpcMT5/mt5_account.py`)
* **gRPC služba:** `mt5_term_api.SubscriptionService`
* **Definice proto:** `OnPositionsAndPendingOrdersTickets` (definováno v `mt5-term-api-subscriptions.proto`)

### RPC

* **Služba:** `mt5_term_api.SubscriptionService`
* **Metoda:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Nízkoúrovňový klient (generovaný):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Jen to podstatné

* **Co to je.** Periodický stream ID ticketů pro otevřené pozice a čekající pokyny.
* **Proč to potřebujete.** Odlehčené monitorování pozic/pokynů, detekce změn bez úplných dat.
* **Periodické aktualizace.** Snímek je odesílán ve stanovených intervalech (např. každých 1000 ms).

---

## 🎯 Účel

Použijte to k:

* Monitorování změn počtu pozic a pokynů
* Detekci, kdy jsou otevřeny nové pozice (objeví se nové tickety)
* Detekci, kdy jsou pozice zavřeny (tickety zmizí)
* Odlehčené alternativě k `on_trade`, když potřebujete pouze ID ticketů
* Sledování životního cyklu ticketů bez získávání úplných dat pozice
* Sestavení efektivních systémů detekce změn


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

**Zpráva požadavku:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Vstup

| Parametr             | Typ                            | Popis                                         |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Interval dotazování v milisekundách           |
| `cancellation_event` | `Optional[asyncio.Event]`      | Událost pro zrušení streamování (volitelné)   |

---

## ⬆️ Výstup - Async Generator

Vrací async generátor, který poskytuje objekty `OnPositionsAndPendingOrdersTicketsData`.

**Pole OnPositionsAndPendingOrdersTicketsData:**

| Pole                          | Typ                           | Popis                                |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Seznam ID ticketů otevřených pozic   |
| `pending_order_tickets`       | `repeated uint64`             | Seznam ID ticketů čekajících pokynů  |
| `server_time`                 | `google.protobuf.Timestamp`   | Časové razítko serveru               |
| `terminal_instance_guid_id`   | `str`                         | Identifikátor instance terminálu     |


---

## 📚 Návod

Podrobné vysvětlení řádek po řádku s příklady najdete zde:
**[OnPositionsAndPendingOrdersTickets - How it works](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Poznámky a tipy

* **Automatické opětovné připojení:** Všechny streamovací metody `MT5Account` mají vestavěnou ochranu proti přechodným gRPC chybám s automatickým opětovným připojením přes `execute_stream_with_reconnect`.
* **Async generator:** Metoda vrací async generátor - k získávání dat použijte `async for`.
* **Periodické snímky:** Každá aktualizace je kompletní snímek (nikoli přírůstkové změny).
* **Odlehčené:** Vrací pouze ID ticketů - použijte to, když nepotřebujete úplná data pozice/pokynu.
* **Detekce změn:** Porovnejte seznamy ticketů mezi aktualizacemi pro detekci nových/zavřených pozic.
* **Interval dotazování:** Zvolte interval podle svých potřeb - kratší = častější aktualizace.
* **Efektivní z hlediska zdrojů:** Mnohem lehčí než `on_trade` nebo `on_position_profit`.

---

## 🔗 Příklady použití

### 1) Monitorování změn ticketů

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
        # Dotazovat každou sekundu
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Detekovat nové pozice
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NOVÉ] Pozice: {new_positions}")

            # Detekovat zavřené pozice
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[ZAVŘENÉ] Pozice: {closed_positions}")

            # Detekovat nové čekající pokyny
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NOVÉ] Pokyny: {new_orders}")

            # Detekovat odstraněné čekající pokyny
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[ODSTRANĚNÉ] Pokyny: {removed_orders}")

            # Zobrazit aktuální stav
            print(f"[STAV] Pozice: {len(current_positions)}, "
                  f"Pokyny: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Zastavuji monitor...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Upozornění na změny počtu pozic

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

            # Upozornit na změny
            if current_count > prev_count:
                print(f"\n[UPOZORNĚNÍ] OTEVŘENO pozic: {current_count - prev_count}")
                print(f"   Celkem pozic: {current_count}")
                print(f"   Tickety: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[UPOZORNĚNÍ] ZAVŘENO pozic: {prev_count - current_count}")
                print(f"   Zbývající pozice: {current_count}")
                print(f"   Tickety: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nZastavuji upozornění...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Sledování statistik pozic/pokynů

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

            # Aktualizovat maximální počty
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Spočítat otevřené/zavřené
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Vypsat statistiky
        print("\n" + "=" * 60)
        print("ZPRÁVA O STATISTIKÁCH TICKETŮ")
        print("=" * 60)
        print(f"Doba trvání:       {duration_seconds} sekund")
        print(f"Přijaté aktualizace: {stats['updates']}")
        print(f"Max pozic:         {stats['max_positions']}")
        print(f"Max pokynů:        {stats['max_orders']}")
        print(f"Celkem otevřeno:   {stats['total_opened']}")
        print(f"Celkem zavřeno:    {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Sledovat po dobu 5 minut
asyncio.run(track_ticket_statistics(300))
```

### 4) Omezovač počtu pozic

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
                print(f"\n[VAROVÁNÍ] Dosažen limit pozic!")
                print(f"   Aktuální pozice: {position_count}/{max_positions}")
                print(f"   Tickety: {list(update.position_tickets)}")
                print(f"   [BLOKACE] Nové pozice by měly být blokovány\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Pozice: {position_count}/{max_positions} "
                      f"({available} volných míst)")

    except KeyboardInterrupt:
        print("\nZastavuji omezovač...")

    finally:
        await account.channel.close()

# Upozornit, když je otevřeno 5 nebo více pozic
asyncio.run(position_count_limiter(5))
```

### 5) Zapisovač změn ticketů do souboru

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

                # Zaznamenat nové pozice
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pozice otevřena: {ticket}")

                # Zaznamenat zavřené pozice
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pozice zavřena: {ticket}")

                # Zaznamenat nové pokyny
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pokyn vytvořen: {ticket}")

                # Zaznamenat odstraněné pokyny
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Pokyn odstraněn: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nZastavuji zapisovač...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Odlehčený dashboard monitorování pozic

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
            # Vyčistit obrazovku
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"DASHBOARD MONITOROVÁNÍ POZIC")
            print("=" * 70)
            print(f"Doba běhu:   {runtime}")
            print(f"Čas serveru: {server_time}")
            print(f"Poslední aktualizace: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nOtevřené pozice: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (žádné)")

            print(f"\nČekající pokyny: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (žádné)")

            print("\n" + "=" * 70)
            print("Pro zastavení stiskněte Ctrl+C")

    except KeyboardInterrupt:
        print("\n\nZastavuji dashboard...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Viz také

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Získat snímek ticketů (jednorázově)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Získat úplná data pozice (jednorázově)
* [OnTrade](./on_trade.md) - Streamovat podrobné obchodní události
* [OnPositionProfit](./on_position_profit.md) - Streamovat aktualizace zisku pozic
