# Diffuser les événements de transaction de trading

> **Requête :** s'abonner aux événements de transaction de trading en temps réel (piste d'audit détaillée).

**Informations sur l'API :**

* **API Python :** `MT5Account.on_trade_transaction(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.SubscriptionService`
* **Définition proto :** `OnTradeTransaction` (définie dans `mt5-term-api-subscriptions.proto`)

### RPC

* **Service :** `mt5_term_api.SubscriptionService`
* **Méthode :** `OnTradeTransaction(OnTradeTransactionRequest) -> stream OnTradeTransactionReply`
* **Client de bas niveau (généré) :** `SubscriptionServiceStub.OnTradeTransaction(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_trade_transaction(
        self,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time trade transaction events.

        Yields:
            OnTradeTransactionData: Trade transaction data.
        """
```

**Message de requête :**

```protobuf
message OnTradeTransactionRequest {
  // No parameters - subscribes to all trade transactions
}
```

## 💬 L'essentiel

* **Ce que c'est.** Flux en temps réel des événements de transaction de trading détaillés (le plus complet).
* **Pourquoi en avez-vous besoin.** Piste d'audit complète, journalisation détaillée des transactions, vérification des trades.
* **Piloté par événements.** Mises à jour déclenchées immédiatement à chaque événement de transaction.

---

## 🎯 Objectif

Utilisez-la pour :

* Construire des journaux d'audit de trading complets
* Suivre en détail le cycle de vie des transactions
* Surveiller en détail les changements d'état des ordres
* Vérifier l'exécution des trades
* Déboguer les opérations de trading
* Implémenter une logique basée sur les transactions
* Créer des journaux de trading détaillés

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler le streaming (optionnel) |

---

## ⬆️ Sortie - Générateur asynchrone

Renvoie un générateur asynchrone qui produit des objets `OnTradeTransactionData`.

**Champs de OnTradeTransactionData :**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `type`                        | `int`                     | Type de transaction                  |
| `trade_transaction`           | `MqlTradeTransaction`     | Informations détaillées sur la transaction |
| `trade_request`               | `MqlTradeRequest`         | Requête de trade d'origine           |
| `trade_result`                | `MqlTradeResult`          | Résultat de l'exécution du trade     |
| `account_info`                | `OnEventAccountInfo`      | État actuel du compte                |
| `terminal_instance_guid_id`   | `str`                     | Identifiant de l'instance du terminal |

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
subscriptions_pb2.SUB_ORDER_STATE_FILLED   # = 4
```

**Enum du type de deal (SUB_ENUM_DEAL_TYPE) :**

| Name                                      | Value | Description                          |
| ----------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_TYPE_BUY`                       | 0     | Deal d'achat                         |
| `SUB_DEAL_TYPE_SELL`                      | 1     | Deal de vente                        |
| `SUB_DEAL_TYPE_BALANCE`                   | 2     | Opération de balance                 |
| `SUB_DEAL_TYPE_CREDIT`                    | 3     | Opération de crédit                  |
| `SUB_DEAL_TYPE_CHARGE`                    | 4     | Frais supplémentaire                 |
| `SUB_DEAL_TYPE_CORRECTION`                | 5     | Correction                           |
| `SUB_DEAL_TYPE_BONUS`                     | 6     | Bonus                                |
| `SUB_DEAL_TYPE_COMMISSION`                | 7     | Commission                           |
| `SUB_DEAL_TYPE_COMMISSION_DAILY`          | 8     | Commission quotidienne               |
| `SUB_DEAL_TYPE_COMMISSION_MONTHLY`        | 9     | Commission mensuelle                 |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_DAILY`    | 10    | Commission quotidienne de l'agent    |
| `SUB_DEAL_TYPE_COMMISSION_AGENT_MONTHLY`  | 11    | Commission mensuelle de l'agent      |
| `SUB_DEAL_TYPE_INTEREST`                  | 12    | Taux d'intérêt                       |
| `SUB_DEAL_TYPE_BUY_CANCELED`              | 13    | Deal d'achat annulé                  |
| `SUB_DEAL_TYPE_SELL_CANCELED`             | 14    | Deal de vente annulé                 |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_TYPE_BUY   # = 0
```

