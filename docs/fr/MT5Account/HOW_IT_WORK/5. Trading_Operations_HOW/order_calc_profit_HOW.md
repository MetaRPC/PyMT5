## order_calc_profit — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de bas niveau `order_calc_profit()` pour **calculer le profit ou la perte potentiels avant d'exécuter un trade**.

Important : dans cet exemple, **aucune opération de trading n'est effectuée**. La méthode est utilisée exclusivement pour le calcul — comme une calculatrice, et non comme une action.

La tâche principale de l'exemple :

> calculer le ratio risque/récompense pour évaluer la viabilité d'un trade avant d'ouvrir une position.

---

## Signature de la méthode

```python
async def order_calc_profit(
    request: OrderCalcProfitRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcProfitData
```

Points clés :

* la méthode est asynchrone
* n'ouvre pas de trades
* ne réserve pas de fonds
* ne modifie pas l'état du compte
* renvoie uniquement la valeur de profit/perte calculée

---

## 🧩 Exemple de code — Calcul du risque/récompense

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calc_risk_reward():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        entry = 1.10000
        stop_loss = 1.09950  # SL à 50 pips
        take_profit = 1.10100  # TP à 100 pips

        # Calculer la perte potentielle (atteinte du SL)
        loss_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=stop_loss
        )

        loss_result = await account.order_calc_profit(loss_req)
        risk = abs(loss_result.profit)

        # Calculer le profit potentiel (atteinte du TP)
        profit_req = trade_pb2.OrderCalcProfitRequest(
            order_type=trade_pb2.ORDER_TYPE_TF_BUY,
            symbol="EURUSD",
            volume=0.10,
            open_price=entry,
            close_price=take_profit
        )

        profit_result = await account.order_calc_profit(profit_req)
        reward = profit_result.profit

        rr_ratio = reward / risk

        print("[ANALYSE RISQUE/RÉCOMPENSE]")
        print(f"  Entrée : {entry}")
        print(f"  SL : {stop_loss} (risque : ${risk:.2f})")
        print(f"  TP : {take_profit} (récompense : ${reward:.2f})")
        print(f"  Ratio R:R : 1:{rr_ratio:.2f}")

    finally:
        await account.channel.close()

asyncio.run(calc_risk_reward())
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Connexion et configuration

```python
account = MT5Account(
    user=12345,
    password="password",
    grpc_server="mt5.mrpc.pro:443"
)

await account.connect_by_server_name(
    server_name="YourBroker-Demo",
    base_chart_symbol="EURUSD"
)
```

À cette étape :

* une instance MT5Account est créée avec les identifiants de connexion
* la connexion au terminal MetaTrader 5 est établie via gRPC
* le symbole du graphique de base est spécifié pour l'initialisation

Il s'agit de la procédure de connexion standard, requise avant toute opération.

---

### 2️⃣ Définir les paramètres du trade

```python
entry = 1.10000
stop_loss = 1.09950  # SL à 50 pips
take_profit = 1.10100  # TP à 100 pips
```

Ici :

* le prix d'entrée est défini (prix d'ouverture prévu)
* le niveau de stop loss est fixé 50 pips sous l'entrée
* le niveau de take profit est fixé 100 pips au-dessus de l'entrée

Ce sont des **valeurs hypothétiques** à des fins de planification. Aucun trade n'est encore ouvert.

---

### 3️⃣ Calculer la perte potentielle (risque)

```python
loss_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=stop_loss
)

loss_result = await account.order_calc_profit(loss_req)
risk = abs(loss_result.profit)
```

Important à comprendre :

* le trade **n'est pas ouvert**
* nous calculons ce qui se passerait si le stop loss était atteint
* `open_price=entry` et `close_price=stop_loss` simulent le pire scénario
* `abs()` est utilisé car la perte renvoie une valeur négative

La requête décrit une opération *prévue*, et non une opération réelle.

---

### 4️⃣ Calculer le profit potentiel (récompense)

```python
profit_req = trade_pb2.OrderCalcProfitRequest(
    order_type=trade_pb2.ORDER_TYPE_TF_BUY,
    symbol="EURUSD",
    volume=0.10,
    open_price=entry,
    close_price=take_profit
)

profit_result = await account.order_calc_profit(profit_req)
reward = profit_result.profit
```

À cette étape :

* le serveur calcule le profit si le take profit est atteint
* mêmes paramètres de trade (symbole, volume, type d'ordre)
* seul `close_price` diffère — c'est désormais le niveau de take profit
* le résultat est une valeur positive représentant le gain potentiel

Aucun état du compte n'est modifié au cours du processus.

---

### 5️⃣ Calculer le ratio risque/récompense

```python
rr_ratio = reward / risk
```

Ici, le code utilisateur :

* divise la récompense potentielle par le risque potentiel
* produit le ratio risque/récompense
* exemple : si récompense = 100 $ et risque = 50 $, R:R = 2.0 (ou 1:2)

L'API ne participe pas à cette étape — il s'agit de pure logique métier.

---

### 6️⃣ Afficher les résultats

```python
print("[ANALYSE RISQUE/RÉCOMPENSE]")
print(f"  Entrée : {entry}")
print(f"  SL : {stop_loss} (risque : ${risk:.2f})")
print(f"  TP : {take_profit} (récompense : ${reward:.2f})")
print(f"  Ratio R:R : 1:{rr_ratio:.2f}")
```

Exemple de sortie :

```
[ANALYSE RISQUE/RÉCOMPENSE]
  Entrée : 1.1
  SL : 1.0995 (risque : $50.00)
  TP : 1.101 (récompense : $100.00)
  Ratio R:R : 1:2.00
```

Cela montre au trader que pour chaque 1 $ risqué, il pourrait gagner 2 $ — un ratio risque/récompense favorable de 1:2.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`order_calc_profit()`** :

* effectue le calcul du profit côté serveur
* prend en compte les propriétés du symbole, la taille du lot et le mouvement du prix
* n'ouvre rien
* n'affecte pas le compte

**Le code utilisateur** :

* définit les niveaux d'entrée, de stop loss et de take profit
* effectue deux calculs (risque et récompense)
* interprète le résultat
* prend les décisions de trading en fonction du ratio R:R

---

## Résumé

Cet exemple illustre un schéma de trading professionnel :

> **planifier le trade → calculer le risque → calculer la récompense → évaluer le ratio → décider**

La méthode `order_calc_profit()` est destinée précisément à l'étape de planification et doit être utilisée **avant d'ouvrir un trade**, et non après.

Elle permet de prendre des décisions éclairées sans risquer l'état du compte.

**Cas d'usage typiques :**

* Calculer le ratio risque/récompense avant d'entrer dans un trade
* Déterminer si la configuration du trade respecte vos règles de trading (par exemple, un R:R minimum de 1:2)
* Calculer la valeur du pip pour différentes tailles de lot
* Comparer la rentabilité entre différents symbols
* Planifier des stratégies de sortie en fonction du profit/perte attendu
