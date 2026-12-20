# Diffuser les événements de trading

> **Requête :** s'abonner à tous les événements liés au trading : ordres, deals, positions.

**Informations sur l'API :**

* **API Python :** `MT5Account.on_trade(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.SubscriptionService`
* **Définition proto :** `OnTrade` (définie dans `mt5-term-api-subscriptions.proto`)

### RPC

* **Service :** `mt5_term_api.SubscriptionService`
* **Méthode :** `OnTrade(OnTradeRequest) -> stream OnTradeReply`
* **Client de bas niveau (généré) :** `SubscriptionServiceStub.OnTrade(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to all trade-related events: orders, deals, positions.

        Yields:
            OnTradeData: Trade event data.
        """
```

**Message de requête :**

```protobuf
message OnTradeRequest {
  // No parameters - subscribes to all trade events
}
```

## 💬 L'essentiel

* **Ce que c'est.** Flux en temps réel de toute l'activité de trading du compte.
* **Pourquoi en avez-vous besoin.** Surveiller les trades, détecter les changements de position, suivre l'exécution des ordres.
* **Piloté par événements.** Mises à jour déclenchées immédiatement lorsque des événements de trading se produisent.

---

## 🎯 Objectif

Utilisez-la pour :

* Surveiller toute l'activité de trading en temps réel
* Détecter l'ouverture ou la fermeture des positions
* Suivre le cycle de vie des ordres en attente
* Construire des systèmes de journalisation des événements de trading
* Implémenter des notifications de trading
* Synchroniser l'état local avec MT5


---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler le streaming (optionnel) |

---

## ⬆️ Sortie - Générateur asynchrone

Renvoie un générateur asynchrone qui produit des objets `OnTradeData`.

**Champs de OnTradeData :**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Type d'événement                     |
| `event_data`                  | `OnTradeEventData`        | Informations détaillées sur l'événement |
| `account_info`                | `OnEventAccountInfo`      | État actuel du compte                |
| `terminal_instance_guid_id`   | `str`                     | Identifiant de l'instance du terminal |

**Champs de OnTradeEventData (tous sont repeated/listes) :**

| Field                         | Type                              | Description                          |
| ----------------------------- | --------------------------------- | ------------------------------------ |
| `new_orders`                  | `repeated OnTradeOrderInfo`       | Nouveaux ordres en attente créés     |
| `disappeared_orders`          | `repeated OnTradeOrderInfo`       | Ordres en attente supprimés          |
| `state_changed_orders`        | `repeated OnTradeOrderStateChange`| Ordres avec changements d'état       |
| `new_positions`               | `repeated OnTradePositionInfo`    | Nouvelles positions ouvertes         |
| `disappeared_positions`       | `repeated OnTradePositionInfo`    | Positions fermées                    |
| `updated_positions`           | `repeated OnTradePositionUpdate`  | Positions modifiées                  |
| `new_history_orders`          | `repeated OnTradeHistoryOrderInfo`| Nouveaux ordres historiques          |
| `disappeared_history_orders`  | `repeated OnTradeHistoryOrderInfo`| Ordres historiques supprimés         |
| `updated_history_orders`      | `repeated OnTradeHistoryOrderUpdate`| Ordres historiques mis à jour      |
| `new_history_deals`           | `repeated OnTradeHistoryDealInfo` | Nouveaux deals dans l'historique     |
| `disappeared_history_deals`   | `repeated OnTradeHistoryDealInfo` | Deals supprimés de l'historique      |
| `updated_history_deals`       | `repeated OnTradeHistoryDealUpdate`| Deals mis à jour dans l'historique  |

**Structure et utilisation des ENUMs :**

```
OnTradeData
├── type (MT5_SUB_ENUM_EVENT_GROUP_TYPE) - Type de groupe d'événements
├── event_data (OnTradeEventData)
│   ├── new_positions (list[OnTradePositionInfo])
│   │   └── Utilise : SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── disappeared_positions (list[OnTradePositionInfo])
│   │   └── Utilise : SUB_ENUM_POSITION_TYPE, SUB_ENUM_POSITION_REASON
│   ├── new_orders (list[OnTradeOrderInfo])
│   │   └── Utilise : SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── disappeared_orders (list[OnTradeOrderInfo])
│   │   └── Utilise : SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_ORDER_REASON
│   ├── new_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Utilise : SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── disappeared_history_orders (list[OnTradeHistoryOrderInfo])
│   │   └── Utilise : SUB_ENUM_ORDER_TYPE, SUB_ENUM_ORDER_STATE,
│   │              SUB_ENUM_ORDER_TYPE_TIME, SUB_ENUM_ORDER_TYPE_FILLING,
│   │              SUB_ENUM_DEAL_REASON
│   ├── new_history_deals (list[OnTradeHistoryDealInfo])
│   │   └── Utilise : SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
│   └── disappeared_history_deals (list[OnTradeHistoryDealInfo])
│       └── Utilise : SUB_ENUM_DEAL_TYPE, SUB_ENUM_DEAL_ENTRY, SUB_ENUM_DEAL_REASON
├── account_info (OnEventAccountInfo)
└── terminal_instance_guid_id (str)
```

