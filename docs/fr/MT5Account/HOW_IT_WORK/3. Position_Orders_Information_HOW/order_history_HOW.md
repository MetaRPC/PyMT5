## order_history — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `order_history()` pour récupérer **les données historiques de trading d'une plage temporelle donnée** et effectuer une **analyse personnalisée des trades** côté client.

Dans ce scénario, la méthode est utilisée comme source de données brutes pour calculer :

* le nombre de trades gagnants
* le nombre de trades perdants
* le win rate
* le profit et la perte totaux

Toute la logique analytique est implémentée dans le code utilisateur.

---

## Signature de la méthode

```python
async def order_history(
    from_dt: datetime,
    to_dt: datetime,
    sort_mode: BMT5_ENUM_ORDER_HISTORY_SORT_TYPE = BMT5_SORT_BY_CLOSE_TIME_ASC,
    page_number: int = 0,
    items_per_page: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `from_dt` / `to_dt` définissent la plage temporelle de récupération de l'historique
* `items_per_page=0` désactive la pagination et renvoie toutes les données en une fois
* La méthode renvoie les enregistrements historiques sans aucune analyse

---

## 🧩 Exemple de code — Analyse des trades gagnants et perdants

```python
async def analyze_win_loss(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime
) -> dict:
    """Analyser les trades gagnants et perdants"""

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

    print("Statistiques de trading :")
    print(f"  Total des trades : {total_trades}")
    print(f"  Gagnants : {wins} ({win_rate:.1f}%)")
    print(f"  Perdants : {losses}")
    print(f"  Profit des gagnants : ${total_win_profit:.2f}")
    print(f"  Résultat des perdants : ${total_loss_profit:.2f}")
    print(f"  Profit net : ${result['net_profit']:+.2f}")

    return result
```

Cet exemple illustre un flux d'analyse complet au niveau utilisateur, construit par-dessus des données historiques brutes.

---

## 🟢 Explication détaillée

---

### 1️⃣ Appel de la méthode order_history

```python
data = await account.order_history(
    from_dt=from_dt,
    to_dt=to_dt,
    items_per_page=0
)
```

À cette étape :

* une seule requête asynchrone est effectuée
* le serveur renvoie tous les enregistrements historiques de la plage temporelle donnée
* aucun filtrage, agrégation ou classification n'est appliqué

Le résultat représente des **données historiques de trading brutes**.

---

### 2️⃣ Initialisation des compteurs et accumulateurs

```python
wins = 0
losses = 0
total_win_profit = 0.0
total_loss_profit = 0.0
```

Ces variables font partie de la logique utilisateur :

* l'API ne tient pas de statistiques gains/pertes
* tous les compteurs sont initialisés manuellement

---

### 3️⃣ Parcours des enregistrements historiques

```python
for item in data.history_data:
```

`history_data` est une liste d'enregistrements historiques.

Chaque enregistrement peut représenter différentes entités (ordres, deals, etc.), le code utilisateur doit donc décider de ce qu'il traite.

---

### 4️⃣ Filtrage des seuls deals exécutés

```python
if item.history_deal:
```

Dans cet exemple :

* seuls les deals exécutés sont analysés
* les enregistrements sans deal sont ignorés

Cette règle de filtrage est entièrement définie par l'utilisateur.

---

### 5️⃣ Classification des trades selon le profit

```python
profit = item.history_deal.profit
```

La valeur du profit est ensuite classée :

```python
if profit > 0:
    wins += 1
    total_win_profit += profit
elif profit < 0:
    losses += 1
    total_loss_profit += profit
```

L'API ne définit pas ce qui constitue un gain ou une perte.

---

### 6️⃣ Calcul des statistiques finales

```python
total_trades = wins + losses
win_rate = (wins / total_trades * 100) if total_trades > 0 else 0
```

Tous les calculs statistiques sont effectués dans le code utilisateur, y compris le traitement des cas limites.

---

### 7️⃣ Construction de l'objet résultat

```python
result = {
    "total_trades": total_trades,
    "wins": wins,
    "losses": losses,
    "win_rate": win_rate,
    "net_profit": total_win_profit + total_loss_profit
}
```

Le résultat analytique final est une construction purement côté client.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`order_history()`** :

* récupère les enregistrements historiques de trading
* filtre par plage temporelle
* prend en charge le tri et la pagination
* n'analyse ni n'agrège les données

**Le code utilisateur** :

* sélectionne les enregistrements à traiter
* définit la logique gain/perte
* calcule les statistiques
* produit la sortie analytique

---

## Résumé

Cet exemple illustre le modèle standard de travail avec les données historiques :

> **récupérer l'historique brut → filtrer les enregistrements → analyser les résultats → construire les statistiques**

La méthode `order_history()` fournit l'accès aux données historiques, tandis que toute la logique analytique et décisionnelle reste du côté de l'utilisateur.
