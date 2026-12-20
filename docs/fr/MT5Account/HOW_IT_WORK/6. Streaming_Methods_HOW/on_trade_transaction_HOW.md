## on_trade_transaction — Comment ça marche

---

## 📌 Vue d'ensemble

`on_trade_transaction()` est une méthode de streaming de bas niveau pour recevoir **des transactions de trading atomiques** en temps réel.

Chaque transaction reflète **une action de trading spécifique ou une transition d'état**, par exemple :

* l'apparition d'un ordre
* un changement d'état d'un ordre
* une exécution
* une fermeture

Contrairement aux streams de trading agrégés, cette méthode est conçue pour **l'audit, le débogage et la reconstruction de l'historique complet des événements**.

Dans cet exemple, `on_trade_transaction()` est utilisée pour **suivre le cycle de vie des ordres**, en enregistrant tous leurs états par `order_ticket`.

---

## Signature de la méthode

```python
async def on_trade_transaction(
    cancellation_event: Optional[asyncio.Event] = None,
):
    -> AsyncIterator[OnTradeTransactionData]
```

Caractéristiques principales :

* stream asynchrone (`async for`)
* renvoie des transactions de trading atomiques
* n'agrège pas les événements
* ne conserve pas d'historique
* conçue pour une analyse détaillée des processus de trading

---

## 🧩 Exemple de code — Suivi du cycle de vie des ordres

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def track_order_lifecycle():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    order_states = {}  # order_ticket -> liste d'états

    try:
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction

            if tx.order_ticket > 0:
                if tx.order_ticket not in order_states:
                    order_states[tx.order_ticket] = []

                order_states[tx.order_ticket].append({
                    'state': tx.order_state,
                    'type': tx.type,
                    'price': tx.price,
                    'volume': tx.volume
                })

                print(f"\n[CYCLE DE VIE] Ordre #{tx.order_ticket} :")
                for i, state in enumerate(order_states[tx.order_ticket], 1):
                    print(f"   {i}. État : {state['state']}, "
                          f"Type : {state['type']}, "
                          f"Prix : {state['price']}")

    except KeyboardInterrupt:
        print("\nArrêt du suivi du cycle de vie...")
        print(f"\n{len(order_states)} ordres suivis")

    finally:
        await account.channel.close()

asyncio.run(track_order_lifecycle())
```

---

## 🟢 Explication détaillée

---

### 1️⃣ S'abonner au stream de transactions de trading

```python
async for tx_data in account.on_trade_transaction():
```

Un abonnement au stream de trading de bas niveau est créé :

* le serveur envoie chaque transaction de trading
* les événements arrivent au fur et à mesure qu'ils se produisent
* le stream n'agrège ni ne filtre les données

Chaque itération de la boucle est **un événement atomique**.

---

### 2️⃣ Extraire la transaction

```python
tx = tx_data.trade_transaction
```

`trade_transaction` décrit une action de trading unique et contient :

* l'identifiant de l'ordre (`order_ticket`)
* l'état actuel de l'ordre (`order_state`)
* le type d'opération
* le prix et le volume

Il s'agit de l'unité minimale de l'historique de trading.

---

### 3️⃣ Filtrer les transactions d'ordres

```python
if tx.order_ticket > 0:
```

Toutes les transactions de trading ne concernent pas les ordres.

Le filtrage permet de :

* exclure les événements de service et non pertinents
* se concentrer sur le cycle de vie des ordres
* ne pas mélanger différents types d'entités de trading

---

### 4️⃣ Initialiser l'historique de l'ordre

```python
if tx.order_ticket not in order_states:
    order_states[tx.order_ticket] = []
```

À la première apparition de `order_ticket` :

* un nouvel enregistrement est créé
* la collecte de l'historique des états commence
* les événements suivants sont ajoutés de manière séquentielle

---

### 5️⃣ Enregistrer l'état de l'ordre

```python
order_states[tx.order_ticket].append({...})
```

Chaque transaction est sauvegardée comme une étape du cycle de vie :

* l'état de l'ordre
* le type d'opération
* les paramètres du deal

La méthode `on_trade_transaction()` ne conserve pas d'historique — c'est la responsabilité de l'utilisateur.

---

### 6️⃣ Reconstruire le cycle de vie

```python
for i, state in enumerate(order_states[tx.order_ticket], 1):
```

L'historique de l'ordre est affiché entièrement à chaque nouvel événement :

* la séquence de transitions est visible
* pratique pour analyser le comportement de l'ordre
* utile pour le diagnostic et l'audit

Il s'agit d'une technique de diagnostic, et non d'un schéma obligatoire.

---

### 7️⃣ Terminaison du stream

Dans cet exemple, le stream s'exécute indéfiniment :

* la terminaison est manuelle (`Ctrl+C`)
* `KeyboardInterrupt` est capturé
* la connexion est fermée correctement

---

## Modèle de responsabilité final

**`on_trade_transaction()`** :

* livre des transactions de trading atomiques
* reflète chaque étape du processus de trading
* n'agrège ni n'interprète les événements
* ne conserve pas d'historique

**Le code utilisateur** :

* regroupe les transactions
* reconstruit les cycles de vie
* effectue l'audit et l'analyse
* construit des outils de diagnostic

---

## Résumé

Cet exemple illustre le schéma d'event sourcing au niveau transaction :

**s'abonner → recevoir les événements atomiques → regrouper par entité → reconstruire le cycle de vie**

Points clés :

* `on_trade_transaction()` livre des événements de trading atomiques, et non un état agrégé
* chaque événement représente une seule étape du processus de trading
* le code utilisateur est responsable de :
  * regrouper les événements (par `order_ticket`)
  * préserver leur ordre
  * reconstruire la signification de plus haut niveau (le cycle de vie de l'ordre)

L'API agit uniquement comme source de faits, tandis que toute l'interprétation, la construction de l'historique et l'analyse restent entièrement du côté utilisateur.
