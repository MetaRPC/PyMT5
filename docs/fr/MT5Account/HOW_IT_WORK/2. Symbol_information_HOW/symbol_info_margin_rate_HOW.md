## symbol_info_margin_rate — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer **les exigences de margin d'un symbole de trading** selon la direction de l'ordre à l'aide de la méthode asynchrone de bas niveau `symbol_info_margin_rate()`.

Contrairement aux paramètres d'un symbole qui ne dépendent pas de la direction (digits, spread, swap, etc.), les exigences de margin peuvent **différer entre BUY et SELL**.

La méthode sert lorsque vous devez comprendre :

* Quelle quantité de margin est requise pour ouvrir une position
* Si les conditions sont les mêmes à l'achat et à la vente
* Comment le type de compte ou l'instrument influe sur le calcul du margin

---

## Signature de la méthode

```python
async def symbol_info_margin_rate(
    symbol: str,
    order_type: ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* `symbol` — nom du symbole de trading (par exemple `"XAUUSD"`)
* `order_type` indique la direction de l'ordre (`BUY`, `SELL`, etc.)
* `deadline` et `cancellation_event` contrôlent le temps d'exécution
* La méthode renvoie un objet contenant les coefficients de margin

---

## 🧩 Exemple de code — Comparer le margin pour BUY et SELL

```python
# Obtenir les taux de margin pour BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Obtenir les taux de margin pour SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Taux de margin pour XAUUSD:")
print(f"  BUY  - Initiale: {buy_rates.initial_margin_rate}, Maintenance: {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initiale: {sell_rates.initial_margin_rate}, Maintenance: {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Taux de margin identiques dans les deux directions (compte de couverture)")
else:
    print("  Taux de margin différents (vérifiez le type de compte)")
```

Dans cet exemple, la méthode est appelée deux fois pour le même symbole mais avec des directions d'ordre différentes.

---

## 🟢 Explication détaillée

---

### 1️⃣ Demande des paramètres de margin pour BUY

```python
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
```

À cette étape :

* Un seul appel asynchrone est exécuté
* Le nom du symbole et le type d'ordre BUY sont transmis au terminal
* Un objet contenant les paramètres de margin pour un achat est renvoyé

L'objet renvoyé contient les coefficients que le terminal utilise lors du calcul du margin pour une position BUY.

---

### 2️⃣ Demande des paramètres de margin pour SELL

```python
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)
```

La méthode est appelée de nouveau :

* Même symbole
* Même méthode
* Direction d'ordre différente

Le résultat est un second objet contenant les paramètres de margin — cette fois pour une position SELL.

Chaque appel :

* Est indépendant
* Est exécuté avec une requête distincte
* Renvoie des données uniquement pour la direction indiquée

---

### 3️⃣ Utilisation des données récupérées

```python
buy_rates.initial_margin_rate
buy_rates.maintenance_margin_rate
```

Les deux objets (`buy_rates` et `sell_rates`) contiennent les mêmes champs :

* `initial_margin_rate` — coefficient de margin initial
* `maintenance_margin_rate` — coefficient de margin de maintenance

Ce sont des valeurs numériques qui peuvent être :

* Comparées
* Journalisées
* Utilisées dans vos propres calculs

---

### 4️⃣ Comparaison des exigences de margin

```python
if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
```

La logique applicative commence.

Dans l'exemple, le **margin initial** pour BUY et SELL est comparé :

* Si les valeurs sont égales — les conditions de margin sont symétriques
* Si elles diffèrent — les exigences dépendent de la direction de l'ordre

Cette comparaison ne fait pas partie de l'API — c'est une décision du code utilisateur.

---

### 5️⃣ Interprétation des résultats

```python
print("Taux de margin identiques dans les deux directions (compte de couverture)")
```

Lorsque les valeurs correspondent, on peut généralement conclure que :

* Le compte fonctionne en mode hedge
* Les exigences de margin sont les mêmes pour BUY et SELL

---

```python
print("Taux de margin différents (vérifiez le type de compte)")
```

Si les valeurs diffèrent :

* Le margin dépend de la direction de la position
* Cela peut être lié au type de compte ou à l'instrument

Le code ne fait aucune supposition, il enregistre seulement le fait qu'il y a une différence.

---

## Résumé

Dans cet exemple, `symbol_info_margin_rate()` est utilisée pour récupérer et comparer les exigences de margin d'un même symbole selon différentes directions d'ordre.

La méthode renvoie les coefficients de margin pour le symbole et le type d'ordre indiqués, et toute la logique d'analyse et d'interprétation reste du côté du code appelant.
