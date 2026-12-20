## on_position_profit — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de streaming de bas niveau `on_position_profit()` pour **réagir en temps réel aux variations de profit des positions ouvertes** et exécuter des actions de trading automatiques lorsqu'une condition spécifiée est remplie.

Dans ce cas, un take-profit logique est implémenté :

> si le profit d'une position atteint une valeur donnée, la position est automatiquement fermée.

Important : il ne s'agit **pas d'un TP côté serveur**, mais d'une logique utilisateur construite au-dessus du stream de mises à jour.

---

## Signature de la méthode

```python
async def on_position_profit(
    interval_ms: int,
    ignore_empty: bool = True,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionProfitData]
```

Points clés :

* la méthode est asynchrone et en streaming (`async for`)
* fonctionne dans le temps, et non comme un appel ponctuel
* renvoie des **mises à jour**, et non un instantané complet de l'état
* ne prend pas de décisions de trading

---

## 🧩 Exemple de code — Take-profit automatique sur objectif de profit

```python
async for update in account.on_position_profit(
    interval_ms=500,
    ignore_empty=True
):
    for pos in update.updated_positions:
        if pos.profit >= target_profit:
            close_req = OrderCloseRequest(
                ticket=pos.ticket,
                volume=0,
                slippage=20,
                comment="Auto TP"
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[SUCCÈS] Position #{pos.ticket} fermée")
            else:
                print(f"[ÉCHEC] Code : {result.returned_code}")
                print(f"Description : {result.returned_code_description}")
```

---

## 🟢 Explication détaillée

---

### 1️⃣ S'abonner au stream de mises à jour de profit

```python
async for update in account.on_position_profit(...):
```

À cette étape :

* un abonnement aux mises à jour de profit est créé
* le serveur envoie périodiquement des données
* la boucle s'exécute jusqu'à son arrêt explicite

Il s'agit d'un **stream**, et non d'une requête ordinaire.

---

### 2️⃣ Intervalle de mise à jour

```python
interval_ms=500
```

Le paramètre définit :

* la fréquence d'interrogation du serveur
* l'équilibre entre fraîcheur et charge

La méthode ne fonctionne pas « sur événement de marché », mais à un intervalle spécifié.

---

### 3️⃣ Filtrer les mises à jour vides

```python
ignore_empty=True
```

Lorsque cette option est activée :

* les trames sans changement sont ignorées
* le code utilisateur ne reçoit que des événements pertinents

Cela simplifie le traitement et réduit le bruit.

---

### 4️⃣ Travailler uniquement avec les positions modifiées

```python
for pos in update.updated_positions:
```

Important :

* toutes les positions n'arrivent pas à chaque mise à jour
* seulement celles dont le profit a changé
* il s'agit d'un schéma typique piloté par les événements

---

### 5️⃣ Vérifier la condition utilisateur

```python
if pos.profit >= target_profit:
```

Ici s'exécute **la logique métier de l'utilisateur** :

* l'API ne sait pas ce qu'est l'objectif de profit
* l'API ne compare pas les valeurs
* l'API ne fait que rapporter des faits

---

### 6️⃣ Déclencher une action de trading

```python
result = await account.order_close(close_req)
```

Lorsque la condition est remplie :

* une commande de fermeture de position est envoyée
* l'état du compte peut changer
* une opération de trading réelle est exécutée

---

### 7️⃣ Vérifier le résultat de la fermeture

```python
if result.returned_code == 10009:
```

Même une fermeture automatique :

* n'est pas considérée comme réussie par défaut
* nécessite une vérification du résultat (code 10009 = exécution réussie)
* peut être rejetée par le serveur

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`on_position_profit()`** :

* fournit le stream de mises à jour de profit
* ne prend pas de décisions
* ne ferme pas de positions

**`order_close()`** :

* exécute l'action de trading
* tente de fermer la position
* renvoie le résultat

**Le code utilisateur** :

* définit l'objectif de profit
* prend la décision de fermeture
* relie l'événement et l'action

---

## Schéma architectural

Cet exemple illustre un schéma fondamental :

> **stream → condition → action**

Ou en termes de stratégie de trading :

> **observation → déclencheur → exécution**

---

## Résumé

La méthode `on_position_profit()` est conçue pour **le contrôle réactif de l'état des positions**.

Elle permet de construire des stratégies de gestion personnalisées :

* take-profit
* logique de trailing
* sorties basées sur le risque

tout en restant strictement une source de données de bas niveau, et non un mécanisme de prise de décision.
