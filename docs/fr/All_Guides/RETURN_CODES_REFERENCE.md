# Référence des codes de retour MT5 (RetCodes) - Python

## 🛡️ Qu'est-ce qu'un RetCode ?

Un **RetCode** (Return Code, code de retour) est un code de statut que le terminal MT5 renvoie après l'exécution d'une opération de trading. Le code indique le succès ou la raison de l'échec.

Les RetCodes **n'apparaissent que dans les méthodes de trading** car seules les opérations de trading passent par le broker et peuvent être rejetées pour diverses raisons (margin insuffisante, prix invalide, marché fermé, etc.).

### Exemple rapide : gestion correcte des RetCodes

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message

# Passe un ordre
result = await service.place_order(request)

# ✅ Vérifiez TOUJOURS returned_code explicitement
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"✓ Trade réussi ! Ordre #{result.order}")
else:
    print(f"✗ Trade échoué : {get_retcode_message(result.returned_code)}")
    # Exemple : "Insufficient funds" (10019) ou "Market closed" (10018)
```

**Point clé :** aucune exception = l'API a fonctionné, mais **vérifiez le RetCode** pour savoir si le **trade a réussi**.

---

## Origine des RetCodes

Les RetCodes sont des **codes MQL5 standard** définis dans la documentation officielle de MetaQuotes :

**Documentation MQL5** : [Trade Result Codes (ENUM_TRADE_RETCODE)](https://www.mql5.com/en/docs/constants/errorswarnings/enum_trade_return_codes)

Ces codes sont :

- **Unifiés entre tous les langages** (C#, Python, Java, Node.js, Go, PHP)
- **Unifiés avec le terminal MT5** - renvoyés directement par le serveur de trading
- **Définis en protobuf** - renvoyés sous forme de champ `uint32` `returned_code` dans les structures de résultat de trading
- **Disponibles comme constantes Python** - définis dans `package/MetaRpcMT5/helpers/errors.py`

---

## 📥 Où le RetCode est-il utilisé dans l'API ?

Le RetCode est renvoyé dans **toutes les opérations de trading** qui modifient des positions ou des ordres :

### 1. OrderSend (ouverture d'ordres)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_DONE,
    get_retcode_message,
    is_retcode_success
)

# Utilisation de l'API Sugar
try:
    ticket = await sugar.buy_market("EURUSD", 0.01)
    print(f"[OK] Ordre ouvert : #{ticket}")
except ApiError as e:
    # Vérifie s'il s'agit d'une erreur de trade avec RetCode
    retcode = e.mql_error_trade_int_code()
    print(f"RetCode : {retcode}")
    print(f"Description : {e.mql_error_trade_description()}")

# Utilisation de l'API Service (niveau intermédiaire)
result = await service.place_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print(f"[OK] Ordre ouvert ! Ticket : {result.order}")
else:
    print(f"[X] Ordre échoué : {get_retcode_message(result.returned_code)}")
```

### 2. OrderModify (modification du SL/TP)

```python
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, is_retcode_success, get_retcode_message

# Utilisation de l'API Sugar
try:
    await sugar.modify_position_sltp(ticket, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP modifié avec succès")
except ApiError as e:
    print(f"[X] Modification échouée : {e.mql_error_trade_description()}")

# Utilisation de l'API Service
result = await service.modify_order(request)
if is_retcode_success(result.returned_code):
    print("[OK] SL/TP modifié avec succès")
else:
    print(f"[X] Modification échouée : {get_retcode_message(result.returned_code)}")
```

### 3. PositionClose (fermeture de positions)

```python
from MetaRpcMT5.helpers.errors import ApiError, TRADE_RETCODE_DONE, TRADE_RETCODE_POSITION_CLOSED

# Utilisation de l'API Sugar
try:
    await sugar.close_position(ticket)
    print("[OK] Position fermée")
except ApiError as e:
    if e.mql_error_trade_int_code() == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position déjà fermée")
    else:
        print(f"[X] Fermeture échouée : {e}")

# Utilisation de l'API Service
result = await service.close_order(request)
if result.returned_code == TRADE_RETCODE_DONE:
    print("[OK] Position fermée")
```

---

## 👁️ Pourquoi le RetCode uniquement dans les méthodes de trading ?

Les **méthodes informatives** (obtenir les prix, les symboles, le balance) **NE renvoient PAS de RetCode** car :

