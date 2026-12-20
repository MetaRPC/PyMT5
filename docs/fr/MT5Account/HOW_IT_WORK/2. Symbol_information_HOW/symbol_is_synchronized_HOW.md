## symbol_is_synchronized — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `symbol_is_synchronized()` pour déterminer **si un symbole est prêt à être utilisé**, et comment implémenter sur cette base l'attente de la synchronisation du symbole avec le serveur.

La synchronisation d'un symbole signifie que :

* le terminal a chargé les données de l'instrument
* le symbole est disponible pour récupérer cotations, sessions et ticks

Avant que la synchronisation soit terminée, de nombreuses méthodes de marché peuvent renvoyer des données vides ou incorrectes.

---

## Signature de la méthode

```python
async def symbol_is_synchronized(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `symbol` — nom du symbole de trading
* La méthode renvoie un objet contenant l'indicateur de synchronisation
* La méthode ne déclenche pas la synchronisation, elle ne fait que rapporter l'état actuel

---

## 🧩 Exemple de code — Attendre la synchronisation d'un symbole

```python
async def ensure_symbol_synchronized(account, symbol: str, max_retries: int = 5) -> bool:
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} déjà synchronisé")
        return True

    print(f"Sélection de {symbol}...")
    await account.symbol_select(symbol, True)

    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronisé après {attempt + 1} tentative(s)")
            return True

        print(f"Tentative {attempt + 1}/{max_retries} : en attente...")

    print(f"Échec de la synchronisation de {symbol} après {max_retries} tentatives")
    return False
```

Cet exemple illustre un modèle typique : **vérifier → déclencher → attendre → revérifier**.

---

## 🟢 Explication détaillée

---

### 1️⃣ Vérification de l'état de synchronisation actuel

```python
result = await account.symbol_is_synchronized(symbol)
```

À cette étape :

* un seul appel asynchrone est effectué
* le serveur indique si le symbole est synchronisé
* le résultat est disponible dans le champ `result.synchronized`

Si la valeur est `True`, aucun travail supplémentaire n'est requis.

---

### 2️⃣ Sélection du symbole dans le terminal

```python
await account.symbol_select(symbol, True)
```

Si le symbole n'est pas encore synchronisé :

* il est sélectionné (ajouté) de force au Market Watch
* cela démarre le processus de chargement des données du symbole

Important : la synchronisation n'est pas instantanée.

---

### 3️⃣ Revérifications avec attente

```python
for attempt in range(max_retries):
    await asyncio.sleep(0.5 * (attempt + 1))
```

Une attente avec délai croissant est implémentée :

* première tentative — après 0,5 seconde
* le délai augmente ensuite progressivement

Cela laisse au serveur le temps de terminer le chargement des données.

---

### 4️⃣ Vérification du résultat après l'attente

```python
result = await account.symbol_is_synchronized(symbol)
if result.synchronized:
```

Après chaque pause :

* une revérification est effectuée
* si la synchronisation est terminée, la fonction renvoie `True`

---

### 5️⃣ Gestion d'une synchronisation échouée

```python
print(f"Échec de la synchronisation de {symbol} après {max_retries} tentatives")
return False
```

Si, après toutes les tentatives, le symbole n'est pas synchronisé :

* il est considéré comme indisponible
* aucun travail supplémentaire n'est effectué avec lui

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`symbol_is_synchronized()`** :

* rapporte l'état de synchronisation actuel du symbole
* ne déclenche pas le chargement des données
* n'attend pas la fin de la synchronisation

**`ensure_symbol_synchronized()`** :

* décide quoi faire en l'absence de synchronisation
* déclenche la sélection du symbole
* implémente l'attente et les nouvelles tentatives
* prend la décision finale

---

## Résumé

Cet exemple illustre un modèle typique de travail avec des états dans une API de bas niveau :

> **vérifier l'état → déclencher une action → revérifier → décision**

La méthode `symbol_is_synchronized()` ne fournit que des informations sur l'état actuel, tandis que toute la logique d'attente et de gestion du processus de synchronisation est implémentée du côté du code utilisateur.