---

**Enum du type de groupe d'événements (MT5_SUB_ENUM_EVENT_GROUP_TYPE) :**

Utilisé dans le champ `OnTradeData.type` :

| Name           | Value | Description                          |
| -------------- | ----- | ------------------------------------ |
| `OrderProfit`  | 0     | Événement de profit d'ordre          |
| `OrderUpdate`  | 1     | Événement de mise à jour d'ordre      |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.OrderProfit   # = 0
```

---

**Enums utilisés dans les structures imbriquées :**

Les enums suivants sont utilisés par les types de messages imbriqués dans `OnTradeEventData` :

| Nested Structure              | Used in Fields                                    | Enums Used                                                                                                      |
| ----------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `OnTradePositionInfo`         | `new_positions`, `disappeared_positions`          | `SUB_ENUM_POSITION_TYPE`, `SUB_ENUM_POSITION_REASON`                                                           |
| `OnTradeOrderInfo`            | `new_orders`, `disappeared_orders`                | `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_ORDER_REASON` |
| `OnTradeHistoryOrderInfo`     | `new_history_orders`, `disappeared_history_orders`| `SUB_ENUM_ORDER_TYPE`, `SUB_ENUM_ORDER_STATE`, `SUB_ENUM_ORDER_TYPE_TIME`, `SUB_ENUM_ORDER_TYPE_FILLING`, `SUB_ENUM_DEAL_REASON`  |
| `OnTradeHistoryDealInfo`      | `new_history_deals`, `disappeared_history_deals`  | `SUB_ENUM_DEAL_TYPE`, `SUB_ENUM_DEAL_ENTRY`, `SUB_ENUM_DEAL_REASON`                                            |

**Enum du type de position (SUB_ENUM_POSITION_TYPE) :**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_POSITION_TYPE_BUY`    | 0     | Position d'achat                     |
| `SUB_POSITION_TYPE_SELL`   | 1     | Position de vente                    |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_TYPE_BUY   # = 0
```

**Enum de la raison de position (SUB_ENUM_POSITION_REASON) :**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position ouverte depuis le terminal de bureau|
| `SUB_POSITION_REASON_MOBILE`   | 1     | Position ouverte depuis l'application mobile |
| `SUB_POSITION_REASON_WEB`      | 2     | Position ouverte depuis le terminal web      |
| `SUB_POSITION_REASON_EXPERT`   | 3     | Position ouverte par un Expert Advisor       |
| `SUB_POSITION_REASON_SL`       | 4     | Position fermée par Stop Loss                |
| `SUB_POSITION_REASON_TP`       | 5     | Position fermée par Take Profit              |
| `SUB_POSITION_REASON_SO`       | 6     | Position fermée par Stop Out                 |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT  # = 0
```

