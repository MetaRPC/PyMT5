## positions_total — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `positions_total()` pour obtenir **le nombre actuel de positions ouvertes** sur le compte et le comparer à une valeur cible spécifiée.

Ce scénario est typique de la gestion du risque et du contrôle de l'état du trading :

* limiter le nombre maximal de positions
* maintenir un nombre déterminé de trades
* contrôler la surcharge du compte

La méthode est utilisée exclusivement comme source de l'état réel.

---

## Signature de la méthode

```python
async def positions_total(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* la méthode est asynchrone et s'appelle avec `await`
* n'accepte pas de filtres ni de paramètres
* renvoie **uniquement le nombre de positions ouvertes**
* n'effectue ni vérification ni comparaison

---

## 🧩 Exemple de code — Comparer le nombre de positions à une valeur cible

```python
async def compare_with_target(
    account: MT5Account,
    target_positions: int
) -> dict:
    data = await account.positions_total()
    current = data.total_positions

    difference = current - target_positions

    result = {
        "current": current,
        "target": target_positions,
        "difference": difference,
        "status": "exact" if difference == 0 else "above" if difference > 0 else "below"
    }

    if difference == 0:
        print(f"[OK] Exactement sur l'objectif : {current} positions")
    elif difference > 0:
        print(f"[INFO] {abs(difference)} au-dessus de l'objectif ({current}/{target_positions})")
    else:
        print(f"[INFO] {abs(difference)} en dessous de l'objectif ({current}/{target_positions})")

    return result
```

Cet exemple illustre une vérification appliquée de l'état du trading par rapport à une limite spécifiée.

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtention du nombre actuel de positions

```python
data = await account.positions_total()
current = data.total_positions
```

À cette étape :

* une seule requête asynchrone est effectuée
* le serveur renvoie le nombre de positions **ouvertes**
* aucune information supplémentaire n'est transmise

La méthode renvoie l'état actuel, et non l'historique.

---

### 2️⃣ Comparaison avec la valeur cible

```python
difference = current - target_positions
```

La logique utilisateur commence ici :

* l'écart par rapport à la valeur cible est calculé
* une valeur positive signifie un dépassement de la limite
* une valeur négative signifie un nombre insuffisant de positions

---

### 3️⃣ Construction du statut

```python
status = "exact" if difference == 0 else "above" if difference > 0 else "below"
```

Le statut est entièrement défini par l'utilisateur :

* `exact` — le nombre actuel correspond à la cible
* `above` — plus de positions que nécessaire
* `below` — moins de positions que requis

L'API n'interprète pas le résultat.

---

### 4️⃣ Réaction au résultat

```python
if difference == 0:
    ...
elif difference > 0:
    ...
else:
    ...
```

À cette étape :

* une décision est prise
* la journalisation est effectuée
* si nécessaire, la logique de trading peut se trouver ici (clôture / ouverture de positions)

---

### 5️⃣ Renvoi du résultat agrégé

```python
return result
```

La fonction renvoie une structure avec l'état déjà interprété.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`positions_total()`** :

* renvoie uniquement le nombre de positions ouvertes
* ne sait pas ce que signifie « cible » ou « limite »
* ne prend aucune décision

**Le code utilisateur** :

* fixe la valeur cible
* compare l'état actuel à la cible
* interprète le résultat
* entreprend les actions suivantes

---

## Résumé

Cet exemple illustre un modèle de contrôle d'état simple mais important :

> **obtenir la valeur actuelle → comparer à la cible → prendre une décision**

La méthode `positions_total()` fournit l'état réel du compte, tandis que toute la logique de contrôle et de gestion est implémentée du côté de l'utilisateur.
