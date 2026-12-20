## symbol_params_many — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `symbol_params_many()` pour récupérer **les paramètres de tous les symboles** à l'aide d'un chargement paginé.

La méthode `symbol_params_many()` est conçue pour la récupération par lots d'informations sur plusieurs symboles à la fois. Comme le nombre de symboles peut être important, l'API utilise la **pagination**.

---

## Signature de la méthode

```python
async def symbol_params_many(
    request: SymbolParamsManyRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* Les paramètres de la requête sont transmis via un objet `SymbolParamsManyRequest`
* Les réglages de pagination sont spécifiés dans la requête
* La méthode renvoie une page de données par appel

---

## 🧩 Exemple de code — Parcourir toutes les pages

```python
async def get_all_symbols(account):
    all_symbols = []
    page_number = 0
    items_per_page = 100

    while True:
        request = account_helper_pb2.SymbolParamsManyRequest()
        request.page_number = page_number
        request.items_per_page = items_per_page

        data = await account.symbol_params_many(request)

        all_symbols.extend(data.symbol_infos)
        print(f"Page {page_number} : {len(data.symbol_infos)} symboles récupérés")

        if len(all_symbols) >= data.symbols_total:
            break

        if len(data.symbol_infos) == 0:
            break

        page_number += 1

    print(f"Total de symboles récupérés : {len(all_symbols)}")
    return all_symbols
```

Dans cet exemple, la méthode `symbol_params_many()` est utilisée à l'intérieur d'une boucle pour récupérer séquentiellement toutes les pages.

---

## 🟢 Explication détaillée

---

### 1️⃣ Initialisation des paramètres de pagination

```python
page_number = 0
items_per_page = 100
```

* `page_number` indique le numéro de page (la numérotation commence à `0`)
* `items_per_page` détermine le nombre maximal de symboles par page

La taille de la page est choisie par l'utilisateur en fonction de l'équilibre entre vitesse et volume de données.

---

### 2️⃣ Construction de la requête

```python
request = account_helper_pb2.SymbolParamsManyRequest()
request.page_number = page_number
request.items_per_page = items_per_page
```

À chaque étape de la boucle :

* un nouvel objet de requête est créé
* les paramètres de la page actuelle y sont définis

La méthode ne conserve pas l'état de la pagination — toute la gestion des pages est du côté du code utilisateur.

---

### 3️⃣ Récupération d'une page de données

```python
data = await account.symbol_params_many(request)
```

À cette étape :

* un seul appel asynchrone est effectué
* le serveur renvoie une page de symboles
* la réponse contient :

  * la liste des paramètres de symboles pour la page actuelle
  * le nombre total de symboles (`symbols_total`)

---

### 4️⃣ Accumulation des résultats

```python
all_symbols.extend(data.symbol_infos)
```

Les données récupérées sont ajoutées à la liste globale.

L'API n'agrège pas les pages automatiquement — cela est fait manuellement dans le code utilisateur.

---

### 5️⃣ Conditions de sortie de la boucle

```python
if len(all_symbols) >= data.symbols_total:
    break
```

La boucle se termine lorsque :

* le nombre de symboles collectés atteint le total

---

```python
if len(data.symbol_infos) == 0:
    break
```

Vérification de sécurité supplémentaire :

* si le serveur a renvoyé une page vide
* les requêtes suivantes n'ont plus de sens

---

### 6️⃣ Passage à la page suivante

```python
page_number += 1
```

Après le traitement de la page actuelle, le numéro est incrémenté et la boucle continue.

---

## Le rôle de la méthode de bas niveau

Limite claire des responsabilités :

**`symbol_params_many()`** :

* renvoie une page de paramètres de symboles
* rapporte le nombre total de symboles
* ne gère pas la pagination
* n'agrège pas les données

**`get_all_symbols()`** :

* gère les numéros de page
* accumule les résultats
* détermine les conditions d'arrêt
* construit la liste finale

---

## Résumé

Cet exemple illustre le modèle standard de travail avec les méthodes de bas niveau paginées :

> **demander une page → traiter les données → vérifier les conditions → demander la page suivante**

La méthode `symbol_params_many()` fournit un accès aux données par pages, tandis que toute la logique de parcours et d'agrégation est implémentée du côté du code utilisateur.
