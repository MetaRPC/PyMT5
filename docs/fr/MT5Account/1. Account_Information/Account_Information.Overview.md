# MT5Account - Account Information - Vue d'ensemble

> Balance, equity, margin, levier, devise du compte et autres propriétés du compte. Utilisez cette page pour choisir la bonne API afin d'accéder à l'état du compte.

## 📁 Ce qui se trouve ici

* **[account_summary](./account_summary.md)** - **toutes les infos du compte** d'un coup (balance, equity, levier, crédit, heure du serveur, etc.). **RECOMMANDÉ**
* **[account_info_double](./account_info_double.md)** - **une seule valeur double** du compte (balance, equity, margin, profit, crédit, margin level, etc.).
* **[account_info_integer](./account_info_integer.md)** - **une seule valeur entière** du compte (login, levier, trade mode, limit orders, trade allowed, etc.).
* **[account_info_string](./account_info_string.md)** - **une seule valeur de type chaîne** du compte (nom, serveur, devise, entreprise).

---

## 📚 Tutoriels pas à pas

Vous voulez des explications détaillées avec un décorticage du code ligne par ligne ? Consultez ces guides :

* **[account_summary - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_summary_HOW.md)**
* **[account_info_double - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_info_double_HOW.md)**
* **[account_info_integer - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_info_integer_HOW.md)**
* **[account_info_string - Comment ça marche](../HOW_IT_WORK/1. Account_information_HOW/account_info_string_HOW.md)**

---

## 🧭 En clair

* **account_summary** - le **guichet unique** pour un instantané complet du compte (balance, equity, levier, devise, etc.).
* **account_info_double** - récupérer **une seule propriété numérique** quand vous avez juste besoin de la balance ou du margin.
* **account_info_integer** - récupérer **une seule propriété entière** comme le numéro de login ou le levier.
* **account_info_string** - récupérer **une seule propriété texte** comme le nom du compte ou la devise.

> Règle générale : besoin d'un **instantané complet** - `account_summary()` ; besoin d'**une valeur spécifique** - `account_info_*` (double/integer/string).

---

## Choix rapide

| Si vous avez besoin de                               | Utilisez                  | Renvoie                    | Entrées clés                        |
| ---------------------------------------------------- | ------------------------- | -------------------------- | ----------------------------------- |
| Instantané complet du compte (toutes les valeurs)    | `account_summary`         | AccountSummaryData         | *(aucune)*                          |
| Une valeur numérique (balance, equity, margin, etc.) | `account_info_double`     | Un seul `float`            | Enum de propriété (BALANCE, EQUITY, etc.) |
| Une valeur entière (login, levier, etc.)             | `account_info_integer`    | Un seul `int`              | Enum de propriété (LOGIN, LEVERAGE, etc.) |
| Une valeur texte (nom, devise, serveur, etc.)        | `account_info_string`     | Un seul `str`              | Enum de propriété (NAME, CURRENCY, etc.) |

---

## ℹ️ Références croisées et pièges

* **Margin Level** - utilisez `account_info_double(ACCOUNT_MARGIN_LEVEL)` pour l'obtenir en pourcentage.
* **Free Margin** - utilisez `account_info_double(ACCOUNT_MARGIN_FREE)` pour le margin disponible.
* **account_summary** inclut les infos de base (balance, equity, levier) ; pour le margin, utilisez `account_info_double`.
* Les méthodes **account_info_*** sont plus légères si vous n'avez besoin que d'une seule propriété.
* **Devise** - influence le calcul des profits ; vérifiez toujours la devise du compte.
* **Levier** - détermine les exigences de margin : un levier plus élevé = moins de margin nécessaire.
* **Deadline/timeout** - pensez à définir un deadline approprié pour les appels asynchrones.

---

## 🟢 Extraits minimaux

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2
from datetime import datetime, timedelta, timezone

# Obtenir un instantané complet du compte
summary = await account.account_summary()

print(f"Solde: ${summary.account_balance:.2f}, "
      f"Equity: ${summary.account_equity:.2f}, "
      f"Levier: 1:{summary.account_leverage}")