- Elles ne passent pas par le broker
- Elles ne peuvent pas être « rejetées » - soit les données existent, soit il y a une erreur gRPC
- Elles travaillent avec les données locales du terminal

Les **méthodes de trading** renvoient un RetCode car :

- La requête est envoyée au broker via le serveur de trading
- Le broker valide : margin, règles du symbole, horaires de trading, limites
- Le broker peut rejeter la requête pour des dizaines de raisons
- Chaque raison a son propre code unique

---

## Liste complète des RetCodes

### Codes de succès

| Code | Constante Python | Description | Quand renvoyé |
|------|-----------------|-------------|---------------|
| **10009** | `TRADE_RETCODE_DONE` | **Requête terminée avec succès** | Ordre au marché ouvert/fermé |
| **10010** | `TRADE_RETCODE_DONE_PARTIAL` | **Exécution partielle** | Seule une partie du volume a été exécutée |
| **10008** | `TRADE_RETCODE_PLACED` | **Ordre en attente placé** | Ordre Limit/Stop placé |

### Codes de requote (nouvel essai recommandé)

| Code | Constante Python | Description | Action |
|------|-----------------|-------------|--------|
| **10004** | `TRADE_RETCODE_REQUOTE` | **Requote** | Le prix a changé, relancez la requête |
| **10020** | `TRADE_RETCODE_PRICE_CHANGED` | **Prix modifié** | Similaire à un requote, relancez |

**Fonction utilitaire :**
```python
from MetaRpcMT5.helpers.errors import is_retcode_requote

if is_retcode_requote(retcode):
    # Relancer avec un prix actualisé
    pass
```

### ⚠️ Erreurs de validation de la requête

| Code | Constante Python | Description | Cause fréquente |
|------|-----------------|-------------|--------------|
| **10013** | `TRADE_RETCODE_INVALID_REQUEST` | **Requête invalide** | Paramètres incorrects |
| **10014** | `TRADE_RETCODE_INVALID_VOLUME` | **Volume invalide** | Volume < MinVolume ou > MaxVolume |
| **10015** | `TRADE_RETCODE_INVALID_PRICE` | **Prix invalide** | Le prix ne respecte pas les règles du symbole |
| **10016** | `TRADE_RETCODE_INVALID_STOPS` | **Stops invalides** | SL/TP trop proches du prix (vérifiez StopLevel) |
| **10022** | `TRADE_RETCODE_INVALID_EXPIRATION` | **Expiration invalide** | Heure d'expiration incorrecte |
| **10030** | `TRADE_RETCODE_INVALID_FILL` | **Type de remplissage d'ordre invalide** | Type de remplissage non autorisé |
| **10035** | `TRADE_RETCODE_INVALID_ORDER` | **Type d'ordre invalide** | Type d'ordre interdit pour le symbole |
| **10038** | `TRADE_RETCODE_INVALID_CLOSE_VOLUME` | **Volume de clôture invalide** | Le volume de clôture dépasse le volume de la position |

### 🚫 Restrictions de trading

| Code | Constante Python | Description | Raison |
|------|-----------------|-------------|--------|
| **10017** | `TRADE_RETCODE_TRADE_DISABLED` | **Trading désactivé** | Trading désactivé pour le symbole |
| **10018** | `TRADE_RETCODE_MARKET_CLOSED` | **Marché fermé** | En dehors des horaires de trading |
| **10026** | `TRADE_RETCODE_SERVER_DISABLES_AT` | **Autotrading désactivé par le serveur** | Le serveur a désactivé l'auto-trading |
| **10027** | `TRADE_RETCODE_CLIENT_DISABLES_AT` | **Autotrading désactivé par le client** | Le terminal a désactivé l'auto-trading |
| **10032** | `TRADE_RETCODE_ONLY_REAL` | **Comptes réels uniquement** | Action indisponible sur un compte démo |
| **10042** | `TRADE_RETCODE_LONG_ONLY` | **Positions longues uniquement autorisées** | Positions courtes interdites |
| **10043** | `TRADE_RETCODE_SHORT_ONLY` | **Positions courtes uniquement autorisées** | Positions longues interdites |
| **10044** | `TRADE_RETCODE_CLOSE_ONLY` | **Fermeture de position uniquement autorisée** | Ouverture de nouvelles positions interdite |
| **10045** | `TRADE_RETCODE_FIFO_CLOSE` | **Fermeture de position uniquement selon la règle FIFO** | Règle FIFO imposée |
| **10046** | `TRADE_RETCODE_HEDGE_PROHIBITED` | **Positions opposées interdites** | Hedging désactivé |

