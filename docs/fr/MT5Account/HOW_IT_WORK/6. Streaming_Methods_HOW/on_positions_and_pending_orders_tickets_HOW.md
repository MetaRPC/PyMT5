## on_positions_and_pending_orders_tickets — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple présente un **scénario d'utilisation complet** de la méthode de streaming de bas niveau `on_positions_and_pending_orders_tickets()` pour suivre les changements de l'état de trading du compte et transformer ces changements en événements définis par l'utilisateur.

Idée principale de l'exemple :

> Le serveur **n'indique pas ce qui s'est exactement produit** — il ne renvoie que l'état actuel.
> Toute l'interprétation est effectuée du côté client.

---

## Signature de la méthode

```python
async def on_positions_and_pending_orders_tickets(
    interval_ms: int,
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnPositionsAndPendingOrdersTicketsData]
```

---

## 🧩 Exemple de code — Enregistreur des changements de tickets dans un fichier

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticket_changes():
    prev_positions = set()
    prev_orders = set()

    with open('ticket_changes.log', 'w') as logfile:
        logfile.write("Timestamp,Event,Ticket\n")

        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            timestamp = datetime.now().isoformat()

            current_positions = set(update.position_tickets)
            current_orders = set(update.pending_order_tickets)

            for ticket in current_positions - prev_positions:
                logfile.write(f"{timestamp},POSITION_OPENED,{ticket}\n")
                logfile.flush()

            for ticket in prev_positions - current_positions:
                logfile.write(f"{timestamp},POSITION_CLOSED,{ticket}\n")
                logfile.flush()

            for ticket in current_orders - prev_orders:
                logfile.write(f"{timestamp},ORDER_CREATED,{ticket}\n")
                logfile.flush()

            for ticket in prev_orders - current_orders:
                logfile.write(f"{timestamp},ORDER_REMOVED,{ticket}\n")
                logfile.flush()

            prev_positions = current_positions
            prev_orders = current_orders

asyncio.run(log_ticket_changes())
```

---

## 🟢 Explication détaillée étape par étape

---

### 1️⃣ Initialisation de l'état utilisateur

```python
prev_positions = set()
prev_orders = set()
```

Le code utilisateur crée au préalable un **état local** qui sera utilisé pour la comparaison.

La méthode de l'API **ne conserve pas d'historique** et n'a aucune connaissance des appels précédents.

---

### 2️⃣ Ouvrir le fichier de log

```python
with open('ticket_changes.log', 'w') as logfile:
```

Il s'agit d'une responsabilité purement utilisateur :

* le format du fichier
* le mode de stockage
* la politique d'écriture

L'API n'y participe pas.

---

### 3️⃣ S'abonner aux mises à jour en streaming

```python
async for update in account.on_positions_and_pending_orders_tickets(...):
```

À cette étape :

* un stream de longue durée est créé
* le serveur envoie périodiquement un **instantané complet**
* la boucle continue jusqu'à l'annulation

---

### 4️⃣ Recevoir l'instantané actuel

```python
current_positions = set(update.position_tickets)
current_orders = set(update.pending_order_tickets)
```

Chaque mise à jour contient :

* la liste complète des identifiants de ticket de positions
* la liste complète des identifiants de ticket d'ordres en attente

Il s'agit d'un **état**, et non d'un événement.

---

### 5️⃣ Logique de diff utilisateur

```python
current_positions - prev_positions
prev_positions - current_positions
```

C'est ici que se fait le travail utilisateur essentiel :

* déterminer ce qui est apparu
* déterminer ce qui a disparu

L'API **ne le fait intentionnellement pas** à la place de l'utilisateur.

---

### 6️⃣ Interpréter le diff comme des événements

```python
POSITION_OPENED
POSITION_CLOSED
ORDER_CREATED
ORDER_REMOVED
```

À cette étape, l'utilisateur :

* donne un sens aux changements
* introduit des types d'événements personnalisés
* décide de ce qui est considéré comme important

---

### 7️⃣ Enregistrer le résultat

```python
logfile.write(...)
logfile.flush()
```

Le résultat du traitement :

* est sauvegardé
* peut être transmis plus loin
* peut être utilisé à des fins d'audit

---

### 8️⃣ Mettre à jour l'état de référence

```python
prev_positions = current_positions
prev_orders = current_orders
```

Cela clôt la boucle de traitement et prépare le code pour l'instantané suivant.

---

## Le rôle de la méthode de bas niveau

**`on_positions_and_pending_orders_tickets()`** :

* renvoie l'état actuel des identifiants de ticket
* n'analyse pas les changements
* ne classe pas les événements

**La logique utilisateur** :

* stocke l'état
* calcule le diff
* interprète les événements
* décide quoi en faire

---

## Résumé

Cette méthode constitue la base pour construire une **logique basée sur l'état** :

* enregistreurs
* audit
* alertes
* synchronisation avec des systèmes externes

Elle reste délibérément de bas niveau et délègue toute la sémantique à l'utilisateur.
