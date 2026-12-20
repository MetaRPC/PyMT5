# Obtenir les propriétés chaîne du compte

> **Requête :** propriété de compte spécifique de type chaîne depuis le terminal **MT5** à l'aide d'un identifiant de propriété.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.account_info_string(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountInformation`
* **Définition Proto :** `AccountInfoString` (défini dans `mt5-term-api-account-information.proto`)

### RPC

* **Service :** `mt5_term_api.AccountInformation`
* **Méthode :** `AccountInfoString(AccountInfoStringRequest) -> AccountInfoStringReply`
* **Client de bas niveau (généré) :** `AccountInformationStub.AccountInfoString(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupère une propriété de compte spécifique de type chaîne par son ID (nom, serveur, devise, entreprise).
* **Pourquoi vous en avez besoin.** Obtenez des propriétés texte individuelles du compte sans récupérer toutes les données. Utile pour la journalisation et la configuration.
* **Quand l'utiliser.** Utilisez `account_summary()` pour plusieurs propriétés. Utilisez cette méthode pour interroger une seule propriété.

---

## 🎯 Objectif

Utilisez-la pour interroger des propriétés chaîne spécifiques du compte :

* Obtenir le nom du propriétaire du compte
* Obtenir le nom du serveur de trading
* Obtenir la devise du compte (USD, EUR, etc.)
* Obtenir le nom du broker/de l'entreprise
* Vérifier la connexion au serveur
* Journaliser les détails du compte

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [account_info_string - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## Signature de la méthode

```python
async def account_info_string(
    self,
    property_id: account_info_pb2.AccountInfoStringPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> str
```

**Message de requête :**

```protobuf
message AccountInfoStringRequest {
  AccountInfoStringPropertyType property_id = 1;
}
```

**Message de réponse :**

```protobuf
message AccountInfoStringReply {
  oneof response {
    AccountInfoStringData data = 1;
    Error error = 2;
  }
}

message AccountInfoStringData {
  string requested_value = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoStringPropertyType` (enum) | Identifiant de propriété indiquant quelle propriété récupérer |
| `deadline`    | `datetime` (optional)             | Deadline pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Événement pour annuler l'opération                      |

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Avec deadline (recommandé)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    deadline=deadline
)

# 2. Avec un événement d'annulation
cancel_event = asyncio.Event()
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
    cancellation_event=cancel_event
)

# 3. Sans deadline (utilise le timeout par défaut si configuré)
value = await account.account_info_string(
    property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
)
```

---

## ⬆️ Sortie

| Champ             | Type     | Type Python | Description                                      |
| ----------------- | -------- | ----------- | ------------------------------------------------ |
| `requested_value` | `string` | `str`       | La valeur de la propriété de compte demandée     |

**Valeur de retour :** La méthode renvoie directement `str` (extrait de `AccountInfoStringData.requested_value`).

---

## 🧱 Enums associés (du proto)

> **Note :** Dans le code Python, vous devriez utiliser le chemin complet de la classe enum pour la sûreté de typage et la clarté :
>
> **Recommandé :** `account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY`
> **Également valide :** `account_info_pb2.ACCOUNT_CURRENCY` (accès direct)
>
> Nous recommandons le **format complet** pour un meilleur support de l'IDE et pour éviter toute confusion entre les différents types de propriétés.

### `AccountInfoStringPropertyType`

Défini dans `mt5-term-api-account-information.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `ACCOUNT_NAME` | 0 | Nom du client |
| `ACCOUNT_SERVER` | 1 | Nom du serveur de trading |
| `ACCOUNT_CURRENCY` | 2 | Devise du compte (USD, EUR, etc.) |
| `ACCOUNT_COMPANY` | 3 | Nom de l'entreprise qui gère le compte |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Recommandé : utiliser le chemin complet de la classe enum
property_id = account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY  # = 2

# Également valide : accès direct (mais moins clair)
property_id = account_info_pb2.ACCOUNT_CURRENCY  # = 2
```

---

## 🧩 Notes et conseils

* **Préférez account_summary :** Pour plusieurs propriétés, utilisez plutôt `account_summary()` pour éviter plusieurs allers-retours.
* **Connexion requise :** Vous devez appeler `connect_by_host_port()` ou `connect_by_server_name()` avant d'utiliser cette méthode.
* **Format de la devise :** La devise est renvoyée sous forme de code à 3 lettres (USD, EUR, GBP, etc.).

---

## 🔗 Exemples d'utilisation

### 1) Obtenir la devise du compte

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # Créer une instance de compte
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="your-server.com:443"
    )

    # Se connecter d'abord
    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Définir le deadline
        deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

        # Obtenir la devise
        currency = await account.account_info_string(
            property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
            deadline=deadline
        )

        print(f"Devise du compte : {currency}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obtenir le nom du propriétaire du compte

```python
async def get_account_name(account: MT5Account) -> str:
    """Obtenir le nom du propriétaire du compte"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    name = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline=deadline
    )

    return name

# Utilisation :
name = await get_account_name(account)
print(f"Nom du compte : {name}")
```

### 3) Obtenir le nom du serveur de trading

```python
async def get_server_name(account: MT5Account) -> str:
    """Obtenir le nom du serveur de trading"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    server = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline=deadline
    )

    return server

