## account_info_double — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer **une propriété numérique précise du compte** à l'aide de la méthode asynchrone de bas niveau `account_info_double()`.

La méthode est conçue pour demander **exactement une valeur du compte** stockée sous forme de nombre à virgule flottante (par exemple le balance, l'equity ou le niveau de margin).

Elle effectue **une requête** et renvoie **une valeur de type `float`**.

La méthode n'effectue aucune agrégation, validation ou logique de trading.

En résumé :

> La méthode se contente de demander *« donne-moi cette propriété numérique du compte »*
> et renvoie le résultat sous la forme d'un `float` Python ordinaire.

---

## Signature de la méthode

```python
async def account_info_double(
    property_id: AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Points clés :**

* La méthode est **asynchrone** et doit être appelée avec `await`.
* `property_id` indique **quelle propriété du compte** demander.
* `deadline` et `cancellation_event` contrôlent **le temps d'exécution de l'appel**.
* La valeur de retour est un **`float` Python ordinaire**.

---

## 🧩 Exemple de code — Vérifier le niveau de margin avant de trader

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Niveau de margin : {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Le niveau de margin {margin_level:.2f}% est inférieur au minimum {min_level:.2f}%"
        )

    return True
```

Dans cet exemple, `account_info_double()` est utilisée comme **brique de base** d'une simple vérification de sécurité avant d'ouvrir des trades.

---

## 🟢 Explication détaillée

---

### 1️⃣ Appel de la méthode

```python
margin_level = await account.account_info_double(
    property_id=account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_MARGIN_LEVEL,
    deadline=deadline
)
```

Cette ligne effectue **une requête** pour une seule propriété numérique du compte.

* `ACCOUNT_MARGIN_LEVEL` indique **quelle valeur récupérer**
* la méthode attend de façon asynchrone la réponse du terminal
* en cas d'exécution réussie, un `float` est renvoyé

À ce stade :

* aucune validation n'est effectuée
* aucune interprétation de la valeur n'a lieu
* le nombre est renvoyé exactement tel que fourni par le terminal

---

### 2️⃣ Utilisation de la valeur de retour

```python
print(f"Niveau de margin : {margin_level:.2f}%")
```

La valeur de retour est un **nombre Python ordinaire**.

* aucun objet protobuf
* aucune structure imbriquée
* aucun traitement supplémentaire des données requis

La valeur peut être utilisée immédiatement dans des calculs, des logs ou des conditions.

---

### 3️⃣ Application de la logique métier

```python
if margin_level < min_level:
    raise ValueError(...)
```

Après réception de la valeur numérique, la **logique applicative propre à l'utilisateur** commence.

Dans cet exemple :

* `margin_level` est la valeur renvoyée par `account_info_double()`
* `min_level` est un seuil défini par la logique de stratégie ou la gestion du risque

Le code se contente de comparer deux nombres et de prendre une décision :

* si le niveau de margin est inférieur au seuil acceptable — l'exécution est interrompue
* si la condition est remplie — la fonction se termine avec succès

Il est important de comprendre la limite des responsabilités :

* `account_info_double()` **renvoie uniquement un nombre**
* la comparaison, l'interprétation et la réaction à la valeur **ne font pas partie de l'API**

C'est exactement ainsi que les méthodes de bas niveau sont censées être utilisées — comme une source de données sur laquelle se construit votre propre logique de stratégie.

---

## Ce que fait cette méthode

* Demande **une propriété numérique du compte**
* Effectue **un appel asynchrone**
* Renvoie **une valeur de type `float`**

Cas d'usage typiques :

* vérification du balance
* surveillance de l'equity
* contrôle du margin et du free margin
* conditions de gestion du risque


---

## Résumé

* `account_info_double()` est un **getter de bas niveau** pour les propriétés numériques du compte.
* Elle récupère **exactement une propriété** par appel.
* La méthode renvoie un **`float` Python propre**, prêt à l'emploi.
* Toute la logique de décision reste du côté du code appelant.
