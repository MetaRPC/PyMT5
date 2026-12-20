# Obtenir les ordres historiques

> **Requête :** données d'ordres historiques dans une plage de temps spécifiée, avec prise en charge de la pagination.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.order_history(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `OrderHistory` (définie dans `mt5-term-api-account-helper.proto`)
* **Enums dans cette méthode :** 8 enums avec 66 constantes au total (1 en entrée, 7 en sortie)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `OrderHistory(OrderHistoryRequest) -> OrderHistoryReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.OrderHistory(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir les ordres et transactions historiques dans une plage de temps, avec tri et pagination.
* **Pourquoi vous en avez besoin.** Analyser l'historique de trading, calculer des statistiques, auditer des ordres.
* **Quand l'utiliser.** Utilisez-le pour l'historique des ordres. Utilisez `positions_history()` pour les positions fermées.

---

## 🎯 Objectif

Utilisez-le pour récupérer des données de trading historiques :

* Obtenir les ordres et transactions passés dans une plage de dates
* Analyser les performances de trading
* Calculer des statistiques de profit/perte
* Auditer l'activité de trading
* Exporter l'historique de trading
* Prise en charge de la pagination pour les grands ensembles de données

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**

---

## Signature de la méthode

```python
async def order_history(
    self,
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: account_helper_pb2.BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.OrdersHistoryData
```

**Message de requête :**

```protobuf
message OrderHistoryRequest {
  google.protobuf.Timestamp inputFrom = 1;
  google.protobuf.Timestamp inputTo = 2;
  BMT5_ENUM_ORDER_HISTORY_SORT_TYPE inputSortMode = 3;
  int32 pageNumber = 4;
  int32 itemsPerPage = 5;
}
```

**Message de réponse :**

```protobuf
message OrderHistoryReply {
  oneof response {
    OrdersHistoryData data = 1;
    Error error = 2;
  }
}

message OrdersHistoryData {
  int32 arrayTotal = 1;
  int32 pageNumber = 2;
  int32 itemsPerPage = 3;
  repeated HistoryData history_data = 4;
}
```

---

## 🔽 Entrée

| Paramètre       | Type                                 | Description                                          |
| --------------- | ------------------------------------ | ---------------------------------------------------- |
| `from_dt`       | `datetime` (requis)                  | Heure de début de la requête d'historique (heure serveur) |
| `to_dt`         | `datetime` (requis)                  | Heure de fin de la requête d'historique (heure serveur) |
| `sort_mode`     | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (enum) | Mode de tri (par heure ou par identifiant de ticket) |
| `page_number`   | `int` (optionnel)                    | Numéro de page pour la pagination (par défaut 0)     |
| `items_per_page`| `int` (optionnel)                    | Éléments par page (par défaut 0 = tous)              |
| `deadline`      | `datetime` (optionnel)               | Échéance pour l'appel gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (optionnel)     | Événement pour annuler l'opération                   |

**Utilisation :**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenir l'historique des 7 derniers jours
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    page_number=0,
    items_per_page=100
)
```

---

## ⬆️ Sortie - `OrdersHistoryData`

| Champ           | Type                    | Type Python           | Description                              |
| --------------- | ----------------------- | --------------------- | ---------------------------------------- |
| `arrayTotal`    | `int32`                 | `int`                 | Nombre total d'enregistrements (toutes pages) |
| `pageNumber`    | `int32`                 | `int`                 | Numéro de page actuel                    |
| `itemsPerPage`  | `int32`                 | `int`                 | Éléments par page                        |
| `history_data`  | `repeated HistoryData`  | `list[HistoryData]`   | Liste des enregistrements d'ordres/transactions historiques |
| `next_page_token` | `string`              | `str`                 | Curseur pour la page suivante (vide si dernière) |

**Chaque HistoryData contient :**

| Champ           | Type               | Description                                          |
| --------------- | ------------------ | ---------------------------------------------------- |
| `index`         | `uint32`           | Index dans l'ensemble de résultats                   |
| `history_order` | `OrderHistoryData` | Détails de l'ordre (le cas échéant)                  |
| `history_deal`  | `DealHistoryData`  | Détails de la transaction (le cas échéant)           |

**Champs de OrderHistoryData :**

- `ticket` (uint64) - Numéro de ticket de l'ordre
- `setup_time` (Timestamp) - Heure de placement de l'ordre
- `done_time` (Timestamp) - Heure d'exécution de l'ordre
- `state` (BMT5_ENUM_ORDER_STATE) - État de l'ordre
- `price_current` (double) - Prix actuel
- `price_open` (double) - Prix d'ouverture de l'ordre
- `stop_limit` (double) - Prix stop limit
- `stop_loss` (double) - Niveau de stop loss
- `take_profit` (double) - Niveau de take profit
- `volume_current` (double) - Volume actuel
- `volume_initial` (double) - Volume initial
- `magic_number` (int64) - Identifiant de l'Expert Advisor
- `type` (BMT5_ENUM_ORDER_TYPE) - Type d'ordre
- `time_expiration` (Timestamp) - Heure d'expiration de l'ordre
- `type_filling` (BMT5_ENUM_ORDER_TYPE_FILLING) - Type d'exécution
- `type_time` (BMT5_ENUM_ORDER_TYPE_TIME) - Durée de vie de l'ordre
- `position_id` (uint64) - Ticket de position
- `symbol` (string) - Nom du symbole
- `external_id` (string) - Identifiant externe
- `comment` (string) - Commentaire de l'ordre
- `account_login` (int64) - Login du compte
- `setup_time_utc` (Timestamp) - Heure de placement de l'ordre (UTC)
- `done_time_utc` (Timestamp) - Heure d'exécution de l'ordre (UTC)
- `time_expiration_utc` (Timestamp) - Heure d'expiration de l'ordre (UTC)

**Champs de DealHistoryData :**

- `ticket` (uint64) - Numéro de ticket de la transaction
- `profit` (double) - Profit de la transaction
- `commission` (double) - Commission
- `fee` (double) - Frais supplémentaires
- `price` (double) - Prix de la transaction
- `stop_loss` (double) - Niveau de stop loss au moment de la transaction
- `take_profit` (double) - Niveau de take profit au moment de la transaction
- `swap` (double) - Swap
- `volume` (double) - Volume de la transaction
- `entry_type` (BMT5_ENUM_DEAL_ENTRY_TYPE) - Type d'entrée
- `time` (Timestamp) - Heure de la transaction
- `type` (BMT5_ENUM_DEAL_TYPE) - Type de transaction
- `reason` (BMT5_ENUM_DEAL_REASON) - Motif de la transaction
- `position_id` (uint64) - Identifiant de position
- `comment` (string) - Commentaire de la transaction
- `symbol` (string) - Nom du symbole
- `external_id` (string) - Identifiant externe
- `account_login` (int64) - Login du compte
- `time_utc` (Timestamp) - Heure de la transaction (UTC)
- `order` (uint64) - Ticket de l'ordre qui a généré la transaction
- `magic` (int64) - Numéro magique de l'Expert Advisor

---

## 🧱 Enums associés (du proto)

### `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_SORT_BY_OPEN_TIME_ASC` | 0 | Trier par heure d'ouverture, ascendant |
| `BMT5_SORT_BY_OPEN_TIME_DESC` | 1 | Trier par heure d'ouverture, descendant |
| `BMT5_SORT_BY_CLOSE_TIME_ASC` | 2 | Trier par heure de fermeture, ascendant |
| `BMT5_SORT_BY_CLOSE_TIME_DESC` | 3 | Trier par heure de fermeture, descendant |
| `BMT5_SORT_BY_ORDER_TICKET_ID_ASC` | 4 | Trier par identifiant de ticket, ascendant |
| `BMT5_SORT_BY_ORDER_TICKET_ID_DESC` | 5 | Trier par identifiant de ticket, descendant |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
)
```

### `BMT5_ENUM_ORDER_STATE`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `OrderHistoryData` pour indiquer l'état de l'ordre.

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
| `BMT5_ORDER_STATE_REQUEST_MODIFY` | 8 | L'ordre est en cours de modification (changement de ses paramètres) |
| `BMT5_ORDER_STATE_REQUEST_CANCEL` | 9 | L'ordre est en cours de suppression (suppression du système de trading) |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier l'état de l'ordre dans l'historique
for item in data.history_data:
    if item.history_order.state == pb2.BMT5_ORDER_STATE_FILLED:
        print(f"L'ordre {item.history_order.ticket} a été exécuté")
```