# Utilisation :
server = await get_server_name(account)
print(f"Serveur de trading : {server}")
```

### 4) Obtenir le nom de l'entreprise du broker

```python
async def get_broker_name(account: MT5Account) -> str:
    """Obtenir le nom du broker/de l'entreprise"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    company = await account.account_info_string(
        property_id=account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline=deadline
    )

    return company

# Utilisation :
broker = await get_broker_name(account)
print(f"Broker : {broker}")
```

### 5) Journaliser les détails du compte

```python
async def log_account_details(account: MT5Account):
    """Journalise toutes les propriétés de compte de type chaîne"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Obtenir toutes les propriétés de type chaîne
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    # Journaliser les détails
    print(f"=" * 50)
    print(f"Détails du compte :")
    print(f"  Propriétaire : {name}")
    print(f"  Serveur : {server}")
    print(f"  Devise : {currency}")
    print(f"  Broker : {company}")
    print(f"=" * 50)

# Utilisation :
await log_account_details(account)
```

### 6) Vérifier la connexion au serveur

```python
async def verify_server_connection(account: MT5Account, expected_server: str) -> bool:
    """
    Vérifie que nous sommes connectés au serveur attendu.

    Args:
        account: instance MT5Account
        expected_server: nom de serveur attendu

    Returns:
        True si connecté au bon serveur
    """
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

# Utilisation :
if not await verify_server_connection(account, "MetaQuotes-Demo"):
    raise RuntimeError("Mauvais serveur !")
```

### 7) Formatage basé sur la devise

```python
async def format_balance(account: MT5Account, balance: float) -> str:
    """
    Formate la balance avec le symbole de la devise du compte.

    Args:
        account: instance MT5Account
        balance: montant de la balance

    Returns:
        Chaîne de balance formatée
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    # Associer les codes de devise aux symboles
    currency_symbols = {
        "USD": "$",
        "EUR": "EUR",
        "GBP": "GBP",
        "JPY": "JPY",
        "CHF": "CHF",
        "AUD": "A$",
        "CAD": "C$"
    }

    symbol = currency_symbols.get(currency, currency + " ")

    # Formater selon la devise
    if currency == "JPY":
        # JPY n'utilise pas de décimales
        return f"{symbol}{balance:.0f}"
    else:
        return f"{symbol}{balance:.2f}"

# Utilisation :
balance = 10000.50
formatted = await format_balance(account, balance)
print(f"Solde: {formatted}")  # Sortie : Solde: $10000.50
```

### 8) Générer un en-tête de session

```python
from dataclasses import dataclass
from datetime import datetime, timezone

@dataclass
class SessionInfo:
    timestamp: str
    account_name: str
    broker: str
    server: str
    currency: str

async def get_session_info(account: MT5Account) -> SessionInfo:
    """Obtenir des informations de session complètes pour la journalisation"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Obtenir toutes les propriétés de type chaîne
    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY,
        deadline
    )

    return SessionInfo(
        timestamp=datetime.now().isoformat(),
        account_name=name,
        broker=company,
        server=server,
        currency=currency
    )

# Utilisation :
session = await get_session_info(account)
print(f"Session démarrée : {session.timestamp}")
print(f"Compte : {session.account_name}")
print(f"Broker : {session.broker} ({session.server})")
print(f"Devise : {session.currency}")
```

---

## Patrons courants

### Identification du compte

```python
async def get_account_identifier(account: MT5Account) -> str:
    """
    Génère un identifiant de compte unique pour la journalisation.

    Returns:
        Chaîne d'identifiant : "name@server (broker)"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    name = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_NAME,
        deadline
    )

    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER,
        deadline
    )

    company = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_COMPANY,
        deadline
    )

    identifier = f"{name}@{server} ({company})"
    return identifier

# Utilisation :
account_id = await get_account_identifier(account)
print(f"Trading en tant que : {account_id}")
# Sortie : Trading en tant que : John Doe@MetaQuotes-Demo (MetaQuotes Software Corp.)
```

### Validateur de devise

```python
async def validate_account_currency(
    account: MT5Account,
    allowed_currencies: list[str]
) -> bool:
    """
    Valide que la devise du compte figure dans la liste autorisée.

    Args:
        account: instance MT5Account
        allowed_currencies: liste des codes de devise autorisés (p. ex. ["USD", "EUR"])

    Returns:
        True si la devise est autorisée
    """
    currency = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_CURRENCY
    )

    if currency not in allowed_currencies:
        print(f"[ERROR] Devise {currency} non autorisée. Autorisées : {allowed_currencies}")
        return False

    print(f"[OK] Devise {currency} valide")
    return True

# Utilisation :
if not await validate_account_currency(account, ["USD", "EUR"]):
    raise ValueError("Devise du compte non prise en charge")
```

### Vérificateur d'environnement serveur

```python
async def get_environment(account: MT5Account) -> str:
    """
    Détermine l'environnement (production/demo) d'après le nom du serveur.

    Returns:
        "PRODUCTION", "DEMO" ou "UNKNOWN"
    """
    server = await account.account_info_string(
        account_info_pb2.AccountInfoStringPropertyType.ACCOUNT_SERVER
    )

    server_lower = server.lower()

    if "demo" in server_lower:
        return "DEMO"
    elif "real" in server_lower or "live" in server_lower:
        return "PRODUCTION"
    else:
        return "UNKNOWN"

# Utilisation :
env = await get_environment(account)
print(f"Environnement : {env}")

if env == "PRODUCTION":
    print("[WARNING] Trading sur le serveur PRODUCTION !")
```

---

## 📚 Voir aussi

* [account_summary](./account_summary.md) - Obtenir toutes les propriétés du compte en un seul appel (RECOMMANDÉ)
* [account_info_double](./account_info_double.md) - Obtenir des propriétés de compte double spécifiques
* [account_info_integer](./account_info_integer.md) - Obtenir des propriétés de compte entières spécifiques
