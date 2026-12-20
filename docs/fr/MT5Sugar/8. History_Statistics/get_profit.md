# Obtenir le profit historique (`get_profit`)

> **Méthode Sugar :** calcule le profit/la perte réalisé total pour une période donnée.

**Informations sur l'API :**

* **Méthode :** `sugar.get_profit(period, from_date, to_date)`
* **Renvoie :** le profit total sous forme de float
* **Couche :** HIGH (MT5Sugar)

---

## Signature de la méthode

```python
async def get_profit(
    self,
    period: Period = Period.TODAY,
    from_date: Optional[date] = None,
    to_date: Optional[date] = None
) -> float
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
| `float` | Profit/perte réalisé total dans la devise du compte (positif = profit, négatif = perte) |

---

## 🏛️ L'essentiel

**Ce qu'elle fait :**

- Récupère les positions fermées pour la période
- Additionne le champ profit de tous les deals
- Renvoie le P&L réalisé total
- Renvoie 0.0 s'il n'y a aucun deal

**Comportements clés :**

- Positions fermées uniquement (profit réalisé)
- Inclut à la fois les profits et les pertes
- Ne soustrait PAS la commission/le swap (utilisez `get_daily_stats` pour le net)
- Renvoie 0.0 s'il n'y a aucun deal (pas None)

---

## ⚡ Sous le capot

```
MT5Sugar.get_profit()
    ↓ appelle
MT5Sugar.get_deals(period, from_date, to_date)
    ↓ additionne order.profit pour tous les deals
    ↓ renvoie le total
```

**Chaîne d'appels :**

1. Sugar appelle get_deals() pour récupérer les positions
2. Sugar additionne le champ order.profit de toutes les positions
3. Renvoie la somme totale

**Fichiers associés :**

- Sugar : `src/pymt5/mt5_sugar.py:1473`
- Appelle get_deals : `src/pymt5/mt5_sugar.py:1437`

---

## Méthodes pratiques

Toutes ces méthodes appellent en interne `get_profit()` avec différentes périodes :

```python
# Profit du jour
profit = await sugar.get_profit_today()
# Équivaut à : await sugar.get_profit(Period.TODAY)

# Profit de cette semaine (du lundi à aujourd'hui)
profit = await sugar.get_profit_this_week()
# Équivaut à : await sugar.get_profit(Period.THIS_WEEK)

# Profit de ce mois
profit = await sugar.get_profit_this_month()
# Équivaut à : await sugar.get_profit(Period.THIS_MONTH)

# Plage de dates personnalisée
profit = await sugar.get_profit(Period.CUSTOM, date(2024, 1, 1), date(2024, 1, 31))
```

---

## Quand l'utiliser

**Utilisez `get_profit()` quand :**

- Vous faites une vérification rapide du profit sur une période
- Vous suivez la performance quotidienne/hebdomadaire/mensuelle
- Vous comparez la rentabilité entre périodes
- Vous produisez des rapports de performance

**À ne pas utiliser quand :**

- Vous avez besoin des détails des deals (utilisez `get_deals()`)
- Vous avez besoin du détail de la commission/du swap (utilisez `get_daily_stats()`)
- Vous avez besoin du profit flottant (utilisez `get_total_profit()`)

---

## 🔗 Exemples

### Exemple 1 : performance du jour

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account
from pymt5.constants import Period

async def daily_profit():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir le profit du jour
    profit = await sugar.get_profit(Period.TODAY)
    # Ou : profit = await sugar.get_profit_today()

    if profit > 0:
        print(f"Profit du jour : ${profit:.2f}")
    elif profit < 0:
        print(f"Perte du jour : ${abs(profit):.2f}")
    else:
        print("Seuil de rentabilité ou aucun trade aujourd'hui")

# Sortie :
# Profit du jour : $125.50
```

### Exemple 2 : suivi de la progression hebdomadaire

```python
async def weekly_progress():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Obtenir le profit de cette semaine
    weekly = await sugar.get_profit_this_week()

    # Obtenir le solde pour calculer le pourcentage
    balance = await sugar.get_balance()
    weekly_pct = (weekly / balance) * 100

    print(f"Performance de cette semaine :")
    print(f"  Profit : ${weekly:.2f}")
    print(f"  Rendement : {weekly_pct:+.2f}%")
```

