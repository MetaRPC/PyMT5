# Obtenir les positions fermées historiques

> **Requête :** positions fermées historiques dans une plage de temps, avec tri et prise en charge de la pagination.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.positions_history(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `PositionsHistory` (définie dans `mt5-term-api-account-helper.proto`)
* **Enums dans cette méthode :** 2 enums avec 13 constantes au total (1 en entrée, 1 en sortie)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `PositionsHistory(PositionsHistoryRequest) -> PositionsHistoryReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.PositionsHistory(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir les positions fermées historiques, filtrées par plage d'heures d'ouverture.
* **Pourquoi vous en avez besoin.** Analyser les performances de trading, calculer des statistiques sur les positions fermées.
* **Quand l'utiliser.** Utilisez-le pour les positions fermées. Utilisez `order_history()` pour l'historique des ordres/transactions.

---

## 🎯 Objectif

Utilisez-le pour récupérer les positions fermées historiques :

* Obtenir les positions fermées dans une plage de dates
* Analyser les performances des positions
* Calculer le profit/perte par position
* Examiner les trades fermés
* Filtrer par heure d'ouverture
* Prise en charge de la pagination pour les grands ensembles de données

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**

---

## Signature de la méthode

```python
async def positions_history(
    self,
    sort_type: account_helper_pb2.AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.PositionsHistoryData
```

**Message de requête :**

```protobuf
message PositionsHistoryRequest {
  AH_ENUM_POSITIONS_HISTORY_SORT_TYPE sort_type = 1;
  optional google.protobuf.Timestamp position_open_time_from = 2;
  optional google.protobuf.Timestamp position_open_time_to = 3;
  optional int32 page_number = 4;
  optional int32 items_per_page = 5;
}
```

**Message de réponse :**

```protobuf
message PositionsHistoryReply {
  oneof response {
    PositionsHistoryData data = 1;
    Error error = 2;
  }
}

message PositionsHistoryData {
  repeated PositionHistoryInfo history_positions = 1;
  int32 total_count = 2;
  string next_page_token = 3;
}
```

---

## 🔽 Entrée

| Paramètre       | Type                                        | Description                                          |
| --------------- | ------------------------------------------- | ---------------------------------------------------- |
| `sort_type`     | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (enum, requis) | Mode de tri des positions               |
| `open_from`     | `datetime` (optionnel)                      | Début du filtre d'heure d'ouverture (UTC)            |
| `open_to`       | `datetime` (optionnel)                      | Fin du filtre d'heure d'ouverture (UTC)              |
| `page`          | `int` (optionnel)                           | Numéro de page pour la pagination (par défaut 0)     |
| `size`          | `int` (optionnel)                           | Éléments par page (par défaut 0 = tous)             |
| `deadline`      | `datetime` (optionnel)                      | Échéance pour l'appel gRPC (datetime UTC)            |
| `cancellation_event` | `asyncio.Event` (optionnel)            | Événement pour annuler l'opération                   |

**Utilisation :**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenir les positions ouvertes au cours des 7 derniers jours
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt,
    page=0,
    size=100
)
```

---

## ⬆️ Sortie - `PositionsHistoryData`

| Champ               | Type                           | Type Python                  | Description                              |
| ------------------- | ------------------------------ | ---------------------------- | ---------------------------------------- |
| `history_positions` | `repeated PositionHistoryInfo` | `list[PositionHistoryInfo]`  | Liste des enregistrements de positions historiques |
| `total_count`       | `int32`                        | `int`                        | Total des positions correspondantes sur toutes les pages |
| `next_page_token`   | `string`                       | `str`                        | Curseur pour la page suivante (vide si dernière) |

**Chaque PositionHistoryInfo contient :**

| Champ              | Type               | Description                                          |
| ------------------ | ------------------ | ---------------------------------------------------- |
| `index`            | `int32`            | Index dans l'ensemble de résultats                   |
| `position_ticket`  | `uint64`           | Identifiant de ticket de la position                 |
| `order_type`       | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` | Type d'ordre (BUY, SELL, etc.)        |
| `open_time`        | `Timestamp`        | Heure d'ouverture de la position (heure serveur)     |
| `open_time_utc`    | `Timestamp`        | Heure d'ouverture de la position (UTC)               |
| `close_time`       | `Timestamp`        | Heure de fermeture de la position (heure serveur)    |
| `close_time_utc`   | `Timestamp`        | Heure de fermeture de la position (UTC)              |
| `volume`           | `double`           | Volume de la position en lots                        |
| `open_price`       | `double`           | Prix d'ouverture                                     |
| `close_price`      | `double`           | Prix de fermeture                                    |
| `stop_loss`        | `double`           | Niveau de stop loss                                  |
| `take_profit`      | `double`           | Niveau de take profit                                |
| `market_value`     | `double`           | Valeur de marché                                     |
| `commission`       | `double`           | Commission prélevée                                  |
| `fee`              | `double`           | Frais supplémentaires                                |
| `profit`           | `double`           | Profit/perte de la position                          |
| `swap`             | `double`           | Swap (rollover)                                      |
| `comment`          | `string`           | Commentaire                                          |
| `symbol`           | `string`           | Nom du symbole                                       |
| `magic`            | `int64`            | Numéro magique (identifiant EA)                      |

---

## 🧱 Enums associés (du proto)

### `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `AH_POSITION_OPEN_TIME_ASC` | 0 | Trier par heure d'ouverture, ascendant |
| `AH_POSITION_OPEN_TIME_DESC` | 1 | Trier par heure d'ouverture, descendant |
| `AH_POSITION_TICKET_ASC` | 2 | Trier par identifiant de ticket, ascendant |
| `AH_POSITION_TICKET_DESC` | 3 | Trier par identifiant de ticket, descendant |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

data = await account.positions_history(
    sort_type=pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)
```

### `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`

Défini dans `mt5-term-api-account-helper.proto`. Utilisé dans `PositionHistoryInfo` pour indiquer le type d'ordre.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `AH_ORDER_TYPE_BUY` | 0 | Ordre Buy au marché |
| `AH_ORDER_TYPE_SELL` | 1 | Ordre Sell au marché |
| `AH_ORDER_TYPE_BUY_LIMIT` | 2 | Ordre en attente Buy Limit |
| `AH_ORDER_TYPE_SELL_LIMIT` | 3 | Ordre en attente Sell Limit |
| `AH_ORDER_TYPE_BUY_STOP` | 4 | Ordre en attente Buy Stop |
| `AH_ORDER_TYPE_SELL_STOP` | 5 | Ordre en attente Sell Stop |
| `AH_ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordre en attente Buy Stop Limit |
| `AH_ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordre en attente Sell Stop Limit |
| `AH_ORDER_TYPE_CLOSE_BY` | 8 | Fermeture par position opposée |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as pb2

# Filtrer les positions d'achat
for pos in data.history_positions:
    if pos.order_type == pb2.AH_ORDER_TYPE_BUY:
        print(f"Position Buy : {pos.position_ticket}")
```

---

## 🧩 Notes et conseils

* **Filtrer par heure d'ouverture :** `open_from` et `open_to` filtrent les positions selon le moment où elles ont été ouvertes, pas fermées.
* **Pagination :** utilisez `page` et `size` pour les grands ensembles de données. Définissez `size=0` pour obtenir tous les résultats.
* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires.
* **Connexion requise :** appelez d'abord `connect_by_host_port()` ou `connect_by_server_name()`.
* **Sûreté vis-à-vis des threads :** peut être appelée de façon concurrente en toute sécurité depuis plusieurs tâches asyncio.
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. Pour un contrôle explicite (par ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir les positions fermées des 30 derniers jours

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
        # 30 derniers jours
        to_dt = datetime.now(timezone.utc)
        from_dt = to_dt - timedelta(days=30)

        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
            open_from=from_dt,
            open_to=to_dt,
            size=100
        )

        print(f"Positions fermées : {len(data.history_positions)}")

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            print(f"#{pos.position_ticket} {pos.symbol}: "
                  f"${pos.profit:+.2f} "
                  f"({open_time.date()} - {close_time.date()})")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calculer le profit total des positions fermées

```python
async def calculate_closed_profit(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> float:
    """Calculer le profit total des positions fermées"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt,
        size=0  # Tout obtenir
    )

    total_profit = sum(pos.profit for pos in data.history_positions)
    total_commission = sum(pos.commission for pos in data.history_positions)
    total_swap = sum(pos.swap for pos in data.history_positions)

    net_profit = total_profit - total_commission + total_swap

    print(f"Statistiques des positions fermées :")
    print(f"  Total des positions : {len(data.history_positions)}")
    print(f"  Profit brut : ${total_profit:+.2f}")
    print(f"  Commission : ${total_commission:.2f}")
    print(f"  Swap : ${total_swap:+.2f}")
    print(f"  Profit net : ${net_profit:+.2f}")

    return net_profit

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
profit = await calculate_closed_profit(account, from_dt, to_dt)
```

### 3) Analyser le taux de réussite

```python
async def analyze_closed_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser les performances des positions fermées"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = 0
    losses = 0
    total_win_profit = 0.0
    total_loss_profit = 0.0

    for pos in data.history_positions:
        if pos.profit > 0:
            wins += 1
            total_win_profit += pos.profit
        elif pos.profit < 0:
            losses += 1
            total_loss_profit += pos.profit

    total = wins + losses
    win_rate = (wins / total * 100) if total > 0 else 0
    avg_win = total_win_profit / wins if wins > 0 else 0
    avg_loss = total_loss_profit / losses if losses > 0 else 0

    result = {
        "total_positions": total,
        "wins": wins,
        "losses": losses,
        "win_rate": win_rate,
        "avg_win": avg_win,
        "avg_loss": avg_loss,
        "profit_factor": abs(total_win_profit / total_loss_profit) if total_loss_profit != 0 else 0
    }

    print(f"\nAnalyse des positions :")
    print(f"  Total : {total}")
    print(f"  Gagnantes : {wins} ({win_rate:.1f}%)")
    print(f"  Perdantes : {losses}")
    print(f"  Gain moyen : ${avg_win:.2f}")
    print(f"  Perte moyenne : ${avg_loss:.2f}")
    print(f"  Facteur de profit : {result['profit_factor']:.2f}")

    return result

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
stats = await analyze_closed_positions(account, from_dt, to_dt)
```

### 4) Obtenir les meilleures et les pires positions

```python
async def get_best_worst_positions(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    limit: int = 5
):
    """Obtenir les positions aux meilleures et aux pires performances"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    # Trier par profit
    sorted_positions = sorted(data.history_positions, key=lambda p: p.profit, reverse=True)

    best = sorted_positions[:limit]
    worst = sorted_positions[-limit:]

    print(f"\n{limit} meilleures positions :")
    for i, pos in enumerate(best, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    print(f"\n{limit} pires positions :")
    for i, pos in enumerate(worst, 1):
        print(f"  {i}. #{pos.position_ticket} {pos.symbol}: ${pos.profit:+.2f}")

    return {"best": best, "worst": worst}

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
results = await get_best_worst_positions(account, from_dt, to_dt)
```

### 5) Obtenir les positions par symbole

```python
async def get_symbol_closed_positions(
    account: MT5Account,
    symbol: str,
    from_dt: datetime,
    to_dt: datetime
):
    """Obtenir les positions fermées pour un symbole spécifique"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
        open_from=from_dt,
        open_to=to_dt
    )

    symbol_positions = [
        pos for pos in data.history_positions
        if pos.symbol == symbol
    ]

    total_profit = sum(pos.profit for pos in symbol_positions)

    print(f"\nPositions fermées {symbol} : {len(symbol_positions)}")
    print(f"Profit total : ${total_profit:+.2f}")

    return symbol_positions

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
eurusd_positions = await get_symbol_closed_positions(account, "EURUSD", from_dt, to_dt)
```

### 6) Exporter au format CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exporter les positions fermées au format CSV"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbol', 'Open Time', 'Close Time',
            'Volume', 'Open Price', 'Close Price',
            'Profit', 'Commission', 'Swap', 'Total'
        ])

        for pos in data.history_positions:
            open_time = pos.open_time.ToDatetime()
            close_time = pos.close_time.ToDatetime()
            total = pos.profit - pos.commission + pos.swap

            writer.writerow([
                pos.position_ticket,
                pos.symbol,
                open_time.strftime('%Y-%m-%d %H:%M:%S'),
                close_time.strftime('%Y-%m-%d %H:%M:%S'),
                pos.volume,
                pos.open_price,
                pos.close_price,
                pos.profit,
                pos.commission,
                pos.swap,
                total
            ])

    print(f"[OK] {len(data.history_positions)} positions exportées vers {filename}")