**Enum de l'entrée du deal (SUB_ENUM_DEAL_ENTRY) :**

| Name                       | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_ENTRY_IN`        | 0     | Entrée en position                   |
| `SUB_DEAL_ENTRY_OUT`       | 1     | Sortie de position                   |
| `SUB_DEAL_ENTRY_INOUT`     | 2     | Inversion de position                |
| `SUB_DEAL_ENTRY_OUT_BY`    | 3     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_ENTRY_IN   # = 0
```

**Enum de la raison du deal (SUB_ENUM_DEAL_REASON) :**

| Name                                  | Value | Description                          |
| ------------------------------------- | ----- | ------------------------------------ |
| `SUB_DEAL_REASON_CLIENT`              | 0     | Deal placé depuis le terminal de bureau |
| `SUB_DEAL_REASON_MOBILE`              | 1     | Deal placé depuis l'application mobile  |
| `SUB_DEAL_REASON_WEB`                 | 2     | Deal placé depuis le terminal web       |
| `SUB_DEAL_REASON_EXPERT`              | 3     | Deal placé par un Expert Advisor        |
| `SUB_DEAL_REASON_SL`                  | 4     | Deal dû à l'activation du Stop Loss     |
| `SUB_DEAL_REASON_TP`                  | 5     | Deal dû à l'activation du Take Profit   |
| `SUB_DEAL_REASON_SO`                  | 6     | Deal dû au Stop Out                     |
| `SUB_DEAL_REASON_ROLLOVER`            | 7     | Deal dû au rollover                     |
| `SUB_DEAL_REASON_VMARGIN`             | 8     | Deal dû à la variation margin           |
| `SUB_DEAL_REASON_SPLIT`               | 9     | Deal dû à un split                      |
| `SUB_DEAL_REASON_CORPORATE_ACTION`    | 10    | Deal dû à une opération sur titres      |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_DEAL_REASON_CLIENT   # = 0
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
| `SUB_POSITION_REASON_CLIENT`   | 0     | Position depuis le terminal de bureau |
| `SUB_POSITION_REASON_MOBILE`   | 2     | Position depuis l'application mobile  |
| `SUB_POSITION_REASON_WEB`      | 3     | Position depuis le terminal web       |
| `SUB_POSITION_REASON_EXPERT`   | 4     | Position depuis un Expert Advisor     |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as subscriptions_pb2
subscriptions_pb2.SUB_POSITION_REASON_CLIENT   # = 0
```

---

**Champs de MqlTradeTransaction (liste partielle) :**

| Field                      | Type     | Description                              |
| -------------------------- | -------- | ---------------------------------------- |
| `deal_ticket`              | `uint64` | Numéro de ticket du deal                 |
| `order_ticket`             | `uint64` | Numéro de ticket de l'ordre              |
| `symbol`                   | `string` | Symbole de trading                       |
| `type`                     | `enum`   | Type de transaction                      |
| `order_type`               | `enum`   | Type d'ordre (market, limit, stop, etc.) |
| `order_state`              | `enum`   | État de l'ordre (started, placed, etc.)  |
| `deal_type`                | `enum`   | Type de deal (buy, sell)                 |
| `order_time_type`          | `enum`   | Type de durée de l'ordre (GTC, DAY, etc.) |
| `price`                    | `double` | Prix                                     |
| `price_stop_loss`          | `double` | Prix du Stop Loss                        |
| `price_take_profit`        | `double` | Prix du Take Profit                      |
| `volume`                   | `double` | Volume                                   |
| `position_ticket`          | `uint64` | Ticket de la position                    |

**Champs de MqlTradeRequest :**

| Field         | Type     | Description                              |
| ------------- | -------- | ---------------------------------------- |
| `action`      | `enum`   | Type d'opération de trading              |
| `magic`       | `uint64` | Expert Advisor ID                        |
| `order`       | `uint64` | Ticket de l'ordre                        |
| `symbol`      | `string` | Symbole de trading                       |
| `volume`      | `double` | Volume demandé                           |
| `price`       | `double` | Prix                                     |

**Champs de MqlTradeResult :**

| Field                          | Type     | Description                              |
| ------------------------------ | -------- | ---------------------------------------- |
| `trade_return_int_code`        | `int32`  | Code de retour interne                   |
| `trade_return_code`            | `uint32` | Code de retour de l'opération            |
| `deal_ticket`                  | `uint64` | Ticket du deal                           |
| `order_ticket`                 | `uint64` | Ticket de l'ordre                        |
| `deal_volume`                  | `double` | Volume du deal                           |
| `deal_price`                   | `double` | Prix du deal                             |
| `current_bid`                  | `double` | Prix Bid actuel                          |
| `current_ask`                  | `double` | Prix Ask actuel                          |
| `broker_comment_to_operation`  | `string` | Commentaire du broker                    |
| `terminal_dispatch_request_id` | `uint32` | ID de requête du terminal                |
| `return_code_external`         | `int32`  | Code de retour externe (broker)          |

---


## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OnTradeTransaction - Comment ça marche](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes de streaming `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_stream_with_reconnect`.
* **Générateur asynchrone :** la méthode retourne un générateur asynchrone - utilisez `async for` pour consommer les données.
* **Le plus détaillé :** c'est le flux de transactions le plus complet - il inclut les données complètes de requête/résultat.
* **Aucun paramètre :** s'abonne automatiquement à TOUTES les transactions de trading.
* **Piloté par événements :** les mises à jour arrivent immédiatement lorsque les transactions se produisent (pas périodiquement).
* **Cycle de vie complet :** suit le placement, la modification, l'exécution et l'annulation des ordres.
* **Inclut les échecs :** reçoit les événements pour les transactions réussies comme échouées.
* **Gourmand en ressources :** flux le plus détaillé - utilisez `on_trade` si vous n'avez pas besoin de ce niveau de détail.

---

## 🔗 Exemples d'utilisation

### 1) Surveillance de transactions de base

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_transactions():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            print(f"\n[ÉVÉNEMENT DE TRANSACTION]")
            print(f"   Type : {tx.type}")
            print(f"   Symbole : {tx.symbol}")
            print(f"   Ordre : #{tx.order_ticket}")
            print(f"   Deal : #{tx.deal_ticket}")
            print(f"   Position : #{tx.position_ticket}")
            print(f"   Prix : {tx.price}")
            print(f"   Volume : {tx.volume}")
            print(f"   État de l'ordre : {tx.order_state}")

            # Show request if available
            if tx_data.trade_request and tx_data.trade_request.symbol:
                req = tx_data.trade_request
                print(f"\n   Requête :")
                print(f"     Symbole : {req.symbol}")
                print(f"     Volume : {req.volume}")
                print(f"     Prix : {req.price}")

            # Show result if available
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 0:
                res = tx_data.trade_result
                print(f"\n   Résultat :")
                print(f"     Code de retour : {res.trade_return_code}")
                print(f"     Commentaire : {res.broker_comment_to_operation}")

    except KeyboardInterrupt:
        print("\nArrêt de la surveillance des transactions...")

    finally:
        await account.channel.close()

asyncio.run(monitor_transactions())
```