### 💰 Limites de ressources

| Code | Constante Python | Description | Solution |
|------|-----------------|-------------|----------|
| **10019** | `TRADE_RETCODE_NO_MONEY` | **Fonds insuffisants** | Vérifiez la margin libre |
| **10033** | `TRADE_RETCODE_LIMIT_ORDERS` | **Limite d'ordres en attente** | Fermez quelques ordres en attente |
| **10034** | `TRADE_RETCODE_LIMIT_VOLUME` | **Limite de volume** | Réduisez le volume de la position |
| **10040** | `TRADE_RETCODE_LIMIT_POSITIONS` | **Limite de positions** | Fermez quelques positions |

### 🔄 Problèmes techniques (réessayables)

| Code | Constante Python | Description | Réessayable |
|------|-----------------|-------------|-----------|
| **10011** | `TRADE_RETCODE_ERROR` | **Erreur de traitement** | Non |
| **10012** | `TRADE_RETCODE_TIMEOUT` | **Timeout de la requête** | Oui |
| **10021** | `TRADE_RETCODE_NO_QUOTES` | **Pas de cotations** | Oui |
| **10024** | `TRADE_RETCODE_TOO_MANY_REQUESTS` | **Limitation du débit** | Oui (avec délai) |
| **10028** | `TRADE_RETCODE_LOCKED` | **Requête verrouillée pour traitement** | Oui |
| **10029** | `TRADE_RETCODE_FROZEN` | **Ordre ou position gelé** | Oui |
| **10031** | `TRADE_RETCODE_NO_CONNECTION` | **Pas de connexion** | Oui |

**Fonction utilitaire :**
```python
from MetaRpcMT5.helpers.errors import is_retcode_retryable
import asyncio

if is_retcode_retryable(retcode):
    # Réessai sûr avec backoff exponentiel
    await asyncio.sleep(2)
    # Réessayer l'opération...
```

### Gestion de l'état

| Code | Constante Python | Description | Signification |
|------|-----------------|-------------|---------|
| **10023** | `TRADE_RETCODE_ORDER_CHANGED` | **État de l'ordre modifié** | Ordre déjà modifié/fermé |
| **10025** | `TRADE_RETCODE_NO_CHANGES` | **Aucun changement** | Nouveaux paramètres = paramètres actuels |
| **10036** | `TRADE_RETCODE_POSITION_CLOSED` | **Position fermée** | La position n'existe pas |
| **10039** | `TRADE_RETCODE_CLOSE_ORDER_EXIST` | **Un ordre de clôture existe** | Impossible de fermer plus que le volume de la position |

### ❌ Codes de rejet

| Code | Constante Python | Description | Raison |
|------|-----------------|-------------|--------|
| **10006** | `TRADE_RETCODE_REJECT` | **Requête rejetée** | Rejetée par le broker |
| **10007** | `TRADE_RETCODE_CANCEL` | **Requête annulée** | Annulée par le trader |
| **10041** | `TRADE_RETCODE_REJECT_CANCEL` | **Activation d'ordre en attente rejetée** | Activation rejetée et annulée |

---

## Handler d'erreurs centralisé (`package/MetaRpcMT5/helpers/errors.py`)

**PyMT5 fournit un module de gestion des erreurs centralisé** qui simplifie le travail avec les RetCodes.

Au lieu de vérifier manuellement les codes de retour et d'écrire vos propres messages d'erreur, vous pouvez utiliser les fonctions utilitaires intégrées de `package/MetaRpcMT5/helpers/errors.py` :

### Ce qu'il contient

Le module contient :

- **Toutes les constantes RetCode** (par ex. `TRADE_RETCODE_DONE`, `TRADE_RETCODE_NO_MONEY`)

- **Des fonctions utilitaires** pour vérifier les codes de retour (`is_retcode_success`, `is_retcode_requote`, etc.)

- **Des messages d'erreur lisibles par l'humain** pour tous les RetCodes

- **Une logique de gestion d'erreurs prête à l'emploi** pour les scénarios courants

### Pourquoi l'utiliser ?

