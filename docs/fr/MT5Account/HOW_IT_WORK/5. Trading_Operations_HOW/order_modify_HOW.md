## order_modify — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de bas niveau `order_modify()` pour **modifier les paramètres d'un ordre déjà existant**, plus précisément — **changer le prix d'entrée d'un ordre en attente**.

Important à comprendre :

* l'ordre **existe déjà**
* il possède un `ticket`
* la méthode **ne crée pas de nouvel ordre**
* la méthode **n'ouvre pas de position**

Elle est utilisée lorsqu'il faut adapter un ordre précédemment placé à la situation actuelle du marché.

---

## Signature de la méthode

```python
async def order_modify(
    request: OrderModifyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderModifyData
```

Points clés :

* la méthode est asynchrone
* exécute une action de trading réelle
* travaille avec un ordre existant identifié par `ticket`
* modifie **uniquement les paramètres explicitement spécifiés**

---

## 🧩 Exemple de code — Modifier le prix d'un ordre en attente

```python
# Obtenir le prix actuel de l'instrument
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid

# Calculer le nouveau prix (15 pips sous le marché)
pip_size = 0.0001
new_price = current_bid - (15 * pip_size)

# Former la requête de modification de l'ordre
request = OrderModifyRequest(
    ticket=789012,      # ticket de l'ordre en attente existant
    stop_loss=0,        # le SL n'est pas modifié
    take_profit=0,      # le TP n'est pas modifié
    price=new_price     # nouveau prix d'entrée
)

result = await account.order_modify(request)
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtenir le prix actuel du marché

```python
tick_data = await account.symbol_info_tick("EURUSD")
current_bid = tick_data.bid
```

À cette étape :

* le dernier tick du symbole est demandé
* le prix Bid actuel est utilisé
* l'API renvoie uniquement des données de marché, sans logique de trading

Le prix sert de base au calcul du nouveau prix de l'ordre.

---

### 2️⃣ Calculer le nouveau prix de l'ordre en attente

```python
new_price = current_bid - (15 * pip_size)
```

Il s'agit de la logique de trading de l'utilisateur :

* l'ordre est décalé sous le prix actuel
* scénario typique pour un BUY LIMIT
* l'ampleur du décalage (15 pips) est définie par la stratégie

L'API ne participe pas à cette étape.

---

### 3️⃣ Former OrderModifyRequest

```python
request = OrderModifyRequest(
    ticket=789012,
    stop_loss=0,
    take_profit=0,
    price=new_price
)
```

Points clés :

* `ticket` — identifiant de l'ordre à modifier
* **seul le paramètre `price` est modifié**
* les paramètres SL et TP sont explicitement indiqués comme inchangés

La méthode `order_modify()` ne fait pas d'hypothèses et ne modifie pas les paramètres qui n'ont pas été transmis.

---

### 4️⃣ Envoyer la commande de modification

```python
result = await account.order_modify(request)
```

À cette étape :

* une commande de trading est envoyée au serveur
* le serveur vérifie la validité du nouveau prix
* les restrictions du broker et les règles de trading sont prises en compte

L'ordre est soit modifié, soit l'opération est rejetée.

---

### 5️⃣ Résultat de l'opération

La réponse contient :

* le code d'exécution de l'opération
* la description du résultat
* les informations à jour de l'ordre

Le résultat **doit être vérifié** par le code utilisateur.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`order_modify()`** :

* accepte la requête de modification de l'ordre
* tente d'appliquer les changements sur le serveur
* renvoie le résultat technique
* ne calcule pas la logique de trading

**Le code utilisateur** :

* décide quand et pourquoi modifier l'ordre
* calcule le nouveau prix
* sélectionne les paramètres à modifier
* analyse le résultat de l'opération

---

## Résumé

La méthode `order_modify()` est utilisée pour **la modification précise des paramètres d'un ordre existant**.

Schéma d'utilisation correct :

> **obtenir les données de marché → calculer les nouveaux paramètres → envoyer la modification → vérifier le résultat**

Il s'agit d'un outil clé pour la gestion dynamique des ordres en attente dans les stratégies de trading automatisé.
