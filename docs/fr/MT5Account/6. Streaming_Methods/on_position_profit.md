# Diffuser le profit/perte des positions en temps réel

> **Requête :** s'abonner aux mises à jour du profit/perte en temps réel pour les positions ouvertes.

**Informations sur l'API :**

* **API Python :** `MT5Account.on_position_profit(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.SubscriptionService`
* **Définition proto :** `OnPositionProfit` (définie dans `mt5-term-api-subscriptions.proto`)

### RPC

* **Service :** `mt5_term_api.SubscriptionService`
* **Méthode :** `OnPositionProfit(OnPositionProfitRequest) -> stream OnPositionProfitReply`
* **Client de bas niveau (généré) :** `SubscriptionServiceStub.OnPositionProfit(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Flux périodique des mises à jour du profit/perte des positions.
* **Pourquoi en avez-vous besoin.** Surveiller le P&L, implémenter une logique de stop-loss, suivre la performance du compte.
* **Mises à jour périodiques.** Mises à jour envoyées aux intervalles spécifiés (p. ex. toutes les 500 ms).

---

## 🎯 Objectif

Utilisez-la pour :

* Surveiller le profit/perte en temps réel des positions ouvertes
* Implémenter une logique dynamique de stop-loss et de take-profit
* Suivre la performance du compte en temps réel
* Configurer des alertes de profit/perte
* Construire des tableaux de bord P&L en temps réel
* Détecter immédiatement les changements de position

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OnPositionProfit - Comment ça marche](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)**

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_position_profit(
        self,
        interval_ms: int,
        ignore_empty: bool = True,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time profit updates for open positions.

        Yields:
            OnPositionProfitData: Profit update data.
        """
```

**Message de requête :**

```protobuf
message OnPositionProfitRequest {
  int32 timer_period_milliseconds = 1;  // Polling interval in milliseconds
  bool ignore_empty_data = 2;           // Skip frames with no changes (default: true)
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `interval_ms`        | `int`                          | Intervalle en millisecondes pour interroger le serveur |
| `ignore_empty`       | `bool`                         | Ignorer les frames sans changement (défaut : True) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler le streaming (optionnel) |

---

## ⬆️ Sortie - Générateur asynchrone

Renvoie un générateur asynchrone qui produit des objets `OnPositionProfitData`.

**Champs de OnPositionProfitData :**

| Field                         | Type                                   | Description                          |
| ----------------------------- | -------------------------------------- | ------------------------------------ |
| `type`                        | `int`                                  | Type de mise à jour                  |
| `new_positions`               | `repeated OnPositionProfitPositionInfo`| Positions nouvellement ouvertes      |
| `updated_positions`           | `repeated OnPositionProfitPositionInfo`| Positions avec changement de profit  |
| `deleted_positions`           | `repeated OnPositionProfitPositionInfo`| Positions fermées                    |
| `account_info`                | `OnEventAccountInfo`                   | Informations actuelles du compte     |
| `terminal_instance_guid_id`   | `str`                                  | Identifiant de l'instance du terminal |

**Champs de OnPositionProfitPositionInfo :**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `index`           | `int32`  | Index de la position dans la liste       |
| `ticket`          | `uint64` | Numéro de ticket de la position          |
| `profit`          | `double` | Profit/perte actuel                      |
| `position_symbol` | `string` | Symbole de trading                       |

**Champs de OnEventAccountInfo :**

| Field             | Type     | Description                              |
| ----------------- | -------- | ---------------------------------------- |
| `balance`         | `double` | Balance du compte                        |
| `equity`          | `double` | Equity du compte                         |
| `profit`          | `double` | Profit total                             |
| `margin`          | `double` | Marge utilisée                           |
| `margin_free`     | `double` | Marge libre                              |

**Enum de type de position (SUB_ENUM_POSITION_TYPE) :**

| Name                      | Value | Description                          |
| ------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`   | 0     | Position d'achat (long)              |
| `SUB_POSITION_TYPE_SELL`  | 1     | Position de vente (short)            |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2

