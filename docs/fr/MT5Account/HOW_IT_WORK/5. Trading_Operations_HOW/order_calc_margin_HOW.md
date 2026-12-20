## order_calc_margin — Comment ça marche

---

## 📌 Vue d'ensemble

Cet exemple montre comment utiliser la méthode de bas niveau `order_calc_margin()` pour **estimer une taille de position acceptable en fonction du risque spécifié**.

Important : dans cet exemple, **aucune opération de trading n'est effectuée**. La méthode est utilisée exclusivement pour le calcul — comme une calculatrice, et non comme une action.

La tâche principale de l'exemple :

> comprendre quel volume de position peut être ouvert sans dépasser le risque spécifié du compte.

---

## Signature de la méthode

```python
async def order_calc_margin(
    request: OrderCalcMarginRequest,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> OrderCalcMarginData
```

Points clés :

* la méthode est asynchrone
* n'ouvre pas de trades
* ne réserve pas de fonds
* ne modifie pas l'état du compte
* renvoie uniquement la valeur de margin calculée

---

## 🧩 Exemple de code — Dimensionnement de position basé sur le risque

```python
async def risk_based_sizing(symbol: str, risk_percent: float = 2.0):
    """Calculer la taille de position en fonction du pourcentage de risque"""

    # Obtenir le résumé du compte
    summary = await account.account_summary()

    # Risque monétaire maximal acceptable
    max_risk_amount = summary.account_balance * (risk_percent / 100.0)

    print(f"Dimensionnement de position basé sur le risque pour {symbol} :")
    print(f"  Balance du compte : ${summary.account_balance:,.2f}")
    print(f"  Risque : {risk_percent}% = ${max_risk_amount:,.2f}\n")

    # Vérifier plusieurs volumes possibles
    volumes = [0.01, 0.05, 0.10, 0.20, 0.50, 1.00]

    print(f"{'Volume':<10} {'Margin':<15} {'% du balance':<15}")
    print("-" * 45)

    for volume in volumes:
        request = OrderCalcMarginRequest(
            symbol=symbol,
            order_type=ORDER_TYPE_TF_BUY,
            volume=volume,
            open_price=1.0  # prix de calcul
        )

        result = await account.order_calc_margin(request)

        margin_percent = (result.margin / summary.account_balance) * 100
        status = "[OK]" if margin_percent <= risk_percent else "[DÉPASSÉ]"

        print(f"{volume:<10.2f} ${result.margin:>12,.2f} {margin_percent:>13.2f}% {status}")
```

---

## 🟢 Explication détaillée

---

### 1️⃣ Obtenir le balance du compte

```python
summary = await account.account_summary()
```

À cette étape :

* le balance actuel du compte est obtenu
* il sert de base au calcul du risque

Il s'agit de données source, sans rapport avec le trading.

---

### 2️⃣ Convertir le risque du pourcentage en montant

```python
max_risk_amount = summary.account_balance * (risk_percent / 100.0)
```

Exemple :

* balance = 10 000 $
* risque = 2 %
* risque acceptable = 200 $

Il s'agit de **pure logique métier de l'utilisateur**, et non d'une fonction de l'API.

---

### 3️⃣ Former un trade hypothétique

```python
request = OrderCalcMarginRequest(
    symbol=symbol,
    order_type=ORDER_TYPE_TF_BUY,
    volume=volume,
    open_price=1.0
)
```

Important à comprendre :

* le trade **n'est pas ouvert**
* les paramètres ne servent qu'au calcul
* `open_price` peut être une valeur conditionnelle

La requête décrit une opération *prévue*, et non une opération réelle.

---

### 4️⃣ Calculer la margin requise

```python
result = await account.order_calc_margin(request)
```

À cette étape :

* le serveur calcule la margin
* les paramètres du compte, le symbole et le type d'ordre sont pris en compte
* un seul nombre est renvoyé — `result.margin`

Aucun état du compte n'est modifié au cours du processus.

---

### 5️⃣ Comparer avec le risque acceptable

```python
margin_percent = (result.margin / summary.account_balance) * 100
```

Ici, le code utilisateur :

* compare la margin calculée au risque acceptable
* décide si ce volume est acceptable

L'API ne participe pas à cette étape.

---

## Le rôle de la méthode de bas niveau

Frontière claire des responsabilités :

**`order_calc_margin()`** :

* effectue le calcul de la margin côté serveur
* n'ouvre rien
* n'affecte pas le compte

**Le code utilisateur** :

* définit le risque
* sélectionne les volumes
* interprète le résultat
* prend les décisions de trading

---

## Résumé

Cet exemple illustre un schéma sûr et correct :

> **planifier le trade → calculer la margin → évaluer le risque → décider**

La méthode `order_calc_margin()` est destinée précisément à l'étape de planification et doit être utilisée **avant d'ouvrir un trade**, et non après.

Elle permet de prendre des décisions éclairées sans risquer l'état du compte.