```

```python
# Obtenir une seule propriété - balance du compte
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

balance = await account.account_info_double(
    property_id=account_info_pb2.ACCOUNT_BALANCE,
    deadline=deadline
)

print(f"Solde: ${balance:.2f}")
```

```python
# Obtenir le levier du compte
leverage = await account.account_info_integer(
    property_id=account_info_pb2.ACCOUNT_LEVERAGE
)

print(f"Levier: 1:{leverage}")
```

```python
# Obtenir la devise du compte
currency = await account.account_info_string(
    property_id=account_info_pb2.ACCOUNT_CURRENCY
)

print(f"Devise: {currency}")
```

```python
# Vérifier la santé du compte
summary = await account.account_summary()

# Obtenir le margin level (account_summary n'inclut pas le margin, un appel séparé est nécessaire)
margin_level = await account.account_info_double(
    account_info_pb2.ACCOUNT_MARGIN_LEVEL
)

if margin_level < 100:
    print("[WARNING] Niveau de marge critique !")
elif margin_level < 200:
    print("[WARNING] Niveau de marge bas")
else:
    print("[OK] Niveau de marge sain")
```

```python
# Valider le compte avant de trader
summary = await account.account_summary()

# Vérifier si le trading est autorisé
trade_allowed = await account.account_info_integer(
    account_info_pb2.ACCOUNT_TRADE_ALLOWED
)

if not trade_allowed:
    raise RuntimeError("Le trading est désactivé sur ce compte")

# Vérifier la balance minimale
if summary.account_balance < 100:
    raise ValueError(f"Solde trop bas : ${summary.account_balance:.2f}")

print(f"[OK] Compte prêt à trader")
print(f"   Solde: ${summary.account_balance:.2f} {summary.account_currency}")
print(f"   Levier: 1:{summary.account_leverage}")
```

```python
# Surveiller l'equity du compte en temps réel
async def monitor_equity(interval: float = 5.0):
    """Surveille l'equity toutes les N secondes"""
    while True:
        summary = await account.account_summary()

        floating_pnl = summary.account_equity - summary.account_balance

        print(f"[{datetime.now().strftime('%H:%M:%S')}] "
              f"Equity: ${summary.account_equity:,.2f} | "
              f"P&L flottant: ${floating_pnl:+,.2f}")

        await asyncio.sleep(interval)

# await monitor_equity(interval=5.0)
```

```python
# Obtenir tous les détails du compte pour la journalisation
async def log_account_details():
    """Journalise des informations complètes sur le compte"""
    summary = await account.account_summary()

    # Obtenir des infos supplémentaires sur le margin
    margin_level = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_LEVEL
    )

    free_margin = await account.account_info_double(
        account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    mode_names = {0: "DEMO", 1: "CONTEST", 2: "REAL"}
    mode = mode_names.get(summary.account_trade_mode, "UNKNOWN")

    print(f"{'='*60}")
    print(f"DÉTAILS DU COMPTE")
    print(f"{'='*60}")
    print(f"Login:          #{summary.account_login}")
    print(f"Nom:            {summary.account_user_name}")
    print(f"Broker:         {summary.account_company_name}")
    print(f"Mode:           {mode}")
    print(f"Devise:         {summary.account_currency}")
    print(f"Levier:         1:{summary.account_leverage}")
    print(f"")
    print(f"Solde:          ${summary.account_balance:,.2f}")
    print(f"Equity:         ${summary.account_equity:,.2f}")
    print(f"Crédit:         ${summary.account_credit:,.2f}")
    print(f"Marge libre:    ${free_margin:,.2f}")
    print(f"Niveau de marge: {margin_level:.2f}%")
    print(f"{'='*60}")

# await log_account_details()
```

---

## 📚 Voir aussi

* **Symbol Information :** [Symbol_Information.Overview](../2. Symbol_Information/Symbol_Information.Overview.md) - obtenir les données de symbole/marché
* **Positions & Orders :** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - gérer les positions et les ordres
* **Trading :** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - passer et gérer les trades
