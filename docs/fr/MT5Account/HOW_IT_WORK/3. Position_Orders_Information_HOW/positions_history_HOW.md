## positions_history — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `positions_history()` pour récupérer **l'historique des positions clôturées sur une période donnée** et l'utiliser pour **exporter les données vers un format externe (CSV)**.

Dans ce scénario, la méthode sert de source de données historiques, tandis que toute la logique de formatage, de calcul et d'enregistrement du résultat est implémentée du côté du code utilisateur.

---

## Signature de la méthode

```python
async def positions_history(
    sort_type: AH_ENUM_POSITIONS_HISTORY_SORT_TYPE,
    open_from: Optional[datetime] = None,
    open_to: Optional[datetime] = None,
    page: int = 0,
    size: int = 0,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* la méthode est asynchrone et s'appelle avec `await`
* `open_from` / `open_to` définissent la plage temporelle d'ouverture des positions
* `size=0` signifie que tous les enregistrements sont renvoyés dans une seule réponse
* la méthode renvoie uniquement les données historiques, sans aucune agrégation

---

## 🧩 Exemple de code — Exporter l'historique des positions vers un CSV

```python
import csv

async def export_positions_to_csv(
    account: MT5Account,
    from_dt: datetime,
    to_dt: datetime,
    filename: str = "positions_history.csv"
):
    """Exporter les positions clôturées vers CSV"""

    data = await account.positions_history(
        sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
        open_from=from_dt,
        open_to=to_dt
    )

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.writer(f)
        writer.writerow([
            'Ticket', 'Symbole', 'Heure d’ouverture', 'Heure de clôture',
            'Volume', 'Prix d’ouverture', 'Prix de clôture',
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
```

Cet exemple illustre un scénario complet d'export de données au niveau utilisateur, construit par-dessus une méthode de bas niveau.

---

## 🟢 Explication détaillée

---

### 1️⃣ Appel de la méthode positions_history

```python
data = await account.positions_history(
    sort_type=account_helper_pb2.AH_POSITION_OPEN_TIME_ASC,
    open_from=from_dt,
    open_to=to_dt
)
```

À cette étape :

* une seule requête asynchrone est envoyée au serveur
* le serveur filtre les positions historiques par heure d'ouverture
* les données sont renvoyées sous forme de liste `history_positions`

La méthode n'effectue aucun calcul et ne modifie pas les données.

---

### 2️⃣ Préparation du fichier CSV

```python
with open(filename, 'w', newline='', encoding='utf-8') as f:
    writer = csv.writer(f)
```

Il s'agit entièrement de logique utilisateur :

* choix du format (CSV)
* encodage
* méthode d'écriture des données

L'API ne participe pas à ce processus.

---

### 3️⃣ Écriture de l'en-tête

```python
writer.writerow([
    'Ticket', 'Symbole', 'Heure d’ouverture', 'Heure de clôture',
    'Volume', 'Prix d’ouverture', 'Prix de clôture',
    'Profit', 'Commission', 'Swap', 'Total'
])
```

Les en-têtes de colonnes :

* sont définis par l'utilisateur
* reflètent l'ensemble de champs sélectionné

---

### 4️⃣ Parcours des positions historiques

```python
for pos in data.history_positions:
```

Chaque élément `pos` représente une position clôturée et contient :

* des identifiants
* les prix d'ouverture et de clôture
* des métriques financières

---

### 5️⃣ Conversion de l'heure

```python
open_time = pos.open_time.ToDatetime()
close_time = pos.close_time.ToDatetime()
```

Les valeurs d'heure :

* arrivent au format protobuf
* sont converties en `datetime` pour un formatage pratique

---

### 6️⃣ Calculs utilisateur

```python
total = pos.profit - pos.commission + pos.swap
```

Calcul du résultat final de la position :

* effectué côté client
* l'API ne calcule pas de valeurs agrégées

---

### 7️⃣ Écriture d'une ligne dans le CSV

```python
writer.writerow([...])
```

À cette étape :

* les champs requis de la position sont sélectionnés
* les données sont converties au format texte
* une ligne du fichier CSV est formée

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`positions_history()`** :

* renvoie l'historique des positions selon les filtres spécifiés
* effectue le tri et le filtrage temporel
* n'analyse ni ne formate les données

**Le code utilisateur** :

* définit le format d'export
* effectue les calculs
* gère la sortie des données

---

## Résumé

Cet exemple illustre le modèle standard de travail avec les données historiques :

> **récupérer l'historique → transformer les données → enregistrer vers un format externe**

La méthode `positions_history()` fournit l'accès aux positions historiques, tandis que toute la logique d'export et de traitement des données est entièrement implémentée du côté de l'utilisateur.
