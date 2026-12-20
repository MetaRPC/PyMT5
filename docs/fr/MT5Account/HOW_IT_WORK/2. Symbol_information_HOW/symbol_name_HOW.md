## symbol_name — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer **les noms des symboles de trading par index** à l'aide de la méthode asynchrone de bas niveau `symbol_name()` et comment construire sur cette base, de façon sûre, une liste de symboles avec gestion des erreurs.

La méthode `symbol_name()` elle-même est très simple — elle renvoie le nom du symbole pour un index donné. Cependant, en pratique, elle est presque toujours utilisée **en paire avec `symbols_total()`** et à l'intérieur d'une boucle.

---

## Signature de la méthode

```python
async def symbol_name(
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `index` — index du symbole (la numérotation commence à `0`)
* `selected` détermine d'où est tirée la liste des symboles :

  * `True` — uniquement les symboles du Market Watch
  * `False` — tous les symboles disponibles
* La méthode renvoie un objet contenant le nom du symbole

---

## 🧩 Exemple de code — Récupération sûre de la liste des symboles

```python
async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    symbols = []

    try:
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Erreur lors de la récupération du symbole à l'index {i} : {e}")
                continue

        print(f"{len(symbols)} symboles récupérés avec succès sur {total}")

    except Exception as e:
        print(f"Erreur lors de la récupération du nombre de symboles : {e}")

    return symbols
```

Cet exemple illustre une manière résistante aux erreurs de parcourir la liste des symboles.

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtention du nombre de symboles

```python
count_data = await account.symbols_total(selected_only=selected_only)
total = count_data.total
```

À cette étape :

* un appel de bas niveau distinct est effectué
* le serveur renvoie le nombre total de symboles
* cette valeur est utilisée comme limite de la boucle

Sans cette étape, il est impossible d'utiliser correctement `symbol_name()`.

---

### 2️⃣ Parcours des index

```python
for i in range(total):
```

Le code parcourt tous les index possibles :

* chaque index correspond à un symbole
* l'ordre est déterminé par le serveur

Les index ne sont pas des identifiants stables des symboles.

---

### 3️⃣ Obtention du nom du symbole par index

```python
symbol_data = await account.symbol_name(index=i, selected=selected_only)
```

À cette étape :

* un seul appel asynchrone est effectué
* le serveur renvoie le nom du symbole pour l'index donné
* le nom est disponible dans le champ `symbol_data.name`

La méthode ne renvoie aucune information supplémentaire sur le symbole.

---

### 4️⃣ Gestion locale des erreurs

```python
except Exception as e:
    print(f"Erreur lors de la récupération du symbole à l'index {i} : {e}")
    continue
```

Ici, une logique de protection importante est implémentée :

* une erreur lors de la récupération d'un symbole n'interrompt pas tout le processus
* l'index problématique est simplement ignoré
* la boucle continue

Cela est particulièrement important lorsqu'on travaille avec de grandes listes de symboles.

---

### 5️⃣ Gestion de l'erreur sur le nombre de symboles

```python
except Exception as e:
    print(f"Erreur lors de la récupération du nombre de symboles : {e}")
```

Si le nombre total de symboles n'a pas pu être récupéré :

* la poursuite du parcours est impossible
* la fonction renvoie une liste vide

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`symbol_name()`** :

* renvoie le nom du symbole par index
* ne connaît pas le nombre total de symboles
* ne gère pas le parcours de la liste
* ne gère pas les erreurs de parcours

**`get_symbols_safe()`** :

* récupère le nombre de symboles
* gère la boucle
* gère les erreurs
* construit la liste finale

---

## Résumé

Cet exemple illustre le modèle standard de travail avec les méthodes de bas niveau basées sur un index :

> **obtenir la taille → parcourir → gérer les erreurs → collecter le résultat**

La méthode `symbol_name()` fournit un accès minimal aux données, tandis que toute la logique de parcours et de résilience est implémentée du côté du code utilisateur.
