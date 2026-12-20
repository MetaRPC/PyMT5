# Vérifier si un symbole est synchronisé

> **Requête :** vérifier si les données du symbole sont synchronisées avec le serveur.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_is_synchronized(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolIsSynchronized` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolIsSynchronized(SymbolIsSynchronizedRequest) -> SymbolIsSynchronizedReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolIsSynchronized(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Vérifier si les données de marché d'un symbole sont actuellement synchronisées avec le serveur du broker.
* **Pourquoi en avez-vous besoin.** Vous assurer que le symbole dispose de données valides et à jour avant d'interroger les prix ou de passer des ordres.
* **Quand l'utiliser.** Après avoir sélectionné un symbole, avant de lire les données de tick, ou lors de la validation de la disponibilité d'un symbole.

---

## 🎯 Objectif

Utilisez-le pour vérifier la disponibilité des données du symbole :

* Vérifier l'état de synchronisation du symbole avant de trader
* Valider les données du symbole après avoir appelé `symbol_select()`
* Garantir que les données de tick sont à jour et valides
* Diagnostiquer des données de marché absentes ou obsolètes
* Implémenter une logique de réessai pour la sélection de symboles
* Vérifier la connectivité du symbole avant les opérations

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_is_synchronized - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_is_synchronized(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolIsSynchronizedData
```

**Message de requête :**

```protobuf
message SymbolIsSynchronizedRequest {
  string symbol = 1;
}
```

**Message de réponse :**

```protobuf
message SymbolIsSynchronizedReply {
  oneof response {
    SymbolIsSynchronizedData data = 1;
    Error error = 2;
  }
}

message SymbolIsSynchronizedData {
  bool synchronized = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obligatoire)     | Nom du symbole à vérifier                               |
| `deadline`    | `datetime` (optionnel)  | Date limite de l'appel gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

---

## ⬆️ Sortie

| Champ          | Type   | Type Python | Description                                |
| -------------- | ------ | ----------- | ------------------------------------------ |
| `synchronized` | `bool` | `bool`      | True si les données du symbole sont synchronisées |

**Valeur de retour :** la méthode renvoie un objet `SymbolIsSynchronizedData` avec le champ booléen `synchronized`.

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Accéder à la valeur :** l'objet renvoyé possède un champ `.synchronized` (et non `.is_synchronized`).
* **Sélection du symbole :** si `synchronized` vaut `False`, appelez `symbol_select(symbol, True)` pour ajouter le symbole au Market Watch.
* **Délai de synchronisation :** après avoir sélectionné un symbole, la synchronisation peut prendre 1 à 2 secondes.
* **Logique de réessai :** mettez en place des interrogations périodiques avec des pauses lorsque vous attendez la synchronisation.
* **Dépendance aux données de tick :** si le symbole n'est pas synchronisé, `symbol_info_tick()` peut renvoyer des valeurs à zéro ou obsolètes.
* **Pas une erreur :** renvoyer `False` est un état normal, pas une condition d'erreur.

---

## 🔗 Exemples d'utilisation

### 1) Vérifier si un symbole est synchronisé

```python

# Vérifier l'état de synchronisation
result = await account.symbol_is_synchronized(symbol="EURUSD")

if result.synchronized:
    print("Le symbole est synchronisé")
else:
    print("Le symbole n'est PAS synchronisé")
```

### 2) S'assurer que le symbole est synchronisé avant d'obtenir un tick

```python

async def get_synchronized_tick(account, symbol: str):
    """Obtient les données de tick uniquement si le symbole est synchronisé"""

    # Vérifier la synchronisation
    sync_status = await account.symbol_is_synchronized(symbol)

    if not sync_status.synchronized:
        print(f"Le symbole {symbol} n'est pas synchronisé, sélection en cours...")

        # Sélectionner le symbole
        await account.symbol_select(symbol, True)

        # Attendre un instant pour la synchronisation
        import asyncio
        await asyncio.sleep(1)

        # Vérifier à nouveau
        sync_status = await account.symbol_is_synchronized(symbol)

        if not sync_status.synchronized:
            raise RuntimeError(f"Échec de la synchronisation de {symbol}")

    # Il est désormais possible d'obtenir le tick en toute sécurité
    tick = await account.symbol_info_tick(symbol)
    return tick

# Utilisation
tick = await get_synchronized_tick(account, "EURUSD")
print(f"Bid : {tick.bid}, Ask : {tick.ask}")
```

### 3) Attendre la synchronisation avec un timeout

```python
import asyncio

async def wait_for_synchronization(
    account,
    symbol: str,
    timeout: float = 10.0,
    check_interval: float = 0.5
) -> bool:
    """Attend que le symbole se synchronise dans le délai imparti"""

    start_time = asyncio.get_event_loop().time()

    while True:
        # Vérifier l'état actuel
        result = await account.symbol_is_synchronized(symbol)

        if result.synchronized:
            print(f"{symbol} synchronisé")
            return True

        # Vérifier le timeout
        elapsed = asyncio.get_event_loop().time() - start_time
        if elapsed >= timeout:
            print(f"Timeout en attendant la synchronisation de {symbol}")
            return False

        # Attendre avant la prochaine vérification
        await asyncio.sleep(check_interval)

# Utilisation
if await wait_for_synchronization(account, "BTCUSD", timeout=10):
    print("Prêt à trader")
else:
    print("Symbole non disponible")
```

### 4) Vérifier plusieurs symboles en lot

```python

async def check_symbols_sync(account, symbols: list[str]):
    """Vérifie l'état de synchronisation de plusieurs symboles"""

    results = {}

    for symbol in symbols:
        try:
            sync_status = await account.symbol_is_synchronized(symbol)
            results[symbol] = sync_status.synchronized
        except Exception as e:
            print(f"Erreur lors de la vérification de {symbol} : {e}")
            results[symbol] = False

    # Afficher les résultats
    print(f"{'Symbole':<10} {'État':<15}")
    print("=" * 25)
    for symbol, is_synced in results.items():
        status = "Synchronisé" if is_synced else "Non synchronisé"
        print(f"{symbol:<10} {status:<15}")

    return results

# Utilisation
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]
sync_results = await check_symbols_sync(account, symbols)
```

### 5) Sélectionner et attendre la synchronisation

```python
import asyncio