✅ **Pas de nombres magiques** - utilisez des constantes nommées au lieu de `10009`, `10019`

✅ **Descriptions d'erreur automatiques** - obtenez des messages lisibles pour n'importe quel RetCode

✅ **Catégorisation intelligente** - identifiez facilement les requotes, les erreurs réessayables, etc.

✅ **Gestion d'erreurs cohérente** - utilisez la même logique dans tout votre projet

### Quand vérifier explicitement le RetCode

**CRITIQUE :** vous **DEVEZ vérifier explicitement** `returned_code` après chaque opération de trading :

```python
# ❌ FAUX - capturer uniquement les exceptions ne suffit PAS !
try:
    result = await service.place_order(request)
    print(f"Ordre passé : {result.order}")  # ← Cela ne signifie pas que c'est un succès !
except ApiError as e:
    print(f"Erreur : {e}")

# ✅ CORRECT - vérifiez toujours returned_code
try:
    result = await service.place_order(request)

    # DOIT vérifier le RetCode explicitement
    if result.returned_code == TRADE_RETCODE_DONE:
        print(f"✓ Ordre passé : {result.order}")
    else:
        print(f"✗ Ordre échoué : {get_retcode_message(result.returned_code)}")

except ApiError as e:
    print(f"Erreur d'API : {e}")
```

**Pourquoi ?** Parce que :

- Aucune exception signifie que l'**appel d'API a réussi** (connexion OK, le terminal a répondu)

- Mais cela ne signifie **PAS** que le **trade a réussi** (le broker peut l'avoir rejeté)

- Vous devez vérifier `returned_code` pour connaître le **résultat réel du trade**

---

## Fonctions utilitaires Python

Le module `package/MetaRpcMT5/helpers/errors.py` fournit des fonctions utilitaires pour travailler avec les RetCodes :

### is_retcode_success()

Vérifie si le RetCode indique une exécution de trade réussie.

```python
from MetaRpcMT5.helpers.errors import is_retcode_success, TRADE_RETCODE_DONE

# Utilisation
if is_retcode_success(result.returned_code):
    print("Trade réussi !")

# Renvoie True uniquement pour retcode == 10009 (TRADE_RETCODE_DONE)
```

### is_retcode_requote()

Vérifie si le RetCode indique un changement de prix (requote) - réessai immédiat sûr.

```python
from MetaRpcMT5.helpers.errors import is_retcode_requote, TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED

# Utilisation
if is_retcode_requote(result.returned_code):
    print("Prix modifié, nouvel essai...")
    # Relancer avec un prix actualisé

# Renvoie True pour 10004 ou 10020
```

### is_retcode_retryable()

Vérifie si le RetCode indique une erreur temporaire - réessai sûr avec délai.

```python
from MetaRpcMT5.helpers.errors import (
    is_retcode_retryable,
    TRADE_RETCODE_TIMEOUT,
    TRADE_RETCODE_NO_CONNECTION,
    TRADE_RETCODE_FROZEN
)
import asyncio

# Utilisation
if is_retcode_retryable(result.returned_code):
    # Ces erreurs sont temporaires, réessayez avec un délai
    await asyncio.sleep(2)
    # Réessayer l'opération

# Renvoie True pour : Timeout, NoConnection, Frozen, Locked, TooManyRequests, NoQuotes
```

### get_retcode_message()

Renvoie une description lisible par l'humain pour n'importe quel RetCode.

```python
from MetaRpcMT5.helpers.errors import get_retcode_message, TRADE_RETCODE_DONE

# Utilisation
if result.returned_code != TRADE_RETCODE_DONE:
    print(f"Erreur : {get_retcode_message(result.returned_code)}")

# Renvoie une description lisible pour n'importe quel RetCode
```

### check_retcode()

Affiche un message formaté avec des indices et renvoie `True` en cas de succès.

```python
from MetaRpcMT5.helpers.errors import check_retcode, TRADE_RETCODE_DONE

# Utilisation
result = await service.place_order(request)
if check_retcode(result.returned_code, "Placement de l'ordre"):
    print(f"Ticket de l'ordre : {result.order}")

# Affiche un message formaté et des indices utiles pour les erreurs courantes
```

---

## Exemples d'utilisation

### Exemple 1 : placement d'ordre de base avec vérification du RetCode

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account
from pymt5.mt5_service import MT5Service
from pymt5.mt5_sugar import MT5Sugar
from MetaRpcMT5.helpers.errors import TRADE_RETCODE_DONE, get_retcode_message
from MetaRpcMT5.mt5_term_api_trading_helper_pb2 import OrderSendRequest
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as pb_trading

async def main():
    # Crée une instance MT5Account
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443",
        id_=uuid4()
    )

    # Se connecte au serveur MT5
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Crée service et sugar
        service = MT5Service(account)
        sugar = MT5Sugar(service, default_symbol="EURUSD")

        # Passe un ordre d'achat au marché
        request = OrderSendRequest(
            symbol="EURUSD",
            volume=0.01,
            operation=pb_trading.TMT5_ORDER_TYPE_BUY,
            price=0.0  # Ordre au marché
        )

        result = await service.place_order(request)

        # Vérifie le RetCode
        if result.returned_code == TRADE_RETCODE_DONE:
            print(f"[OK] Ordre ouvert avec succès !")
            print(f"   Ticket : #{result.order}")
            print(f"   Volume : {result.volume:.2f} lots")
            print(f"   Prix : {result.price:.5f}")
        else:
            print(f"[X] Ordre échoué !")
            print(f"   RetCode : {result.returned_code}")
            print(f"   Description : {get_retcode_message(result.returned_code)}")

    finally:
        await account.disconnect()

