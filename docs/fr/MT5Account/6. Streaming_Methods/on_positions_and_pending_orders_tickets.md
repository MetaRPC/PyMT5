# Diffuser les tickets des positions et ordres en attente

> **Requête :** s'abonner aux mises à jour périodiques des identifiants de tickets des positions et des ordres en attente.

**Informations sur l'API :**

* **API Python :** `MT5Account.on_positions_and_pending_orders_tickets(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.SubscriptionService`
* **Définition proto :** `OnPositionsAndPendingOrdersTickets` (définie dans `mt5-term-api-subscriptions.proto`)

### RPC

* **Service :** `mt5_term_api.SubscriptionService`
* **Méthode :** `OnPositionsAndPendingOrdersTickets(OnPositionsAndPendingOrdersTicketsRequest) -> stream OnPositionsAndPendingOrdersTicketsReply`
* **Client de bas niveau (généré) :** `SubscriptionServiceStub.OnPositionsAndPendingOrdersTickets(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Flux périodique des identifiants de tickets pour les positions ouvertes et les ordres en attente.
* **Pourquoi en avez-vous besoin.** Surveillance légère des positions/ordres, détecter les changements sans les données complètes.
* **Mises à jour périodiques.** Instantané envoyé aux intervalles spécifiés (p. ex. toutes les 1000 ms).

---

## 🎯 Objectif

Utilisez-la pour :

* Surveiller les changements du nombre de positions et d'ordres
* Détecter l'ouverture de nouvelles positions (apparition de nouveaux tickets)
* Détecter la fermeture de positions (disparition de tickets)
* Alternative légère à `on_trade` lorsque vous n'avez besoin que des identifiants de tickets
* Suivre le cycle de vie des tickets sans récupérer les données complètes des positions
* Construire des systèmes efficaces de détection de changements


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

**Message de requête :**

```protobuf
message OnPositionsAndPendingOrdersTicketsRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervalle d'interrogation en millisecondes   |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler le streaming (optionnel) |

---

## ⬆️ Sortie - Générateur asynchrone

Renvoie un générateur asynchrone qui produit des objets `OnPositionsAndPendingOrdersTicketsData`.

**Champs de OnPositionsAndPendingOrdersTicketsData :**

| Field                         | Type                          | Description                          |
| ----------------------------- | ----------------------------- | ------------------------------------ |
| `position_tickets`            | `repeated uint64`             | Liste des identifiants de tickets des positions ouvertes |
| `pending_order_tickets`       | `repeated uint64`             | Liste des identifiants de tickets des ordres en attente  |
| `server_time`                 | `google.protobuf.Timestamp`   | Horodatage du serveur                |
| `terminal_instance_guid_id`   | `str`                         | Identifiant de l'instance du terminal |