# Access enum values
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
subscriptions_pb2.SUB_POSITION_TYPE_SELL  # = 1
```

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes de streaming `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_stream_with_reconnect`.
* **Générateur asynchrone :** la méthode retourne un générateur asynchrone - utilisez `async for` pour consommer les données.
* **Intervalle d'interrogation :** choisissez l'intervalle selon vos besoins - des intervalles plus courts = mises à jour plus fréquentes mais charge plus élevée.
* **Ignorer les vides :** définissez `ignore_empty=True` pour ignorer les mises à jour lorsque rien n'a changé (recommandé).
* **Trois listes :** chaque mise à jour contient `new_positions`, `updated_positions` et `deleted_positions`.
* **Informations du compte :** chaque mise à jour inclut la balance, l'equity et la marge actuelles du compte.
* **Gestion des ressources :** annulez toujours les flux une fois terminé pour libérer les ressources.

---

## 🔗 Exemples d'utilisation

### 1) Surveiller le P&L de toutes les positions

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_positions_pnl():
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
        # Poll every 500ms, skip empty updates
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # New positions
            if update.new_positions:
                for pos in update.new_positions:
                    print(f"[NOUVELLE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Updated positions (profit changed)
            if update.updated_positions:
                for pos in update.updated_positions:
                    print(f"[MISE À JOUR] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L={pos.profit:.2f}")

            # Closed positions
            if update.deleted_positions:
                for pos in update.deleted_positions:
                    print(f"[FERMÉE] Position #{pos.ticket} ({pos.position_symbol}): "
                          f"P&L final={pos.profit:.2f}")

            # Account summary
            if update.account_info:
                acc = update.account_info
                print(f"[COMPTE] Solde={acc.balance:.2f}, "
                      f"Equity={acc.equity:.2f}, Profit={acc.profit:.2f}\n")

    except KeyboardInterrupt:
        print("Arrêt du flux...")

    finally:
        await account.channel.close()

asyncio.run(monitor_positions_pnl())
```

### 2) Tableau de bord du P&L total en temps réel

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def realtime_pnl_dashboard():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Track all positions
    positions = {}  # ticket -> (symbol, profit)

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            # Add new positions
            for pos in update.new_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Update existing positions
            for pos in update.updated_positions:
                positions[pos.ticket] = (pos.position_symbol, pos.profit)

            # Remove closed positions
            for pos in update.deleted_positions:
                if pos.ticket in positions:
                    del positions[pos.ticket]

            # Calculate total P&L
            total_profit = sum(profit for _, profit in positions.values())

            # Display dashboard
            print("\033[2J\033[H")  # Clear screen
            print("=" * 60)
            print(f"TABLEAU DE BORD P&L EN TEMPS RÉEL")
            print("=" * 60)

            if update.account_info:
                acc = update.account_info
                print(f"Solde:    ${acc.balance:,.2f}")
                print(f"Equity:   ${acc.equity:,.2f}")
                print(f"Marge:    ${acc.margin:,.2f}")
                print(f"Libre:    ${acc.free_margin:,.2f}")
                print(f"Profit:   ${acc.profit:,.2f}")
                print("-" * 60)

            print(f"\nPositions ouvertes : {len(positions)}")
            print(f"P&L total : ${total_profit:,.2f}\n")

            # Show individual positions
            for ticket, (symbol, profit) in sorted(positions.items()):
                status = "[+]" if profit >= 0 else "[-]"
                print(f"{status} #{ticket} {symbol:8s} ${profit:>10,.2f}")

    except KeyboardInterrupt:
        print("\nArrêt du tableau de bord...")

    finally:
        await account.channel.close()

asyncio.run(realtime_pnl_dashboard())
```

### 3) Take-profit automatique sur objectif de profit

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def auto_take_profit(target_profit: float = 100.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Check updated positions for profit target
            for pos in update.updated_positions:
                if pos.profit >= target_profit:
                    print(f"\n[OBJECTIF] Profit atteint pour #{pos.ticket} : "
                          f"${pos.profit:.2f}")

                    # Close position
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,  # Close all
                        deviation=20,
                        comment="Auto TP"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:  # Success
                        print(f"[SUCCÈS] Position #{pos.ticket} fermée")
                    else:
                        print(f"[ÉCHEC] Impossible de fermer #{pos.ticket} : "
                              f"{result.error.description}")

    except KeyboardInterrupt:
        print("\nArrêt du Take Profit automatique...")

    finally:
        await account.channel.close()

# Close positions when they reach $100 profit
asyncio.run(auto_take_profit(100.0))
```

### 4) Protection par limite de perte

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_pb2 as trading_pb2

