## tick_value_with_size — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode asynchrone de bas niveau `tick_value_with_size()` pour obtenir **la tick value et le tick size d'un instrument** et utiliser ces données pour **calculer la distance de Stop Loss acceptable** pour une perte maximale donnée.

La méthode sert de source des paramètres de marché de l'instrument, tandis que tous les calculs de risque sont effectués du côté du code utilisateur.

---

## Signature de la méthode

```python
async def tick_value_with_size(
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* la méthode est asynchrone et appelée avec `await`
* accepte une liste de symbols (même si un seul est nécessaire)
* renvoie les paramètres tick value et tick size
* n'effectue aucun calcul de risque ni de SL

---

## 🧩 Exemple de code — Calculer la distance de Stop Loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculer la distance maximale de SL pour une perte maximale donnée"""

    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbole {symbol} introuvable")

    info = data.symbol_tick_size_infos[0]

    # Calculer le nombre de pips autorisé
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCalcul du Stop Loss pour {symbol} :")
    print(f"  Volume : {lots} lots")
    print(f"  Perte max : ${max_loss:.2f}")
    print(f"  Profit par pip : ${profit_per_pip:.2f}")
    print(f"  Distance max du SL : {max_pips:.1f} pips")

    return max_pips
```

Cet exemple montre un calcul complet du paramètre Stop Loss au niveau utilisateur, basé sur les données de marché.

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtenir les paramètres de tick de l'instrument

```python
data = await account.tick_value_with_size(symbols=[symbol])
```

À cette étape :

* une requête asynchrone est effectuée
* le serveur renvoie les paramètres de l'instrument
* les données arrivent sous forme d'une liste `symbol_tick_size_infos`

La méthode ne sait pas comment ces valeurs seront utilisées.

---

### 2️⃣ Vérifier la disponibilité des données du symbole

```python
if not data.symbol_tick_size_infos:
    raise ValueError(f"Symbole {symbol} introuvable")
```

Il s'agit d'une protection au niveau utilisateur :

* vérifie si le serveur a renvoyé des données
* arrête le calcul si les données sont absentes

---

### 3️⃣ Extraire les données du symbole

```python
info = data.symbol_tick_size_infos[0]
```

Chaque élément contient :

* `TradeTickValue` — valeur d'un tick
* le tick size et les paramètres du contrat

L'utilisateur choisit quels champs utiliser.

---

### 4️⃣ Calculer la valeur du pip

```python
profit_per_pip = info.TradeTickValue * 10 * lots
```

La logique métier commence ici :

* la tick value est mise à l'échelle
* le volume de la position en lots est pris en compte
* une hypothèse sur la taille du pip est utilisée

L'API n'effectue pas ce calcul.

---

### 5️⃣ Calculer la distance de Stop Loss acceptable

```python
max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0
```

À cette étape :

* la perte maximale acceptable est convertie en pips
* une protection contre la division par zéro est ajoutée

Il s'agit entièrement d'une décision au niveau utilisateur.

---

### 6️⃣ Affichage et renvoi du résultat

```python
return max_pips
```

La fonction renvoie une valeur déjà interprétée, prête à être utilisée dans les décisions de trading.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`tick_value_with_size()`** :

* renvoie les paramètres tick value et tick size
* ne connaît pas le volume de la position
* ne connaît pas le risque acceptable
* ne calcule pas le Stop Loss

**Le code utilisateur** :

* définit le volume et le risque
* effectue tous les calculs
* prend les décisions de trading

---

## Résumé

Cet exemple illustre un schéma de risque de base :

> **obtenir les paramètres de marché → calculer le risque → déterminer les niveaux de trading**

La méthode `tick_value_with_size()` fournit les données source, tandis que toute la logique de gestion du risque est implémentée du côté utilisateur.