### `BMT5_ENUM_ORDER_TYPE`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `OrderHistoryData` pour indiquer le type d'ordre.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TYPE_BUY` | 0 | Ordre Buy au marché |
| `BMT5_ORDER_TYPE_SELL` | 1 | Ordre Sell au marché |
| `BMT5_ORDER_TYPE_BUY_LIMIT` | 2 | Ordre en attente Buy Limit |
| `BMT5_ORDER_TYPE_SELL_LIMIT` | 3 | Ordre en attente Sell Limit |
| `BMT5_ORDER_TYPE_BUY_STOP` | 4 | Ordre en attente Buy Stop |
| `BMT5_ORDER_TYPE_SELL_STOP` | 5 | Ordre en attente Sell Stop |
| `BMT5_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordre en attente Buy Stop Limit |
| `BMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordre en attente Sell Stop Limit |
| `BMT5_ORDER_TYPE_CLOSE_BY` | 8 | Fermeture par position opposée |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer les ordres d'achat
for item in data.history_data:
    if item.history_order.type == pb2.BMT5_ORDER_TYPE_BUY:
        print(f"Ordre Buy : {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_FILLING`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `OrderHistoryData` pour indiquer le type d'exécution de l'ordre.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_FILLING_FOK` | 0 | Fill or Kill |
| `BMT5_ORDER_FILLING_IOC` | 1 | Immediate or Cancel |
| `BMT5_ORDER_FILLING_RETURN` | 2 | Return |
| `BMT5_ORDER_FILLING_BOC` | 3 | Book or Cancel |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type d'exécution
for item in data.history_data:
    if item.history_order.type_filling == pb2.BMT5_ORDER_FILLING_FOK:
        print(f"Ordre FOK : {item.history_order.ticket}")
```

### `BMT5_ENUM_ORDER_TYPE_TIME`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `OrderHistoryData` pour indiquer la durée de vie de l'ordre.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_ORDER_TIME_GTC` | 0 | Good till cancel |
| `BMT5_ORDER_TIME_DAY` | 1 | Good till current trade day |
| `BMT5_ORDER_TIME_SPECIFIED` | 2 | Good till specified date |
| `BMT5_ORDER_TIME_SPECIFIED_DAY` | 3 | Good till specified day |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type de durée
for item in data.history_data:
    if item.history_order.type_time == pb2.BMT5_ORDER_TIME_GTC:
        print(f"Ordre GTC : {item.history_order.ticket}")
```

### `BMT5_ENUM_DEAL_ENTRY_TYPE`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `DealHistoryData` pour indiquer le type d'entrée de la transaction.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_DEAL_ENTRY_IN` | 0 | Entrée (in) |
| `BMT5_DEAL_ENTRY_OUT` | 1 | Sortie (out) |
| `BMT5_DEAL_ENTRY_INOUT` | 2 | Inversion |
| `BMT5_DEAL_ENTRY_OUT_BY` | 3 | Close by |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le type d'entrée de la transaction
for item in data.history_data:
    if item.history_deal.entry_type == pb2.BMT5_DEAL_ENTRY_IN:
        print(f"Transaction d'entrée : {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_TYPE`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `DealHistoryData` pour indiquer le type de transaction.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_DEAL_TYPE_BUY` | 0 | Buy |
| `BMT5_DEAL_TYPE_SELL` | 1 | Sell |
| `BMT5_DEAL_TYPE_BALANCE` | 2 | Balance |
| `BMT5_DEAL_TYPE_CREDIT` | 3 | Credit |
| `BMT5_DEAL_TYPE_CHARGE` | 4 | Frais supplémentaires |
| `BMT5_DEAL_TYPE_CORRECTION` | 5 | Correction |
| `BMT5_DEAL_TYPE_BONUS` | 6 | Bonus |
| `BMT5_DEAL_TYPE_COMMISSION` | 7 | Commission supplémentaire |
| `BMT5_DEAL_TYPE_COMMISSION_DAILY` | 8 | Commission quotidienne |
| `BMT5_DEAL_TYPE_COMMISSION_MONTHLY` | 9 | Commission mensuelle |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_DAILY` | 10 | Commission d'agent quotidienne |
| `BMT5_DEAL_TYPE_COMMISSION_AGENT_MONTHLY` | 11 | Commission d'agent mensuelle |
| `BMT5_DEAL_TYPE_INTEREST` | 12 | Taux d'intérêt |
| `BMT5_DEAL_TYPE_BUY_CANCELED` | 13 | Transaction d'achat annulée |
| `BMT5_DEAL_TYPE_SELL_CANCELED` | 14 | Transaction de vente annulée |
| `BMT5_DEAL_DIVIDEND` | 15 | Dividende |
| `BMT5_DEAL_DIVIDEND_FRANKED` | 16 | Dividende avec crédit d'impôt (franked) |
| `BMT5_DEAL_TAX` | 17 | Taxe |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer les transactions buy/sell
for item in data.history_data:
    if item.history_deal.type == pb2.BMT5_DEAL_TYPE_BUY:
        print(f"Transaction Buy : {item.history_deal.ticket}")
    elif item.history_deal.type == pb2.BMT5_DEAL_TYPE_BALANCE:
        print(f"Opération de balance : {item.history_deal.ticket}")
```

### `BMT5_ENUM_DEAL_REASON`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `DealHistoryData` pour indiquer le motif de la transaction.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `BMT5_DEAL_REASON_CLIENT` | 0 | Transaction placée manuellement |
| `BMT5_DEAL_REASON_MOBILE` | 1 | Transaction placée depuis le mobile |
| `BMT5_DEAL_REASON_WEB` | 2 | Transaction placée depuis le web |
| `BMT5_DEAL_REASON_EXPERT` | 3 | Transaction placée par un expert |
| `BMT5_DEAL_REASON_SL` | 4 | Transaction placée en raison d'un Stop Loss |
| `BMT5_DEAL_REASON_TP` | 5 | Transaction placée en raison d'un Take Profit |
| `BMT5_DEAL_REASON_SO` | 6 | Transaction placée en raison d'un Stop Out |
| `BMT5_DEAL_REASON_ROLLOVER` | 7 | Transaction due à un rollover |
| `BMT5_DEAL_REASON_VMARGIN` | 8 | Transaction due à une marge de variation |
| `BMT5_DEAL_REASON_SPLIT` | 9 | Transaction due à un split |
| `BMT5_DEAL_REASON_CORPORATE_ACTION` | 10 | Transaction due à une opération sur titres |

**Utilisation :**

```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Vérifier le motif de la transaction
for item in data.history_data:
    if item.history_deal.reason == pb2.BMT5_DEAL_REASON_SL:
        print(f"Transaction Stop Loss : {item.history_deal.ticket}")
    elif item.history_deal.reason == pb2.BMT5_DEAL_REASON_EXPERT:
        print(f"Transaction EA : {item.history_deal.ticket}")
```

---

## 🧩 Notes et conseils

* **Heure serveur :** les paramètres `from_dt` et `to_dt` utilisent l'heure serveur, pas l'heure UTC.
* **Pagination :** utilisez `page_number` et `items_per_page` pour les grands ensembles de données. Définissez `items_per_page=0` pour obtenir tous les résultats.
* **Nombre total :** le champ `arrayTotal` indique le nombre total d'enregistrements sur toutes les pages.
* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires.
* **Connexion requise :** appelez d'abord `connect_by_host_port()` ou `connect_by_server_name()`.
* **Sûreté vis-à-vis des threads :** peut être appelée de façon concurrente en toute sécurité depuis plusieurs tâches asyncio.
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. 
  Pour un contrôle explicite (par ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.
  
---

## 🔗 Exemples d'utilisation

### 1) Obtenir l'historique des 7 derniers jours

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
        # 7 derniers jours
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=7)

        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
            items_per_page=100
        )

        print(f"Total des enregistrements : {data.arrayTotal}")
        print(f"Retournés : {len(data.history_data)} enregistrements")

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                print(f"Transaction #{deal.ticket}: ${deal.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obtenir l'historique avec pagination

```python
async def get_all_history_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Obtenir tous les enregistrements d'historique en utilisant la pagination"""
    all_records = []
    page = 0

    while True:
        data = await account.order_history(
            from_dt=from_dt,
            to_dt=to_dt,
            sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_ASC,
            page_number=page,
            items_per_page=page_size
        )

        print(f"[OK] Page {page + 1} : {len(data.history_data)} enregistrements")

        all_records.extend(data.history_data)

        # Vérifier si on a obtenu tous les enregistrements
        if len(all_records) >= data.arrayTotal:
            break

        page += 1

    print(f"[OK] Total des enregistrements récupérés : {len(all_records)}")
    return all_records

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
history = await get_all_history_paginated(account, from_dt, to_dt)
```

### 3) Calculer le profit total pour une période

```python
async def calculate_period_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculer le profit total pour une période de temps"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0  # Tout obtenir
    )

    total_profit = 0.0
    for item in data.history_data:
        if item.history_deal:
            total_profit += item.history_deal.profit

    print(f"Profit total (de {from_dt.date()} à {to_dt.date()}) : ${total_profit:+.2f}")
    return total_profit

# Utilisation :
from_dt = datetime(2024, 1, 1)
to_dt = datetime(2024, 1, 31)
profit = await calculate_period_profit(account, from_dt, to_dt)
```

### 4) Obtenir l'historique de trading d'aujourd'hui

```python
async def get_today_history(account: MT5Account):
    """Obtenir tous les trades d'aujourd'hui"""
    now = datetime.now(timezone.utc)
    today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)

    data = await account.order_history(
        from_dt=today_start,
        to_dt=now,
        sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC
    )

    print(f"\nActivité de trading d'aujourd'hui :")
    print(f"Total des enregistrements : {data.arrayTotal}")

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            time = deal.time.ToDatetime()
            print(f"  {time.strftime('%H:%M:%S')} - "
                  f"#{deal.ticket} {deal.symbol}: ${deal.profit:+.2f}")

    return data

# Utilisation :
await get_today_history(account)
```

### 5) Exporter l'historique au format CSV

```python
import csv

async def export_history_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "order_history.csv"
):
    """Exporter l'historique des ordres dans un fichier CSV"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Time', 'Symbol', 'Type', 'Volume',
            'Price', 'Profit', 'Commission', 'Swap'
        ])

        for item in data.history_data:
            if item.history_deal:
                deal = item.history_deal
                time = deal.time.ToDatetime()
                writer.writerow([
                    deal.ticket,
                    time.strftime('%Y-%m-%d %H:%M:%S'),
                    deal.symbol,
                    deal.type,
                    deal.volume,
                    deal.price,
                    deal.profit,
                    deal.commission,
                    deal.swap
                ])

    print(f"[OK] {data.arrayTotal} enregistrements exportés vers {filename}")

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_history_to_csv(account, from_dt, to_dt)
```

### 6) Obtenir les trades gagnants vs perdants

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser les trades gagnants vs perdants"""
    data = await account.order_history(
        from_dt=from_dt,
        to_dt=to_dt,
        items_per_page=0
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for item in data.history_data:
        if item.history_deal:
            profit = item.history_deal.profit
            if profit > 0:
                wins += 1
                total_win_profit += profit
            elif profit < 0:
                losses += 1
                total_loss_profit += profit

    total_trades = wins + losses
    win_rate = (wins / total_trades * 100) if total_trades > 0 else 0

    result = {
        "total_trades": total_trades,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "total_win_profit": total_win_profit,
        "total_loss_profit": total_loss_profit,
        "net_profit": total_win_profit + total_loss_profit
    }

    print(f"\nStatistiques de trading :")
    print(f"  Total des trades : {total_trades}")
    print(f"  Gagnants : {wins} ({win_rate:.1f}%)")
    print(f"  Perdants : {losses}")
    print(f"  Profit des gagnants : ${total_win_profit:.2f}")
    print(f"  Profit des perdants : ${total_loss_profit:.2f}")
    print(f"  Profit net : ${result['net_profit']:+.2f}")

    return result

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_win_loss(account, from_dt, to_dt)
```

---

## Patterns courants

### Obtenir l'historique pour un symbole spécifique

```python
async def get_symbol_history(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Filtrer l'historique par symbole"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt)

    symbol_deals = [
        item for item in data.history_data
        if item.history_deal and item.history_deal.symbol == symbol
    ]

    return symbol_deals
```

### Calculer le profit quotidien

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculer le profit par jour"""
    data = await account.order_history(from_dt=from_dt, to_dt=to_dt, items_per_page=0)

    daily_profit = defaultdict(float)

    for item in data.history_data:
        if item.history_deal:
            deal = item.history_deal
            date = deal.time.ToDatetime().date()
            daily_profit[date] += deal.profit

    return dict(daily_profit)
```

---

## 📚 Voir aussi

* [positions_history](./positions_history.md) - Obtenir les positions fermées historiques
* [opened_orders](./opened_orders.md) - Obtenir les ordres actuellement ouverts
* [positions_total](./positions_total.md) - Obtenir le nombre de positions ouvertes