**Enum du type d'ordre (SUB_ENUM_ORDER_TYPE) :**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_TYPE_BUY`              | 0     | Ordre d'achat au marché              |
| `SUB_ORDER_TYPE_SELL`             | 1     | Ordre de vente au marché             |
| `SUB_ORDER_TYPE_BUY_LIMIT`        | 2     | Ordre en attente Buy Limit           |
| `SUB_ORDER_TYPE_SELL_LIMIT`       | 3     | Ordre en attente Sell Limit          |
| `SUB_ORDER_TYPE_BUY_STOP`         | 4     | Ordre en attente Buy Stop            |
| `SUB_ORDER_TYPE_SELL_STOP`        | 5     | Ordre en attente Sell Stop           |
| `SUB_ORDER_TYPE_BUY_STOP_LIMIT`   | 6     | Ordre en attente Buy Stop Limit      |
| `SUB_ORDER_TYPE_SELL_STOP_LIMIT`  | 7     | Ordre en attente Sell Stop Limit     |
| `SUB_ORDER_TYPE_CLOSE_BY`         | 8     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TYPE_BUY   # = 0
```

**Enum de l'état de l'ordre (SUB_ENUM_ORDER_STATE) :**

| Name                              | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_STATE_STARTED`         | 0     | Ordre vérifié, mais pas encore accepté |
| `SUB_ORDER_STATE_PLACED`          | 1     | Ordre accepté                        |
| `SUB_ORDER_STATE_CANCELED`        | 2     | Ordre annulé par le client           |
| `SUB_ORDER_STATE_PARTIAL`         | 3     | Ordre partiellement exécuté          |
| `SUB_ORDER_STATE_FILLED`          | 4     | Ordre entièrement exécuté            |
| `SUB_ORDER_STATE_REJECTED`        | 5     | Ordre rejeté                         |
| `SUB_ORDER_STATE_EXPIRED`         | 6     | Ordre expiré                         |
| `SUB_ORDER_STATE_REQUEST_ADD`     | 7     | Ordre en cours d'enregistrement      |
| `SUB_ORDER_STATE_REQUEST_MODIFY`  | 8     | Ordre en cours de modification       |
| `SUB_ORDER_STATE_REQUEST_CANCEL`  | 9     | Ordre en cours de suppression        |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_STATE_STARTED   # = 0
```

**Enum du type de deal (SUB_ENUM_DEAL_TYPE) :**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                   | 0     | Deal d'achat                         |
| `SUB_DEAL_TYPE_SELL`                  | 1     | Deal de vente                        |
| `SUB_DEAL_TYPE_BALANCE`               | 2     | Opération de balance                 |
| `SUB_DEAL_TYPE_CREDIT`                | 3     | Opération de crédit                  |
| `SUB_DEAL_TYPE_CHARGE`                | 4     | Frais supplémentaire                 |
| `SUB_DEAL_TYPE_CORRECTION`            | 5     | Correction                           |
| `SUB_DEAL_TYPE_BONUS`                 | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`            | 7     | Commission                           |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum du type de durée de l'ordre (SUB_ENUM_ORDER_TYPE_TIME) :**

| Name                           | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `SUB_ORDER_TIME_GTC`           | 0     | Valide jusqu'à annulation            |
| `SUB_ORDER_TIME_DAY`           | 1     | Valide jusqu'à la fin de la journée de trading en cours |
| `SUB_ORDER_TIME_SPECIFIED`     | 2     | Valide jusqu'à la date spécifiée     |
| `SUB_ORDER_TIME_SPECIFIED_DAY` | 3     | Valide jusqu'au jour spécifié        |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_TIME_GTC   # = 0
```

**Enum du type d'exécution de l'ordre (SUB_ENUM_ORDER_TYPE_FILLING) :**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_FILLING_FOK`      | 0     | Fill or Kill                         |
| `SUB_ORDER_FILLING_IOC`      | 1     | Immediate or Cancel                  |
| `SUB_ORDER_FILLING_BOC`      | 2     | Book or Cancel                       |
| `SUB_ORDER_FILLING_RETURN`   | 3     | Return                               |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_FILLING_FOK   # = 0
```

**Enum de la raison de l'ordre (SUB_ENUM_ORDER_REASON) :**

| Name                         | Value | Description                          |
| ---------------------------- | ----- | ------------------------------------ |
| `SUB_ORDER_REASON_CLIENT`    | 0     | Ordre placé depuis le terminal de bureau |
| `SUB_ORDER_REASON_MOBILE`    | 2     | Ordre placé depuis l'application mobile  |
| `SUB_ORDER_REASON_WEB`       | 3     | Ordre placé depuis le terminal web       |
| `SUB_ORDER_REASON_EXPERT`    | 4     | Ordre placé par un Expert Advisor        |
| `SUB_ORDER_REASON_SL`        | 5     | Ordre déclenché par Stop Loss            |
| `SUB_ORDER_REASON_TP`        | 6     | Ordre déclenché par Take Profit          |
| `SUB_ORDER_REASON_SO`        | 7     | Ordre déclenché par Stop Out             |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_ORDER_REASON_CLIENT   # = 0
```

**Enum du type d'entrée du deal (SUB_ENUM_DEAL_ENTRY) :**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Entrée sur le marché                 |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Sortie du marché                     |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Inversion                            |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum de la raison du deal (SUB_ENUM_DEAL_REASON) :**

