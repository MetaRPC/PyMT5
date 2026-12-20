# Obtenir les ordres et positions actuellement ouverts

> **Requête :** instantané complet de tous les ordres et positions actuellement ouverts, avec tous les détails.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.opened_orders(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `OpenedOrders` (définie dans `mt5-term-api-account-helper.proto`)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `OpenedOrders(OpenedOrdersRequest) -> OpenedOrdersReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.OpenedOrders(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir les détails complets de tous les ordres en attente et positions ouvertes.
* **Pourquoi vous en avez besoin.** Vue d'ensemble complète de l'état de trading actuel avec tous les détails des ordres/positions.
* **Quand l'utiliser.** Utilisez-le pour les détails complets. Utilisez `positions_total()` pour les simples recensements, `opened_orders_tickets()` pour les identifiants de ticket uniquement.

---

## 🎯 Objectif

Utilisez-le pour obtenir des informations détaillées sur les ordres et positions actuels :

* Obtenir tous les ordres en attente (Buy Limit, Sell Stop, etc.)
* Obtenir toutes les positions ouvertes (Buy/Sell avec P/L)
* Surveiller l'état de trading actuel
* Implémenter la logique de gestion des positions
* Afficher les ordres/positions actuels dans l'interface utilisateur
* Calculer l'exposition totale

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**

---

## Signature de la méthode

```python
async def opened_orders(
    self,
    sort_mode: account_helper_pb2.BMT5_ENUM_OPENED_ORDER_SORT_TYPE = account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OpenedOrdersData
```

**Message de requête :**

```protobuf
message OpenedOrdersRequest {
  BMT5_ENUM_OPENED_ORDER_SORT_TYPE inputSortMode = 1;
}
```

**Message de réponse :**

```protobuf
message OpenedOrdersReply {
  oneof response {
    OpenedOrdersData data = 1;
    Error error = 2;
  }
}

message OpenedOrdersData {
  repeated OpenedOrderInfo opened_orders = 1;
  repeated PositionInfo position_infos = 2;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `sort_mode`   | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (enum) | Mode de tri des ordres (par heure ou par identifiant de ticket) |
| `deadline`    | `datetime` (optionnel)            | Échéance pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Avec mode de tri et deadline
deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

# Tri par défaut (par heure d'ouverture, ascendant)
data = await account.opened_orders()
```

---

## ⬆️ Sortie - `OpenedOrdersData`

| Champ             | Type                        | Type Python               | Description                              |
| ----------------- | --------------------------- | ------------------------- | ---------------------------------------- |
| `opened_orders`   | `repeated OpenedOrderInfo`  | `list[OpenedOrderInfo]`   | Liste des ordres en attente              |
| `position_infos`  | `repeated PositionInfo`     | `list[PositionInfo]`      | Liste des positions ouvertes             |

**Valeur de retour :** la méthode retourne un objet `OpenedOrdersData` avec les deux listes accessibles en tant qu'attributs.

### `OpenedOrderInfo` (élément de `opened_orders`) — ordre en attente

| Champ                  | Type                          | Description                                            |
| ---------------------- | ----------------------------- | ------------------------------------------------------ |
| `index`                | `uint32`                      | Index base zéro dans la liste de résultats             |
| `ticket`               | `uint64`                      | Ticket de l'ordre (identifiant unique)                 |
| `price_current`        | `double`                      | Prix de marché actuel                                  |
| `price_open`           | `double`                      | Prix demandé/d'ouverture de l'ordre                    |
| `stop_limit`           | `double`                      | Prix de déclenchement stop-limit                       |
| `stop_loss`            | `double`                      | Prix de Stop Loss                                      |
| `take_profit`          | `double`                      | Prix de Take Profit                                    |
| `volume_current`       | `double`                      | Volume restant (non exécuté) en lots                   |
| `volume_initial`       | `double`                      | Volume initial en lots                                 |
| `magic_number`         | `int64`                       | Numéro magique de l'Expert Advisor                     |
| `reason`               | `int32`                       | Code du motif de création de l'ordre                   |
| `type`                 | `BMT5_ENUM_ORDER_TYPE`        | Type d'ordre (buy/sell/limit/stop/…)                   |
| `state`                | `BMT5_ENUM_ORDER_STATE`       | État de l'ordre (placé/exécuté/…)                      |
| `time_expiration`      | `Timestamp`                   | Heure d'expiration (heure serveur)                     |
| `time_setup`           | `Timestamp`                   | Heure de placement (heure serveur)                     |
| `time_done`            | `Timestamp`                   | Heure d'exécution/d'annulation (heure serveur)         |
| `type_filling`         | `BMT5_ENUM_ORDER_TYPE_FILLING`| Politique d'exécution                                  |
| `type_time`            | `BMT5_ENUM_ORDER_TYPE_TIME`   | Politique d'expiration                                 |
| `position_id`          | `int64`                       | Identifiant de la position à laquelle appartient cet ordre |
| `position_by_id`       | `int64`                       | Identifiant de la position opposée (pour close-by)     |
| `symbol`               | `string`                      | Symbole de trading                                     |
| `external_id`          | `string`                      | Identifiant externe côté courtier                      |
| `comment`              | `string`                      | Commentaire de l'ordre                                 |
| `account_login`        | `int64`                       | Login du compte (propriétaire)                         |
| `time_expiration_utc`  | `Timestamp`                   | Heure d'expiration (UTC)                               |
| `time_setup_utc`       | `Timestamp`                   | Heure de placement (UTC)                               |
| `time_done_utc`        | `Timestamp`                   | Heure d'exécution/d'annulation (UTC)                   |

### `PositionInfo` (élément de `position_infos`) — position ouverte

| Champ                   | Type                        | Description                                 |
| ----------------------- | --------------------------- | ------------------------------------------- |
| `index`                 | `uint32`                    | Index base zéro dans la liste de résultats  |
| `ticket`                | `uint64`                    | Ticket de la position (identifiant unique)  |
| `open_time`             | `Timestamp`                 | Heure d'ouverture de la position (heure serveur) |
| `volume`                | `double`                    | Volume de la position en lots               |
| `price_open`            | `double`                    | Prix d'ouverture                            |
| `stop_loss`             | `double`                    | Prix de Stop Loss                           |
| `take_profit`           | `double`                    | Prix de Take Profit                         |
| `price_current`         | `double`                    | Prix de marché actuel                       |
| `swap`                  | `double`                    | Swap accumulé                               |
| `profit`                | `double`                    | Profit/perte flottant actuel                |
| `last_update_time`      | `Timestamp`                 | Heure de dernière mise à jour (heure serveur) |
| `type`                  | `BMT5_ENUM_POSITION_TYPE`   | Type de position (buy/sell)                 |
| `magic_number`          | `int64`                     | Numéro magique de l'Expert Advisor          |
| `identifier`            | `int64`                     | Identifiant de la position                  |
| `reason`                | `BMT5_ENUM_POSITION_REASON` | Motif d'ouverture de la position            |
| `symbol`                | `string`                    | Symbole de trading                          |
| `comment`               | `string`                    | Commentaire de la position                  |
| `external_id`           | `string`                    | Identifiant externe côté courtier           |
| `position_commission`   | `double`                    | Commission de la position                   |
| `account_login`         | `int64`                     | Login du compte (propriétaire)              |
| `open_time_utc`         | `Timestamp`                 | Heure d'ouverture de la position (UTC)      |
| `last_update_time_utc`  | `Timestamp`                 | Heure de dernière mise à jour (UTC)         |

---

## 🧱 Enums associés (du proto)

> **Note :** dans le code Python, vous pouvez utiliser l'enum du module account_helper_pb2. Cette méthode utilise **7 enums** avec **40 constantes au total**.

### `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC` | 0 | Trier par heure d'ouverture (les plus anciens d'abord) |
| `BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_DESC` | 1 | Trier par heure d'ouverture (les plus récents d'abord) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_ASC` | 2 | Trier par identifiant de ticket (ascendant) |
| `BMT5_OPENED_ORDER_SORT_BY_ORDER_TICKET_ID_DESC` | 3 | Trier par identifiant de ticket (descendant) |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.opened_orders(
    sort_mode=pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
)
```

### `BMT5_ENUM_ORDER_TYPE` (pour le champ `OpenedOrderInfo.type`)

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordre Buy au marché (position longue) |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordre Sell au marché (position courte) |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordre en attente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordre en attente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordre en attente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordre en attente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordre Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordre Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Ordre pour fermer par position opposée |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type d'ordre
for order in data.opened_orders:
    if order.type == pb2.BMT5_ORDER_TYPE_BUY_LIMIT:
        print(f"Ordre Buy Limit : {order.ticket}")
```

### `BMT5_ENUM_ORDER_STATE` (pour le champ `OpenedOrderInfo.state`)

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_STATE_STARTED` | 0 | Ordre vérifié, mais pas encore accepté par le courtier |
| `BMT5_ORDER_STATE_PLACED` | 1 | Ordre accepté |
| `BMT5_ORDER_STATE_CANCELED` | 2 | Ordre annulé par le client |
| `BMT5_ORDER_STATE_PARTIAL` | 3 | Ordre partiellement exécuté |
| `BMT5_ORDER_STATE_FILLED` | 4 | Ordre entièrement exécuté |
| `BMT5_ORDER_STATE_REJECTED` | 5 | Ordre rejeté |
| `BMT5_ORDER_STATE_EXPIRED` | 6 | Ordre expiré |
| `BMT5_ORDER_STATE_REQUEST_ADD` | 7 | L'ordre est en cours d'enregistrement (placement dans le système de trading) |
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | L'ordre est en cours de modification (changement de paramètres) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | L'ordre est en cours de suppression (suppression du système de trading) |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier l'état de l'ordre
for order in data.opened_orders:
    if order.state == pb2.BMT5_ORDER_STATE_PLACED:
        print(f"L'ordre {order.ticket} est actif")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING` (pour le champ `OpenedOrderInfo.type_filling`)

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill - exécuter entièrement ou annuler |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel - exécuter le volume disponible |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Mode d'exécution Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel - placer l'ordre dans le carnet |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type d'exécution
for order in data.opened_orders:
    if order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"L'ordre {order.ticket} utilise Fill-or-Kill")
```

### `BMT5_ENUM_ORDER_TYPE_TIME` (pour le champ `OpenedOrderInfo.type_time`)

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good Till Cancelled |
| `BMT5_ORDER_TIME_DAY` | 1 | Good Till Day (jusqu'à la fin de la journée) |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good Till Specified time |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good Till Specified day (jusqu'à la fin du jour spécifié) |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type de durée
for order in data.opened_orders:
    if order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"L'ordre {order.ticket} est GTC")
```

### `BMT5_ENUM_POSITION_TYPE` (pour le champ `PositionInfo.type`)

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_POSITION_TYPE_BUY` | 0 | Position Buy (longue) |
| `BMT5_POSITION_TYPE_SELL` | 1 | Position Sell (courte) |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type de position
for pos in data.position_infos:
    if pos.type == pb2.BMT5_POSITION_TYPE_BUY:
        print(f"Position longue : {pos.ticket}")
```

### `BMT5_ENUM_POSITION_REASON` (pour le champ `PositionInfo.reason`)

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_POSITION_REASON_CLIENT` | 0 | Position ouverte manuellement par le client |
| `BMT5_POSITION_REASON_MOBILE` | 1 | Position ouverte via l'application mobile |
| `BMT5_POSITION_REASON_WEB` | 2 | Position ouverte via la plateforme web |
| `BMT5_POSITION_REASON_EXPERT` | 3 | Position ouverte par un Expert Advisor |
| `ORDER_REASON_SL` | 4 | Position fermée par Stop Loss |
| `ORDER_REASON_TP` | 5 | Position fermée par Take Profit |
| `ORDER_REASON_SO` | 6 | Position fermée par Stop Out |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le motif de la position
for pos in data.position_infos:
    if pos.reason == pb2.BMT5_POSITION_REASON_EXPERT:
        print(f"Position {pos.ticket} ouverte par un EA")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** toutes les méthodes de `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Deux listes distinctes :** les ordres et les positions sont retournés dans des listes séparées - vérifiez les deux.
* **Connexion requise :** vous devez appeler `connect_by_host_port()` ou `connect_by_server_name()` avant d'utiliser cette méthode.
* **Détails complets :** cette méthode retourne des informations complètes sur les ordres/positions - utilisez `opened_orders_tickets()` pour une charge utile plus légère.
* **Sûreté vis-à-vis des threads :** toutes les méthodes asynchrones peuvent être appelées de façon concurrente en toute sécurité depuis plusieurs tâches asyncio.
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. Pour un contrôle explicite (par ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir tous les ordres et positions ouverts

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.opened_orders(
            sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
            deadline=deadline
        )

        print(f"Ordres en attente : {len(data.opened_orders)}")
        print(f"Positions ouvertes : {len(data.position_infos)}")

        # Afficher les positions
        for pos in data.position_infos:
            print(f"Position #{pos.ticket} {pos.symbol}: "
                  f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}")

        # Afficher les ordres
        for order in data.opened_orders:
            print(f"Ordre #{order.ticket} {order.symbol}: "
                  f"{order.volume_initial} lots @ {order.price_open}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Compter séparément les ordres et les positions

```python
async def get_opened_summary(account: MT5Account) -> dict:
    """Obtenir un résumé des ordres et positions ouverts"""
    data = await account.opened_orders()

    summary = {
        "orders_count": len(data.opened_orders),
        "positions_count": len(data.position_infos),
        "total_count": len(data.opened_orders) + len(data.position_infos)
    }

    print(f"[OK] Ordres en attente : {summary['orders_count']}")
    print(f"[OK] Positions ouvertes : {summary['positions_count']}")
    print(f"[OK] Total : {summary['total_count']}")

    return summary

# Utilisation :
summary = await get_opened_summary(account)
```

### 3) Calculer le P/L flottant total

```python
async def get_total_profit(account: MT5Account) -> float:
    """Calculer le profit/perte flottant total de toutes les positions"""
    data = await account.opened_orders()

    total_profit = sum(pos.profit for pos in data.position_infos)

    print(f"P/L flottant total : ${total_profit:+.2f}")
    return total_profit

# Utilisation :
profit = await get_total_profit(account)
if profit < 0:
    print(f"[AVERTISSEMENT] Compte en perte : ${profit:.2f}")
```

### 4) Trouver des positions par symbole

```python
async def get_positions_by_symbol(
    account: MT5Account,
    symbol: str
) -> list:
    """Obtenir toutes les positions ouvertes pour un symbole spécifique"""
    data = await account.opened_orders()

    positions = [
        pos for pos in data.position_infos
        if pos.symbol == symbol
    ]

    print(f"[OK] {len(positions)} position(s) trouvée(s) pour {symbol}")
    return positions

# Utilisation :
eurusd_positions = await get_positions_by_symbol(account, "EURUSD")
for pos in eurusd_positions:
    print(f"  #{pos.ticket}: {pos.volume} lots, P/L: ${pos.profit:.2f}")
```

### 5) Afficher les positions avec les détails

```python
async def display_positions(account: MT5Account):
    """Afficher toutes les positions avec une sortie formatée"""
    data = await account.opened_orders()

    if not data.position_infos:
        print("[INFO] Aucune position ouverte")
        return

    print(f"\n{'='*80}")
    print(f"POSITIONS OUVERTES ({len(data.position_infos)})")
    print(f"{'='*80}")
    print(f"{'Ticket':<12} {'Symbole':<10} {'Volume':<8} {'Prix':<10} {'Actuel':<10} {'Profit':<12}")
    print(f"{'-'*80}")

    for pos in data.position_infos:
        type_str = "BUY" if pos.type == 0 else "SELL"
        print(f"{pos.ticket:<12} {pos.symbol:<10} {pos.volume:<8.2f} "
              f"{pos.price_open:<10.5f} {pos.price_current:<10.5f} ${pos.profit:+11.2f}")

    total = sum(pos.profit for pos in data.position_infos)
    print(f"{'-'*80}")
    print(f"{'TOTAL:':<62} ${total:+11.2f}")
    print(f"{'='*80}\n")

# Utilisation :
await display_positions(account)
```

### 6) Surveiller les nouveaux ordres/positions

```python
async def monitor_opened(account: MT5Account, interval: float = 5.0):
    """Surveiller les changements d'ordres/positions"""
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders()

            # Collecter tous les tickets actuels
            current_tickets = set()
            for order in data.opened_orders:
                current_tickets.add(("ORDER", order.ticket))
            for pos in data.position_infos:
                current_tickets.add(("POSITION", pos.ticket))

            # Détecter les nouveaux éléments
            if previous_tickets:
                new_items = current_tickets - previous_tickets
                closed_items = previous_tickets - current_tickets

                for item_type, ticket in new_items:
                    print(f"[+] Nouveau {item_type}: #{ticket}")

                for item_type, ticket in closed_items:
                    print(f"[-] Fermé {item_type}: #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await monitor_opened(account, interval=5.0)
```

### 7) Obtenir les positions triées par profit

```python
async def get_worst_positions(account: MT5Account, limit: int = 5):
    """Obtenir les positions aux pires performances"""
    data = await account.opened_orders()

    # Trier par profit (les pires d'abord)
    sorted_positions = sorted(
        data.position_infos,
        key=lambda p: p.profit
    )

    worst = sorted_positions[:limit]

    print(f"\n{limit} pires positions :")
    for i, pos in enumerate(worst, 1):
        print(f"{i}. #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return worst

# Utilisation :
worst = await get_worst_positions(account, limit=5)
```

### 8) Vérifier si un symbole a une position ouverte

```python
async def has_position_for_symbol(
    account: MT5Account,
    symbol: str
) -> bool:
    """Vérifier si un symbole a une position ouverte"""
    data = await account.opened_orders()

    has_pos = any(pos.symbol == symbol for pos in data.position_infos)

    if has_pos:
        print(f"[OK] Position trouvée pour {symbol}")
    else:
        print(f"[INFO] Aucune position pour {symbol}")

    return has_pos

# Utilisation :
if not await has_position_for_symbol(account, "EURUSD"):
    print("Vous pouvez ouvrir une nouvelle position EURUSD")
```

---

## Patterns courants

### Recherche rapide d'une position

```python
async def get_position_by_ticket(account: MT5Account, ticket: int):
    """Trouver une position spécifique par ticket"""
    data = await account.opened_orders()
    for pos in data.position_infos:
        if pos.ticket == ticket:
            return pos
    return None
```

### Calculer l'exposition par symbole

```python
async def get_symbol_exposure(account: MT5Account) -> dict:
    """Calculer le volume total par symbole"""
    data = await account.opened_orders()

    exposure = {}
    for pos in data.position_infos:
        exposure[pos.symbol] = exposure.get(pos.symbol, 0) + pos.volume

    return exposure
```

---

## 📚 Voir aussi

* [positions_total](./positions_total.md) - Obtenir le recensement uniquement (plus rapide)
* [opened_orders_tickets](./opened_orders_tickets.md) - Obtenir les identifiants de ticket uniquement
* [positions_history](./positions_history.md) - Obtenir les positions fermées historiques
* [order_history](./order_history.md) - Obtenir les ordres historiques
