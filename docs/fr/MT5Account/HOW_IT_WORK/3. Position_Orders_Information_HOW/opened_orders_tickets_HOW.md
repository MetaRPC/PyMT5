## opened_orders_tickets — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `opened_orders_tickets()` pour suivre **les changements de l'état du compte de trading par identifiants (ticket IDs)**.

Contrairement à `opened_orders()`, qui renvoie des informations détaillées, cette méthode est conçue pour une **surveillance légère des changements** :

* apparition de nouveaux ordres ou positions
* clôture de ceux qui existent déjà

Elle est particulièrement utile pour la surveillance en arrière-plan et la logique réactive.

---

## Signature de la méthode

```python
async def opened_orders_tickets(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* la méthode est asynchrone et s'appelle avec `await`
* n'accepte pas de paramètres de filtrage
* renvoie uniquement des identifiants (tickets)
* ne contient pas d'informations détaillées sur les ordres ou les positions

---

## 🧩 Exemple de code — Surveiller les changements par tickets

```python
async def monitor_tickets(account: MT5Account, interval: float = 5.0):
    previous_tickets = set()

    while True:
        try:
            data = await account.opened_orders_tickets()

            current_tickets = set(
                data.opened_orders_tickets + data.opened_position_tickets
            )

            if previous_tickets:
                new = current_tickets - previous_tickets
                closed = previous_tickets - current_tickets

                for ticket in new:
                    print(f"[+] Nouveau ticket : #{ticket}")
                for ticket in closed:
                    print(f"[-] Ticket clôturé : #{ticket}")

            previous_tickets = current_tickets

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)
```

Cet exemple implémente une simple boucle d'observation pour suivre les changements de l'état du trading.

---

## 🟢 Explication détaillée

---

### 1️⃣ Mémorisation de l'état précédent

```python
previous_tickets = set()
```

* un `set` est utilisé pour une comparaison rapide
* il stocke les tickets de l'itération précédente

---

### 2️⃣ Obtention de la liste actuelle des tickets

```python
data = await account.opened_orders_tickets()
```

À cette étape :

* un seul appel asynchrone est effectué
* le serveur renvoie :

  * `opened_orders_tickets`
  * `opened_position_tickets`

Ce sont deux listes indépendantes d'identifiants numériques.

---

### 3️⃣ Fusion des ordres et des positions

```python
current_tickets = set(
    data.opened_orders_tickets + data.opened_position_tickets
)
```

Ici :

* les listes sont fusionnées
* converties en un `set`
* l'état actuel des tickets du compte est formé

---

### 4️⃣ Comparaison des états

```python
new = current_tickets - previous_tickets
closed = previous_tickets - current_tickets
```

La logique standard des opérations sur les ensembles est utilisée :

* `new` — les tickets apparus depuis la dernière interrogation
* `closed` — les tickets qui ont disparu

---

### 5️⃣ Réaction aux changements

```python
for ticket in new:
    print(f"[+] Nouveau ticket : #{ticket}")
```

Le code utilisateur :

* décide lui-même comment réagir
* peut journaliser, mettre à jour l'UI, déclencher une logique

La méthode de l'API n'interprète pas les changements.

---

### 6️⃣ Mise à jour de l'état

```python
previous_tickets = current_tickets
```

L'état actuel est enregistré pour la prochaine itération de la boucle.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`opened_orders_tickets()`** :

* renvoie uniquement les identifiants des ordres et des positions
* ne contient ni prix, ni volumes, ni profit
* ne suit pas les changements dans le temps

**`monitor_tickets()`** :

* implémente la boucle d'interrogation
* compare les états
* détermine ce qui est apparu et ce qui a disparu
* prend les décisions

---

## Résumé

Cet exemple illustre le modèle de **surveillance légère de l'état** :

> **obtenir les identifiants → comparer les états → réagir aux changements**

La méthode `opened_orders_tickets()` fournit l'ensemble minimal de données pour suivre les changements, tandis que toute la logique de surveillance et d'interprétation est implémentée du côté du code utilisateur.