### 2) Journal d'audit complet des transactions

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def audit_log():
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
        with open('trade_audit.log', 'w') as logfile:
            logfile.write("Timestamp,Type,Symbol,Order,Deal,Position,Price,Volume,State\n")

            async for tx_data in account.on_trade_transaction():
                tx = tx_data.trade_transaction
                timestamp = datetime.now().isoformat()

                # Write to audit log
                logfile.write(
                    f"{timestamp},"
                    f"{tx.type},"
                    f"{tx.symbol},"
                    f"{tx.order_ticket},"
                    f"{tx.deal_ticket},"
                    f"{tx.position_ticket},"
                    f"{tx.price},"
                    f"{tx.volume},"
                    f"{tx.order_state}\n"
                )
                logfile.flush()

                print(f"[{timestamp}] Transaction enregistrée : "
                      f"Ordre #{tx.order_ticket}, Deal #{tx.deal_ticket}")

    except KeyboardInterrupt:
        print("\nArrêt du journal d'audit...")

    finally:
        await account.channel.close()

asyncio.run(audit_log())
```

### 3) Suivi du cycle de vie des ordres

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> list of states

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                # Track order state changes
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[CYCLE DE VIE] Ordre #{tx.order_ticket} :")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. État : {state['state']}, "
                          f"Type : {state['type']}, "
                          f"Prix : {state['price']}")

    except KeyboardInterrupt:
        print("\nArrêt du suivi du cycle de vie...")
        print(f"\n{len(order_states)} ordres suivis")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

### 4) Surveillance des transactions échouées

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_failed_transactions():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    failed_count = 0

    try:
        async for tx_data in account.on_trade_transaction():
            # Check for failed transactions
            if tx_data.trade_result and tx_data.trade_result.trade_return_code != 10009:  # Not DONE
                failed_count += 1
                res = tx_data.trade_result
                tx = tx_data.trade_transaction

                print(f"\n[TRANSACTION ÉCHOUÉE #{failed_count}]")
                print(f"   Code de retour : {res.trade_return_code}")
                print(f"   Commentaire : {res.broker_comment_to_operation}")
                print(f"   Symbole : {tx.symbol}")
                print(f"   Ordre : #{tx.order_ticket}")
                print(f"   Volume demandé : {tx.volume}")
                print(f"   Prix : {tx.price}")

                if tx_data.trade_request:
                    req = tx_data.trade_request
                    print(f"\n   Requête d'origine :")
                    print(f"     Action : {req.action}")
                    print(f"     Symbole : {req.symbol}")
                    print(f"     Volume : {req.volume}")

    except KeyboardInterrupt:
        print(f"\n\nArrêt de la surveillance. Total d'échecs : {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(monitor_failed_transactions())
```

