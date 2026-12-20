## account_info_string — Fonctionnement

---

## 📌 Vue d'ensemble

Cet exemple montre comment récupérer une **propriété de type chaîne d'un compte de trading** à l'aide de la méthode asynchrone de bas niveau `account_info_string()`.

La méthode sert à demander des valeurs représentées sous forme de chaînes dans MetaTrader : nom du serveur, nom du compte, devise de dépôt, et autres paramètres textuels.

La méthode effectue **une requête** et renvoie **une valeur de type chaîne (`str`)**.

---

## Signature de la méthode

```python
async def account_info_string(
    property_id: AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

Points clés :

* La méthode est asynchrone et doit être appelée avec `await`
* `property_id` indique **quelle propriété de type chaîne** demander
* `deadline` et `cancellation_event` contrôlent le temps d'exécution
* Le résultat est renvoyé sous la forme d'une chaîne Python ordinaire (`str`)

---

## 🧩 Exemple de code — Vérifier la connexion au serveur

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    if server.lower() != expected_server.lower():
        print(f"[WARNING] Connecté à {server}, attendu {expected_server}")
        return False

    print(f"[OK] Confirmé : connecté à {server}")
    return True
```

Dans cet exemple, `account_info_string()` est utilisée pour récupérer le nom du serveur, puis vérifier que le compte est connecté à l'environnement de trading attendu.

---

## 🟢 Explication détaillée

---

### 1️⃣ Demande d'une propriété de type chaîne

```python
server = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
    deadline=deadline
)
```

À cette étape, une seule propriété de type chaîne du compte est demandée.

* `ACCOUNT_SERVER` indique **quelle valeur récupérer**
* La méthode attend de façon asynchrone la réponse
* Le résultat est une chaîne Python ordinaire

Ce qui ne se produit PAS ici :

* Aucune validation du contenu de la chaîne
* Aucune normalisation de la casse
* Aucune interprétation de la valeur

La méthode renvoie simplement la valeur textuelle reçue du terminal.

---

### 2️⃣ Utilisation de la chaîne récupérée

```python
if server.lower() != expected_server.lower():
```

Après réception de la valeur, la logique applicative propre à l'utilisateur commence.

Dans cet exemple :

* `server` — le nom réel du serveur reçu du terminal
* `expected_server` — le nom de serveur attendu par l'utilisateur ou la stratégie

Les deux valeurs sont converties en minuscules afin que la comparaison soit insensible à la casse.

---

### 3️⃣ Réaction au résultat de la vérification

```python
print(f"[WARNING] Connecté à {server}, attendu {expected_server}")
return False
```

Si le serveur ne correspond pas :

* Un avertissement est affiché
* La fonction renvoie `False`

Il s'agit d'une décision délibérée dans le code applicatif. La méthode `account_info_string()` elle-même :

* Ne sait pas quel serveur est considéré comme correct
* Ne prend aucune décision quant à la validité de la connexion

---

```python
print(f"[OK] Confirmé : connecté à {server}")
return True
```

Si le serveur correspond :

* Une confirmation est affichée
* La fonction renvoie `True`

---

## Résumé

Dans cet exemple, `account_info_string()` est utilisée comme simple source de paramètres de type chaîne du compte.

La méthode renvoie une valeur de type chaîne, tandis que toute la logique de vérification et la réaction au résultat sont entièrement du ressort du code appelant.