if __name__ == "__main__":
    asyncio.run(main())
```

### Exemple 2 : gérer les erreurs courantes (instruction if/elif)

```python
from MetaRpcMT5.helpers.errors import (
    ApiError,
    TRADE_RETCODE_NO_MONEY,
    TRADE_RETCODE_MARKET_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    TRADE_RETCODE_INVALID_VOLUME,
    TRADE_RETCODE_REQUOTE,
    TRADE_RETCODE_PRICE_CHANGED
)
import asyncio

try:
    ticket = await sugar.buy_market("GBPUSD", 0.5)
    print(f"[OK] Ordre #{ticket} ouvert")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_MONEY:
        print("[WARN] Fonds insuffisants !")
        print("   Solution : réduisez le volume ou ajoutez de la margin")

    elif retcode == TRADE_RETCODE_MARKET_CLOSED:
        print("[WARN] Marché fermé")
        print("   Solution : essayez pendant les horaires de trading")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[WARN] SL/TP trop proches du prix du marché")
        print("   Solution : augmentez la distance (vérifiez StopLevel)")

    elif retcode == TRADE_RETCODE_INVALID_VOLUME:
        print("[WARN] Volume invalide")
        # Récupère les limites du symbole
        symbol_info = await sugar.get_symbol_info("GBPUSD")
        print(f"   Min : {symbol_info.volume_min:.2f}, "
              f"Max : {symbol_info.volume_max:.2f}, "
              f"Step : {symbol_info.volume_step:.2f}")

    elif retcode in (TRADE_RETCODE_REQUOTE, TRADE_RETCODE_PRICE_CHANGED):
        print("[WARN] Prix modifié, nouvel essai...")
        await asyncio.sleep(0.1)
        # Relancer l'ordre

    else:
        print(f"[X] Erreur : {e.mql_error_trade_description()}")
```

### Exemple 3 : logique de réessai pour les erreurs temporaires

```python
import asyncio
from MetaRpcMT5.helpers.errors import (
    ApiError,
    is_retcode_requote,
    is_retcode_retryable
)

async def place_order_with_retry(
    sugar,
    symbol: str,
    volume: float,
    max_retries: int = 3
):
    """Passe un ordre avec logique de réessai automatique."""

    for attempt in range(1, max_retries + 1):
        try:
            ticket = await sugar.buy_market(symbol, volume)
            # Succès
            return ticket

        except ApiError as e:
            retcode = e.mql_error_trade_int_code()

            # Requote - réessayer immédiatement
            if is_retcode_requote(retcode):
                print(f"Requote à la tentative {attempt}, nouvel essai...")
                await asyncio.sleep(0.1)
                continue

            # Erreur réessayable - backoff exponentiel
            if is_retcode_retryable(retcode):
                wait_time = attempt  # 1s, 2s, 3s
                print(f"Erreur temporaire à la tentative {attempt}, "
                      f"attente de {wait_time}s...")
                await asyncio.sleep(wait_time)
                continue

            # Erreur permanente - arrêter les réessais
            raise RuntimeError(
                f"Erreur permanente : {e.mql_error_trade_description()}"
            )

        except Exception as e:
            # Autre erreur (réseau, etc.)
            raise

    raise RuntimeError(f"Échec après {max_retries} tentatives")

