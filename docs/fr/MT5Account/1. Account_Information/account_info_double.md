# Obtenir les propriétés double du compte

> **Requête :** propriété de compte spécifique de type double depuis le terminal **MT5** à l'aide d'un identifiant de propriété.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.account_info_double(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountInformation`
* **Définition Proto :** `AccountInfoDouble` (défini dans `mt5-term-api-account-information.proto`)

### RPC

* **Service :** `mt5_term_api.AccountInformation`
* **Méthode :** `AccountInfoDouble(AccountInfoDoubleRequest) -> AccountInfoDoubleReply`
* **Client de bas niveau (généré) :** `AccountInformationStub.AccountInfoDouble(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupère une propriété de compte spécifique de type double par son ID (balance, equity, margin, etc.).
* **Pourquoi vous en avez besoin.** Obtenez des métriques de compte individuelles sans récupérer toutes les données. Utile pour des vérifications ciblées.
* **Quand l'utiliser.** Utilisez `account_summary()` pour plusieurs propriétés. Utilisez cette méthode pour interroger une seule propriété.

---

## 🎯 Objectif

Utilisez-la pour interroger des propriétés numériques spécifiques du compte :

* Vérifier la balance du compte avant de trader
* Surveiller l'utilisation du margin et le margin level
* Vérifier la disponibilité du free margin
* Suivre le profit/perte flottant
* Surveiller les niveaux de margin call et de stop out

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [account_info_double - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**

---

## Signature de la méthode

```python
async def account_info_double(
    self,
    property_id: account_info_pb2.AccountInfoDoublePropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> float
```

**Message de requête :**

```protobuf
message AccountInfoDoubleRequest {
  AccountInfoDoublePropertyType property_id = 1;
}
```

**Message de réponse :**

```protobuf
message AccountInfoDoubleReply {
  oneof response {
    AccountInfoDoubleData data = 1;
    Error error = 2;
  }
}

message AccountInfoDoubleData {
  double requested_value = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoDoublePropertyType` (enum) | Identifiant de propriété indiquant quelle propriété récupérer |
| `deadline`    | `datetime` (optional)             | Deadline pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Événement pour annuler l'opération                      |

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Avec deadline (recommandé)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

# 2. Avec un événement d'annulation
cancel_event = asyncio.Event()
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    cancellation_event=cancel_event
)

# Plus tard : cancel_event.set()

# 3. Sans deadline (utilise le timeout par défaut si configuré)
value = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE
)
```

---

## ⬆️ Sortie

| Champ             | Type      | Type Python | Description                                      |
| ----------------- | --------- | ----------- | ------------------------------------------------ |
| `requested_value` | `double`  | `float`     | La valeur de la propriété de compte demandée     |

**Valeur de retour :** La méthode renvoie directement `float` (extrait de `AccountInfoDoubleData.requested_value`).

---

## 🧱 Enums associés (du proto)

> **💡 Note :** Les tables affichent des noms de constantes simplifiés pour faciliter la lecture.
> Dans le code Python, vous pouvez utiliser la forme complète ou abrégée :
>
> **Format complet :** `account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE`
> **Format abrégé :** `account_info_pb2.ACCOUNT_BALANCE`
>
> Les deux formes sont valides dans le protobuf Python. Nous recommandons le **format abrégé** pour la simplicité.

### `AccountInfoDoublePropertyType`

Défini dans `mt5-term-api-account-information.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `ACCOUNT_BALANCE` | 0 | Balance du compte dans la devise de dépôt |
| `ACCOUNT_CREDIT` | 1 | Crédit du compte dans la devise de dépôt |
| `ACCOUNT_PROFIT` | 2 | Profit actuel d'un compte dans la devise de dépôt |
| `ACCOUNT_EQUITY` | 3 | Equity du compte dans la devise de dépôt |
| `ACCOUNT_MARGIN` | 4 | Margin utilisé du compte dans la devise de dépôt |
| `ACCOUNT_MARGIN_FREE` | 5 | Free margin d'un compte dans la devise de dépôt |
| `ACCOUNT_MARGIN_LEVEL` | 6 | Margin level du compte en pourcentage |
| `ACCOUNT_MARGIN_SO_CALL` | 7 | Niveau de margin call (en % ou en devise de dépôt) |
| `ACCOUNT_MARGIN_SO_SO` | 8 | Niveau de stop out du margin (en % ou en devise de dépôt) |
| `ACCOUNT_MARGIN_INITIAL` | 9 | Margin initial (réservé pour les ordres en attente) |
| `ACCOUNT_MARGIN_MAINTENANCE` | 10 | Margin de maintenance (equity minimale réservée) |
| `ACCOUNT_ASSETS` | 11 | Actifs actuels d'un compte |
| `ACCOUNT_LIABILITIES` | 12 | Passifs actuels d'un compte |
| `ACCOUNT_COMMISSION_BLOCKED` | 13 | Montant actuel de la commission bloquée |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Accéder directement aux constantes
property_id = account_info_pb2.ACCOUNT_BALANCE  # = 0
# ou utiliser le nom complet de l'enum
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE  # = 0
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** Toutes les méthodes `MT5Account` intègrent une protection contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** Si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Types de propriétés :** Les niveaux de margin call et de stop out peuvent être en pourcentage ou en devise de dépôt selon les paramètres du compte.
* **Sûreté vis-à-vis des threads :** Toutes les méthodes asynchrones peuvent être appelées simultanément en toute sécurité depuis plusieurs tâches asyncio.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir la balance du compte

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

        # Obtenir la balance
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            deadline=deadline
        )

        print(f"Solde du compte : ${balance:.2f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obtenir l'equity actuelle

```python
async def get_equity(account: MT5Account) -> float:
    """Obtenir l'equity actuelle du compte"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    equity = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_EQUITY,
        deadline=deadline
    )

    return equity

# Utilisation :
equity = await get_equity(account)
print(f"Equity actuelle : ${equity:.2f}")
```

### 3) Vérifier le margin level avant de trader

```python
async def check_margin_level(account: MT5Account, min_level: float = 200.0) -> bool:
    """
    Vérifie si le margin level est au-dessus du seuil minimal.

    Args:
        account: instance MT5Account
        min_level: margin level minimal requis (%)

    Returns:
        True si le margin level est suffisant

    Raises:
        ValueError: si le margin level est en dessous du minimum
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    print(f"Niveau de marge : {margin_level:.2f}%")

    if margin_level < min_level:
        raise ValueError(
            f"Margin level {margin_level:.2f}% en dessous du minimum {min_level:.2f}%"
        )

    return True

# Utilisation :
try:
    await check_margin_level(account, min_level=200.0)
    print("[OK] Trading sûr")
except ValueError as e:
    print(f"[ERROR] Impossible de trader : {e}")
```

### 4) Obtenir le free margin

```python
async def get_free_margin(account: MT5Account) -> float:
    """Obtenir le free margin disponible"""
    # Sans deadline - utilise le timeout par défaut
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    return free_margin

# Utilisation :
free_margin = await get_free_margin(account)
print(f"Marge libre : ${free_margin:.2f}")
```

### 5) Surveiller le profit/perte flottant

```python
async def monitor_profit(account: MT5Account, interval: float = 5.0):
    """Surveille le P&L flottant toutes les N secondes"""
    while True:
        try:
            deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

            profit = await account.account_info_double(
                property_id=account_info_pb2.ACCOUNT_PROFIT,
                deadline=deadline
            )

            sign = "+" if profit >= 0 else ""
            timestamp = datetime.now().strftime("%H:%M:%S")

            print(f"[{timestamp}] P&L flottant : {sign}${profit:.2f}")

        except Exception as e:
            print(f"Erreur : {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await monitor_profit(account, interval=5.0)  # Mise à jour toutes les 5 secondes
```

### 6) Vérifier plusieurs propriétés séquentiellement

```python
from dataclasses import dataclass

@dataclass
class MarginInfo:
    used_margin: float
    free_margin: float
    margin_level: float

async def get_margin_info(account: MT5Account) -> MarginInfo:
    """Obtenir des informations complètes sur le margin"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=10)

    # Obtenir le margin utilisé
    used_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN,
        deadline=deadline
    )

    # Obtenir le free margin
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    # Obtenir le margin level
    margin_level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    return MarginInfo(
        used_margin=used_margin,
        free_margin=free_margin,
        margin_level=margin_level
    )

# Utilisation :
info = await get_margin_info(account)
print(f"Infos margin :")
print(f"  Utilisé : ${info.used_margin:.2f}")
print(f"  Libre : ${info.free_margin:.2f}")
print(f"  Niveau : {info.margin_level:.2f}%")

# Note : pour de meilleures performances, utilisez plutôt account_summary()
# pour obtenir toutes les propriétés en un seul appel
```

### 7) Avec un événement d'annulation

```python
async def get_balance_cancellable(account: MT5Account, cancel_event: asyncio.Event) -> float:
    """Obtenir la balance avec prise en charge de l'annulation"""
    try:
        balance = await account.account_info_double(
            property_id=account_info_pb2.ACCOUNT_BALANCE,
            cancellation_event=cancel_event
        )
        return balance
    except asyncio.CancelledError:
        print("Opération annulée")
        raise

# Utilisation :
cancel_event = asyncio.Event()

# Démarrer l'opération
task = asyncio.create_task(get_balance_cancellable(account, cancel_event))

# Annuler après 1 seconde
await asyncio.sleep(1)
cancel_event.set()

try:
    balance = await task
except asyncio.CancelledError:
    print("Annulé par l'utilisateur")
```

---

## 🔧 Patrons courants

### Vérification de trading sûre

```python
async def can_trade(account: MT5Account, required_margin: float) -> bool:
    """
    Vérifie si le compte dispose d'assez de free margin pour trader.

    Args:
        account: instance MT5Account
        required_margin: margin requis pour le trade

    Returns:
        True si suffisamment de margin est disponible
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE,
        deadline=deadline
    )

    if free_margin < required_margin:
        print(f"[ERROR] Margin insuffisant : besoin de ${required_margin:.2f}, disponible ${free_margin:.2f}")
        return False

    print(f"[OK] Margin suffisant : ${free_margin:.2f} disponible")
    return True
```

### Système d'alerte de margin level

```python
async def check_margin_warning(account: MT5Account):
    """Vérifie le margin level et avertit s'il est trop bas"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    level = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline=deadline
    )

    if level < 100:
        print(f"[CRITICAL] Niveau de marge {level:.2f}% - Stop out imminent !")
    elif level < 200:
        print(f"[WARNING] Niveau de marge {level:.2f}% - Zone de margin call")
    elif level < 500:
        print(f"[CAUTION] Niveau de marge {level:.2f}% - Surveiller de près")
    else:
        print(f"[OK] Niveau de marge {level:.2f}%")
```

### Vérification de la santé du compte

```python
async def check_account_health(account: MT5Account):
    """Vérification complète de la santé du compte"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Obtenir toutes les métriques critiques
    balance = await account.account_info_double(
        account_info_pb2.ACCOUNT_BALANCE,
        deadline
    )

    equity = await account.account_info_double(
        account_info_pb2.ACCOUNT_EQUITY,
        deadline
    )

    profit = await account.account_info_double(
        account_info_pb2.ACCOUNT_PROFIT,
        deadline
    )

    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL,
        deadline
    )

    print(f"Rapport de santé du compte :")
    print(f"  Solde : ${balance:.2f}")
    print(f"  Equity : ${equity:.2f}")
    print(f"  P&L flottant : ${profit:+.2f}")
    print(f"  Niveau de marge : {margin_level:.2f}%")

    # Score de santé
    if margin_level > 500 and equity >= balance:
        print("  Statut : [HEALTHY]")
    elif margin_level > 200:
        print("  Statut : [MODERATE]")
    else:
        print("  Statut : [RISKY]")
```

---

## 📚 Voir aussi

* [account_summary](./account_summary.md) - Obtenir toutes les propriétés du compte en un seul appel (RECOMMANDÉ)
* [account_info_integer](./account_info_integer.md) - Obtenir des propriétés de compte entières spécifiques
* [account_info_string](./account_info_string.md) - Obtenir des propriétés de compte de type chaîne spécifiques