| Name                                 | Value | Description                          |
| ------------------------------------ | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`             | 0     | Deal depuis le terminal de bureau    |
| `SUB_DEAL_REASON_MOBILE`             | 1     | Deal depuis l'application mobile     |
| `SUB_DEAL_REASON_WEB`                | 2     | Deal depuis le terminal web          |
| `SUB_DEAL_REASON_EXPERT`             | 3     | Deal par un Expert Advisor           |
| `SUB_DEAL_REASON_SL`                 | 4     | Deal par Stop Loss                   |
| `SUB_DEAL_REASON_TP`                 | 5     | Deal par Take Profit                 |
| `SUB_DEAL_REASON_SO`                 | 6     | Deal par Stop Out                    |
| `SUB_DEAL_REASON_ROLLOVER`           | 7     | Deal par rollover                    |
| `SUB_DEAL_REASON_VMARGIN`            | 8     | Deal par variation margin            |
| `SUB_DEAL_REASON_SPLIT`              | 9     | Deal par split                       |
| `SUB_DEAL_REASON_CORPORATE_ACTION`   | 10    | Deal par opération sur titres        |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
```

---


## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OnTrade - Comment ça marche](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes de streaming `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_stream_with_reconnect`.
* **Générateur asynchrone :** la méthode retourne un générateur asynchrone - utilisez `async for` pour consommer les données.
* **Aucun paramètre :** ce flux s'abonne automatiquement à TOUS les événements de trading.
* **Complet :** suit les ordres, les positions et les deals (actifs et historiques).
* **Piloté par événements :** les mises à jour arrivent immédiatement lorsque les événements se produisent (pas périodiquement).
* **Plusieurs listes :** chaque mise à jour peut contenir simultanément plusieurs types d'événements.
* **Gestion des ressources :** annulez toujours les flux une fois terminé pour libérer les ressources.

---

## 🔗 Exemples d'utilisation

### 1) Surveiller tous les événements de trading

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # New positions
            if event.new_positions:
                for pos in event.new_positions:
                    print(f"[NOUVELLE POSITION] #{pos.index}")

            # Closed positions
            if event.disappeared_positions:
                for pos in event.disappeared_positions:
                    print(f"[POSITION FERMÉE] #{pos.index}")

            # Updated positions
            if event.updated_positions:
                for pos in event.updated_positions:
                    print(f"[POSITION MISE À JOUR] #{pos.index}")

            # New pending orders
            if event.new_orders:
                for order in event.new_orders:
                    print(f"[NOUVEL ORDRE] #{order.index}")

            # Removed pending orders
            if event.disappeared_orders:
                for order in event.disappeared_orders:
                    print(f"[ORDRE SUPPRIMÉ] #{order.index}")

            # Account info
            if trade_data.account_info:
                acc = trade_data.account_info
                print(f"[COMPTE] Solde : ${acc.balance:.2f}, "
                      f"Equity : ${acc.equity:.2f}\n")

    except KeyboardInterrupt:
        print("Arrêt de la surveillance des trades...")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

