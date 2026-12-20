## order_send — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de bas niveau `order_send()` pour **envoyer réellement un ordre de trading** au serveur, avec gestion du résultat et logique de nouvelle tentative.

La méthode `order_send()` est le point clé de toute la chaîne de trading :

* les calculs et les vérifications sont effectués avant elle
* l'état du compte peut changer après elle

C'est là que la décision de trading se transforme en action.

---

## Signature de la méthode

```python
async def order_send(
    request: OrderSendRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderSendData
```

Points clés :

* la méthode est asynchrone
* exécute une opération de trading réelle
* envoie l'ordre au serveur
* renvoie le résultat de l'exécution

---

## 🧩 Exemple de code — Ordre avec logique de nouvelle tentative

```python
request = OrderSendRequest(
    symbol="EURUSD",
    operation=ORDER_TYPE_BUY,
    volume=0.01,
    price=0,
    slippage=20,
    comment="Ordre avec nouvelle tentative",
    expert_id=12345
)

max_retries = 3
retry_delay = 1.0

for attempt in range(1, max_retries + 1):
    print(f"[TENTATIVE {attempt}/{max_retries}]")

    result = await account.order_send(request)

    if result.returned_code == 10009:
        print(f"[SUCCÈS] Ordre exécuté à la tentative {attempt}")
        print(f"Opération : #{result.deal}, Prix : {result.price}")
        break
    else:
        print(f"[ÉCHEC] Code : {result.returned_code}")
        print(f"Raison : {result.returned_code_description}")

        if attempt < max_retries:
            await asyncio.sleep(retry_delay)
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Former la requête de trading

```python
request = OrderSendRequest(...)
```

À cette étape :

* un ordre de trading complet est formé
* tous les paramètres requis sont spécifiés
* la requête décrit entièrement le futur trade

Il s'agit du même objet utilisé dans le trading réel.

---

### 2️⃣ Envoyer l'ordre au serveur

```python
result = await account.order_send(request)
```

À chaque appel :

* la requête est envoyée au serveur de trading
* le serveur tente d'exécuter l'ordre
* le résultat de l'exécution est renvoyé

Important : l'absence d'exception **ne signifie pas le succès**.

---

### 3️⃣ Vérifier le résultat de l'exécution

```python
result.returned_code
```

Le code de retour détermine l'issue de l'opération :

* `10009` — ordre exécuté avec succès
* toute autre valeur — rejet

De plus, le serveur renvoie :

* le numéro du deal (`deal`)
* le prix d'exécution (`price`)
* une description textuelle de la raison du rejet

---

### 4️⃣ Logique de nouvelle tentative

```python
for attempt in range(...)
```

La logique de nouvelle tentative est implémentée **entièrement dans le code utilisateur** :

* l'API ne réessaie pas automatiquement
* l'utilisateur décide combien de fois essayer
* une pause est maintenue entre les tentatives

Cela permet de s'adapter aux conditions changeantes du marché.

---

### 5️⃣ Fin de la boucle

La boucle se termine :

* à l'exécution réussie de l'ordre
* ou après épuisement de toutes les tentatives

Dans les deux cas, le code utilisateur connaît exactement l'issue de l'opération.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`order_send()`** :

* envoie l'ordre de trading
* tente de l'exécuter sur le serveur
* renvoie le résultat technique
* ne garantit pas le succès
* ne réessaie pas les tentatives

**Le code utilisateur** :

* forme la décision de trading
* définit la stratégie de nouvelle tentative
* analyse le résultat
* gère le risque des envois répétés

---

## Résumé

La méthode `order_send()` est l'étape finale de la chaîne de trading :

> **calcul → validation → envoi → résultat**

Une utilisation correcte implique toujours :

* la vérification de `returned_code`
* la gestion des rejets
* la gestion consciente des nouvelles tentatives

Cette approche rend les systèmes de trading robustes et prévisibles dans des conditions de marché réelles.
