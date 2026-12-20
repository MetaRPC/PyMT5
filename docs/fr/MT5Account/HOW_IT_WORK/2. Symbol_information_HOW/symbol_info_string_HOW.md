## symbol_info_string — Fonctionnement (SYMBOL_PATH)

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `symbol_info_string()` pour récupérer une propriété de type chaîne d'un symbole et l'analyser au niveau du code applicatif.

L'exemple utilise la propriété `SYMBOL_PATH`, qui décrit l'emplacement du symbole dans la hiérarchie du Market Watch du terminal MetaTrader.

---

## Signature de la méthode

```python
async def symbol_info_string(
    symbol: str,
    property: SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et s'appelle avec `await`
* `symbol` — nom du symbole de trading
* `property` indique quelle propriété de type chaîne du symbole récupérer
* La méthode renvoie un objet contenant la valeur de la propriété de type chaîne

---

## 🧩 Exemple de code — Récupérer et analyser le chemin d'un symbole

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

path = result.value
folders = path.split("\\")

print(f"Chemin du symbole : {path}")
print(f"Hiérarchie : {' > '.join(folders)}")
```

Dans cet exemple, la méthode `symbol_info_string()` est utilisée pour récupérer le chemin du symbole, après quoi la chaîne est analysée en niveaux distincts.

---

## 🟢 Explication détaillée

---

### 1️⃣ Demande d'une propriété de type chaîne du symbole

```python
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)
```

À cette étape :

* un seul appel asynchrone est effectué
* le nom du symbole et le type de propriété de chaîne sont transmis au terminal
* un objet de réponse est renvoyé

La méthode elle-même n'interprète pas la valeur — elle renvoie seulement la chaîne associée au symbole.

---

### 2️⃣ Extraction de la valeur

```python
path = result.value
```

Ici :

* `result.value` — chaîne Python ordinaire
* exemple de valeur :

```
Forex\\Majors\\EURUSD
```

Après cette ligne, le travail avec l'API est terminé, seule la valeur locale est utilisée par la suite.

---

### 3️⃣ Analyse de la chaîne en niveaux

```python
folders = path.split("\\")
```

Le séparateur de niveaux est le caractère `\\`.

Le résultat est une liste de chaînes :

```python
["Forex", "Majors", "EURUSD"]
```

L'analyse de la chaîne est effectuée entièrement du côté du code utilisateur.

---

### 4️⃣ Représentation lisible par un humain

```python
print(f"Hiérarchie : {' > '.join(folders)}")
```

Cette étape n'est pas liée à l'API.

Elle n'est nécessaire que pour :

* l'affichage visuel de la hiérarchie
* le débogage
* l'affichage dans une interface

---

## Ce que signifie SYMBOL_PATH

`SYMBOL_PATH` est une description sous forme de chaîne de **l'emplacement du symbole dans l'arborescence du Market Watch** du terminal MetaTrader.

Le dernier élément du chemin correspond toujours au symbole lui-même, tandis que tous les éléments précédents sont les groupes dans lesquels il est affiché.

Par exemple :

```
Forex\\Majors\\EURUSD
```

signifie :

> le symbole `EURUSD` se trouve dans le groupe `Majors`, lui-même situé dans le groupe `Forex`

---

## Note importante

La structure de `SYMBOL_PATH` :

* n'est pas standardisée
* peut différer d'un broker à l'autre
* peut avoir une profondeur différente

C'est pourquoi le chemin doit être considéré comme des **métadonnées descriptives**, et non comme un format strict.

---

## Résumé

Dans cet exemple, `symbol_info_string()` est utilisée pour récupérer une propriété de type chaîne d'un symbole et l'analyser dans le code applicatif.

La méthode renvoie la chaîne sans l'interpréter, tandis que toute la logique d'analyse et d'utilisation de la valeur est entièrement du côté de l'utilisateur.
