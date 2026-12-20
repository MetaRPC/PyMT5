# Obtenir le nom d'un symbole par index

> **Requête :** récupérer le nom d'un symbole par sa position dans l'index.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_name(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolName` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolName(SymbolNameRequest) -> SymbolNameReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolName(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer le nom d'un symbole par sa position numérique dans la liste des symboles.
* **Pourquoi en avez-vous besoin.** Énumérer les symboles de manière séquentielle, parcourir les symboles disponibles par programmation.
* **Quand l'utiliser.** Utilisez-le avec `symbols_total()` pour parcourir tous les symboles ou ceux du Market Watch.

---

## 🎯 Objectif

Utilisez-le pour énumérer les symboles :

* Parcourir tous les symboles disponibles
* Obtenir les symboles du Market Watch par position
* Construire des listes de symboles par programmation
* Implémenter une interface de sélection de symboles
* Découvrir les instruments de trading disponibles
* Associer les positions d'index aux noms de symboles

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_name - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_name(
    self,
    index: int,
    selected: bool,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolNameData
```

**Message de requête :**

```protobuf
message SymbolNameRequest {
  uint32 index = 1;
  bool selected = 2;
}
```

**Message de réponse :**

```protobuf
message SymbolNameReply {
  oneof response {
    SymbolNameData data = 1;
    Error error = 2;
  }
}

message SymbolNameData {
  string name = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `index`       | `int` (obligatoire)     | Index du symbole (basé sur zéro, commence à 0)          |
| `selected`    | `bool` (obligatoire)    | True = Market Watch uniquement, False = tous les symboles disponibles |
| `deadline`    | `datetime` (optionnel)  | Date limite de l'appel gRPC (datetime UTC)             |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

---

## ⬆️ Sortie

| Champ  | Type     | Type Python | Description                        |
| ------ | -------- | ----------- | ---------------------------------- |
| `name` | `string` | `str`       | Nom du symbole à l'index spécifié  |

**Valeur de retour :** la méthode renvoie un objet `SymbolNameData` dont le champ `name` contient le nom du symbole.

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Accéder à la valeur :** l'objet renvoyé possède un champ `.name` contenant la chaîne du nom du symbole.
* **Plage d'index :** les index valides vont de 0 à `symbols_total() - 1`. Des index hors plage provoqueront une erreur.
* **Sélectionnés vs tous :** utilisez `selected=True` pour les symboles du Market Watch, `selected=False` pour tous les symboles du broker.
* **Dépendance à l'ordre :** l'ordre des symboles peut changer entre les appels si le Market Watch est modifié.
* **Indexation basée sur zéro :** le premier symbole est à l'index 0, pas 1.
* **Combiner avec symbols_total :** appelez toujours `symbols_total()` d'abord pour obtenir la plage d'index valide.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir tous les symboles du Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_market_watch_symbols(account) -> list[str]:
    """Obtient la liste de tous les symboles du Market Watch"""

    # Obtenir le nombre total de symboles du Market Watch
    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    print(f"{total} symboles trouvés dans le Market Watch")

    # Parcourir et collecter tous les noms de symboles
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbols.append(symbol_data.name)

    return symbols

# Utilisation
mw_symbols = await get_all_market_watch_symbols(account)
print(f"Symboles du Market Watch : {mw_symbols}")
```

### 2) Obtenir tous les symboles disponibles du broker

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_all_broker_symbols(account) -> list[str]:
    """Obtient la liste de TOUS les symboles disponibles du broker"""

    # Obtenir le nombre total de tous les symboles
    count_data = await account.symbols_total(selected_only=False)
    total = count_data.total

    print(f"{total} symboles au total trouvés chez le broker")

    # Parcourir et collecter tous les noms de symboles
    symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=False)
        symbols.append(symbol_data.name)

    return symbols

# Utilisation
all_symbols = await get_all_broker_symbols(account)
print(f"Total de symboles disponibles : {len(all_symbols)}")
```

### 3) Afficher les 10 premiers symboles du Market Watch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def print_first_symbols(account, count: int = 10):
    """Affiche les N premiers symboles du Market Watch"""

    print(f"Les {count} premiers symboles du Market Watch :")
    print("=" * 40)

    for i in range(count):
        try:
            symbol_data = await account.symbol_name(index=i, selected=True)
            print(f"{i+1:3d}. {symbol_data.name}")
        except Exception as e:
            print(f"[ERROR] Index {i} : {e}")
            break

# Utilisation
await print_first_symbols(account, count=10)
```

