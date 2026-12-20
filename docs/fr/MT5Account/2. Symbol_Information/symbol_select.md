# Ajouter ou retirer un symbole du Market Watch

> **Requête :** ajouter ou retirer un symbole de la fenêtre Market Watch pour le rendre disponible au trading et aux abonnements de données.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_select(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolSelect` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolSelect(SymbolSelectRequest) -> SymbolSelectReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolSelect(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Ajouter ou retirer un symbole de la fenêtre Market Watch (rend le symbole disponible/indisponible pour le trading et les abonnements).
* **Pourquoi en avez-vous besoin.** Nécessaire avant de trader ou de s'abonner aux données d'un symbole - MT5 n'autorise les opérations que sur les symboles présents dans le Market Watch.
* **Quand l'utiliser.** Avant toute opération de trading ou abonnement de données pour un symbole ; lors du nettoyage des symboles inutilisés.

---

## 🎯 Objectif

Utilisez-le pour gérer le Market Watch :

* Ajouter un symbole au Market Watch avant de trader
* Activer un symbole pour les abonnements de cotations
* Retirer les symboles inutilisés pour réduire la charge
* Préparer l'environnement de trading par programmation
* Nettoyer le Market Watch après une session de trading
* Vérifier la disponibilité d'un symbole pour les opérations

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_select - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_select(
    self,
    symbol: str,
    select: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolSelectData
```

**Message de requête :**

```protobuf
message SymbolSelectRequest {
  string symbol = 1;
  bool select = 2;
}
```

**Message de réponse :**

```protobuf
message SymbolSelectReply {
  oneof response {
    SymbolSelectData data = 1;
    Error error = 2;
  }
}

message SymbolSelectData {
  bool success = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str` (obligatoire)     | Nom du symbole (par exemple, "EURUSD", "BTCUSD")        |
| `select`      | `bool` (obligatoire)    | `True` = ajouter au Market Watch, `False` = retirer     |
| `deadline`    | `datetime` (optionnel)  | Date limite de l'appel gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

---

## ⬆️ Sortie

| Champ     | Type   | Type Python | Description                                              |
| --------- | ------ | ----------- | -------------------------------------------------------- |
| `success` | `bool` | `bool`      | `True` si l'opération a réussi, `False` en cas d'échec   |

**Valeur de retour :** la méthode renvoie un objet `SymbolSelectData` avec le statut de réussite.

---

## 🧱 Enums associés

Aucun enum utilisé par cette méthode.

---

## 🧩 Notes et conseils

* **Nécessaire avant de trader :** le symbole DOIT être dans le Market Watch avant de pouvoir le trader ou vous abonner à ses données.
* **Opération idempotente :** ajouter un symbole déjà sélectionné ou retirer un symbole déjà retiré renvoie un succès.
* **Symboles inexistants :** sélectionner un symbole inexistant renvoie `success=False`.
* **Gestion du Market Watch :** utilisez cette méthode pour gérer par programmation les symboles visibles dans MT5.
* **Performance :** retirer les symboles inutilisés du Market Watch peut améliorer les performances et réduire le trafic réseau.
* **Groupes de symboles :** certains brokers organisent les symboles en groupes - assurez-vous que le nom du symbole est exact, suffixes compris.
* **Sensible à la casse :** les noms de symboles sont sensibles à la casse (généralement en majuscules).
* **Indicateur de réussite :** vérifiez toujours `data.success` pour confirmer que l'opération s'est terminée avec succès.

---

## 🔗 Exemples d'utilisation

### 1) Ajouter un symbole au Market Watch (RECOMMANDÉ)

```python
from MetaRpcMT5.mt5_account import MT5Account

async def add_to_market_watch(account: MT5Account, symbol: str):
    """Ajoute un symbole au Market Watch avant de trader"""

    # Ajouter le symbole
    data = await account.symbol_select(symbol=symbol, select=True)

    if data.success:
        print(f"{symbol} ajouté au Market Watch")
        return True
    else:
        print(f"Échec de l'ajout de {symbol} au Market Watch")
        return False

# Utilisation
success = await add_to_market_watch(account, "EURUSD")
```

### 2) Retirer un symbole du Market Watch

```python
async def remove_from_market_watch(account: MT5Account, symbol: str):
    """Retire un symbole du Market Watch pour faire le ménage"""

    # Retirer le symbole
    data = await account.symbol_select(symbol=symbol, select=False)

    if data.success:
        print(f"{symbol} retiré du Market Watch")
        return True
    else:
        print(f"Échec du retrait de {symbol}")
        return False

# Utilisation
await remove_from_market_watch(account, "GBPJPY")
```

### 3) Ajouter plusieurs symboles avec gestion des erreurs

```python
async def add_symbols_batch(account: MT5Account, symbols: list[str]):
    """Ajoute plusieurs symboles au Market Watch"""

    results = {'added': [], 'failed': []}

    for symbol in symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            results['added'].append(symbol)
            print(f"{symbol}")
        else:
            results['failed'].append(symbol)
            print(f"{symbol}")

    print(f"\nAjoutés : {len(results['added'])}, Échecs : {len(results['failed'])}")
    return results

# Utilisation
symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD"]
results = await add_symbols_batch(account, symbols)
```

### 4) Configurer l'environnement de trading

```python
async def setup_trading_symbols(account: MT5Account):
    """Configure les symboles avant la session de trading"""

    # Définir les symboles nécessaires
    required_symbols = [
        "EURUSD", "GBPUSD", "USDJPY",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    print("Configuration de l'environnement de trading...")

    for symbol in required_symbols:
        data = await account.symbol_select(symbol=symbol, select=True)

        if data.success:
            print(f"  {symbol} prêt")
        else:
            print(f"  {symbol} ÉCHEC - vérifiez le nom du symbole")
            return False

    print("Tous les symboles sont prêts pour le trading !")
    return True

# Utilisation
if await setup_trading_symbols(account):
    print("Démarrage de la stratégie de trading...")
```

### 5) Nettoyer les symboles inutilisés

```python
async def cleanup_market_watch(account: MT5Account, keep_symbols: list[str]):
    """Retire tous les symboles sauf ceux spécifiés"""

    # Obtenir tous les symboles actuellement dans le Market Watch

    # Obtenir le nombre total de symboles
    total_data = await account.symbols_total(selected_only=True)
    total = total_data.total

    removed = []
    # Collecter d'abord tous les noms : les index se décalent lors du retrait de symboles,
    # donc ne retirez pas en parcourant la liste par index.
    symbols = []
    for i in range(total):
        name_data = await account.symbol_name(index=i, selected=True)
        symbols.append(name_data.name)

    # Retirer ensuite, dans une boucle séparée, ceux qui ne sont pas dans la liste à conserver
    for symbol in symbols:
        if symbol not in keep_symbols:
            data = await account.symbol_select(symbol=symbol, select=False)
            if data.success:
                removed.append(symbol)
                print(f"Retiré : {symbol}")

    print(f"\n{len(removed)} symboles retirés du Market Watch")
    return removed

# Utilisation
keep = ["EURUSD", "GBPUSD", "USDJPY"]
await cleanup_market_watch(account, keep)
```

### 6) Vérifier la sélection d'un symbole avec un timeout

```python
from datetime import datetime, timedelta, timezone

async def select_symbol_with_timeout(
    account: MT5Account,
    symbol: str,
    select: bool,
    timeout_seconds: int = 5
):
    """Sélectionne un symbole avec un timeout"""

    # Calculer la date limite
    deadline = datetime.now(timezone.utc) + timedelta(seconds=timeout_seconds)

    try:
        data = await account.symbol_select(
            symbol=symbol,
            select=select,
            deadline=deadline
        )

        action = "ajouté au" if select else "retiré du"
        verb = "ajouter" if select else "retirer"
        if data.success:
            print(f"{symbol} {action} Market Watch")
        else:
            print(f"Impossible de {verb} {symbol}")

        return data.success

    except Exception as e:
        print(f"Timeout ou erreur lors de la sélection de {symbol} : {e}")
        return False

# Utilisation
success = await select_symbol_with_timeout(account, "EURUSD", True, timeout_seconds=3)
```

### 7) Préparer les symboles pour une stratégie

```python
async def prepare_symbols_for_strategy(
    account: MT5Account,
    strategy_symbols: dict[str, bool]
):
    """
    Prépare le Market Watch pour la stratégie de trading

    Args:
        strategy_symbols: dictionnaire de {symbol: should_select}
    """

    print("Configuration du Market Watch pour la stratégie...")

    success_count = 0
    fail_count = 0

    for symbol, should_select in strategy_symbols.items():
        action = "Ajout" if should_select else "Retrait"

        data = await account.symbol_select(
            symbol=symbol,
            select=should_select
        )

        if data.success:
            status = "[OK]"
            success_count += 1
        else:
            status = "[FAIL]"
            fail_count += 1

        action_word = "au" if should_select else "du"
        print(f"{status} {action} {symbol} {action_word} Market Watch")

    print(f"\nRésultats : {success_count} réussis, {fail_count} échoués")

    if fail_count > 0:
        print("AVERTISSEMENT : certains symboles ont échoué - vérifiez les noms de symboles")
        return False

    return True

# Utilisation
strategy_config = {
    "EURUSD": True,   # Ajouter
    "GBPUSD": True,   # Ajouter
    "USDJPY": True,   # Ajouter
    "XAUUSD": False,  # Retirer
    "BTCUSD": False   # Retirer
}

if await prepare_symbols_for_strategy(account, strategy_config):
    print("Market Watch configuré avec succès !")
```

---

## 📚 Voir aussi

* [symbol_exist](./symbol_exist.md) - Vérifier si un symbole existe sur le serveur
* [symbol_name](./symbol_name.md) - Obtenir le nom d'un symbole par index
* [symbols_total](./symbols_total.md) - Obtenir le nombre total de symboles
* [symbol_info_tick](./symbol_info_tick.md) - Obtenir les données de tick du symbole (nécessite que le symbole soit d'abord sélectionné)
