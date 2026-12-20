# Obtenir le nombre total de symboles

> **Requête :** nombre total de symboles disponibles sur la plateforme de trading.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbols_total(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolsTotal` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolsTotal(SymbolsTotalRequest) -> SymbolsTotalReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolsTotal(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir le nombre total de symboles disponibles sur la plateforme.
* **Pourquoi en avez-vous besoin.** Vérifier combien de symboles sont disponibles, soit tous les symboles, soit uniquement ceux du Market Watch.
* **Quand l'utiliser.** Pour obtenir rapidement le nombre de symboles. Pour parcourir les symboles, préférez `symbol_params_many()` (un seul appel) à plusieurs appels `symbol_name()`.

---

## 🎯 Objectif

Utilisez-le pour obtenir le nombre de symboles :

* Vérifier le nombre total de symboles sur la plateforme
* Compter les symboles du Market Watch
* Valider la disponibilité des symboles
* Vérification rapide avant de parcourir les symboles
* Surveiller les changements de la liste des symboles

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbols_total - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**

---

## Signature de la méthode

```python
async def symbols_total(
    self,
    selected_only: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolsTotalData
```

**Message de requête :**

```protobuf
message SymbolsTotalRequest {
  bool mode = 1;
}
```

**Message de réponse :**

```protobuf
message SymbolsTotalReply {
  oneof response {
    SymbolsTotalData data = 1;
    Error error = 2;
  }
}

message SymbolsTotalData {
  int32 total = 1;
}
```

**Correspondance des paramètres :**
- Le paramètre Python `selected_only` correspond au champ protobuf `mode`

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `selected_only` | `bool` (obligatoire)  | True = compter uniquement les symboles du Market Watch, False = tout compter |
| `deadline`    | `datetime` (optionnel)  | Date limite de l'appel gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

**Utilisation :**

```python
from datetime import datetime, timedelta

# Compter tous les symboles
data = await account.symbols_total(selected_only=False)

# Compter uniquement les symboles du Market Watch
data = await account.symbols_total(selected_only=True)
```

---

## ⬆️ Sortie - `SymbolsTotalData`

| Champ   | Type    | Type Python | Description                                      |
| ------- | ------- | ----------- | ------------------------------------------------ |
| `total` | `int32` | `int`       | Nombre total de symboles                         |

**Valeur de retour :** la méthode renvoie un objet `SymbolsTotalData` avec le champ `total`.

---

## 🧱 Enums associés (du proto)

Aucun enum utilisé par cette méthode.

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires.
* **Market Watch vs tous :** `selected_only=True` compte uniquement les symboles visibles dans le Market Watch ; `False` compte tous les symboles disponibles.
* **Connexion requise :** appelez d'abord `connect_by_host_port()` ou `connect_by_server_name()`.
* **Sécurité des threads :** peut être appelé simultanément depuis plusieurs tâches asyncio en toute sécurité.
* **Performance :** c'est un appel léger - utilisez-le librement pour valider avant les opérations.
* **Type de retour :** la méthode renvoie un objet protobuf `SymbolsTotalData` (le type Python correspond aux types des champs).

---

## 🔗 Exemples d'utilisation

### 1) Obtenir le nombre total de symboles

```python
import asyncio
from datetime import datetime, timedelta
from MetaRpcMT5.mt5_account import MT5Account

async def main():
    account = MT5Account(
        account_number=12345678,
        password="your_password",
        host="your-server.com:443"
    )

    await account.connect_by_server_name("MetaQuotes-Demo")

    try:
        # Compter tous les symboles
        data_all = await account.symbols_total(selected_only=False)
        print(f"Total de symboles disponibles : {data_all.total}")

        # Compter les symboles du Market Watch
        data_mw = await account.symbols_total(selected_only=True)
        print(f"Symboles du Market Watch : {data_mw.total}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Comparer le Market Watch et tous les symboles

```python
async def compare_symbol_counts(account: MT5Account):
    """Compare le Market Watch et tous les symboles disponibles"""
    # Obtenir les nombres
    all_symbols = await account.symbols_total(selected_only=False)
    mw_symbols = await account.symbols_total(selected_only=True)

    print(f"\nStatistiques des symboles :")
    print(f"  Tous disponibles : {all_symbols.total}")
    print(f"  Market Watch : {mw_symbols.total}")
    print(f"  Hors du Market Watch : {all_symbols.total - mw_symbols.total}")

    return {
        "all": all_symbols.total,
        "market_watch": mw_symbols.total,
        "hidden": all_symbols.total - mw_symbols.total
    }

# Utilisation :
stats = await compare_symbol_counts(account)
```

### 3) Vérifier si des symboles sont disponibles

```python
async def has_symbols(account: MT5Account) -> bool:
    """Vérifie si des symboles sont disponibles"""
    data = await account.symbols_total(selected_only=False)

    if data.total > 0:
        print(f"[OK] {data.total} symboles disponibles")
        return True
    else:
        print("[WARNING] Aucun symbole disponible")
        return False

# Utilisation :
if await has_symbols(account):
    print("Prêt à trader")
```

### 4) Surveiller les changements du nombre de symboles

```python
async def monitor_symbol_count(account: MT5Account, interval: float = 60.0):
    """Surveille les changements du nombre de symboles"""
    previous_count = None

    while True:
        try:
            data = await account.symbols_total(selected_only=True)
            count = data.total

            if previous_count is not None and count != previous_count:
                if count > previous_count:
                    print(f"[+] Symbole ajouté au Market Watch : {count} au total")
                else:
                    print(f"[-] Symbole retiré du Market Watch : {count} au total")
            else:
                print(f"[{datetime.now().strftime('%H:%M:%S')}] Market Watch : {count} symboles")

            previous_count = count

        except Exception as e:
            print(f"[ERROR] {e}")

        await asyncio.sleep(interval)

# Utilisation :
# await monitor_symbol_count(account, interval=60.0)
```

### 5) Valider avant de parcourir

```python
async def iterate_symbols_safe(account: MT5Account):
    """Parcourt les symboles en toute sécurité avec validation"""
    # Vérifier d'abord le nombre
    data = await account.symbols_total(selected_only=True)

    if data.total == 0:
        print("[WARNING] Aucun symbole dans le Market Watch")
        return []

    print(f"[OK] {data.total} symboles trouvés")

    # Il est maintenant possible de parcourir en toute sécurité
    symbols = []
    for i in range(data.total):
        symbol_name = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_name.name)

    return symbols

# Utilisation :
symbols = await iterate_symbols_safe(account)
print(f"Symboles : {symbols}")
```

### 6) Calculer l'utilisation du Market Watch

```python
async def calculate_mw_usage(account: MT5Account) -> dict:
    """Calcule les statistiques d'utilisation du Market Watch"""
    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    total = all_data.total
    used = mw_data.total
    usage_pct = (used / total * 100) if total > 0 else 0

    result = {
        "total_available": total,
        "in_market_watch": used,
        "usage_percent": usage_pct
    }

    print(f"\nUtilisation du Market Watch :")
    print(f"  {used} symboles utilisés sur {total} ({usage_pct:.1f}%)")

    return result

# Utilisation :
usage = await calculate_mw_usage(account)
```

### 7) Attendre le chargement des symboles

```python
async def wait_for_symbols(
    account: MT5Account,
    min_symbols: int = 1,
    timeout_seconds: int = 30,
    check_interval: float = 1.0
):
    """Attend que le nombre minimal de symboles soit disponible"""
    import time
    start_time = time.time()

    print(f"En attente d'au moins {min_symbols} symbole(s)...")

    while True:
        # Vérifier le timeout
        elapsed = time.time() - start_time
        if elapsed > timeout_seconds:
            raise TimeoutError(f"Timeout : symboles non chargés après {timeout_seconds}s")

        # Vérifier le nombre de symboles
        data = await account.symbols_total(selected_only=False)
        count = data.total

        if count >= min_symbols:
            print(f"[OK] {count} symboles chargés")
            return count

        print(f"[INFO] En attente... ({count} symboles)")
        await asyncio.sleep(check_interval)

# Utilisation :
try:
    count = await wait_for_symbols(account, min_symbols=10)
except TimeoutError as e:
    print(f"[ERROR] {e}")
```

### 8) Journaliser les statistiques des symboles

```python
import logging

async def log_symbol_statistics(account: MT5Account):
    """Journalise des statistiques complètes des symboles"""
    logging.basicConfig(level=logging.INFO)

    all_data = await account.symbols_total(selected_only=False)
    mw_data = await account.symbols_total(selected_only=True)

    logging.info("=" * 60)
    logging.info("STATISTIQUES DES SYMBOLES")
    logging.info("=" * 60)
    logging.info(f"Total de symboles disponibles : {all_data.total}")
    logging.info(f"Symboles du Market Watch : {mw_data.total}")
    logging.info(f"Symboles masqués : {all_data.total - mw_data.total}")
    logging.info("=" * 60)

# Utilisation :
await log_symbol_statistics(account)
```

---

## Modèles courants

### Vérification rapide du nombre

```python
async def get_mw_symbol_count(account: MT5Account) -> int:
    """Obtient le nombre de symboles du Market Watch"""
    data = await account.symbols_total(selected_only=True)
    return data.total
```

### Vérifier que les symboles sont chargés

```python
async def symbols_loaded(account: MT5Account) -> bool:
    """Vérifie si les symboles sont chargés"""
    data = await account.symbols_total(selected_only=False)
    return data.total > 0
```

---

## 📚 Voir aussi

* [symbol_params_many](./symbol_params_many.md) - Obtenir les paramètres complets de tous les symboles (RECOMMANDÉ pour le parcours)
* [symbol_name](./symbol_name.md) - Obtenir le nom d'un symbole par index
* [symbol_exist](./symbol_exist.md) - Vérifier si un symbole spécifique existe
* [symbol_select](./symbol_select.md) - Ajouter/retirer un symbole du Market Watch