---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OnPositionsAndPendingOrdersTickets - Comment ça marche](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes de streaming `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_stream_with_reconnect`.
* **Générateur asynchrone :** la méthode retourne un générateur asynchrone - utilisez `async for` pour consommer les données.
* **Instantanés périodiques :** chaque mise à jour est un instantané complet (pas des changements incrémentaux).
* **Léger :** ne retourne que les identifiants de tickets - à utiliser lorsque vous n'avez pas besoin des données complètes des positions/ordres.
* **Détection de changements :** comparez les listes de tickets entre les mises à jour pour détecter les positions nouvelles/fermées.
* **Intervalle d'interrogation :** choisissez l'intervalle selon vos besoins - plus court = mises à jour plus fréquentes.
* **Économe en ressources :** bien plus léger que `on_trade` ou `on_position_profit`.

---

## 🔗 Exemples d'utilisation

### 1) Surveiller les changements de tickets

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
        # Poll every second
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            # Detect new positions
            new_positions = current_positions - prev_positions
            if new_positions:
                print(f"[NOUVEAU] Positions : {new_positions}")

            # Detect closed positions
            closed_positions = prev_positions - current_positions
            if closed_positions:
                print(f"[FERMÉ] Positions : {closed_positions}")

            # Detect new pending orders
            new_orders = current_orders - prev_orders
            if new_orders:
                print(f"[NOUVEAU] Ordres : {new_orders}")

            # Detect removed pending orders
            removed_orders = prev_orders - current_orders
            if removed_orders:
                print(f"[SUPPRIMÉ] Ordres : {removed_orders}")

            # Show current state
            print(f"[ÉTAT] Positions : {len(current_positions)}, "
                  f"Ordres : {len(current_orders)}\n")

            prev_positions = current_positions
            prev_orders = current_orders

    except KeyboardInterrupt:
        print("Arrêt de la surveillance...")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

### 2) Alerte sur les changements du nombre de positions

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

            # Alert on changes
            if current_count > prev_count:
                print(f"\n[ALERTE] {current_count - prev_count} position(s) OUVERTE(S)")
                print(f"   Total positions : {current_count}")
                print(f"   Tickets : {list(update.position_tickets)}")

            elif current_count < prev_count:
                print(f"\n[ALERTE] {prev_count - current_count} position(s) FERMÉE(S)")
                print(f"   Positions restantes : {current_count}")
                print(f"   Tickets : {list(update.position_tickets)}")

            prev_count = current_count

    except KeyboardInterrupt:
        print("\nArrêt des alertes...")

    finally:
        await account.channel.close()

asyncio.run(alert_on_position_changes())
```

### 3) Suivre les statistiques de positions/ordres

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

            # Update max counts
            stats['max_positions'] = max(stats['max_positions'], len(current_positions))
            stats['max_orders'] = max(stats['max_orders'], len(update.pending_order_tickets))

            # Count opened/closed
            stats['total_opened'] += len(current_positions - prev_positions)
            stats['total_closed'] += len(prev_positions - current_positions)

            prev_positions = current_positions

        await stop_task

        # Print statistics
        print("\n" + "=" * 60)
        print("RAPPORT DE STATISTIQUES DES TICKETS")
        print("=" * 60)
        print(f"Durée :             {duration_seconds} secondes")
        print(f"Mises à jour reçues : {stats['updates']}")
        print(f"Positions max :     {stats['max_positions']}")
        print(f"Ordres max :        {stats['max_orders']}")
        print(f"Total ouverts :     {stats['total_opened']}")
        print(f"Total fermés :      {stats['total_closed']}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Track for 5 minutes
asyncio.run(track_ticket_statistics(300))
```

### 4) Limiteur du nombre de positions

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
                print(f"\n[AVERTISSEMENT] Limite de positions atteinte !")
                print(f"   Positions actuelles : {position_count}/{max_positions}")
                print(f"   Tickets : {list(update.position_tickets)}")
                print(f"   [BLOCAGE] Les nouvelles positions devraient être bloquées\n")
            else:
                available = max_positions - position_count
                print(f"[OK] Positions : {position_count}/{max_positions} "
                      f"({available} emplacements disponibles)")

    except KeyboardInterrupt:
        print("\nArrêt du limiteur...")

    finally:
        await account.channel.close()

# Alert when 5 or more positions are open
asyncio.run(position_count_limiter(5))
```

### 5) Journalisation des changements de tickets dans un fichier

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

                # Log new positions
                for ticket in current_positions - prev_positions:
                    logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position ouverte : {ticket}")

                # Log closed positions
                for ticket in prev_positions - current_positions:
                    logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Position fermée : {ticket}")

                # Log new orders
                for ticket in current_orders - prev_orders:
                    logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordre créé : {ticket}")

                # Log removed orders
                for ticket in prev_orders - current_orders:
                    logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                    logfile.flush()
                    print(f"[{timestamp}] Ordre supprimé : {ticket}")

                prev_positions = current_positions
                prev_orders = current_orders

    except KeyboardInterrupt:
        print("\nArrêt du journal...")

    finally:
        await account.channel.close()

asyncio.run(log_ticket_changes())
```

### 6) Tableau de bord léger de surveillance des positions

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
            # Clear screen
            print("\033[2J\033[H")

            runtime = datetime.now() - start_time
            server_time = datetime.fromtimestamp(update.server_time.seconds)

            print("=" * 70)
            print(f"TABLEAU DE BORD DE SURVEILLANCE DES POSITIONS")
            print("=" * 70)
            print(f"Temps d'exécution : {runtime}")
            print(f"Heure du serveur : {server_time}")
            print(f"Dernière mise à jour : {datetime.now().strftime('%H:%M:%S')}")
            print("-" * 70)

            print(f"\nPositions ouvertes : {len(update.position_tickets)}")
            if update.position_tickets:
                for i, ticket in enumerate(update.position_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (aucune)")

            print(f"\nOrdres en attente : {len(update.pending_order_tickets)}")
            if update.pending_order_tickets:
                for i, ticket in enumerate(update.pending_order_tickets, 1):
                    print(f"  {i}. Ticket #{ticket}")
            else:
                print("  (aucun)")

            print("\n" + "=" * 70)
            print("Appuyez sur Ctrl+C pour arrêter")

    except KeyboardInterrupt:
        print("\n\nArrêt du tableau de bord...")

    finally:
        await account.channel.close()

asyncio.run(position_dashboard())
```

---

## 📚 Voir aussi

* [OpenedOrdersTickets](../3.%20Positions_Orders/opened_orders_tickets.md) - Obtenir un instantané des tickets (ponctuel)
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtenir les données complètes des positions (ponctuel)
* [OnTrade](./on_trade.md) - Diffuser les événements de trading détaillés
* [OnPositionProfit](./on_position_profit.md) - Diffuser les mises à jour de profit des positions