async def loss_limit_protection(max_loss: float = -50.0):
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            # Check for excessive losses
            for pos in update.updated_positions:
                if pos.profit <= max_loss:
                    print(f"\n[AVERTISSEMENT] Limite de perte dépassée pour #{pos.ticket} : "
                          f"${pos.profit:.2f}")

                    # Emergency close
                    close_req = trading_pb2.OrderCloseRequest(
                        ticket=pos.ticket,
                        volume=0,
                        deviation=50,  # Allow higher slippage for emergency
                        comment="Emergency stop"
                    )

                    result = await account.order_close(close_req)

                    if result.error.error_type == 0:
                        print(f"[URGENCE] Position #{pos.ticket} fermée")
                    else:
                        print(f"[ÉCHEC] Impossible de fermer : {result.error.description}")

    except KeyboardInterrupt:
        print("\nArrêt de la protection contre les pertes...")

    finally:
        await account.channel.close()

# Close positions when they lose more than $50
asyncio.run(loss_limit_protection(-50.0))
```

### 5) Suivi des statistiques P&L

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def track_pnl_stats(duration_seconds: int = 300):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Statistics storage
    stats = {}  # ticket -> {max_profit, max_loss, updates_count, symbol}

    prev_positions = set()
    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            current_positions = set(update.position_tickets)
            stats['updates'] += 1

            # Add new positions
            for pos in update.new_positions:
                stats[pos.ticket] = {
                    'symbol': pos.position_symbol,
                    'max_profit': pos.profit,
                    'max_loss': pos.profit,
                    'updates': 1,
                    'current': pos.profit
                }

            # Update statistics
            for pos in update.updated_positions:
                if pos.ticket in stats:
                    s = stats[pos.ticket]
                    s['max_profit'] = max(s['max_profit'], pos.profit)
                    s['max_loss'] = min(s['max_loss'], pos.profit)
                    s['updates'] += 1
                    s['current'] = pos.profit

            # Mark deleted positions
            for pos in update.deleted_positions:
                if pos.ticket in stats:
                    stats[pos.ticket]['closed'] = True
                    stats[pos.ticket]['final_profit'] = pos.profit

        await stop_task

        # Print statistics
        print("\n" + "=" * 70)
        print("RAPPORT DE STATISTIQUES P&L")
        print("=" * 70)

        for ticket, s in stats.items():
            status = "CLOSED" if s.get('closed') else "OPEN"
            print(f"\nPosition #{ticket} ({s['symbol']}) - {status}")
            print(f"  Profit max :    ${s['max_profit']:>10,.2f}")
            print(f"  Perte max :     ${s['max_loss']:>10,.2f}")
            print(f"  Mises à jour :  {s['updates']:>10,}")
            if s.get('closed'):
                print(f"  P&L final :     ${s['final_profit']:>10,.2f}")
            else:
                print(f"  P&L actuel :    ${s['current']:>10,.2f}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Track statistics for 5 minutes
asyncio.run(track_pnl_stats(300))
```

### 6) Alerte sur le profit total du compte

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def total_profit_alert(target: float = 500.0):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    alerted = False

    try:
        async for update in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True
        ):
            if update.account_info:
                total_profit = update.account_info.profit

                # Check if target reached
                if total_profit >= target and not alerted:
                    print(f"\n[OBJECTIF ATTEINT]")
                    print(f"Profit total du compte : ${total_profit:.2f}")
                    print(f"Solde : ${update.account_info.balance:.2f}")
                    print(f"Equity : ${update.account_info.equity:.2f}")
                    alerted = True
                    break

                # Show progress
                progress = (total_profit / target) * 100
                print(f"\rProfit : ${total_profit:>8.2f} "
                      f"({progress:>5.1f}% de l'objectif)", end="")

    except KeyboardInterrupt:
        print("\nArrêt de l'alerte...")

    finally:
        await account.channel.close()

# Alert when total profit reaches $500
asyncio.run(total_profit_alert(500.0))
```

---

## 📚 Voir aussi

* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtenir les détails complets des positions (instantané)
* [OrderClose](../5.%20Trading_Operations/order_close.md) - Fermer des positions
* [OnSymbolTick](./on_symbol_tick.md) - Diffuser les mises à jour de prix
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obtenir les informations du compte (instantané)
