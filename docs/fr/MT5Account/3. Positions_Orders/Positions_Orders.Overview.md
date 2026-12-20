# MT5Account - Positions et ordres - Vue d'ensemble

> Gérez les positions ouvertes, les ordres en attente et les données historiques de trading. Interrogez les valeurs de tick et analysez les performances de trading.

## 📁 Ce que contient cette section

* **[positions_total](./positions_total.md)** - **recensement uniquement** des positions ouvertes (vérification légère).
* **[opened_orders](./opened_orders.md)** - **détails complets** de tous les ordres en attente et positions ouvertes.
* **[opened_orders_tickets](./opened_orders_tickets.md)** - **identifiants de ticket uniquement** des ordres/positions ouverts (plus léger que les détails complets).
* **[order_history](./order_history.md)** - **ordres et transactions historiques** dans une plage de temps, avec pagination.
* **[positions_history](./positions_history.md)** - **positions fermées historiques** filtrées par heure d'ouverture.
* **[tick_value_with_size](./tick_value_with_size.md)** - **valeurs de tick et tailles de contrat** pour plusieurs symboles (pour le calcul du P/L).

---

## 📚 Tutoriels pas à pas

Vous voulez des explications détaillées avec une analyse du code ligne par ligne ? Consultez ces guides :

* **[positions_total - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_total_HOW.md)**
* **[opened_orders - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_HOW.md)**
* **[opened_orders_tickets - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/opened_orders_tickets_HOW.md)**
* **[order_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/order_history_HOW.md)**
* **[positions_history - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/positions_history_HOW.md)**
* **[tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## 🧭 En langage simple

* **positions_total** - obtenir rapidement le **nombre** de positions ouvertes (sans détails).
* **opened_orders** - obtenir un **instantané complet** de tous les ordres en attente et positions ouvertes.
* **opened_orders_tickets** - obtenir **uniquement les identifiants de ticket** (plus efficace que les détails complets).
* **order_history** - obtenir les **ordres/transactions passés** dans une plage de dates.
* **positions_history** - obtenir les **positions fermées** avec les données de profit/perte.
* **tick_value_with_size** - obtenir les **valeurs de tick** pour calculer le profit par pip.

> Règle générale : besoin du **recensement uniquement** - `positions_total()` ; besoin des **identifiants de ticket** - `opened_orders_tickets()` ; besoin des **détails complets** - `opened_orders()` ; besoin de **l'historique** - `order_history()` ou `positions_history()`.

---

## Choix rapide

| Si vous avez besoin de                               | Utilisez                  | Retourne                   | Entrées clés                        |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Nombre de positions ouvertes                         | `positions_total`         | PositionsTotalData (count) | *(aucune)*                          |
| Détails complets des ordres/positions ouverts        | `opened_orders`           | OpenedOrdersData (listes)  | Mode de tri (optionnel)             |
| Uniquement les identifiants de ticket des éléments ouverts | `opened_orders_tickets` | Listes d'identifiants de ticket | *(aucune)*                     |
| Ordres historiques dans une plage de temps           | `order_history`           | OrdersHistoryData          | from_dt, to_dt, mode de tri, page   |
| Positions fermées historiques                        | `positions_history`       | PositionsHistoryData       | sort_type, plage d'heures d'ouverture, page |
| Valeurs de tick et tailles de contrat                | `tick_value_with_size`    | TickValueWithSizeData      | Liste de noms de symboles           |

---

## ℹ️ Références croisées et pièges

* **positions_total** - le moyen le plus rapide de vérifier si des positions existent (juste le recensement, pas de détails).
* **opened_orders vs opened_orders_tickets** - utilisez la version tickets pour une charge utile plus légère lorsque vous n'avez besoin que des identifiants.
* **order_history vs positions_history** - order_history obtient les ordres/transactions ; positions_history obtient les positions fermées.
* **Pagination** - order_history et positions_history prennent en charge la pagination pour les grands ensembles de données (utilisez les paramètres page et size).
* **Filtres temporels** - order_history utilise l'heure de fermeture ; positions_history utilise l'heure d'ouverture.
* **Valeur de tick** - nécessaire pour calculer le P/L par pip/tick ; multipliez-la par le mouvement en pips et la taille du lot.
* **Taille de contrat** - généralement 100 000 pour les principales paires forex, 100 pour les métaux (varie selon le symbole).

---

## 🟢 Extraits minimaux

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2
from datetime import datetime, timedelta, timezone
import asyncio

# Obtenir le nombre de positions ouvertes
data = await account.positions_total()
print(f"Positions ouvertes : {data.total_positions}")
```

```python
# Obtenir tous les ordres en attente et positions ouvertes
data = await account.opened_orders()

print(f"Ordres en attente : {len(data.opened_orders)}")
print(f"Positions ouvertes : {len(data.position_infos)}")

# Afficher les positions
for pos in data.position_infos:
    print(f"Position #{pos.ticket} {pos.symbol}: ${pos.profit:+.2f}")
```

```python
# Obtenir uniquement les identifiants de ticket (léger)
data = await account.opened_orders_tickets()

print(f"Tickets d'ordres : {data.opened_orders_tickets}")
print(f"Tickets de positions : {data.opened_position_tickets}")
```

```python
# Obtenir l'historique des ordres des 7 derniers jours
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=7)