### 5) Collecteur de statistiques de transactions

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def collect_transaction_stats(duration_seconds=300):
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
        'total_transactions': 0,
        'by_type': defaultdict(int),
        'by_state': defaultdict(int),
        'by_symbol': defaultdict(int),
        'successful': 0,
        'failed': 0,
    }

    cancel_event = asyncio.Event()

    async def auto_stop():
        await asyncio.sleep(duration_seconds)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        async for tx_data in account.on_trade_transaction(
            cancellation_event=cancel_event
        ):
            tx = tx_data.trade_transaction
            stats['total_transactions'] += 1
            stats['by_type'][tx.type] += 1
            stats['by_state'][tx.order_state] += 1

            if tx.symbol:
                stats['by_symbol'][tx.symbol] += 1

            # Check success/failure
            if tx_data.trade_result:
                if tx_data.trade_result.trade_return_code == 10009:  # DONE
                    stats['successful'] += 1
                else:
                    stats['failed'] += 1

        await stop_task

        # Print statistics
        print("\n" + "=" * 70)
        print("RAPPORT DE STATISTIQUES DES TRANSACTIONS")
        print("=" * 70)
        print(f"Total transactions : {stats['total_transactions']:>6,}")
        print(f"Réussies :           {stats['successful']:>6,}")
        print(f"Échecs :             {stats['failed']:>6,}")

        print("\nPar type :")
        for tx_type, count in sorted(stats['by_type'].items()):
            print(f"  Type {tx_type} : {count:>6,}")

        print("\nPar état :")
        for state, count in sorted(stats['by_state'].items()):
            print(f"  État {state} : {count:>6,}")

        print("\nPar symbole :")
        for symbol, count in sorted(stats['by_symbol'].items(),
                                    key=lambda x: x[1], reverse=True)[:10]:
            print(f"  {symbol} : {count:>6,}")

        print("=" * 70)

    finally:
        await account.channel.close()

