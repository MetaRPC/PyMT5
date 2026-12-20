## order_close — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de bas niveau `order_close()` pour **fermer réellement une position de trading déjà ouverte**.

Contrairement aux méthodes de calcul et de validation, `order_close()` déclenche une **opération de trading réelle** qui :

* modifie l'état du compte
* ferme la position
* fige le résultat financier

La méthode est utilisée lorsqu'une position existe déjà et que son `ticket` est connu.

---

## Signature de la méthode

```python
async def order_close(
    request: OrderCloseRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCloseData
```

Points clés :

* la méthode est asynchrone
* exécute une opération de trading
* travaille avec un ticket spécifique
* renvoie le résultat de l'exécution

---

## 🧩 Exemple de code — Fermer une position entière

```python
request = OrderCloseRequest(
    ticket=123456,
    volume=0,        # 0 = fermer complètement la position
    slippage=20      # slippage maximal acceptable
)

result = await account.order_close(request)

if result.returned_code == 10009:
    print("[SUCCÈS] Position fermée")
else:
    print(f"[ÉCHEC] Code : {result.returned_code}")
    print(f"Description : {result.returned_code_description}")
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Indiquer le ticket de la position

```python
ticket=123456
```

Le ticket identifie la position de manière unique :

* la méthode ne recherche pas la position automatiquement
* ne vérifie pas son existence au préalable
* la responsabilité de la validité du ticket incombe à l'utilisateur

Si le ticket est incorrect, le serveur renverra une erreur.

---

### 2️⃣ Fermeture complète de la position via `volume = 0`

```python
volume=0
```

Particularité du paramètre :

* `0` signifie **fermer complètement la position**
* le serveur détermine lui-même le volume actuel de la position
* pas besoin de connaître la taille réelle

Si vous spécifiez `volume > 0`, une **fermeture partielle** sera exécutée.

---

### 3️⃣ Contrôle du slippage

```python
slippage=20
```

Ce paramètre définit :

* l'écart de prix maximal acceptable
* une protection contre une exécution défavorable
* une contrainte de trading, et non une logique de l'API

Si le prix s'est déplacé au-delà de la plage acceptable, la fermeture peut être rejetée.

---

### 4️⃣ Exécuter l'opération de trading

```python
result = await account.order_close(request)
```

À cette étape :

* une commande de trading est envoyée au serveur
* une tentative de fermeture de la position au marché a lieu
* l'état du compte peut changer

Il s'agit d'une **opération non sûre** au sens où elle affecte le résultat de trading.

---

### 5️⃣ Vérifier le résultat de l'exécution

```python
result.returned_code
```

Le code de retour détermine l'issue de l'opération :

* `10009` — exécution réussie
* toute autre valeur — rejet

De plus, une description textuelle de la raison du rejet est renvoyée.

La vérification du résultat est une partie obligatoire de l'utilisation correcte de la méthode.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`order_close()`** :

* envoie la commande de fermeture de la position
* tente de l'exécuter sur le serveur
* renvoie le résultat technique

**Le code utilisateur** :

* sélectionne la position à fermer
* détermine le volume de fermeture
* définit le slippage acceptable
* analyse le résultat
* prend les décisions ultérieures

---

## Résumé

La méthode `order_close()` est utilisée pour **la fermeture explicite et contrôlée des positions**.

Schéma d'utilisation correct :

> **former la requête → envoyer → vérifier le résultat → agir ensuite**

Il s'agit d'un composant de base pour les systèmes de trading automatisé, la gestion du risque et les stratégies de sortie du marché.