data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    sort_mode=account_helper_pb2.BMT5_SORT_BY_CLOSE_TIME_DESC,
    items_per_page=100
)

print(f"Total des ordres : {data.arrayTotal}")
for item in data.history_data:
    if item.history_deal:
        print(f"Transaction : ${item.history_deal.profit:.2f}")
```

```python
# Obtenir les positions fermées des 30 derniers jours
to_dt = datetime.now(timezone.utc)
from_dt = to_dt - timedelta(days=30)

data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_DESC,
    open_from=from_dt,
    open_to=to_dt
)

total_profit = sum(pos.profit for pos in data.history_positions)
print(f"Positions fermées : {len(data.history_positions)}")
print(f"Profit total : ${total_profit:+.2f}")
```

```python
# Obtenir les valeurs de tick pour des symboles
symbols = ["EURUSD", "GBPUSD", "USDJPY"]
data = await account.tick_value_with_size(symbols=symbols)

for info in data.symbol_tick_size_infos:
    print(f"{info.Name}: Valeur de tick=${info.TradeTickValue:.2f}, "
          f"Taille de contrat={info.TradeContractSize:.0f}")
```

```python
# Vérifier si une nouvelle position peut être ouverte (limite de positions)
data = await account.positions_total()

max_positions = 10
if data.total_positions >= max_positions:
    print("[AVERTISSEMENT] Limite de positions atteinte !")
else:
    print(f"[OK] Vous pouvez ouvrir {max_positions - data.total_positions} position(s) de plus")
```

```python
# Calculer le P/L flottant total
data = await account.opened_orders()

total_profit = sum(pos.profit for pos in data.position_infos)
print(f"P/L flottant total : ${total_profit:+.2f}")

if total_profit < 0:
    print("[AVERTISSEMENT] Compte en drawdown")
```

```python
# Surveiller les nouvelles positions
async def monitor_positions(interval: float = 5.0):
    """Surveiller les changements de positions"""
    previous_tickets = set()

    while True:
        data = await account.opened_orders_tickets()
        current_tickets = set(data.opened_position_tickets)

        new = current_tickets - previous_tickets
        closed = previous_tickets - current_tickets

        for ticket in new:
            print(f"[+] Nouvelle position : #{ticket}")
        for ticket in closed:
            print(f"[-] Position fermée : #{ticket}")

        previous_tickets = current_tickets
        await asyncio.sleep(interval)

# await monitor_positions()
```

```python
# Analyser les performances de trading
async def analyze_performance(days: int = 30):
    """Analyser les performances de trading des N derniers jours"""
    to_dt = datetime.now(timezone.utc)
    from_dt = to_dt - timedelta(days=days)

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    wins = sum(1 for pos in data.history_positions if pos.profit > 0)
    losses = sum(1 for pos in data.history_positions if pos.profit < 0)
    total = wins + losses

    win_rate = (wins / total * 100) if total > 0 else 0
    total_profit = sum(pos.profit for pos in data.history_positions)

    print(f"\nPerformances ({days} derniers jours) :")
    print(f"  Total des transactions : {total}")
    print(f"  Gagnantes : {wins} ({win_rate:.1f}%)")
    print(f"  Perdantes : {losses}")
    print(f"  Profit net : ${total_profit:+.2f}")

# await analyze_performance(days=30)
```

```python
# Calculer le profit par pip pour le dimensionnement de position
async def calculate_position_size(
    symbol: str,
    risk_amount: float,
    sl_pips: float
) -> float:
    """Calculer la taille de position en fonction du risque"""
    # Obtenir la valeur de tick
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbole {symbol} introuvable")

    info = data.symbol_tick_size_infos[0]

    # En supposant 1 lot
    profit_per_pip = info.TradeTickValue * 10  # 10 ticks par pip

    # Calculer la taille du lot
    lots = risk_amount / (sl_pips * profit_per_pip)

    print(f"Dimensionnement de position pour {symbol}:")
    print(f"  Risque : ${risk_amount:.2f}")
    print(f"  SL : {sl_pips} pips")
    print(f"  Taille du lot : {lots:.2f}")

    return lots

# Utilisation :
# lot_size = await calculate_position_size("EURUSD", risk_amount=100, sl_pips=50)
```

---

## 📚 Voir aussi

* **Informations de compte :** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - obtenir le solde, l'equity et le levier du compte
* **Informations de symbole :** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - obtenir les prix et paramètres des symboles
* **Opérations de trading :** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - placer et gérer les trades