# Utilisation
try:
    ticket = await place_order_with_retry(sugar, "EURUSD", 0.01, max_retries=3)
    print(f"Ordre passé : #{ticket}")
except Exception as e:
    print(f"Échec du placement de l'ordre : {e}")
```

### Exemple 4 : utiliser check_retcode()

```python
from MetaRpcMT5.helpers.errors import check_retcode

result = await service.place_order(request)

# check_retcode affiche un message formaté et renvoie True en cas de succès
if check_retcode(result.returned_code, "Placement de l'ordre"):
    print(f"Ticket de l'ordre : {result.order}")

# Sortie en cas de succès :
#   [OK] Placement de l'ordre réussi (RetCode: 10009)

# Sortie en cas d'échec (par ex. marché fermé) :
#   [FAIL] Placement de l'ordre échoué (RetCode: 10018)
#      Le marché est fermé
#      Indice : le marché est fermé - vérifiez les horaires de trading
```

### Exemple 5 : modifier le SL/TP avec validation

```python
from MetaRpcMT5.helpers.errors import (
    TRADE_RETCODE_DONE,
    TRADE_RETCODE_NO_CHANGES,
    TRADE_RETCODE_POSITION_CLOSED,
    TRADE_RETCODE_INVALID_STOPS,
    get_retcode_message
)

try:
    await sugar.modify_position_sltp(123456, sl=1.0850, tp=1.0950)
    print("[OK] SL/TP mis à jour avec succès")

except ApiError as e:
    retcode = e.mql_error_trade_int_code()

    if retcode == TRADE_RETCODE_NO_CHANGES:
        print("[WARN] Nouveaux SL/TP identiques aux actuels - aucune action effectuée")

    elif retcode == TRADE_RETCODE_POSITION_CLOSED:
        print("[WARN] Position déjà fermée par SL/TP ou manuellement")

    elif retcode == TRADE_RETCODE_INVALID_STOPS:
        print("[X] Distance SL/TP invalide")
        # Récupère le stop level du symbole
        symbol_info = await sugar.get_symbol_info("EURUSD")
        print(f"   Distance minimale : {symbol_info.spread} points")

    else:
        print(f"[X] Modification échouée : {get_retcode_message(retcode)}")
