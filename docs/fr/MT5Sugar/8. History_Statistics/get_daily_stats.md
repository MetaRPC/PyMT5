# Obtenir les statistiques quotidiennes (`get_daily_stats`)

> **Méthode Sugar :** renvoie des statistiques de trading complètes pour un jour précis.

**Informations sur l'API :**

* **Méthode :** `sugar.get_daily_stats(target_date)`
* **Renvoie :** une dataclass `DailyStats` contenant des statistiques complètes
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_daily_stats(self, target_date: Optional[date] = None) -> DailyStats
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `target_date` | `Optional[date]` | Non | `None` | Date pour laquelle obtenir les statistiques (None = aujourd'hui) |

---

## Valeur de retour

Dataclass `DailyStats` avec les champs suivants :

| Champ | Type | Description |
|-------|------|-------------|
| `date` | `date` | La date de ces statistiques |
| `deals_count` | `int` | Nombre de positions fermées |
| `profit` | `float` | Profit/perte brut total |
| `commission` | `float` | Commission totale payée |
| `swap` | `float` | Swap total (rollover) |
| `volume` | `float` | Volume total tradé en lots |

**Champ calculé :**

- `net_profit = profit + commission + swap` (à calculer manuellement)

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère toutes les positions fermées du jour spécifié
- Calcule des statistiques complètes
- Renvoie un objet DailyStats structuré
- Inclut le détail de la commission et du swap

**Comportements clés :**

- Par défaut, aujourd'hui si aucune date n'est spécifiée
- Récupère jusqu'à 10 000 positions
- La commission est généralement négative
- Le swap peut être positif ou négatif
- Renvoie des statistiques même s'il n'y a aucun deal (tout à zéro)

---

## ⚡ Sous le capot

```
MT5Sugar.get_daily_stats()
    ↓ convertit la date en plage datetime
    ↓ appelle
MT5Service.get_positions_history()
    ↓ parcourt les positions
    ↓ additionne profit, commission, swap, volume
    ↓ renvoie la dataclass DailyStats
```

**Chaîne d'appels :**

1. Sugar convertit la date en plage datetime (00:00:00 à 23:59:59)
2. Sugar appelle Service.get_positions_history() pour le jour
3. Sugar parcourt history_positions
4. Sugar additionne : profit, commission, swap, volume
5. Renvoie la dataclass DailyStats avec les résultats

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:2061`
- DailyStats : `src/pymt5/mt5_sugar.py:209`
- Service : `src/pymt5/mt5_service.py:810`

---

## Quand l'utiliser

**Utilisez `get_daily_stats()` quand :**

- Vous avez besoin d'un détail quotidien complet
- Vous suivez les coûts de commission
- Vous analysez le profit net après frais
- Vous produisez des rapports de performance quotidiens
- Vous analysez le volume

**À ne pas utiliser quand :**

- Vous avez seulement besoin du profit brut (utilisez `get_profit()`)
- Vous avez besoin des détails des deals (utilisez `get_deals()`)
- Vous avez besoin de statistiques sur plusieurs jours (appelez plusieurs fois)

---

## 🔗 Exemples

### Exemple 1 : statistiques complètes du jour

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def daily_report():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir les statistiques du jour
    stats = await sugar.get_daily_stats()

    # Calculer le profit net
    net_profit = stats.profit + stats.commission + stats.swap

    print(f"Rapport quotidien pour {stats.date} :")
    print(f"  Trades : {stats.deals_count}")
    print(f"  Volume : {stats.volume} lots")
    print(f"  Profit brut : ${stats.profit:.2f}")
    print(f"  Commission : ${stats.commission:.2f}")
    print(f"  Swap : ${stats.swap:.2f}")
    print(f"  Profit net : ${net_profit:.2f}")

# Sortie :
# Rapport quotidien pour 2026-02-03 :
#   Trades : 12
#   Volume : 1.5 lots
#   Profit brut : $180.50
#   Commission : $-15.30
#   Swap : $-2.10
#   Profit net : $163.10
```

### Exemple 2 : comparer plusieurs jours

```python
from datetime import date, timedelta

async def compare_days():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir les 5 derniers jours
    print("Performance des 5 derniers jours :")

    for i in range(5):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        net = stats.profit + stats.commission + stats.swap

        print(f"{target} : {stats.deals_count} trades, "
              f"${net:+.2f} P&L net")

# Sortie :
# Performance des 5 derniers jours :
# 2026-02-03 : 12 trades, $+163.10 P&L net
# 2026-02-02 : 8 trades, $-45.20 P&L net
# 2026-02-01 : 15 trades, $+220.50 P&L net
```

### Exemple 3 : analyse des coûts

```python
async def cost_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    stats = await sugar.get_daily_stats()

    if stats.deals_count > 0:
        # Calculer les coûts par trade
        avg_commission = abs(stats.commission) / stats.deals_count
        total_costs = abs(stats.commission) + abs(stats.swap)
        costs_pct = (total_costs / abs(stats.profit)) * 100 if stats.profit != 0 else 0

        print(f"Analyse des coûts :")
        print(f"  Commission moyenne par trade : ${avg_commission:.2f}")
        print(f"  Coûts de trading totaux : ${total_costs:.2f}")
        print(f"  Coûts en % du profit brut : {costs_pct:.1f}%")
```

---

## Pièges courants

**Piège 1 : oublier que la commission est négative**
```python
stats = await sugar.get_daily_stats()

# ERREUR : la commission est déjà négative, ne la soustrayez pas à nouveau
net_profit = stats.profit - stats.commission  # FAUX !

# CORRECT : la commission est négative, donc ajoutez-la
net_profit = stats.profit + stats.commission  # JUSTE
```

**Piège 2 : ne pas vérifier deals_count**
```python
stats = await sugar.get_daily_stats()

# Calculer une moyenne sans vérifier le zéro
avg_profit = stats.profit / stats.deals_count  # ZeroDivisionError s'il n'y a aucun deal
```

**Solution :** vérifiez toujours deals_count d'abord
```python
stats = await sugar.get_daily_stats()

if stats.deals_count > 0:
    avg_profit = stats.profit / stats.deals_count
else:
    avg_profit = 0.0
```

**Piège 3 : s'attendre à ce que des données historiques existent**
```python
# Demander une date antérieure à l'existence du compte
stats = await sugar.get_daily_stats(date(2020, 1, 1))
# Renvoie tout à zéro, pas une erreur
```

**Solution :** vérifiez si des données existent
```python
stats = await sugar.get_daily_stats(date(2020, 1, 1))

if stats.deals_count == 0:
    print("Aucun trade à cette date")
```

---

## Astuces

**Astuce 1 : fonction utilitaire de calcul du profit net**
```python
def calculate_net(stats):
    """Calculer le profit net à partir de DailyStats."""
    return stats.profit + stats.commission + stats.swap

stats = await sugar.get_daily_stats()
net = calculate_net(stats)
print(f"Profit net : ${net:.2f}")
```

**Astuce 2 : récapitulatif hebdomadaire**
```python
from datetime import date, timedelta

async def weekly_summary():
    """Agréger les statistiques de la semaine."""
    total_deals = 0
    total_profit = 0.0
    total_commission = 0.0
    total_swap = 0.0
    total_volume = 0.0

    # Obtenir les 7 derniers jours
    for i in range(7):
        target = date.today() - timedelta(days=i)
        stats = await sugar.get_daily_stats(target)

        total_deals += stats.deals_count
        total_profit += stats.profit
        total_commission += stats.commission
        total_swap += stats.swap
        total_volume += stats.volume

    net_profit = total_profit + total_commission + total_swap

    print(f"Récapitulatif hebdomadaire :")
    print(f"  Total des trades : {total_deals}")
    print(f"  Volume total : {total_volume} lots")
    print(f"  Profit net : ${net_profit:.2f}")
```

**Astuce 3 : calcul du facteur de profit**
```python
async def profit_factor():
    """Calculer le facteur de profit (profit brut / perte brute)."""
    from datetime import date, timedelta

    gross_profit = 0.0
    gross_loss = 0.0

    # Obtenir ce mois-ci
    for i in range(30):
        target = date.today() - timedelta(days=i)
        deals = await sugar.get_deals(Period.CUSTOM, target, target)

        for deal in deals:
            if deal.profit > 0:
                gross_profit += deal.profit
            else:
                gross_loss += abs(deal.profit)

    if gross_loss > 0:
        pf = gross_profit / gross_loss
        print(f"Facteur de profit : {pf:.2f}")
    else:
        print("Aucun trade perdant")
```

---

## 📚 Voir aussi

- [get_deals](get_deals.md) - Obtenir les deals historiques
- [get_profit](get_profit.md) - Obtenir le profit brut pour une période
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Profit flottant
