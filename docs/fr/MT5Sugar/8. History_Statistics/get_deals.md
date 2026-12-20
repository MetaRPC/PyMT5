# Obtenir les deals historiques (`get_deals`)

> **Méthode Sugar :** récupère les positions fermées (deals) pour une période donnée.

**Informations sur l'API :**

* **Méthode :** `sugar.get_deals(period, from_date, to_date)`
* **Renvoie :** une liste d'objets de positions fermées
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_deals(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> List
```

---

## 🔽 Paramètres d'entrée

| Paramètre | Type | Obligatoire | Valeur par défaut | Description |
|-----------|------|----------|---------|-------------|
| `period` | `Period` | Non | `Period.TODAY` | Enum de période (TODAY, YESTERDAY, THIS_WEEK, THIS_MONTH, CUSTOM) |
| `from_date` | `Optional[date]` | Non | `None` | Date de début (obligatoire si period=CUSTOM) |
| `to_date` | `Optional[date]` | Non | `None` | Date de fin (obligatoire si period=CUSTOM) |

---

## Valeur de retour

| Type | Description |
|------|-------------|
| `List` | Liste d'objets de positions fermées (liste vide s'il n'y a aucun deal) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère les positions fermées depuis l'historique
- Prend en charge les périodes prédéfinies via l'enum Period
- Renvoie les détails complets des positions (ticket, symbole, profit, commission, swap, etc.)
- Récupère jusqu'à 10 000 positions par requête

**Comportements clés :**

- Utilise positions_history (inclut profit/commission/swap)
- Trié par heure d'ouverture croissante
- Renvoie une liste vide s'il n'y a aucun deal
- La période CUSTOM nécessite from_date et to_date

---

## ⚡ Sous le capot

```
MT5Sugar.get_deals()
    ↓ convertit la période en plage datetime
MT5Sugar._get_period_range()
    ↓ appelle
MT5Service.get_positions_history()
    ↓ appelle
MT5Account.positions_history()
    ↓ gRPC protobuf
AccountHelperService.PositionsHistory()
    ↓ terminal MT5
```

**Chaîne d'appels :**

1. Sugar convertit l'enum Period en plage datetime
2. Sugar appelle Service.get_positions_history() avec la plage de dates
3. Service transmet à Account.positions_history()
4. Account envoie la requête gRPC au terminal
5. Renvoie la liste des history_positions (jusqu'à 10 000)

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1437`
- Service : `src/pymt5/mt5_service.py:810`
- Account : `package/MetaRpcMT5/helpers/mt5_account.py:1475`

---

## Méthodes pratiques

Toutes ces méthodes appellent en interne `get_deals()` avec différentes périodes :

```python
# Deals du jour
deals = await sugar.get_deals_today()
# Équivaut à : await sugar.get_deals(Period.TODAY)

# Deals d'hier
deals = await sugar.get_deals_yesterday()
# Équivaut à : await sugar.get_deals(Period.YESTERDAY)

# Deals de cette semaine (du lundi à aujourd'hui)
deals = await sugar.get_deals_this_week()
# Équivaut à : await sugar.get_deals(Period.THIS_WEEK)

# Deals de ce mois
deals = await sugar.get_deals_this_month()
# Équivaut à : await sugar.get_deals(Period.THIS_MONTH)

# Plage de dates personnalisée
deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))
# Équivaut à : await sugar.get_deals(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Quand l'utiliser

**Utilisez `get_deals()` quand :**

- Vous analysez l'historique de trading
- Vous calculez des statistiques (taux de réussite, profit moyen, etc.)
- Vous passez en revue des trades passés
- Vous construisez un journal de trading

**À ne pas utiliser quand :**

- Vous avez seulement besoin du total du profit (utilisez `get_profit()`)
- Vous avez besoin des positions ouvertes actuelles (utilisez `get_open_positions()`)
- Vous avez besoin de données en temps réel (ceci est historique)

---

## 🔗 Exemples

### Exemple 1 : deals du jour

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def todays_deals():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir les deals du jour
    deals = await sugar.get_deals(Period.TODAY)
    # Ou : deals = await sugar.get_deals_today()

    print(f"Deals du jour : {len(deals)}")

    for deal in deals:
        print(f"#{deal.ticket} : {deal.symbol} {deal.volume} lots, "
              f"Profit : ${deal.profit:.2f}")

# Sortie :
# Deals du jour : 5
# #123456 : EURUSD 0.1 lots, Profit : $12.50
# #123457 : GBPUSD 0.05 lots, Profit : -$3.20
```

### Exemple 2 : performance de cette semaine

```python
from datetime import date

async def weekly_performance():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir les deals de cette semaine
    deals = await sugar.get_deals_this_week()

    if deals:
        # Calculer les statistiques
        total_trades = len(deals)
        winning = sum(1 for d in deals if d.profit > 0)
        losing = sum(1 for d in deals if d.profit < 0)
        win_rate = (winning / total_trades) * 100

        total_profit = sum(d.profit for d in deals)

        print(f"Performance de cette semaine :")
        print(f"  Total des trades : {total_trades}")
        print(f"  Taux de réussite : {win_rate:.1f}%")
        print(f"  P&L total : ${total_profit:.2f}")
```

### Exemple 3 : analyse d'une plage de dates personnalisée

```python
from datetime import date

async def january_analysis():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir les deals de janvier 2024
    deals = await sugar.get_deals(
        period=Period.CUSTOM,
        from_date=date(2024, 1, 1),
        to_date=date(2024, 1, 31)
    )
    # Ou : deals = await sugar.get_deals_date_range(date(2024, 1, 1), date(2024, 1, 31))

    # Analyser par symbole
    from collections import defaultdict
    by_symbol = defaultdict(list)

    for deal in deals:
        by_symbol[deal.symbol].append(deal)

    print("Janvier 2024 par symbole :")
    for symbol, symbol_deals in by_symbol.items():
        profit = sum(d.profit for d in symbol_deals)
        print(f"  {symbol} : {len(symbol_deals)} trades, ${profit:.2f}")
```

---

## Pièges courants

**Piège 1 : from_date/to_date manquants pour la période CUSTOM**
```python
# ERREUR : CUSTOM nécessite des dates
try:
    deals = await sugar.get_deals(Period.CUSTOM)
except ValueError as e:
    print(e)  # "from_date and to_date required for CUSTOM period"
```

**Solution :** fournissez toujours des dates pour CUSTOM
```python
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2024, 1, 1),
    to_date=date(2024, 1, 31)
)
```

**Piège 2 : supposer que la liste n'est jamais vide**
```python
# ERREUR : plante s'il n'y a aucun deal
deals = await sugar.get_deals_today()
first_deal = deals[0]  # IndexError si vide
```

**Solution :** vérifiez si la liste est vide
```python
deals = await sugar.get_deals_today()

if deals:
    first_deal = deals[0]
else:
    print("Aucun deal aujourd'hui")
```

**Piège 3 : dépasser la limite de 10 000 positions**
```python
# Obtenir les deals de toute l'année
deals = await sugar.get_deals(
    Period.CUSTOM,
    from_date=date(2023, 1, 1),
    to_date=date(2023, 12, 31)
)
# Renvoie au maximum 10 000 positions
```

**Solution :** découpez les grandes plages de dates
```python
# Obtenir les deals mois par mois pour les grandes plages
from datetime import date, timedelta

all_deals = []
start = date(2023, 1, 1)
end = date(2023, 12, 31)

current = start
while current <= end:
    month_end = min(current.replace(day=28) + timedelta(days=4), end)
    month_end = month_end.replace(day=1) - timedelta(days=1)

    deals = await sugar.get_deals(Period.CUSTOM, current, month_end)
    all_deals.extend(deals)

    current = month_end + timedelta(days=1)
```

---

## Astuces

**Astuce 1 : calculer le taux de réussite**

```python
deals = await sugar.get_deals_today()

if deals:
    winners = [d for d in deals if d.profit > 0]
    losers = [d for d in deals if d.profit < 0]

    win_rate = (len(winners) / len(deals)) * 100
    print(f"Taux de réussite : {win_rate:.1f}%")
```

**Astuce 2 : trouver le meilleur/pire trade**
```python
deals = await sugar.get_deals_this_week()

if deals:
    best = max(deals, key=lambda d: d.profit)
    worst = min(deals, key=lambda d: d.profit)

    print(f"Meilleur trade : #{best.ticket} ${best.profit:.2f}")
    print(f"Pire trade : #{worst.ticket} ${worst.profit:.2f}")
```

**Astuce 3 : profit moyen par trade**
```python
deals = await sugar.get_deals_this_month()

if deals:
    total_profit = sum(d.profit for d in deals)
    avg_profit = total_profit / len(deals)

    print(f"Moyenne par trade : ${avg_profit:.2f}")
```

---

## 📚 Voir aussi

- [get_profit](get_profit.md) - Obtenir le profit total pour une période
- [get_daily_stats](get_daily_stats.md) - Statistiques quotidiennes complètes
- [get_open_positions](../7.%20Position_Information/get_open_positions.md) - Positions actuelles