### 4) Trouver des symboles correspondant à un motif

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def find_symbols_by_pattern(account, pattern: str, selected_only: bool = True) -> list[str]:
    """Trouve les symboles correspondant à un motif de texte"""

    # Obtenir le nombre total
    count_data = await account.symbols_total(selected_only=selected_only)
    total = count_data.total

    # Rechercher les symboles correspondants
    matching_symbols = []
    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=selected_only)

        if pattern.upper() in symbol_data.name.upper():
            matching_symbols.append(symbol_data.name)

    return matching_symbols

# Utilisation
usd_symbols = await find_symbols_by_pattern(account, "USD")
print(f"{len(usd_symbols)} symboles contenant 'USD' trouvés : {usd_symbols}")
```

### 5) Comparer le Market Watch et tous les symboles disponibles

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_lists(account):
    """Compare les symboles du Market Watch avec tous les symboles disponibles"""

    # Obtenir les symboles du Market Watch
    mw_count = await account.symbols_total(selected_only=True)
    mw_total = mw_count.total

    # Obtenir tous les symboles du broker
    all_count = await account.symbols_total(selected_only=False)
    all_total = all_count.total

    print(f"Statistiques des symboles :")
    print(f"  Market Watch : {mw_total} symboles")
    print(f"  Disponibles chez le broker : {all_total} symboles")
    print(f"  Hors du Market Watch : {all_total - mw_total} symboles")

# Utilisation
await compare_symbol_lists(account)
```

### 6) Obtenir des symboles avec gestion des erreurs

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def get_symbols_safe(account, selected_only: bool = True) -> list[str]:
    """Obtient les symboles avec une gestion des erreurs robuste"""

    symbols = []

    try:
        # Obtenir le nombre total
        count_data = await account.symbols_total(selected_only=selected_only)
        total = count_data.total

        # Parcourir avec gestion des erreurs
        for i in range(total):
            try:
                symbol_data = await account.symbol_name(index=i, selected=selected_only)
                symbols.append(symbol_data.name)
            except Exception as e:
                print(f"Erreur lors de l'obtention du symbole à l'index {i} : {e}")
                # Continuer avec le symbole suivant
                continue

        print(f"{len(symbols)} symboles récupérés avec succès sur {total}")

    except Exception as e:
        print(f"Erreur lors de l'obtention du nombre de symboles : {e}")

    return symbols

# Utilisation
symbols = await get_symbols_safe(account, selected_only=True)
```

### 7) Obtenir le nom du symbole avec un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Définir la date limite
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    symbol_data = await account.symbol_name(
        index=0,
        selected=True,
        deadline=deadline
    )
    print(f"Premier symbole : {symbol_data.name}")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

### 8) Construire un dictionnaire de symboles avec métadonnées

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def build_symbol_dict(account) -> dict:
    """Construit un dictionnaire associant les index aux informations des symboles"""

    count_data = await account.symbols_total(selected_only=True)
    total = count_data.total

    symbol_dict = {}

    for i in range(total):
        symbol_data = await account.symbol_name(index=i, selected=True)
        symbol_name = symbol_data.name

        # Obtenir des informations supplémentaires
        digits_data = await account.symbol_info_integer(
            symbol=symbol_name,
            property=market_info_pb2.SYMBOL_DIGITS
        )

        symbol_dict[i] = {
            'name': symbol_name,
            'index': i,
            'digits': digits_data.value
        }

    return symbol_dict

# Utilisation
symbols_info = await build_symbol_dict(account)
for idx, info in symbols_info.items():
    print(f"{idx} : {info['name']} (digits={info['digits']})")
```

---

## 📚 Voir aussi

* [symbols_total](./symbols_total.md) - Obtenir le nombre total de symboles (à utiliser avant d'appeler symbol_name)
* [symbol_exist](./symbol_exist.md) - Vérifier si un symbole spécifique existe
* [symbol_select](./symbol_select.md) - Ajouter/retirer des symboles du Market Watch