# Utilisation :
from_dt = datetime.now(timezone.utc) - timedelta(days=30)
to_dt = datetime.now(timezone.utc)
await export_positions_to_csv(account, from_dt, to_dt)
```

---

## Patterns courants

### Calculer le profit quotidien

```python
from collections import defaultdict

async def get_daily_profit(account: MT5Account, from_dt: datetime, to_dt: datetime):
    """Calculer le profit par jour à partir des positions fermées"""
    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    daily_profit = defaultdict(float)

    for pos in data.history_positions:
        close_date = pos.close_time.ToDatetime().date()
        daily_profit[close_date] += pos.profit

    return dict(daily_profit)
```

### Obtenir les positions avec pagination

```python
async def get_all_positions_paginated(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    page_size: int = 100
):
    """Obtenir toutes les positions en utilisant la pagination"""
    all_positions = []
    page = 0

    while True:
        data = await account.positions_history(
            sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
            open_from=from_dt,
            open_to=to_dt,
            page=page,
            size=page_size
        )

        if not data.history_positions:
            break

        all_positions.extend(data.history_positions)
        page += 1

    return all_positions
```

---

## 📚 Voir aussi

* [order_history](./order_history.md) - Obtenir les ordres et transactions historiques
* [opened_orders](./opened_orders.md) - Obtenir les positions actuellement ouvertes
* [positions_total](./positions_total.md) - Obtenir le nombre de positions ouvertes