```

---

## Bonnes pratiques

### À FAIRE :

1. **Toujours vérifier returned_code** après les opérations de trading
   ```python
   if result.returned_code == TRADE_RETCODE_DONE:
       # Succès
       pass
   ```

2. **Utiliser les fonctions utilitaires** pour un code plus propre
   ```python
   if is_retcode_success(retcode): ...
   if is_retcode_requote(retcode): ...
   ```

3. **Réessayer les requotes** (10004, 10020)
   ```python
   if is_retcode_requote(retcode):
       # Relancer avec un prix actualisé
       pass
   ```

4. **Vérifier la margin avant de trader** pour éviter 10019
   ```python
   free_margin = await sugar.get_free_margin()
   required_margin = await sugar.calculate_required_margin("EURUSD", 0.01)
   if free_margin < required_margin:
       print("Marge insuffisante !")
   ```

### ❌ À NE PAS FAIRE :

1. **Ne pas ignorer returned_code** - capturer uniquement les exceptions ne suffit PAS !
   ```python
   # ❌ FAUX - dangereux ! Cela ressemble à un succès mais le trade a pu échouer !
   try:
       result = await service.place_order(request)
       print(f"Ordre : {result.order}")  # ← NON ! Cela peut être 0 si le trade a échoué
       # Absence de vérification du RetCode = échecs silencieux !
   except ApiError:
       pass

   # ✅ CORRECT - toujours vérifier returned_code
   try:
       result = await service.place_order(request)
       if result.returned_code == TRADE_RETCODE_DONE:
           # Maintenant nous SAVONS que le trade a réussi
           print(f"Ordre : {result.order}")
       else:
           # Le trade a échoué - gérez l'erreur
           print(f"Échec : {get_retcode_message(result.returned_code)}")
   except ApiError as e:
       # Gère l'erreur d'API/de connexion
       print(f"Erreur d'API : {e}")
   ```

2. **Ne pas utiliser de nombres magiques** - utilisez des constantes
   ```python
   # FAUX :
   if retcode == 10009: ...

   # CORRECT :
   if retcode == TRADE_RETCODE_DONE: ...
   ```

3. **Ne pas réessayer les erreurs permanentes** (margin insuffisante, marché fermé)
   ```python
   # Utilisez is_retcode_retryable() pour vérifier
   if is_retcode_retryable(retcode):
       # Réessai sûr
       pass
   ```

4. **Ne pas supposer qu'absence d'exception = succès**
   ```python
   # Il faut vérifier à la fois l'exception ET le RetCode
   try:
       result = await service.place_order(request)
       if result.returned_code != TRADE_RETCODE_DONE:
           raise RuntimeError(f"Trade échoué : {get_retcode_message(result.returned_code)}")
   except Exception as e:
       # Gère l'erreur
       pass
   ```

---

## ℹ️ Tableau de référence rapide

| Catégorie | RetCodes | Action |
|----------|----------|--------|
| **Succès** | 10008, 10009, 10010 | Continuez normalement |
| **Requote** | 10004, 10020 | Réessayez immédiatement |
| **Temporaire** | 10012, 10021, 10024, 10028, 10029, 10031 | Réessayez avec délai |
| **Validation** | 10013-10016, 10022, 10030, 10035, 10038 | Corrigez les paramètres |
| **Restrictions** | 10017, 10018, 10026, 10027, 10032, 10042-10046 | Vérifiez les conditions de trading |
| **Limites** | 10019, 10033, 10034, 10040 | Réduisez le volume/les positions |
| **État** | 10023, 10025, 10036, 10039 | Vérifiez l'état actuel |
| **Rejet** | 10006, 10007, 10041 | Vérifiez la requête |
| **Technique** | 10011 | Contactez le support |

---

## Référence des constantes

Toutes les constantes RetCode sont définies dans `package/MetaRpcMT5/helpers/errors.py` :

```python
# Codes de succès
TRADE_RETCODE_SUCCESS = 0           # Succès (générique, rarement utilisé - préférez DONE)
TRADE_RETCODE_DONE = 10009          # Requête terminée avec succès
TRADE_RETCODE_DONE_PARTIAL = 10010  # Seule une partie de la requête a été effectuée
TRADE_RETCODE_PLACED = 10008        # Ordre placé (ordre en attente activé)

# Codes de requote
TRADE_RETCODE_REQUOTE = 10004       # Requote (le prix a changé, nouvel essai nécessaire)
TRADE_RETCODE_PRICE_CHANGED = 10020 # Prix modifiés (identique à un requote)

# Codes de rejet de requête
TRADE_RETCODE_REJECT = 10006        # Requête rejetée par le serveur
TRADE_RETCODE_CANCEL = 10007        # Requête annulée par le trader
TRADE_RETCODE_INVALID_REQUEST = 10013       # Requête invalide
TRADE_RETCODE_INVALID_VOLUME = 10014        # Volume invalide dans la requête
TRADE_RETCODE_INVALID_PRICE = 10015         # Prix invalide dans la requête
TRADE_RETCODE_INVALID_STOPS = 10016         # Stops invalides (SL/TP trop proches du prix)
TRADE_RETCODE_INVALID_EXPIRATION = 10022    # Date d'expiration de l'ordre invalide
TRADE_RETCODE_INVALID_FILL = 10030          # Type de remplissage d'ordre invalide
TRADE_RETCODE_INVALID_ORDER = 10035         # Type d'ordre incorrect ou interdit
TRADE_RETCODE_INVALID_CLOSE_VOLUME = 10038  # Volume de clôture invalide

# Alias de rétrocompatibilité
TRADE_RETCODE_INVALID = TRADE_RETCODE_INVALID_REQUEST

