# Obtenir le résumé complet du compte

> **Requête :** instantané complet du compte avec **toutes les propriétés essentielles** en un seul appel (balance, equity, levier, devise, heure du serveur, etc.).

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.account_summary(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `AccountSummary` (défini dans `mt5-term-api-account-helper.proto`)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `AccountSummary(AccountSummaryRequest) -> AccountSummaryReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.AccountSummary(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtient un instantané complet du compte avec toutes les propriétés essentielles en un seul appel.
* **Pourquoi vous en avez besoin.** Le moyen le plus efficace d'obtenir plusieurs propriétés du compte (balance, equity, levier, etc.).
* **Quand l'utiliser.** Utilisez-la pour les infos générales du compte. Utilisez les méthodes `account_info_*` uniquement pour des propriétés spécifiques individuelles.

---

## 🎯 Objectif

Utilisez-la pour obtenir des informations complètes sur le compte :

* Méthode **RECOMMANDÉE** pour obtenir une vue d'ensemble du compte
* Obtenir balance, equity, crédit en un seul appel
* Vérifier le login, le nom, le serveur, l'entreprise du compte
* Obtenir le levier et le trade mode (demo/real)
* Obtenir la devise du compte
* Obtenir l'heure du serveur avec le décalage UTC
* Efficace - un seul aller-retour au lieu de plusieurs appels

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [account_summary - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**

---

## Signature de la méthode

```python
async def account_summary(
    self,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Message de requête :**

```protobuf
message AccountSummaryRequest {
  // Empty - no parameters needed
}
```

**Message de réponse :**

```protobuf
message AccountSummaryReply {
  oneof response {
    AccountSummaryData data = 1;
    Error error = 2;
  }
}

message AccountSummaryData {
  int64 account_login = 1;
  double account_balance = 2;
  double account_equity = 3;
  string account_user_name = 4;
  int64 account_leverage = 5;
  MrpcEnumAccountTradeMode account_trade_mode = 6;
  string account_company_name = 7;
  string account_currency = 8;
  google.protobuf.Timestamp server_time = 9;
  int64 utc_timezone_server_time_shift_minutes = 10;
  double account_credit = 11;
  double account_margin = 12;
  int32 server_utc_offset_seconds = 13;
  google.protobuf.Timestamp server_time_utc = 14;
  double account_margin_free = 15;
  double account_margin_level = 16;
  MrpcEnumAccountMarginMode account_margin_mode = 17;
  bool account_trade_allowed = 18;
  bool account_trade_expert = 19;
  bool terminal_connected = 20;
  bool terminal_trade_allowed = 21;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `deadline`    | `datetime` (optional)   | Deadline pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optional) | Événement pour annuler l'opération               |

**Aucun property_id requis** - cette méthode renvoie toutes les propriétés disponibles.

**Options de deadline :**

```python
from datetime import datetime, timedelta, timezone

# 1. Avec deadline (recommandé)
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)
summary = await account.account_summary(deadline=deadline)

# 2. Avec un événement d'annulation
cancel_event = asyncio.Event()
summary = await account.account_summary(cancellation_event=cancel_event)

# 3. Sans deadline (utilise le timeout par défaut si configuré)
summary = await account.account_summary()
```

---

## ⬆️ Sortie - `AccountSummaryData`

| Champ                                  | Type                        | Type Python | Description                                          |
| -------------------------------------- | --------------------------- | ----------- | ---------------------------------------------------- |
| `account_login`                        | `int64`                     | `int`       | Numéro de compte                                     |
| `account_balance`                      | `double`                    | `float`     | Balance du compte dans la devise de dépôt            |
| `account_equity`                       | `double`                    | `float`     | Equity du compte (balance + profit/perte flottant)   |
| `account_user_name`                    | `string`                    | `str`       | Nom du propriétaire du compte                        |
| `account_leverage`                     | `int64`                     | `int`       | Levier du compte (p. ex. 100 pour 1:100)            |
| `account_trade_mode`                   | `MrpcEnumAccountTradeMode`  | `int`       | Trade mode : 0=DEMO, 1=CONTEST, 2=REAL              |
| `account_company_name`                 | `string`                    | `str`       | Nom du broker/de l'entreprise                        |
| `account_currency`                     | `string`                    | `str`       | Devise du compte (USD, EUR, etc.)                    |
| `server_time`                          | `google.protobuf.Timestamp` | `Timestamp` | Heure actuelle du serveur                            |
| `utc_timezone_server_time_shift_minutes` | `int64`                   | `int`       | Décalage du fuseau horaire du serveur par rapport à UTC (en minutes) |
| `account_credit`                       | `double`                    | `float`     | Crédit du compte dans la devise de dépôt             |
| `account_margin`                       | `double`                    | `float`     | Margin actuellement utilisé (devise de dépôt)        |
| `server_utc_offset_seconds`            | `int32`                     | `int`       | Décalage du fuseau horaire du serveur par rapport à UTC (en secondes) |
| `server_time_utc`                      | `google.protobuf.Timestamp` | `Timestamp` | Heure actuelle du serveur en UTC                     |
| `account_margin_free`                  | `double`                    | `float`     | Free margin disponible (devise de dépôt)             |
| `account_margin_level`                 | `double`                    | `float`     | Margin level en pourcentage                          |
| `account_margin_mode`                  | `MrpcEnumAccountMarginMode` | `int`       | Mode de calcul du margin                             |
| `account_trade_allowed`                | `bool`                      | `bool`      | Indique si le trading est autorisé sur le compte     |
| `account_trade_expert`                 | `bool`                      | `bool`      | Indique si le trading par Expert Advisor est autorisé |
| `terminal_connected`                   | `bool`                      | `bool`      | Indique si le terminal est connecté au serveur       |
| `terminal_trade_allowed`               | `bool`                      | `bool`      | Indique si le trading est autorisé dans le terminal  |

**Valeur de retour :** La méthode renvoie un objet `AccountSummaryData` dont tous les champs sont accessibles en tant qu'attributs.

---

## 🧱 Enums associés (du proto)

> **Note :** Les tables affichent des noms de constantes simplifiés pour faciliter la lecture.
> Dans le code Python, utilisez le chemin complet de l'enum depuis le module account_helper.

### `MrpcEnumAccountTradeMode`

Défini dans `mt5-term-api-account-helper.proto`.

| Constante | Valeur | Description |
|----------|-------|-------------|
| `MRPC_ACCOUNT_TRADE_MODE_DEMO` | 0 | Compte démo |
| `MRPC_ACCOUNT_TRADE_MODE_CONTEST` | 1 | Compte de concours |
| `MRPC_ACCOUNT_TRADE_MODE_REAL` | 2 | Compte réel |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Accéder aux constantes
mode = account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_DEMO  # = 0
# Vérifier le mode du compte
if summary.account_trade_mode == account_helper_pb2.MRPC_ACCOUNT_TRADE_MODE_REAL:
    print("Compte réel - soyez prudent !")
```

---

## 🧩 Notes et conseils

* **Méthode RECOMMANDÉE :** C'est le moyen le plus efficace d'obtenir des informations sur le compte - utilisez-la au lieu de plusieurs appels `account_info_*`.
* **Reconnexion automatique :** Toutes les méthodes `MT5Account` intègrent une protection contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** Si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Connexion requise :** Vous devez appeler `connect_by_host_port()` ou `connect_by_server_name()` avant d'utiliser cette méthode.
* **Infos margin incluses :** Cette méthode renvoie déjà `account_margin`, `account_margin_free` et `account_margin_level` (ainsi que `account_margin_mode`) — aucun appel `account_info_double()` séparé n'est nécessaire pour ceux-ci.
* **Heure du serveur :** Le champ `server_time` est un Timestamp protobuf - convertissez-le avec `.ToDatetime()` ou `.seconds`.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir le résumé complet du compte

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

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

        # Obtenir le résumé
        summary = await account.account_summary(deadline=deadline)

        # Accéder aux champs
        print(f"Résumé du compte :")
        print(f"  Login : {summary.account_login}")
        print(f"  Nom : {summary.account_user_name}")
        print(f"  Solde : ${summary.account_balance:.2f}")
        print(f"  Equity : ${summary.account_equity:.2f}")
        print(f"  Crédit : ${summary.account_credit:.2f}")
        print(f"  Devise : {summary.account_currency}")
        print(f"  Levier : 1:{summary.account_leverage}")
        print(f"  Broker : {summary.account_company_name}")

        # Trade mode
        mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
        mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")
        print(f"  Mode : {mode}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Afficher les infos du compte formatées

```python
async def print_account_info(account: MT5Account):
    """Affiche des informations de compte joliment formatées"""
    summary = await account.account_summary()

    # Déterminer le type de compte
    mode_names = {
        0: "DEMO",
        1: "CONTEST",
        2: "REAL"
    }
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Calculer le P&L flottant
    floating_pnl = summary.account_equity - summary.account_balance

    print(f"\n{'='*60}")
    print(f"INFORMATIONS DU COMPTE")
    print(f"{'='*60}")
    print(f"Compte :     #{summary.account_login} ({summary.account_user_name})")
    print(f"Type :       {mode}")
    print(f"Broker :     {summary.account_company_name}")
    print(f"Devise :     {summary.account_currency}")
    print(f"Levier :     1:{summary.account_leverage}")
    print(f"")
    print(f"Solde :      ${summary.account_balance:,.2f}")
    print(f"Crédit :     ${summary.account_credit:,.2f}")
    print(f"Equity :     ${summary.account_equity:,.2f}")
    print(f"Flottant :   ${floating_pnl:+,.2f}")
    print(f"{'='*60}\n")

# Utilisation :
await print_account_info(account)
```

### 3) Vérifier la santé du compte

```python
async def check_account_health(account: MT5Account) -> dict:
    """
    Vérification complète de la santé du compte.

    Returns:
        Dictionnaire avec les métriques de santé et le statut
    """
    summary = await account.account_summary()

    # Calculer les métriques
    balance = summary.account_balance
    equity = summary.account_equity
    floating_pnl = equity - balance
    pnl_percent = (floating_pnl / balance * 100) if balance > 0 else 0

    # Déterminer l'état de santé
    if summary.account_trade_mode == 0:
        account_type = "DEMO"
    elif summary.account_trade_mode == 2:
        account_type = "REAL"
    else:
        account_type = "CONTEST"

    # Évaluation de la santé
    if equity > balance and pnl_percent > 5:
        status = "EXCELLENT"
    elif equity > balance:
        status = "HEALTHY"
    elif abs(pnl_percent) < 5:
        status = "NEUTRAL"
    elif pnl_percent < -10:
        status = "CRITICAL"
    else:
        status = "WARNING"

    health = {
        "status": status,
        "account_type": account_type,
        "balance": balance,
        "equity": equity,
        "floating_pnl": floating_pnl,
        "pnl_percent": pnl_percent,
        "leverage": summary.account_leverage,
        "currency": summary.account_currency
    }

    print(f"Santé du compte : {status}")
    print(f"  Solde : ${balance:,.2f}")
    print(f"  Equity : ${equity:,.2f}")
    print(f"  P&L : ${floating_pnl:+,.2f} ({pnl_percent:+.2f}%)")

    return health

# Utilisation :
health = await check_account_health(account)
if "CRITICAL" in health["status"]:
    print("[WARNING] Le compte nécessite votre attention !")
```

### 4) Obtenir l'heure du serveur

```python
async def get_server_time(account: MT5Account):
    """Obtenir l'heure du serveur et les infos de fuseau horaire"""
    summary = await account.account_summary()

    # Heure actuelle du serveur en UTC (non ambiguë, avec fuseau horaire)
    from datetime import timezone, timedelta
    server_utc = summary.server_time_utc.ToDatetime(tzinfo=timezone.utc)

    # Décalage du fuseau horaire du serveur par rapport à UTC
    tz_offset_minutes = summary.utc_timezone_server_time_shift_minutes
    tz_offset_hours = tz_offset_minutes / 60

    # Heure locale (horloge murale) du serveur = UTC du serveur + décalage
    server_local = server_utc + timedelta(minutes=tz_offset_minutes)

    print(f"Heure du serveur (UTC) : {server_utc}")
    print(f"Décalage UTC : {tz_offset_hours:+.1f} heures")
    print(f"Heure locale du serveur : {server_local}")

    return server_utc

# Utilisation :
server_time = await get_server_time(account)
```

### 5) Valider le compte avant de trader

```python
async def validate_for_trading(account: MT5Account) -> bool:
    """
    Valide que le compte est prêt pour le trading.

    Returns:
        True si le compte passe toutes les vérifications
    """
    summary = await account.account_summary()

    # Vérification 1 : balance minimale
    min_balance = 100
    if summary.account_balance < min_balance:
        print(f"[ERROR] Solde trop bas : ${summary.account_balance:.2f} < ${min_balance}")
        return False

    # Vérification 2 : Equity > Balance (pas de lourdes pertes)
    if summary.account_equity < summary.account_balance * 0.5:
        pnl = summary.account_equity - summary.account_balance
        print(f"[ERROR] Lourdes pertes : ${pnl:.2f}")
        return False

    # Vérification 3 : levier raisonnable
    if summary.account_leverage < 10 or summary.account_leverage > 500:
        print(f"[WARNING] Levier inhabituel : 1:{summary.account_leverage}")

    # Vérification 4 : devise prise en charge
    supported_currencies = ["USD", "EUR", "GBP"]
    if summary.account_currency not in supported_currencies:
        print(f"[WARNING] Devise non prise en charge : {summary.account_currency}")

    print(f"[OK] Validation du compte réussie :")
    print(f"   Solde : ${summary.account_balance:.2f}")
    print(f"   Equity : ${summary.account_equity:.2f}")
    print(f"   Levier : 1:{summary.account_leverage}")

    return True

# Utilisation :
if await validate_for_trading(account):
    # Démarrer le trading
    pass
else:
    print("Impossible de trader sur ce compte")
```

### 6) Journaliser le début de session

```python
import logging
from datetime import datetime

async def log_session_start(account: MT5Account):
    """Journalise le début de session avec tous les détails du compte"""
    summary = await account.account_summary()

    # Configurer la journalisation
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s - %(levelname)s - %(message)s'
    )

    # Obtenir le nom du mode
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    # Journaliser les infos de session
    logging.info("=" * 60)
    logging.info("SESSION DE TRADING DÉMARRÉE")
    logging.info(f"Compte : #{summary.account_login} ({summary.account_user_name})")
    logging.info(f"Broker : {summary.account_company_name}")
    logging.info(f"Mode : {mode}")
    logging.info(f"Solde : {summary.account_balance:.2f} {summary.account_currency}")
    logging.info(f"Levier : 1:{summary.account_leverage}")

    # Heure du serveur
    server_time = summary.server_time.ToDatetime()
    logging.info(f"Heure du serveur : {server_time}")
    logging.info("=" * 60)

# Utilisation :
await log_session_start(account)
```

### 7) Surveiller l'equity du compte

```python
async def monitor_equity(account: MT5Account, interval: float = 10.0):
    """
    Surveille les variations de l'equity du compte.

    Args:
        account: instance MT5Account
        interval: intervalle de mise à jour en secondes
    """
    previous_equity = None

    while True:
        try:
            summary = await account.account_summary()

            equity = summary.account_equity
            balance = summary.account_balance
            floating = equity - balance

            # Calculer la variation
            if previous_equity is not None:
                change = equity - previous_equity
                change_pct = (change / previous_equity * 100) if previous_equity > 0 else 0

                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Flottant: ${floating:+,.2f} | "
                      f"Variation: ${change:+.2f} ({change_pct:+.2f}%)")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] "
                      f"Equity: ${equity:,.2f} | "
                      f"Flottant: ${floating:+,.2f}")

            previous_equity = equity

        except Exception as e:
            print(f"Erreur : {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await monitor_equity(account, interval=10.0)  # Mise à jour toutes les 10 secondes
```

### 8) Comparer plusieurs comptes

```python
from dataclasses import dataclass

@dataclass
class AccountSummary:
    login: int
    name: str
    balance: float
    equity: float
    leverage: int
    currency: str
    mode: str

async def compare_accounts(accounts: list[MT5Account]) -> list[AccountSummary]:
    """
    Obtenir les résumés de plusieurs comptes.

    Args:
        accounts: liste d'instances MT5Account

    Returns:
        Liste d'objets AccountSummary
    """
    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    summaries = []

    for account in accounts:
        summary = await account.account_summary()

        summaries.append(AccountSummary(
            login=summary.account_login,
            name=summary.account_user_name,
            balance=summary.account_balance,
            equity=summary.account_equity,
            leverage=summary.account_leverage,
            currency=summary.account_currency,
            mode=mode_names.get(summary.account_trade_mode, "UNKNOWN")
        ))

    # Afficher la comparaison
    print("\nComparaison des comptes :")
    print("-" * 80)
    for s in summaries:
        pnl = s.equity - s.balance
        print(f"#{s.login:10} | {s.name:20} | {s.mode:8} | "
              f"${s.balance:10,.2f} | ${s.equity:10,.2f} | ${pnl:+10,.2f}")
    print("-" * 80)

    return summaries

# Utilisation :
# account1 = MT5Account(...)
# account2 = MT5Account(...)
# summaries = await compare_accounts([account1, account2])
```

---

## Patrons courants

### Vérification de l'initialisation du compte

```python
async def initialize_account(account: MT5Account):
    """Initialise et valide la connexion au compte"""
    # Se connecter
    await account.connect_by_server_name("MetaQuotes-Demo")

    # Obtenir le résumé pour vérifier la connexion
    summary = await account.account_summary()

    print(f"[OK] Connecté au compte #{summary.account_login}")
    print(f"   Solde : ${summary.account_balance:.2f} {summary.account_currency}")

    # Renvoyer le résumé pour une utilisation ultérieure
    return summary
```

### Évaluation du risque

```python
async def assess_trading_risk(account: MT5Account) -> str:
    """Évalue le niveau de risque de trading"""
    summary = await account.account_summary()

    # Calculer les facteurs de risque
    balance = summary.account_balance
    equity = summary.account_equity
    leverage = summary.account_leverage

    # Score de risque
    if leverage > 200:
        risk = "HIGH"
    elif leverage > 100:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    # Vérifier les pertes actuelles
    if equity < balance * 0.9:
        risk = "HIGH"

    print(f"Évaluation du risque : {risk}")
    print(f"  Levier : 1:{leverage}")
    print(f"  Solde : ${balance:.2f}")
    print(f"  Equity : ${equity:.2f}")

    return risk
```

---

## 📚 Voir aussi

* [account_info_double](./account_info_double.md) - Obtenir des propriétés de compte double spécifiques (margin, etc.)
* [account_info_integer](./account_info_integer.md) - Obtenir des propriétés de compte entières spécifiques
* [account_info_string](./account_info_string.md) - Obtenir des propriétés de compte de type chaîne spécifiques