async def ensure_symbol_synchronized(
    account,
    symbol: str,
    max_retries: int = 5
) -> bool:
    """Sélectionne le symbole et attend la synchronisation"""

    # Vérifier d'abord s'il est déjà synchronisé
    result = await account.symbol_is_synchronized(symbol)
    if result.synchronized:
        print(f"{symbol} déjà synchronisé")
        return True

    # Sélectionner le symbole
    print(f"Sélection de {symbol}...")
    await account.symbol_select(symbol, True)

    # Réessayer avec un backoff exponentiel
    for attempt in range(max_retries):
        await asyncio.sleep(0.5 * (attempt + 1))  # 0.5s, 1s, 1.5s, 2s, 2.5s

        result = await account.symbol_is_synchronized(symbol)
        if result.synchronized:
            print(f"{symbol} synchronisé après {attempt + 1} tentative(s)")
            return True

        print(f"Tentative {attempt + 1}/{max_retries} : toujours en attente...")

    print(f"Échec de la synchronisation de {symbol} après {max_retries} tentatives")
    return False

# Utilisation
if await ensure_symbol_synchronized(account, "EURUSD"):
    tick = await account.symbol_info_tick("EURUSD")
    print(f"Tick : {tick.bid}/{tick.ask}")
```

### 6) Vérifier la synchronisation avec le paramètre de timeout

```python
from datetime import datetime, timedelta, timezone

# Définir la date limite de l'appel
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_is_synchronized(
        symbol="GBPUSD",
        deadline=deadline
    )

    if result.synchronized:
        print("Le symbole est synchronisé")
    else:
        print("Le symbole nécessite une synchronisation")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

### 7) Valider avant une opération de trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import asyncio

async def validate_symbol_ready(account, symbol: str) -> bool:
    """
    Vérification complète que le symbole est prêt pour le trading.
    Renvoie True uniquement si le symbole existe, est sélectionné et synchronisé.
    """

    # Étape 1 : vérifier si le symbole existe
    exists = await account.symbol_exist(symbol)
    if not exists.exists:
        print(f"Le symbole {symbol} n'existe pas")
        return False
    print(f"Le symbole existe")

    # Étape 2 : vérifier s'il est sélectionné
    select_status = await account.symbol_info_integer(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_SELECT
    )

    if not select_status.value:
        print(f"Symbole non sélectionné, ajout au Market Watch...")
        await account.symbol_select(symbol, True)
        await asyncio.sleep(1)

    # Étape 3 : vérifier la synchronisation
    sync_status = await account.symbol_is_synchronized(symbol)
    if not sync_status.synchronized:
        print(f"Attente de la synchronisation...")

        # Attendre jusqu'à 5 secondes
        for i in range(10):
            await asyncio.sleep(0.5)
            sync_status = await account.symbol_is_synchronized(symbol)
            if sync_status.synchronized:
                break

        if not sync_status.synchronized:
            print(f"Échec de la synchronisation du symbole {symbol}")
            return False

    print(f"Le symbole {symbol} est prêt pour le trading")
    return True

# Utilisation
if await validate_symbol_ready(account, "EURUSD"):
    # Possible de passer des ordres en toute sécurité
    print("Poursuite de l'opération...")
else:
    print("Impossible de trader - le symbole n'est pas prêt")
```

---

## 📚 Voir aussi

* [symbol_select](./symbol_select.md) - Sélectionner/désélectionner un symbole dans le Market Watch
* [symbol_exist](./symbol_exist.md) - Vérifier si un symbole existe
* [symbol_info_tick](./symbol_info_tick.md) - Obtenir les données de tick actuelles (nécessite un symbole synchronisé)
* [symbol_info_integer](./symbol_info_integer.md) - Obtenir les propriétés integer du symbole