# Codes de restriction de trading
TRADE_RETCODE_TRADE_DISABLED = 10017    # Le trading est désactivé
TRADE_RETCODE_MARKET_CLOSED = 10018     # Le marché est fermé
TRADE_RETCODE_SERVER_DISABLES_AT = 10026 # Autotrading désactivé par le serveur
TRADE_RETCODE_CLIENT_DISABLES_AT = 10027 # Autotrading désactivé par le terminal client
TRADE_RETCODE_ONLY_REAL = 10032         # Opération autorisée uniquement sur les comptes réels
TRADE_RETCODE_LONG_ONLY = 10042         # Positions longues uniquement autorisées
TRADE_RETCODE_SHORT_ONLY = 10043        # Positions courtes uniquement autorisées
TRADE_RETCODE_CLOSE_ONLY = 10044        # Opérations de fermeture de position uniquement autorisées
TRADE_RETCODE_FIFO_CLOSE = 10045        # Fermeture de position uniquement selon la règle FIFO
TRADE_RETCODE_HEDGE_PROHIBITED = 10046  # Positions opposées interdites (hedging désactivé)

# Codes de limite de ressources
TRADE_RETCODE_NO_MONEY = 10019          # Fonds insuffisants (margin insuffisante)
TRADE_RETCODE_LIMIT_ORDERS = 10033      # Le nombre d'ordres en attente a atteint la limite
TRADE_RETCODE_LIMIT_VOLUME = 10034      # Le volume des ordres et positions a atteint la limite
TRADE_RETCODE_LIMIT_POSITIONS = 10040   # Le nombre de positions ouvertes a atteint la limite

# Codes de problème technique
TRADE_RETCODE_ERROR = 10011             # Erreur de traitement de la requête
TRADE_RETCODE_TIMEOUT = 10012           # Requête annulée par timeout
TRADE_RETCODE_NO_QUOTES = 10021         # Pas de cotations pour traiter la requête
TRADE_RETCODE_TOO_MANY_REQUESTS = 10024 # Requêtes trop fréquentes
TRADE_RETCODE_LOCKED = 10028            # Requête verrouillée pour traitement
TRADE_RETCODE_FROZEN = 10029            # Ordre ou position gelé
TRADE_RETCODE_NO_CONNECTION = 10031     # Pas de connexion avec le serveur de trading

# Alias de rétrocompatibilité
TRADE_RETCODE_PRICE_OFF = TRADE_RETCODE_NO_QUOTES
TRADE_RETCODE_CONNECTION = TRADE_RETCODE_NO_CONNECTION

# Codes de gestion de l'état
TRADE_RETCODE_ORDER_CHANGED = 10023     # État de l'ordre modifié pendant la requête
TRADE_RETCODE_NO_CHANGES = 10025        # Aucun changement dans la requête
TRADE_RETCODE_POSITION_CLOSED = 10036   # Position avec l'ID spécifié déjà fermée
TRADE_RETCODE_CLOSE_ORDER_EXIST = 10039 # Un ordre de clôture existe déjà pour la position
TRADE_RETCODE_REJECT_CANCEL = 10041     # Activation d'ordre en attente rejetée et annulée
```


## Résultat de trade inconnu (échec de transport)

Un appel de trade — `order_send`, `order_modify`, `order_close` — peut échouer au niveau du **transport** (gRPC `UNAVAILABLE`, `DEADLINE_EXCEEDED`, `UNKNOWN` ou `INTERNAL`) **après que la requête a peut-être déjà atteint le terminal**. Le renvoyer pourrait placer un trade en **doublon**, c'est pourquoi le SDK **ne** le réessaie **pas** automatiquement — il lève `TradeOutcomeUnknownError` à la place. Les appels non-trade (en lecture seule) sont toujours réessayés/reconnectés de façon transparente.

`TradeOutcomeUnknownError` est à la fois un `ApiError` (son `error_code` vaut `"TRADE_OUTCOME_UNKNOWN"`) et un `grpc.aio.AioRpcError` dont `code()` / `details()` portent le statut de transport d'origine, de sorte que `except ApiError` et `except grpc.RpcError` l'attrapent tous deux. Son attribut `operation` nomme l'appel qui a échoué.

**Ne renvoyez pas aveuglément.** L'ordre peut avoir été exécuté ou non. Réconciliez d'abord avec l'état réel (`order_history`, `opened_orders`) et ne renvoyez que si vous confirmez que le trade n'est pas passé.

```python
from MetaRpcMT5 import TradeOutcomeUnknownError

try:
    result = await account.order_send(request)
except TradeOutcomeUnknownError as e:
    # Le transport a échoué APRÈS que la requête a peut-être atteint le terminal - NE PAS renvoyer.
    # Réconciliez avec order_history / opened_orders avant tout réessai.
    print(f"Résultat inconnu pour {e.operation} : {e.code()} {e.details()}")
```