### Exemple 3 : comparaison mensuelle

```python
from datetime import date

async def compare_months():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # Comparer les 3 derniers mois
    months = [
        ("Janvier", date(2024, 1, 1), date(2024, 1, 31)),
        ("Février", date(2024, 2, 1), date(2024, 2, 29)),
        ("Mars", date(2024, 3, 1), date(2024, 3, 31))
    ]

    print("Performance mensuelle :")
    for name, start, end in months:
        profit = await sugar.get_profit(Period.CUSTOM, start, end)
        print(f"  {name} : ${profit:+.2f}")

# Sortie :
# Performance mensuelle :
#   Janvier : $+250.30
#   Février : $-45.20
#   Mars : $+180.50
```

---

## Pièges courants

**Piège 1 : confondre avec le profit flottant**
```python
# get_profit() = profit RÉALISÉ (positions fermées)
realized = await sugar.get_profit_today()

# get_total_profit() = profit FLOTTANT (positions ouvertes)
floating = await sugar.get_total_profit()

# Ils sont différents !
print(f"Réalisé : ${realized:.2f}")
print(f"Flottant : ${floating:.2f}")
```

**Piège 2 : attendre None au lieu de 0**
```python
# Renvoie 0.0 s'il n'y a aucun trade, pas None
profit = await sugar.get_profit_today()

if profit:  # 0.0 est falsy, mais valide
    print("A réalisé un profit/une perte")
```

**Solution :** comparez explicitement
```python
profit = await sugar.get_profit_today()

if profit > 0:
    print(f"Profit : ${profit:.2f}")
elif profit < 0:
    print(f"Perte : ${abs(profit):.2f}")
else:
    print("Aucun trade ou seuil de rentabilité")
```

**Piège 3 : ne pas tenir compte de la commission/du swap**
```python
# get_profit() n'additionne que le champ order.profit
# Il ne soustrait pas la commission et le swap séparément
profit = await sugar.get_profit_today()
# Ceci est le profit brut, pas le net
```

**Solution :** utilisez get_daily_stats pour le détail
```python
stats = await sugar.get_daily_stats()
print(f"Profit brut : ${stats.total_profit:.2f}")
print(f"Commission : ${stats.total_commission:.2f}")
print(f"Swap : ${stats.total_swap:.2f}")
print(f"Profit net : ${stats.net_profit:.2f}")
```

---

## Astuces

**Astuce 1 : objectif de profit quotidien**
```python
# Définir un objectif de profit quotidien
daily_target = 100.0

profit = await sugar.get_profit_today()

if profit >= daily_target:
    print(f"Objectif atteint : ${profit:.2f}")

    # Arrêter de trader pour la journée
    await sugar.close_all_positions()
```

**Astuce 2 : comparer aujourd'hui à hier**
```python
today = await sugar.get_profit_today()
yesterday = await sugar.get_profit(Period.YESTERDAY)

change = today - yesterday
print(f"Aujourd'hui : ${today:.2f}")
print(f"Hier : ${yesterday:.2f}")
print(f"Variation : ${change:+.2f}")
```

**Astuce 3 : profit par jour de la semaine**
```python
from datetime import date, timedelta

async def profit_by_weekday():
    """Calculer le profit moyen par jour de la semaine."""
    from collections import defaultdict

    # Obtenir les données du mois dernier
    today = date.today()
    start = today.replace(day=1)

    deals = await sugar.get_deals(Period.CUSTOM, start, today)

    by_weekday = defaultdict(list)
    for deal in deals:
        weekday = deal.time_open.weekday()  # 0=lundi, 6=dimanche
        by_weekday[weekday].append(deal.profit)

    days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
    for i, day in enumerate(days):
        if by_weekday[i]:
            avg = sum(by_weekday[i]) / len(by_weekday[i])
            print(f"{day} : ${avg:.2f} en moyenne")
```

---

## 📚 Voir aussi

- [get_deals](get_deals.md) - Obtenir les deals historiques (positions)
- [get_daily_stats](get_daily_stats.md) - Statistiques quotidiennes complètes avec commission/swap
- [get_total_profit](../7.%20Position_Information/get_total_profit.md) - Profit flottant (positions ouvertes)
