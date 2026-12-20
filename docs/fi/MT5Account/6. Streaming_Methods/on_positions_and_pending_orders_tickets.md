# Suoratoista positioiden ja odottavien toimeksiantojen ticketit

> **Pyyntö:** tilaa positioiden ja odottavien toimeksiantojen ticket-tunnusten säännölliset päivitykset.

**API-tiedot:**

* **Python API:** `MT5Account.on_positions_and_pending_orders_tickets(...)` (määritelty tiedostossa `package/MetaRpcMT5/mt5_account.py`)
* **gRPC-palvelu:** `mt5_term_api.SubscriptionService`
* **Proto-määritys:** `OnPositionsAndPendingOrdersTickets` (määritelty tiedostossa `mt5-term-api-subscriptions.proto`)

### RPC

* **Palvelu:** `mt5_term_api.SubscriptionService`
* **Menetelmä:** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Matalan tason asiakas (generoitu):** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 Vain olennainen

* **Mikä se on.** Säännöllinen stream ticket-tunnuksista avoimille positioille ja odottaville toimeksiannoille.
* **Miksi tarvitset sitä.** Positioiden/toimeksiantojen kevyt valvonta, muutosten havaitseminen ilman täysiä tietoja.
* **Säännölliset päivitykset.** Tilannekuva lähetetään määritetyin välein (esim. 1000 ms:n välein).

---

## 🎯 Tarkoitus

Käytä sitä:

