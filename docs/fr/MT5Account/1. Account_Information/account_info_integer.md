# Obtenir les propriétés entières du compte

> **Requête :** propriété de compte spécifique de type entier depuis le terminal **MT5** à l'aide d'un identifiant de propriété.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.account_info_integer(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountInformation`
* **Définition Proto :** `AccountInfoInteger` (défini dans `mt5-term-api-account-information.proto`)

### RPC

* **Service :** `mt5_term_api.AccountInformation`
* **Méthode :** `AccountInfoInteger(AccountInfoIntegerRequest) -> AccountInfoIntegerReply`
* **Client de bas niveau (généré) :** `AccountInformationStub.AccountInfoInteger(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupère une propriété de compte spécifique de type entier par son ID (login, levier, trade mode, etc.).
* **Pourquoi vous en avez besoin.** Obtenez des paramètres de compte individuels sans récupérer toutes les données. Utile pour les vérifications de configuration.
* **Quand l'utiliser.** Utilisez `account_summary()` pour plusieurs propriétés. Utilisez cette méthode pour interroger une seule propriété.

---

## 🎯 Objectif

Utilisez-la pour interroger des propriétés entières spécifiques du compte :

* Obtenir le numéro de login du compte
* Vérifier le levier du compte
* Vérifier les autorisations de trading (trade allowed, expert allowed)
* Vérifier le trade mode du compte (demo/real/contest)
* Obtenir la limite maximale d'ordres en attente
* Vérifier le mode de calcul du margin
* Vérifier les paramètres FIFO close et hedge

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [account_info_integer - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**

---

## Signature de la méthode

```python
async def account_info_integer(
    self,
    property_id: account_info_pb2.AccountInfoIntegerPropertyType,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> int
```

**Message de requête :**

```protobuf
message AccountInfoIntegerRequest {
  AccountInfoIntegerPropertyType property_id = 1;
}
```

**Message de réponse :**

```protobuf
message AccountInfoIntegerReply {
  oneof response {
    AccountInfoIntegerData data = 1;
    Error error = 2;
  }
}

message AccountInfoIntegerData {
  int64 requested_value = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                              | Description                                             |
| ------------- | --------------------------------- | ------------------------------------------------------- |
| `property_id` | `AccountInfoIntegerPropertyType` (enum) | Identifiant de propriété indiquant quelle propriété récupérer |
| `deadline`    | `datetime` (optional)             | Deadline pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Événement pour annuler l'opération                      |

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# 1. Avec deadline (recommandé)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    deadline=deadline
)

# 2. Avec un événement d'annulation
cancel_event = asyncio.Event()
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE,
    cancellation_event=cancel_event
)

# 3. Sans deadline (utilise le timeout par défaut si configuré)
value = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)
```

---

## ⬆️ Sortie

| Champ             | Type    | Type Python | Description                                      |
| ----------------- | ------- | ----------- | ------------------------------------------------ |
| `requested_value` | `int64` | `int`       | La valeur de la propriété de compte demandée     |

**Valeur de retour :** La méthode renvoie directement `int` (extrait de `AccountInfoIntegerData.requested_value`).

---

## 🧱 Enums associés (du proto)

> **Note :** Les tables affichent des noms de constantes simplifiés pour faciliter la lecture.
> Dans le code Python, vous pouvez utiliser la forme complète ou abrégée :
>
> **Format complet :** `account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE`
> **Format abrégé :** `account_info_pb2.ACCOUNT_LEVERAGE`
>
> Les deux formes sont valides dans le protobuf Python. Nous recommandons le **format abrégé** pour la simplicité.

### `AccountInfoIntegerPropertyType`

Défini dans `mt5-term-api-account-information.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `ACCOUNT_LOGIN` | 0 | Numéro de compte |
| `ACCOUNT_TRADE_MODE` | 1 | Trade mode du compte (demo/real/contest) |
| `ACCOUNT_LEVERAGE` | 2 | Levier du compte |
| `ACCOUNT_LIMIT_ORDERS` | 3 | Nombre maximal autorisé d'ordres en attente actifs |
| `ACCOUNT_MARGIN_SO_MODE` | 4 | Mode de définition du margin minimal autorisé |
| `ACCOUNT_TRADE_ALLOWED` | 5 | Trading autorisé pour le compte actuel |
| `ACCOUNT_TRADE_EXPERT` | 6 | Trading autorisé pour un Expert Advisor |
| `ACCOUNT_MARGIN_MODE` | 7 | Mode de calcul du margin |
| `ACCOUNT_CURRENCY_DIGITS` | 8 | Nombre de décimales pour la devise du compte |
| `ACCOUNT_FIFO_CLOSE` | 9 | Indicateur signalant qu'une position ne peut être clôturée que selon la règle FIFO |
| `ACCOUNT_HEDGE_ALLOWED` | 10 | Le hedging est autorisé |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

# Accéder directement aux constantes
property_id = account_info_pb2.ACCOUNT_LEVERAGE  # = 2
# ou utiliser le nom complet de l'enum
property_id = account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE  # = 2
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** Toutes les méthodes `MT5Account` intègrent une protection contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** Si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Préférez account_summary :** Pour plusieurs propriétés, utilisez plutôt `account_summary()` pour éviter plusieurs allers-retours.
* **Connexion requise :** Vous devez appeler `connect_by_host_port()` ou `connect_by_server_name()` avant d'utiliser cette méthode.
* **Valeurs booléennes :** Les propriétés comme `TRADE_ALLOWED`, `TRADE_EXPERT`, `FIFO_CLOSE`, `HEDGE_ALLOWED` renvoient 1 (true) ou 0 (false).
* **Sûreté vis-à-vis des threads :** Toutes les méthodes asynchrones peuvent être appelées simultanément en toute sécurité depuis plusieurs tâches asyncio.
* **Gestion de l'UUID :** L'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. 
  Pour un contrôle explicite (p. ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir le levier du compte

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

        # Obtenir le levier
        leverage = await account.account_info_integer(
            property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
            deadline=deadline
        )

        print(f"Levier du compte : 1:{leverage}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Obtenir le numéro de login du compte

```python
async def get_account_login(account: MT5Account) -> int:
    """Obtenir le numéro de login du compte"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    login = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LOGIN,
        deadline=deadline
    )

    return login

# Utilisation :
login = await get_account_login(account)
print(f"Login du compte : {login}")
```

### 3) Vérifier si le trading est autorisé

```python
async def is_trading_allowed(account: MT5Account) -> bool:
    """
    Vérifie si le trading est autorisé pour ce compte.

    Returns:
        True si le trading est autorisé, False sinon
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline=deadline
    )

    # Renvoie 1 (true) ou 0 (false)
    is_allowed = bool(trade_allowed)

    if is_allowed:
        print("[OK] Trading autorisé")
    else:
        print("[ERROR] Trading désactivé")

    return is_allowed

# Utilisation :
if await is_trading_allowed(account):
    # Passer des ordres
    pass
else:
    print("Impossible de trader sur ce compte")
```

### 4) Vérifier les autorisations des Expert Advisors

```python
async def is_ea_allowed(account: MT5Account) -> bool:
    """Vérifie si les Expert Advisors sont autorisés à trader"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    ea_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_EXPERT,
        deadline=deadline
    )

    return bool(ea_allowed)

# Utilisation :
if await is_ea_allowed(account):
    print("[OK] Les Expert Advisors peuvent trader")
else:
    print("[ERROR] Les Expert Advisors sont désactivés")
```

### 5) Obtenir la limite maximale d'ordres en attente

```python
async def get_max_pending_orders(account: MT5Account) -> int:
    """Obtenir le nombre maximal autorisé d'ordres en attente"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    limit = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LIMIT_ORDERS,
        deadline=deadline
    )

    return limit

# Utilisation :
max_orders = await get_max_pending_orders(account)
print(f"Nombre maximal d'ordres en attente : {max_orders}")

if max_orders == 0:
    print("[WARNING] Pas de limite sur les ordres en attente (ou illimité)")
```

### 6) Vérifier le type de compte (demo/real/contest)

```python
async def get_account_type(account: MT5Account) -> str:
    """
    Obtenir le trade mode du compte.

    Returns:
        "DEMO", "CONTEST" ou "REAL"
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

    trade_mode = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE,
        deadline=deadline
    )

    # Associer à des noms lisibles
    mode_map = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }

    mode_name = mode_map.get(trade_mode, f"UNKNOWN ({trade_mode})")
    print(f"Type de compte : {mode_name}")

    return mode_name

# Utilisation :
account_type = await get_account_type(account)

if account_type == "DEMO":
    print("[WARNING] Exécution sur un compte démo")
elif account_type == "REAL":
    print("[CRITICAL] Exécution sur un compte réel - soyez prudent !")
```

### 7) Vérifier les paramètres de hedging

```python
async def check_hedging_settings(account: MT5Account):
    """Vérifie si le hedging et la clôture FIFO sont activés"""
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Vérifier si le hedging est autorisé
    hedge_allowed = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_HEDGE_ALLOWED,
        deadline=deadline
    )

    # Vérifier la règle de clôture FIFO
    fifo_close = await account.account_info_integer(
        property_id=account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_FIFO_CLOSE,
        deadline=deadline
    )

    print(f"Paramètres de hedging :")
    print(f"  Hedging autorisé : {'Oui' if hedge_allowed else 'Non'}")
    print(f"  Clôture FIFO : {'Activée' if fifo_close else 'Désactivée'}")

    return {
        "hedge_allowed": bool(hedge_allowed),
        "fifo_close": bool(fifo_close)
    }

# Utilisation :
settings = await check_hedging_settings(account)

if settings["hedge_allowed"]:
    print("[OK] Peut ouvrir des positions opposées sur le même symbole")
else:
    print("[INFO] Hedging impossible - mode netting uniquement")
```

---

## Patrons courants

### Validation avant trade

```python
async def validate_account_for_trading(account: MT5Account) -> bool:
    """
    Valide que le compte est prêt pour le trading.

    Returns:
        True si le compte est prêt à trader
    """
    deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

    # Vérifier que le trading est autorisé
    trade_allowed = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_ALLOWED,
        deadline
    )

    if not trade_allowed:
        print("[ERROR] Le trading est désactivé sur ce compte")
        return False

    # Vérifier que le levier est raisonnable
    leverage = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_LEVERAGE,
        deadline
    )

    if leverage < 1:
        print("[ERROR] Paramètre de levier non valide")
        return False

    print(f"[OK] Compte prêt à trader (Levier : 1:{leverage})")
    return True
```

### Vérificateur de type de compte

```python
async def require_demo_account(account: MT5Account):
    """S'assurer que l'on s'exécute sur un compte démo (vérification de sécurité)"""
    trade_mode = await account.account_info_integer(
        account_info_pb2.AccountInfoIntegerPropertyType.ACCOUNT_TRADE_MODE
    )

    if trade_mode != 0:  # 0 = DEMO
        raise RuntimeError(
            f"[CRITICAL] Ce script nécessite un compte DEMO ! Mode actuel : {trade_mode}"
        )

    print("[OK] Confirmé : exécution sur un compte DEMO")
```

---

## 📚 Voir aussi

* [account_summary](./account_summary.md) - Obtenir toutes les propriétés du compte en un seul appel (RECOMMANDÉ)
* [account_info_double](./account_info_double.md) - Obtenir des propriétés de compte double spécifiques
* [account_info_string](./account_info_string.md) - Obtenir des propriétés de compte de type chaîne spécifiques
