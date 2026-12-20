## opened_orders — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `opened_orders()` pour obtenir **un instantané de l'état actuel du compte de trading** :

* la liste des ordres en attente
* la liste des positions ouvertes

La méthode sert à surveiller le compte, afficher l'état du trading et prendre des décisions ultérieures.

---

## Signature de la méthode

```python
async def opened_orders(
    sort_mode: BMT5_ENUM_OPENED_ORDER_SORT_TYPE = BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `sort_mode` n'affecte **que l'ordre des ordres en attente**
* les positions sont renvoyées sans tri
* La méthode renvoie un seul objet d'état agrégé

---

## 🧩 Exemple de code — Obtenir les ordres en attente et les positions ouvertes

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)

print(f"Ordres en attente : {len(data.opened_orders)}")
print(f"Positions ouvertes : {len(data.position_infos)}")

# Afficher les positions
for pos in data.position_infos:
    print(
        f"Position #{pos.ticket} {pos.symbol}: "
        f"{pos.volume} lots @ {pos.price_open}, P/L: ${pos.profit:.2f}"
    )

# Afficher les ordres
for order in data.opened_orders:
    print(
        f"Order #{order.ticket} {order.symbol}: "
        f"{order.volume_initial} lots @ {order.price_open}"
    )
```

Cet exemple montre comment travailler avec le résultat sans filtrage ni transformation supplémentaires.

---

## 🟢 Explication détaillée

---

### 1️⃣ Appel de la méthode opened_orders

```python
data = await account.opened_orders(
    sort_mode=account_helper_pb2.BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC,
    deadline=deadline
)
```

À cette étape :

* une seule requête asynchrone est effectuée
* le serveur forme l'état de trading actuel du compte
* les données sont renvoyées dans un seul objet

Cet objet représente **un instantané de l'état à un moment précis**.

---

### 2️⃣ Structure du résultat

La réponse contient deux listes indépendantes :

```python
data.opened_orders     # ordres en attente
data.position_infos    # positions ouvertes
```

Ce sont des entités fondamentalement différentes :

* positions — trades déjà ouverts
* ordres — instructions en attente d'exécution

Elles sont renvoyées ensemble car elles reflètent le même état du compte.

---

### 3️⃣ Comptage des ordres et des positions

```python
len(data.opened_orders)
len(data.position_infos)
```

Ici :

* les listes sont déjà formées par le serveur
* le client se contente de compter les éléments

La méthode ne filtre ni ne masque les données.

---

### 4️⃣ Parcours des positions ouvertes

```python
for pos in data.position_infos:
```

Chaque élément de la liste des positions contient un ensemble de champs, tels que :

* `ticket` — identifiant de la position
* `symbol` — instrument de trading
* `volume` — volume de la position
* `price_open` — prix d'ouverture
* `profit` — profit ou perte actuel

Le code utilisateur :

* sélectionne les champs nécessaires
* formate l'affichage
* décide de ce qu'il considère comme important

---

### 5️⃣ Parcours des ordres en attente

```python
for order in data.opened_orders:
```

Les ordres en attente :

* n'ont pas de profit actuel
* utilisent `volume_initial` au lieu de `volume`
* existent séparément des positions

Cela souligne pourquoi la méthode renvoie deux listes différentes.

---

### 6️⃣ Le rôle du paramètre sort_mode

```python
sort_mode=BMT5_OPENED_ORDER_SORT_BY_OPEN_TIME_ASC
```

Important :

* le tri s'applique **uniquement aux ordres en attente**
* les positions ne sont pas triées
* le tri est effectué côté serveur

Le client reçoit une liste d'ordres déjà ordonnée.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`opened_orders()`** :

* renvoie l'état actuel des ordres et des positions
* agrège les données côté serveur
* ne les filtre ni ne les analyse
* ne prend aucune décision de trading

**Le code utilisateur** :

* décide quels champs utiliser
* comment afficher les données
* quelles actions effectuer ensuite

---

## Résumé

Cet exemple illustre le modèle de base du travail avec les méthodes de bas niveau agrégatrices :

> **obtenir un instantané de l'état → analyser les données → prendre une décision**

La méthode `opened_orders()` fournit l'état de trading actuel, tandis que toute la logique d'analyse et les actions ultérieures restent du côté du code utilisateur.
