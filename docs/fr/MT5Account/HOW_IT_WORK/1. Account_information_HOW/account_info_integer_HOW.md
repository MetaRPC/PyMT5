## account_info_integer — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer **des propriétés entières du compte** à l'aide de la méthode asynchrone de bas niveau `account_info_integer()`.

La méthode sert à demander des valeurs représentées dans MetaTrader sous forme d'entiers : si le trading est autorisé, la taille du levier, le login du compte, le mode de trading, et d'autres indicateurs ou paramètres.

Contrairement à `account_info_double()`, cette méthode renvoie toujours un **entier (`int`)**.

---

## Signature de la méthode

```python
async def account_info_integer(
    property_id: AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Points clés :**

* La méthode est asynchrone et s'appelle avec `await`.
* `property_id` indique **quelle propriété entière** du compte demander.
* `deadline` et `cancellation_event` contrôlent le temps d'exécution de l'appel.
* Le résultat est renvoyé sous la forme d'un `int` Python ordinaire.

---

## 🧩 Exemple de code — Pré-validation du compte avant de trader

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Vérifier : le trading est-il autorisé sur le compte
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Le trading est désactivé sur ce compte")
        return False

    # Vérifier : le levier est-il correctement configuré
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Réglage de levier invalide")
        return False

    print(f"[OK] Compte prêt à trader (Levier : 1:{leverage})")
    return True
```

Dans cet exemple, `account_info_integer()` est utilisée comme source des **indicateurs et paramètres** nécessaires à une validation basique de la disponibilité du compte pour le trading.

---

## 🟢 Explication détaillée

---

### 1️⃣ Vérification de l'autorisation de trader

```python
trade_allowed = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
    deadline
)
```

Ici, une requête est effectuée pour une seule propriété entière du compte — un indicateur signalant si le trading est autorisé.

* la méthode effectue un appel asynchrone
* la valeur de retour est un entier (`int`)

En pratique, cette valeur est utilisée comme indicateur booléen :

* `0` — le trading est désactivé
* valeur non nulle — le trading est autorisé

La méthode elle-même **n'interprète pas** cette valeur — elle renvoie seulement un nombre.

---

### 2️⃣ Utilisation de la valeur dans la logique applicative

```python
if not trade_allowed:
    print("[ERROR] Le trading est désactivé sur ce compte")
    return False
```

À ce stade, la logique propre à l'utilisateur commence :

* la valeur reçue de `account_info_integer()` est utilisée dans une condition
* lorsque le trading est désactivé, l'exécution de la fonction se termine

Cette décision est totalement **hors de la responsabilité de l'API de bas niveau**.

---

### 3️⃣ Vérification du levier

```python
leverage = await account.account_info_integer(
    account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
    deadline
)
```

Ici, un deuxième appel à la même méthode est effectué, mais avec un `property_id` différent.

Important :

* chaque appel demande **exactement une propriété**
* la méthode ne met pas les valeurs en cache
* chaque valeur est récupérée indépendamment

---

### 4️⃣ Application de la vérification

```python
if leverage < 1:
    print("[ERROR] Paramètre de levier invalide")
    return False
```

La valeur reçue est utilisée directement :

* comparée au seuil attendu
* lorsque la valeur est incorrecte, l'exécution est interrompue

Comme dans le cas précédent :

* la méthode ne sait pas quel levier est considéré comme acceptable
* l'interprétation de la valeur est la responsabilité du code appelant

---

## Résumé

Dans cet exemple, `account_info_integer()` est utilisée comme simple source de paramètres entiers du compte.

La méthode est appelée plusieurs fois avec des `property_id` différents, et toute la logique de décision se construit par-dessus les valeurs renvoyées.

Cette approche permet :

* de séparer la récupération des données de leur interprétation
* de réutiliser l'API de bas niveau dans différentes stratégies
* de contrôler explicitement le comportement de la logique de trading