### 2) Journalisation des événements de trading

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            # Log new positions
            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NEW_POSITION | Index : {pos.index}")

            # Log closed positions
            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] CLOSED_POSITION | Index : {pos.index}")

            # Log updated positions
            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] UPDATED_POSITION | Index : {pos.index}")

            # Log new pending orders
            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NEW_ORDER | Index : {order.index}")

            # Log order state changes
            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] ORDER_STATE_CHANGE | Index : {order.index}")

            # Log new deals
            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NEW_DEAL | Index : {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Total d'événements enregistrés : {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nArrêt du journal. Total d'événements : {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

### 3) Suivi de l'ouverture/fermeture des positions

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_position_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    active_positions = set()
    total_opened = 0
    total_closed = 0

    try:
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Track new positions
            for pos in event.new_positions:
                active_positions.add(pos.index)
                total_opened += 1
                print(f"[OUVERTE] Position #{pos.index}")
                print(f"   Actives : {len(active_positions)}, "
                      f"Total ouvertes : {total_opened}")

            # Track closed positions
            for pos in event.disappeared_positions:
                if pos.index in active_positions:
                    active_positions.remove(pos.index)
                total_closed += 1
                print(f"[FERMÉE] Position #{pos.index}")
                print(f"   Actives : {len(active_positions)}, "
                      f"Total fermées : {total_closed}")

            # Show current state
            if event.new_positions or event.disappeared_positions:
                print(f"\n[STATS] État actuel :")
                print(f"   Positions actives : {len(active_positions)}")
                print(f"   Total ouvertes : {total_opened}")
                print(f"   Total fermées : {total_closed}")
                print(f"   Taux de réussite : "
                      f"{(total_closed / total_opened * 100) if total_opened > 0 else 0:.1f}%\n")

    except KeyboardInterrupt:
        print("\nArrêt du suivi...")

    finally:
        await account.channel.close()

asyncio.run(track_position_lifecycle())
```

### 4) Notifications de trading en temps réel

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def trade_notifications():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Notify on new positions
            if event.new_positions:
                count = len(event.new_positions)
                print(f"\n[NOTIFICATION] {count} nouvelle(s) position(s) ouverte(s)")

                if trade_data.account_info:
                    print(f"   Solde actuel : ${trade_data.account_info.balance:.2f}")
                    print(f"   Equity actuelle : ${trade_data.account_info.equity:.2f}")

            # Notify on closed positions
            if event.disappeared_positions:
                count = len(event.disappeared_positions)
                print(f"\n[NOTIFICATION] {count} position(s) fermée(s)")

                if trade_data.account_info:
                    print(f"   Solde actuel : ${trade_data.account_info.balance:.2f}")
                    print(f"   Profit total : ${trade_data.account_info.profit:.2f}")

            # Notify on pending orders
            if event.new_orders:
                count = len(event.new_orders)
                print(f"\n[NOTIFICATION] {count} ordre(s) en attente créé(s)")

            # Notify on order execution
            if event.disappeared_orders:
                count = len(event.disappeared_orders)
                print(f"\n[NOTIFICATION] {count} ordre(s) en attente exécuté(s)/annulé(s)")

    except KeyboardInterrupt:
        print("\nArrêt des notifications...")

    finally:
        await account.channel.close()

asyncio.run(trade_notifications())
```

### 5) Collecteur de statistiques de trading

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def collect_trade_statistics(duration_seconds=300):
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
        'positions_opened': 0,
        'positions_closed': 0,
        'positions_modified': 0,
        'orders_created': 0,
        'orders_removed': 0,
        'deals_executed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            event = trade_data.event_data

            stats['positions_opened'] += len(event.new_positions)
            stats['positions_closed'] += len(event.disappeared_positions)
            stats['positions_modified'] += len(event.updated_positions)
            stats['orders_created'] += len(event.new_orders)
            stats['orders_removed'] += len(event.disappeared_orders)
            stats['deals_executed'] += len(event.new_history_deals)

        await stop_task

        # Print final statistics
        print("\n" + "=" * 60)
        print("RAPPORT DE STATISTIQUES DE TRADING")
        print("=" * 60)
        print(f"Positions ouvertes :   {stats['positions_opened']:>6,}")
        print(f"Positions fermées :    {stats['positions_closed']:>6,}")
        print(f"Positions modifiées :  {stats['positions_modified']:>6,}")
        print(f"Ordres créés :         {stats['orders_created']:>6,}")
        print(f"Ordres supprimés :     {stats['orders_removed']:>6,}")
        print(f"Deals exécutés :       {stats['deals_executed']:>6,}")
        print("=" * 60)

    finally:
        await account.channel.close()

# Collect statistics for 5 minutes
asyncio.run(collect_trade_statistics(300))
```

### 6) Synchroniseur de trades en temps réel

```python
import asyncio
from MetaRpcMT5 import MT5Account

class TradeSynchronizer:
    def __init__(self):
        self.positions = {}  # index -> position data
        self.orders = {}     # index -> order data

    async def sync_trades(self, account):
        """Synchronize local state with MT5 account"""
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            # Sync positions
            for pos in event.new_positions:
                self.positions[pos.index] = pos
                print(f"[SYNC] Position #{pos.index} ajoutée")

            for pos in event.disappeared_positions:
                if pos.index in self.positions:
                    del self.positions[pos.index]
                    print(f"[SYNC] Position #{pos.index} supprimée")

            for pos in event.updated_positions:
                if pos.index in self.positions:
                    # Update position data
                    print(f"[SYNC] Position #{pos.index} mise à jour")

            # Sync orders
            for order in event.new_orders:
                self.orders[order.index] = order
                print(f"[SYNC] Ordre #{order.index} ajouté")

            for order in event.disappeared_orders:
                if order.index in self.orders:
                    del self.orders[order.index]
                    print(f"[SYNC] Ordre #{order.index} supprimé")

            # Show current state
            print(f"\n[ÉTAT] État local : {len(self.positions)} positions, "
                  f"{len(self.orders)} ordres\n")

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    synchronizer = TradeSynchronizer()

    try:
        await synchronizer.sync_trades(account)
    except KeyboardInterrupt:
        print("\nArrêt du synchroniseur...")
    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Voir aussi

* [OnTradeTransaction](./on_trade_transaction.md) - Événements de transaction plus détaillés
* [OnPositionProfit](./on_position_profit.md) - Diffuser les mises à jour de profit des positions
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtenir un instantané des positions actuelles
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Obtenir les ordres historiques
