## symbol_info_integer — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer **des propriétés entières d'un symbole de trading** à l'aide de la méthode asynchrone de bas niveau `symbol_info_integer()`.

La méthode sert à lire les paramètres d'un symbole représentés dans MetaTrader sous forme d'entiers : nombre de décimales, spread, modes de trading, et autres caractéristiques numériques.

Chaque appel de la méthode demande **une propriété entière précise d'un symbole**.

---

## Signature de la méthode

```python
async def symbol_info_integer(
    symbol: str,
    property: SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* `symbol` — nom du symbole de trading (par exemple `"EURUSD"`)
* `property` indique **quelle propriété entière du symbole** récupérer
* `deadline` et `cancellation_event` contrôlent le temps d'exécution
* La méthode renvoie un objet contenant la valeur entière de la propriété

---

## 🧩 Exemple de code — Obtenir le nombre de décimales et le spread

```python
# Obtenir le nombre de décimales
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Décimales: {result.value}")

# Obtenir le spread en points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")
```

Dans cet exemple, `symbol_info_integer()` est utilisée pour récupérer des paramètres qui influent directement sur les calculs de prix et les conditions de trading du symbole.

---

## 🟢 Explication détaillée

---

### 1️⃣ Demande du nombre de décimales

```python
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
```

À cette étape, un seul appel asynchrone est exécuté.

* Le nom du symbole est transmis à la méthode
* Le second argument indique le type de propriété entière (`SYMBOL_DIGITS`)
* Le terminal renvoie un objet de réponse contenant le résultat

La valeur numérique elle-même se trouve dans le champ `result.value`.

---

### 2️⃣ Utilisation de la valeur récupérée

```python
print(f"Décimales: {result.value}")
```

* `result.value` — nombre de décimales
* Type de la valeur — `int`
* La valeur peut être utilisée directement dans les calculs de prix

Aucun appel API supplémentaire n'a lieu à ce stade.

---

### 3️⃣ Demande du spread

```python
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
```

La méthode est appelée de nouveau pour le même symbole, mais avec une propriété différente.

Important :

* Chaque appel récupère **exactement une propriété**
* Les valeurs ne sont pas mises en cache automatiquement
* Chaque propriété est demandée avec un appel distinct

---

### 4️⃣ Utilisation de la valeur du spread

```python
print(f"Spread: {spread_result.value} points")
```

* `spread_result.value` — spread en points
* La valeur est un entier
* Utilisée directement, sans conversion

---

## Résumé

Dans cet exemple, `symbol_info_integer()` est utilisée comme source de paramètres entiers d'un symbole de trading.

La méthode est appelée séparément pour chaque propriété requise, et toute la logique d'utilisation des valeurs récupérées reste du côté du code appelant.
