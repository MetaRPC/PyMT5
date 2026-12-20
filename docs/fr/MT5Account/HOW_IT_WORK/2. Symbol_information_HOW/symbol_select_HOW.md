## symbol_select — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `symbol_select()` pour **gérer le contenu du Market Watch** — ajouter et retirer des symboles.

L'exemple implémente une tâche pratique : nettoyer le Market Watch de tous les symboles sauf ceux d'une liste prédéfinie.

---

## Signature de la méthode

```python
async def symbol_select(
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `symbol` — nom du symbole de trading
* `select=True` ajoute le symbole au Market Watch
* `select=False` retire le symbole du Market Watch
* La méthode renvoie le résultat de l'opération

---

## 🧩 Exemple de code — Nettoyage du Market Watch

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbol = name_data.name

        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Supprimé : {symbol}")

    print(f"{len(removed)} symboles supprimés du Market Watch")
    return removed
```

Cet exemple illustre l'utilisation pratique de `symbol_select()` pour gérer la liste des symboles affichés.

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtention du nombre de symboles sélectionnés

```python
total_data = await account.symbols_total(selected_only=True)
total = total_data.total
```

À cette étape :

* le nombre de symboles dans le Market Watch est demandé
* cette valeur est utilisée comme limite du parcours

---

### 2️⃣ Parcours des symboles par index

```python
for i in range(total):
```

Le code parcourt séquentiellement tous les symboles actuellement ajoutés au Market Watch.

---

### 3️⃣ Obtention du nom du symbole

```python
name_data = await account.symbol_name(index=i, selected=True)
symbol = name_data.name
```

À cette étape :

* le nom du symbole est obtenu par index
* le nom est utilisé pour décider de la suppression

---

### 4️⃣ Retrait du symbole du Market Watch

```python
data = await account.symbol_select(symbol=symbol, select=False)
```

Si le symbole n'est pas dans la liste `keep_symbols` :

* `symbol_select()` est appelée avec `select=False`
* une commande est envoyée au terminal pour retirer le symbole du Market Watch

---

### 5️⃣ Vérification du résultat de l'opération

```python
if data.success:
```

La méthode renvoie un objet contenant un indicateur `success` :

* `True` — l'opération s'est terminée avec succès
* `False` — l'opération n'a pas été réalisée

Le code utilisateur décide comment interpréter le résultat.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`symbol_select()`** :

* ajoute ou retire un symbole du Market Watch
* effectue une opération précise
* renvoie le résultat de l'opération

**`cleanup_market_watch()`** :

* détermine quels symboles conserver
* gère le parcours de la liste
* décide de la suppression
* agrège le résultat

---

## Résumé

Cet exemple illustre le modèle de gestion d'état via une API de bas niveau :

> **obtenir l'état actuel → prendre une décision → modifier l'état → vérifier le résultat**

La méthode `symbol_select()` effectue une opération atomique d'ajout ou de retrait d'un symbole, tandis que toute la logique de gestion du Market Watch est implémentée du côté du code utilisateur.
