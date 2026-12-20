## order_check — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de bas niveau `order_check()` pour **vérifier qu'une requête de trade est exécutable** avant de l'envoyer réellement au serveur.

La méthode est utilisée à l'étape de *validation avant trade* et répond à une question clé :

> « Le serveur acceptera-t-il un tel trade maintenant, dans les conditions actuelles ? »

Important : `order_check()` **n'ouvre pas de trade** et **ne modifie pas l'état du compte**. Elle est utilisée exclusivement pour la vérification.

---

## Signature de la méthode

```python
async def order_check(
    request: OrderCheckRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCheckData
```

Points clés :

* la méthode est asynchrone
* accepte une requête de trade presque complète
* effectue la validation côté serveur
* ne crée pas d'ordre et ne réserve pas de fonds

---

## 🧩 Exemple de code — Vérifier plusieurs volumes

```python
async def check_multiple_volumes():
    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    print("Vérification des volumes pour un BUY EURUSD :")
    print("-" * 60)

    for volume in volumes:
        request = OrderCheckRequest()
        request.mql_trade_request.action = TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = ORDER_FILLING_FOK
        request.mql_trade_request.type_time = ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            print(
                f"[OK] {volume:>6.2f} lots - "
                f"Margin : ${result.mql_trade_check_result.margin:>10,.2f}, "
                f"Libre : ${result.mql_trade_check_result.free_margin:>10,.2f}"
            )
        else:
            print(
                f"[ÉCHEC] {volume:>6.2f} lots - "
                f"{result.mql_trade_check_result.comment}"
            )
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Parcourir les volumes potentiels

```python
volumes = [0.01, 0.05, 0.10, 0.50, 1.00]
```

Ici, le code utilisateur :

* définit les tailles de position possibles
* ne sait pas à l'avance lesquelles sont acceptables
* utilise `order_check()` comme outil de vérification

---

### 2️⃣ Former la requête de trade

```python
request.mql_trade_request.action = TRADE_ACTION_DEAL
request.mql_trade_request.symbol = "EURUSD"
request.mql_trade_request.volume = volume
request.mql_trade_request.order_type = ORDER_TYPE_TF_BUY
```

Important :

* la structure de la requête correspond à un ordre réel
* tous les paramètres essentiels sont définis
* il s'agit d'un trade *prévu*, et non d'un trade réel

---

### 3️⃣ Validation de l'ordre côté serveur

```python
result = await account.order_check(request)
```

À cette étape, le serveur vérifie :

* la validité des paramètres
* la suffisance des fonds
* les restrictions de trading du broker
* les conditions actuelles du marché
* la possibilité d'exécution (filling, deviation)

Aucun changement d'état du compte ne se produit.

---

### 4️⃣ Analyser le résultat de la validation

```python
result.mql_trade_check_result.returned_code
```

Interprétation :

* `0` — l'ordre peut être exécuté
* valeur non nulle — l'ordre sera rejeté

Sont également renvoyés :

* la margin calculée
* la margin libre après le trade
* un commentaire textuel expliquant la raison du rejet

---

### 5️⃣ Identifier la plage de volumes acceptables

En parcourant les volumes, le code utilisateur :

* trouve le volume maximal acceptable
* voit où commence le rejet
* obtient la raison exacte de la limitation

Il s'agit de l'étape finale avant le trading réel.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`order_check()`** :

* valide la requête de trade sur le serveur
* renvoie le résultat technique de la validation
* ne prend pas de décisions de trading

**Le code utilisateur** :

* forme les paramètres du trade
* parcourt les volumes
* interprète le résultat
* décide s'il faut envoyer l'ordre

---

## Résumé

Cet exemple illustre la dernière étape sûre avant le trading :

> **vérifier l'exécutabilité → analyser le résultat → décider**

La méthode `order_check()` est conçue pour une validation stricte avant trade et doit être utilisée **avant `order_send()`**, en particulier lors de la sélection dynamique du volume et dans le trading automatisé.