* Valvoaksesi positioiden ja toimeksiantojen lukumäärän muutoksia
* Havaitaksesi, kun uusia positioita avataan (uusia ticketejä ilmestyy)
* Havaitaksesi, kun positioita suljetaan (ticketejä katoaa)
* Kevyenä vaihtoehtona `on_trade`-menetelmälle, kun tarvitset vain ticket-tunnukset
* Seurataksesi ticketin elinkaarta hakematta positioiden täysiä tietoja
* Rakentaaksesi tehokkaita muutostentunnistusjärjestelmiä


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
        Tilaa positioiden ja odottavien toimeksiantojen ticket-tunnusten päivitykset.

        Yields:
            OnPositionsAndPendingOrdersTicketsData: Tilannekuva ticketeistä.
        """
```

**Pyyntöviesti:**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Syöte

| Parametri            | Tyyppi                         | Kuvaus                                        |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Kyselyväli millisekunteina                    |
| `cancellation_event` | `Optional[asyncio.Event]`      | Tapahtuma suoratoiston peruuttamiseen (valinnainen) |

---

## ⬆️ Tuloste - Asynkroninen generaattori

Palauttaa asynkronisen generaattorin, joka tuottaa `OnPositionsAndPendingOrdersTicketsData`-objekteja.

**OnPositionsAndPendingOrdersTicketsData-kentät:**

| Kenttä                        | Tyyppi                        | Kuvaus                               |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Lista avoimien positioiden ticket-tunnuksista |
| `pending_order_tickets`       | `repeated uint64`             | Lista odottavien toimeksiantojen ticket-tunnuksista |
| `server_time`                 | `google.protobuf.Timestamp`   | Palvelimen aikaleima                 |
| `terminal_instance_guid_id`   | `str`                         | Terminaali-instanssin tunniste       |


---

## 📚 Opetusohjelma

Yksityiskohtaista rivi riviltä -selitystä esimerkkeineen varten katso:
**[OnPositionsAndPendingOrdersTickets - Näin se toimii](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Huomautukset ja vinkit

* **Automaattinen uudelleenyhdistäminen:** Kaikissa `MT5Account`-suoratoistomenetelmissä on sisäänrakennettu suojaus ohimeneviä gRPC-virheitä vastaan automaattisella uudelleenyhdistämisellä `execute_stream_with_reconnect`-funktion kautta.
* **Asynkroninen generaattori:** Menetelmä palauttaa asynkronisen generaattorin - käytä `async for` tietojen kuluttamiseen.
* **Säännölliset tilannekuvat:** Jokainen päivitys on täydellinen tilannekuva (ei inkrementaalisia muutoksia).
* **Kevyt:** Palauttaa vain ticket-tunnukset - käytä tätä, kun et tarvitse positioiden/toimeksiantojen täysiä tietoja.
* **Muutosten havaitseminen:** Vertaa ticket-listoja päivitysten välillä havaitaksesi uudet/suljetut positiot.
* **Kyselyväli:** Valitse väli tarpeidesi mukaan - lyhyempi = useampia päivityksiä.
* **Resurssitehokas:** Paljon kevyempi kuin `on_trade` tai `on_position_profit`.

---

## 🔗 Käyttöesimerkit

### 1) Valvo ticket-muutoksia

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
        # Kysele joka sekunti
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Havaitse uudet positiot
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NEW] Positiot: {new_positions}")

            # Havaitse suljetut positiot
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[CLOSED] Positiot: {closed_positions}")

            # Havaitse uudet odottavat toimeksiannot
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NEW] Toimeksiannot: {new_orders}")

            # Havaitse poistetut odottavat toimeksiannot
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[REMOVED] Toimeksiannot: {removed_orders}")

            # Näytä nykyinen tila
            print(f"[STATUS] Positiot: {len(current_positions)}, "
                  f"Toimeksiannot: {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Pysäytetään monitori...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Hälytä positioiden lukumäärän muutoksista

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

            # Hälytä muutoksista
            if current_count > prev_count:
                print(f"\n[ALERT] {current_count - prev_count} positio(ta) AVATTU")
                print(f"   Positioita yhteensä: {current_count}")
                print(f"   Ticketit: {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERT] {prev_count - current_count} positio(ta) SULJETTU")
                print(f"   Positioita jäljellä: {current_count}")
                print(f"   Ticketit: {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nPysäytetään hälytykset...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Seuraa positioiden/toimeksiantojen tilastoja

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

            # Päivitä maksimimäärät
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Laske avatut/suljetut
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Tulosta tilastot
        print("\n" + "=" * 60)
        print("TICKET-TILASTORAPORTTI")
        print("=" * 60)
        print(f"Kesto:             {duration_seconds} sekuntia")
        print(f"Päivityksiä vastaanotettu:  {stats['updates']}")
        print(f"Positioita enintään:   {stats['max_positions']}")
        print(f"Toimeksiantoja enintään: {stats['max_orders']}")
        print(f"Avattu yhteensä:    {stats['total_opened']}")
        print(f"Suljettu yhteensä:  {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Seuraa 5 minuutin ajan
asyncio.run(track_ticket_statistics(300))
```

### 4) Positioiden lukumäärän rajoitin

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
                print(f"\n[WARNING] Positioraja saavutettu!")
                print(f"   Nykyiset positiot: {position_count}/{max_positions}")
                print(f"   Ticketit: {list(update.position_tickets)}")
                print(f"   [BLOCK] Uudet positiot tulisi estää\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positiot: {position_count}/{max_positions} "
                      f"({available} paikkaa vapaana)")

    except KeyboardInterrupt:
        print("\nPysäytetään rajoitin...")

    finally:
        await account.channel.close()

# Hälytä, kun 5 tai useampi positio on avoinna
asyncio.run(position_count_limiter(5))
```

### 5) Ticket-muutosten loggeri tiedostoon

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

                # Lokita uudet positiot
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Positio avattu: {ticket}")

                # Lokita suljetut positiot
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Positio suljettu: {ticket}")

                # Lokita uudet toimeksiannot
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Toimeksianto luotu: {ticket}")

                # Lokita poistetut toimeksiannot
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Toimeksianto poistettu: {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nPysäytetään loggeri...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Kevyt positioiden valvontakojelauta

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
            # Tyhjennä näyttö
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"POSITIOIDEN VALVONTAKOJELAUTA")
            print("=" * 70)
            print(f"Ajoaika:     {runtime}")
            print(f"Palvelimen aika: {server_time}")
            print(f"Viimeisin päivitys: {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nAvoimia positioita: {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ei mitään)")

            print(f"\nOdottavia toimeksiantoja: {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (ei mitään)")

            print("\n" + "=" * 70)
            print("Pysäytä painamalla Ctrl+C")

    except KeyboardInterrupt:
        print("\n\nPysäytetään kojelauta...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Katso myös

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Hae ticketien tilannekuva (kertaluonteinen)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Hae positioiden täydet tiedot (kertaluonteinen)
* [OnTrade](./on_trade.md) - Suoratoista yksityiskohtaisia kaupankäyntitapahtumia
* [OnPositionProfit](./on_position_profit.md) - Suoratoista positioiden voittopäivityksiä
