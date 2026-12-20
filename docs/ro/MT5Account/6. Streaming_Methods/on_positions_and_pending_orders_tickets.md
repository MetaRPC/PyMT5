# Fluxul identificatorilor pozițiilor și ordinelor în așteptare

> Abonează-te la actualizări periodice ale identificatorilor pozițiilor și ordinelor în așteptare.

**Date despre API:**

* **API Python:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (definit în `package/MetaRpcMT5/mt5_account.py`)
* **Serviciu gRPC:** `mt5_term_api.SubscriptionService`
* **Definiție Protobuf:** `OnPositionsAndPendingOrdersTickets` (definit în `mt5-term-api-subscriptions.proto`)

### RPC

* **Serviciu:** `mt5_term_api.SubscriptionService`
* **Metodă:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Client generat de nivel jos:** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Pe scurt

* **Ce face.** Transmite periodic identificatorii pozițiilor deschise și ai ordinelor în așteptare.
* **De ce e utilă.** Detectezi schimbările fără să ceri detaliile fiecărei poziții sau ale fiecărui ordin.
* **Actualizări periodice.** Primești lista curentă la intervalul ales, de exemplu la fiecare 1.000 ms.

---

## 🎯 Scop

Poți folosi metoda pentru a:

* urmări modificarea numărului de poziții și ordine;
* detecta pozițiile noi după apariția unor identificatori;
* detecta pozițiile închise după dispariția identificatorilor;
* citi un răspuns mai mic decât cel furnizat de `on_trade`;
* urmări când apar și dispar identificatorii, fără a citi detaliile pozițiilor;
* compara eficient stările succesive ale contului.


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
        Activează fluxul de identificatori pentru poziții și ordine în așteptare.

        Valori furnizate:
            OnPositionsAndPendingOrdersTicketsData: Listele curente de identificatori.
        """
```

**Mesajul cererii:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Intervalul dintre actualizări, în milisecunde
}
```

---

## 🔽 Parametri

| Parametru            | Tip                            | Descriere                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms` | `int` | Intervalul dintre actualizări, în milisecunde |
| `cancellation_event` | `Optional[asyncio.Event]`      | Eveniment de oprire a fluxului (opțional)          |

---

## ⬆️ Rezultat - Generator asincron

Metoda returnează un generator asincron care furnizează obiecte `OnPositionsAndPendingOrdersTicketsData`.

**Câmpurile obiectului OnPositionsAndPendingOrdersTicketsData:**

| Câmp                          | Tip                           | Descriere                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets` | `repeated uint64` | Identificatorii pozițiilor deschise |
| `pending_order_tickets` | `repeated uint64` | Identificatorii ordinelor în așteptare |
| `server_time` | `google.protobuf.Timestamp` | Marcajul de timp al serverului |
| `terminal_instance_guid_id` | `str` | Identificatorul instanței terminalului |


---

## 📚 Tutorial

Tutorialul explică fiecare linie și include exemple:
**[OnPositionsAndPendingOrdersTickets— cum funcționează](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Detalii de utilizare

* **Reconectare automată:** `execute_stream_with_reconnect` poate restabili conexiunea după erori gRPC temporare.
* **Generator asincron:** Parcurge datele cu `async for`.
* **Liste complete:** Fiecare actualizare conține starea curentă, inclusiv identificatorii care nu s-au schimbat.
* **Răspuns compact:** Fluxul oferă doar identificatorii pozițiilor și ai ordinelor.
* **Detectarea modificărilor:** Compară listele din două actualizări succesive pentru a identifica pozițiile noi și cele închise.
* **Interval:** Un interval mai scurt înseamnă actualizări mai frecvente.
* **Consum de resurse:** Răspunsul conține mai puține date decât cel din `on_trade` sau `on_position_profit`.

---

## 🔗 Exemple de utilizare

### 1) Urmărește modificările identificatorilor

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
        # Primește o actualizare la fiecare secundă
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Detectează pozițiile noi
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NOI] Poziții: {new_positions}")

            # Detectează pozițiile închise
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[ÎNCHISE] Poziții: {closed_positions}")

            # Detectează ordinele noi în așteptare
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NOI] Ordine: {new_orders}")

            # Detectează ordinele care au dispărut din listă
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[ELIMINATE] Ordine: {removed_orders}")

            # Afișează starea curentă
            print(f"[STARE] Poziții: {len(current_positions)}, "
                  f"ordine: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Opresc monitorizarea...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Afișează alerte la schimbarea numărului de poziții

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

            # Semnalează modificările
            if current_count > prev_count:
                print(f"\n[ALERTĂ] S-au deschis {current_count - prev_count} poziții")
                print(f"   Număr total de poziții: {current_count}")
                print(f"   Identificatori: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERTĂ] S-au închis {prev_count - current_count} poziții")
                print(f"   Poziții rămase: {current_count}")
                print(f"   Identificatori: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nOpresc alertele...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Colectează statistici despre poziții și ordine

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

            # Actualizează valorile maxime
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Numără deschiderile și închiderile
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Afișează statisticile
        print("\n" + "=" * 60)
        print("STATISTICI DESPRE POZIȚII ȘI ORDINE")
        print("=" * 60)
        print(f"Durată:                {duration_seconds} secunde")
        print(f"Actualizări primite:   {stats['updates']}")
        print(f"Număr maxim poziții:  {stats['max_positions']}")
        print(f"Număr maxim ordine:   {stats['max_orders']}")
        print(f"Poziții deschise:     {stats['total_opened']}")
        print(f"Poziții închise:      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Urmărește datele timp de cinci minute
asyncio.run(track_ticket_statistics(300))
```

### 4) Urmărește limita de poziții deschise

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
                print(f"\n[ATENȚIE] Limita de poziții a fost atinsă")
                print(f"   Poziții deschise: {position_count}/{max_positions}")
                print(f"   Identificatori: {list(update.position_tickets)}")
                print(f"   [BLOCARE] Blochează deschiderea de poziții noi\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Poziții: {position_count}/{max_positions} "
                      f"(mai sunt disponibile {available} locuri)")

    except KeyboardInterrupt:
        print("\nOpresc monitorizarea limitei...")

    finally:
        await account.channel.close()

# Afișează o alertă când sunt deschise cel puțin cinci poziții
asyncio.run(position_count_limiter(5))
```

### 5) Înregistrează modificările într-un fișier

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
            logfile.write("Marcaj de timp,Eveniment,Identificator\n")

            async for update in account.on_positions_and_pending_orders_tickets(
                interval_ms=1000
            ):
                timestamp = datetime.now().isoformat()
                current_positions = set(update.position_tickets)
                current_orders = set(update.pending_order_tickets)

                # Înregistrează pozițiile noi
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Poziție deschisă: {ticket}")

                # Înregistrează pozițiile închise
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Poziție închisă: {ticket}")

                # Înregistrează ordinele noi
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordin creat: {ticket}")

                # Înregistrează ordinele eliminate
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordin eliminat: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nOpresc înregistrarea...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Afișează o vedere de ansamblu a pozițiilor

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
            # Șterge conținutul ecranului
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"MONITORIZAREA POZIȚIILOR")
            print("=" * 70)
            print(f"Timp de rulare:         {runtime}")
            print(f"Ora serverului:         {server_time}")
            print(f"Ultima actualizare:     {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPoziții deschise: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Identificatorul nr. {ticket}")
            else:
                print("  (lista este goală)")

            print(f"\nOrdine în așteptare: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Identificatorul nr. {ticket}")
            else:
                print("  (lista este goală)")

            print("\n" + "=" * 70)
            print("Apasă Ctrl+C pentru a opri")

    except KeyboardInterrupt:
        print("\n\nOpresc monitorizarea...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Vezi și

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) — citește identificatorii printr-un singur apel.
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) — citește detaliile pozițiilor printr-un singur apel.
* [OnTrade](./on_trade.md) — urmărește evenimentele detaliate de tranzacționare.
* [OnPositionProfit](./on_position_profit.md) — urmărește actualizările profitului pozițiilor.