# Collect statistics for 5 minutes
asyncio.run(collect_transaction_stats(300))
```

### 6) Journal de trading en temps réel

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def trade_journal():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    journal_entries = []

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            # Create journal entry
            entry = {
                'timestamp': datetime.now(),
                'type': tx.type,
                'symbol': tx.symbol,
                'order_ticket': tx.order_ticket,
                'deal_ticket': tx.deal_ticket,
                'position_ticket': tx.position_ticket,
                'price': tx.price,
                'volume': tx.volume,
                'order_state': tx.order_state,
                'sl': tx.price_stop_loss,
                'tp': tx.price_take_profit,
            }

            # Add result info if available
            if tx_data.trade_result:
                entry['retcode'] = tx_data.trade_result.trade_return_code
                entry['comment'] = tx_data.trade_result.broker_comment_to_operation

            # Add account balance
            if tx_data.account_info:
                entry['balance'] = tx_data.account_info.balance
                entry['equity'] = tx_data.account_info.equity

            journal_entries.append(entry)

            # Display entry
            print(f"\n{'=' * 70}")
            print(f"ENTRÉE DE JOURNAL #{len(journal_entries)}")
            print(f"{'=' * 70}")
            print(f"Heure :     {entry['timestamp'].strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"Symbole :   {entry['symbol']}")
            print(f"Type :      {entry['type']}")
            print(f"Ordre :     #{entry['order_ticket']}")
            print(f"Deal :      #{entry['deal_ticket']}")
            print(f"Position :  #{entry['position_ticket']}")
            print(f"Prix :      {entry['price']}")
            print(f"Volume :    {entry['volume']}")
            print(f"SL :        {entry['sl']}")
            print(f"TP :        {entry['tp']}")
            print(f"État :      {entry['order_state']}")

            if 'balance' in entry:
                print(f"Solde :     ${entry['balance']:.2f}")
                print(f"Equity :    ${entry['equity']:.2f}")

            # Save journal periodically
            if len(journal_entries) % 10 == 0:
                print(f"\n[ENREGISTRÉ] {len(journal_entries)} entrées dans le journal")

    except KeyboardInterrupt:
        print(f"\n\nArrêt du journal. Total d'entrées : {len(journal_entries)}")

        # Export journal
        with open('trade_journal.txt', 'w') as f:
            f.write("JOURNAL DE TRADING\n")
            f.write("=" * 70 + "\n\n")
            for i, entry in enumerate(journal_entries, 1):
                f.write(f"Entrée #{i}\n")
                f.write(f"  Heure : {entry['timestamp']}\n")
                f.write(f"  Symbole : {entry['symbol']}\n")
                f.write(f"  Ordre : #{entry['order_ticket']}\n")
                f.write(f"  Prix : {entry['price']}\n")
                f.write("\n")

        print(f"Journal exporté vers trade_journal.txt")

    finally:
        await account.channel.close()

asyncio.run(trade_journal())
```

---

## 📚 Voir aussi

* [OnTrade](./on_trade.md) - Flux d'événements de trading plus simple (moins détaillé)
* [OrderSend](../5.%20Trading_Operations/order_send.md) - Envoyer des ordres de trading
* [OrderCheck](../5.%20Trading_Operations/order_check.md) - Vérifier un ordre avant de l'envoyer
* [OrderHistory](../3.%20Positions_Orders/order_history.md) - Obtenir les ordres historiques
