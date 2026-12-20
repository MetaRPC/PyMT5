## symbol_info_double — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer une **propriété numérique d'un symbole de trading** à l'aide de la méthode asynchrone de bas niveau `symbol_info_double()`.

La méthode sert à lire les paramètres d'un symbole représentés dans MetaTrader sous forme de nombres à virgule flottante : swaps, spreads, pas de prix, distances minimales, et autres caractéristiques de trading.

Chaque appel de la méthode demande **une propriété numérique précise d'un symbole**.

---

## Signature de la méthode

```python
async def symbol_info_double(
    symbol: str,
    property: SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* `symbol` — nom du symbole de trading (par exemple `"GBPUSD"`)
* `property` indique **quelle propriété numérique du symbole** récupérer
* `deadline` et `cancellation_event` contrôlent le temps d'exécution
* La méthode renvoie un objet contenant la valeur de la propriété numérique

---

## 🧩 Exemple de code — Obtenir les taux de swap d'un symbole

```python
async def get_swap_info(account: MT5Account, symbol: str):
    # Obtenir le swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Obtenir le swap short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap pour {symbol}:")
    print(f"  Long: {long_swap_data.value:.2f}")
    print(f"  Short: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }
```

Dans cet exemple, `symbol_info_double()` est utilisée pour récupérer les valeurs de swap pour les positions long et short d'un même symbole.

---

## 🟢 Explication détaillée

---

### 1️⃣ Demande d'une propriété numérique du symbole

```python
long_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_LONG
)
```

À cette étape, un seul appel asynchrone est exécuté.

* Le nom du symbole est transmis à la méthode
* Le second argument indique le type de propriété numérique
* Une requête vers le terminal est exécutée

Le résultat est un objet de réponse contenant la valeur de la propriété.

---

### 2️⃣ Nouvel appel pour une autre propriété

```python
short_swap_data = await account.symbol_info_double(
    symbol,
    market_info_pb2.SYMBOL_SWAP_SHORT
)
```

La méthode est appelée de nouveau, mais avec une valeur de `property` différente.

Important :

* Chaque appel demande **exactement une propriété**
* Les valeurs ne sont pas mises en cache
* Chaque paramètre est récupéré avec une requête distincte

---

### 3️⃣ Extraction de la valeur numérique

```python
long_swap_data.value
short_swap_data.value
```

L'objet renvoyé contient un champ `value`.

* Ce champ contient la valeur numérique de la propriété
* Le type de la valeur est `float`

Après extraction de `.value`, vous pouvez travailler avec le nombre comme avec une valeur Python ordinaire.

---

### 4️⃣ Utilisation des données récupérées

```python
return {
    "long": long_swap_data.value,
    "short": short_swap_data.value
}
```

Les valeurs récupérées sont combinées dans un dictionnaire.

Cela est fait uniquement pour le confort du code appelant — la méthode `symbol_info_double()` :

* Ne combine pas les propriétés
* N'interprète pas les valeurs
* Ne sait pas comment elles seront utilisées

---

## Résumé

Dans cet exemple, `symbol_info_double()` est utilisée comme source de paramètres numériques d'un symbole de trading.

La méthode est appelée autant de fois qu'il y a de propriétés à récupérer, et toute la logique de traitement et de combinaison des données est effectuée côté utilisateur.
