## account_summary — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer un **résumé d'un compte de trading** à l'aide de la méthode asynchrone de bas niveau `account_summary()`.

Contrairement aux méthodes `account_info_*` qui renvoient une valeur précise, `account_summary()` est utilisée lorsque vous avez besoin de **plusieurs paramètres liés du compte en une seule fois**.

La méthode effectue **une requête** et renvoie un objet contenant des données pré-collectées sur l'état du compte.

---

## Signature de la méthode

```python
async def account_summary(
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
):
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* Les paramètres `deadline` et `cancellation_event` contrôlent le temps d'exécution
* La méthode n'accepte pas `property_id` car elle renvoie **un ensemble de valeurs**, et non un seul champ

---

## 🧩 Exemple de code — Évaluer le risque de trading

```python
async def assess_trading_risk(account: MT5Account) -> str:
    summary = await account.account_summary()

    # Calculer les facteurs de risque
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Niveau de risque
    if leverage > 200:
        risk = "ÉLEVÉ"
    elif leverage > 100:
        risk = "MOYEN"
    else:
        risk = "FAIBLE"

    # Vérifier les pertes actuelles
    if equity < balance * 0.9:
        risk = "ÉLEVÉ"

    print(f"Évaluation du risque : {risk}")
    print(f"  Levier : 1:{leverage}")
    print(f"  Solde : ${balance:.2f}")
    print(f"  Equity : ${equity:.2f}")

    return risk
```

Dans cet exemple, `account_summary()` est utilisée pour récupérer l'état actuel du compte, puis évaluer le niveau de risque de trading.

---

## 🟢 Explication détaillée

---

### 1️⃣ Récupération des données de résumé du compte

```python
summary = await account.account_summary()
```

À cette étape, un seul appel asynchrone est exécuté.

* La méthode demande l'intégralité de l'état du compte
* Le résultat est un objet `summary`
* Aucun appel API répété n'est nécessaire pour lire les champs individuels

Après cette ligne, toutes les données nécessaires sont déjà disponibles localement.

---

### 2️⃣ Extraction des valeurs du résumé

```python
balance = summary.account_balance
equity = summary.account_equity
leverage = summary.account_leverage
```

Aucune communication avec le serveur n'a lieu ici.

* `summary` est un objet Python ordinaire
* Les valeurs sont accessibles en tant qu'attributs
* La lecture des champs est une opération locale

Chaque ligne se contente d'extraire le paramètre nécessaire de l'instantané déjà récupéré de l'état du compte.

---

### 3️⃣ Évaluation initiale du risque selon le levier

```python
if leverage > 200:
    risk = "ÉLEVÉ"
elif leverage > 100:
    risk = "MOYEN"
else:
    risk = "FAIBLE"
```

La logique applicative d'évaluation du risque commence.

* Seule la valeur du levier est utilisée
* Des valeurs de seuil sont définies
* Un niveau de risque de base est sélectionné

Ces seuils font partie de la logique de l'utilisateur et ne sont pas liés au fonctionnement de l'API.

---

### 4️⃣ Vérification supplémentaire des pertes actuelles

```python
if equity < balance * 0.9:
    risk = "ÉLEVÉ"
```

Une deuxième vérification complète l'évaluation initiale.

* L'equity actuel est comparé au balance
* Si les pertes dépassent le seuil indiqué, le risque est relevé

Une comparaison arithmétique ordinaire est utilisée ici, sans règle particulière.

---

### 5️⃣ Affichage et renvoi du résultat

```python
print(f"Évaluation du risque : {risk}")
...
return risk
```

À la fin de la fonction :

* L'évaluation de risque finale est affichée
* Une valeur de type chaîne du niveau de risque est renvoyée

Ce qu'il convient de faire ensuite avec ce résultat relève du code appelant.

---

## Résumé

Dans cet exemple, `account_summary()` est utilisée comme source d'un **instantané de l'état du compte**.

Un seul appel API renvoie un ensemble de paramètres liés, après quoi toute la logique d'analyse et de prise de décision s'exécute localement, sans requête serveur supplémentaire.
