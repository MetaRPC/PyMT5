## on_trade — Comment ça marche

---

## 📌 Vue d'ensemble

`on_trade()` est une méthode de streaming de bas niveau pour s'abonner à **tous les événements de trading du compte** en temps réel.

Elle fournit un stream unifié des changements liés à :

* positions
* ordres
* deals

La méthode ne sépare pas les événements en différents streams et n'exécute pas de logique métier. Elle ne fait qu'**enregistrer le fait d'un changement d'état de trading**, laissant l'interprétation et la réaction entièrement du côté utilisateur.

Dans cet exemple, `on_trade()` est utilisée comme **enregistreur de trading universel**, qui suit et affiche tous les types d'événements de trading.

---

## Signature de la méthode

```python
async def on_trade(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeData]
```

Caractéristiques principales :

* méthode de streaming asynchrone (`async for`)
* renvoie un stream d'événements de trading du compte
* combine positions, ordres et deals
* n'a pas de délai d'expiration intégré
* peut être arrêtée via `cancellation_event` ou une interruption externe

---

## 🧩 Exemple de code — Enregistreur d'événements de trading

```python
import asyncio
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_trade_events():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    event_count = 0

    try:
        async for trade_data in account.on_trade():
            timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
            event = trade_data.event_data

            for pos in event.new_positions:
                event_count += 1
                print(f"[{timestamp}] NOUVELLE_POSITION | Indice : {pos.index}")

            for pos in event.disappeared_positions:
                event_count += 1
                print(f"[{timestamp}] POSITION_FERMÉE | Indice : {pos.index}")

            for pos in event.updated_positions:
                event_count += 1
                print(f"[{timestamp}] POSITION_MISE_À_JOUR | Indice : {pos.index}")

            for order in event.new_orders:
                event_count += 1
                print(f"[{timestamp}] NOUVEL_ORDRE | Indice : {order.index}")

            for order in event.state_changed_orders:
                event_count += 1
                print(f"[{timestamp}] CHANGEMENT_ÉTAT_ORDRE | Indice : {order.index}")

            for deal in event.new_history_deals:
                event_count += 1
                print(f"[{timestamp}] NOUVELLE_OPÉRATION | Indice : {deal.index}")

            if event_count % 10 == 0:
                print(f"\n--- Événements enregistrés au total : {event_count} ---\n")

    except KeyboardInterrupt:
        print(f"\nArrêt de l'enregistreur. Total des événements : {event_count}")

    finally:
        await account.channel.close()

asyncio.run(log_trade_events())
```

---

## 🟢 Explication détaillée

---

### 1️⃣ S'abonner aux événements de trading

```python
async for trade_data in account.on_trade():
```

Un abonnement au stream des changements de trading est créé :

* le serveur envoie des mises à jour pour tout événement de trading
* le stream fonctionne en continu
* chaque itération est un **lot de changements**, et non un événement unique

---

### 2️⃣ Conteneur d'événements `event_data`

```python
event = trade_data.event_data
```

`event_data` contient des listes de changements regroupées par type :

* `new_positions`
* `disappeared_positions`
* `updated_positions`
* `new_orders`
* `state_changed_orders`
* `new_history_deals`

Chaque liste peut être vide ou contenir plusieurs éléments.

---

### 3️⃣ Traiter les événements comme des listes

```python
for pos in event.new_positions:
```

Une seule mise à jour de trading peut inclure **plusieurs événements du même type**.

Par conséquent :

* le traitement se fait toujours via des boucles
* on ne peut pas supposer un seul objet par mise à jour
* le code résiste à une forte activité de trading

---

### 4️⃣ Enregistrer les faits d'événement

Pour chaque événement détecté :

* l'heure locale est enregistrée
* le compteur d'événements est incrémenté
* le type d'événement et son indice sont affichés

Exemple de log :

```
[2026-02-05 12:01:22] NOUVELLE_POSITION | Indice : 123456
```

---

### 5️⃣ Compteur d'événements

```python
event_count += 1
```

Le compteur est utilisé pour :

* surveiller l'activité du stream
* les statistiques de débogage
* l'affichage périodique de l'état de l'enregistreur

```python
if event_count % 10 == 0:
```

Tous les 10 événements, un résumé intermédiaire est affiché.

---

### 6️⃣ Terminaison du stream

Dans cet exemple, le stream est considéré comme infini :

* la terminaison se fait manuellement (`Ctrl+C`)
* `KeyboardInterrupt` est explicitement capturé
* la connexion est fermée correctement

---

## Modèle de responsabilité final

**`on_trade()`** :

* livre les événements de trading
* combine positions, ordres et deals
* n'interprète pas les changements
* ne prend pas de décisions de trading

**Le code utilisateur** :

* choisit quels événements traiter
* implémente la logique de réaction ou d'enregistrement
* gère la durée de vie du stream

---

## Résumé

Cet exemple illustre le schéma de streaming unifié des événements de trading :

**s'abonner → recevoir les événements de trading → classer par type → traiter chaque catégorie**

Points clés :

* `on_trade()` livre un stream unifié de toute l'activité de trading (positions, ordres, deals)
* chaque mise à jour peut contenir plusieurs types d'événements simultanément
* le code utilisateur est responsable de :
  * parcourir les listes d'événements (`new_positions`, `disappeared_positions`, etc.)
  * classer les types d'événements
  * implémenter la logique métier par type d'événement
  * enregistrer les changements ou y réagir

L'API agit comme une source complète d'événements de trading, combinant positions, ordres et deals en un seul stream, tandis que toute la gestion des événements et la logique métier restent entièrement du côté utilisateur.
