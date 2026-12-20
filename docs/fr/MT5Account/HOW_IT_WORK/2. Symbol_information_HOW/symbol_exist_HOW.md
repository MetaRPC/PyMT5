## symbol_exist — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment vérifier **si un symbole de trading existe dans le terminal** à l'aide de la méthode asynchrone de bas niveau `symbol_exist()`.

La méthode sert à une validation basique des données d'entrée : avant de s'abonner, avant de trader, ou avant de charger les paramètres d'un symbole.

Elle ne répond qu'à une seule question :

> *Un symbole portant ce nom est-il connu du terminal ?*

---

## Signature de la méthode

```python
async def symbol_exist(
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* `symbol` — nom du symbole sous forme de chaîne (par exemple `"EURUSD"`)
* `deadline` et `cancellation_event` contrôlent le temps d'exécution
* La méthode renvoie un objet contenant des informations sur l'existence du symbole

---

## 🧩 Exemple de code — Vérifier plusieurs symboles

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'existe' if exists else 'introuvable'}")

    return results
```

Dans cet exemple, `symbol_exist()` est utilisée pour vérifier séquentiellement une liste de symboles.

---

## 🟢 Explication détaillée

---

### 1️⃣ Parcours de la liste des symboles

```python
for symbol in symbols:
```

La fonction parcourt une liste de chaînes, où chaque chaîne est le nom d'un symbole de trading.

Les vérifications sont effectuées **séquentiellement**, pour chaque symbole séparément.

---

### 2️⃣ Vérification de l'existence du symbole

```python
data = await account.symbol_exist(symbol=symbol)
```

À cette étape, un seul appel asynchrone est exécuté.

* Le nom du symbole est transmis à la méthode
* Le terminal vérifie si un tel symbole est connu
* Le résultat est renvoyé sous la forme d'un objet de réponse

La méthode ne lève pas d'erreur si le symbole est introuvable — cette information est renvoyée dans les données de réponse.

---

### 3️⃣ Extraction du résultat de la vérification

```python
results[symbol] = data.exists
```

L'objet de réponse contient le champ `exists`.

* `True` — le symbole existe
* `False` — le symbole est introuvable

Seul ce fait est enregistré dans le dictionnaire, sans information supplémentaire sur le symbole.

---

### 4️⃣ Traitement des résultats

```python
for symbol, exists in results.items():
```

Une fois toutes les vérifications terminées, les résultats sont traités séparément.

Cela permet :

* De collecter d'abord les données
* Puis de prendre des décisions ou d'afficher des informations

---

### 5️⃣ Affichage des informations

```python
status = "[OK]" if exists else "[ERROR]"
print(f"{status} {symbol}: {'existe' if exists else 'introuvable'}")
```

La logique applicative habituelle est utilisée ici :

* Un statut lisible par un humain est préparé
* Le nom du symbole et le résultat de la vérification sont affichés

Ce code n'affecte pas la vérification elle-même — il ne sert qu'au confort de lecture.

---

## Résumé

Dans cet exemple, `symbol_exist()` est utilisée comme un moyen simple de vérifier l'exactitude des noms de symboles.

La méthode est appelée pour chaque symbole séparément, renvoie des informations sur son existence, et toute la logique de traitement des résultats reste du côté du code appelant.
