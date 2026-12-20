# Obtenir une propriété string d'un symbole

> **Requête :** récupérer la valeur d'une propriété de type string d'un symbole.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_string(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoString` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer la valeur d'une seule propriété de type string d'un symbole (DESCRIPTION, CURRENCY_BASE, PATH, etc.).
* **Pourquoi en avez-vous besoin.** Obtenir des propriétés textuelles spécifiques d'un symbole comme les codes de devise, les descriptions et les métadonnées.
* **Quand l'utiliser.** Utilisez `symbol_params_many()` pour plusieurs propriétés. Utilisez cette méthode pour interroger une seule propriété.

---

## 🎯 Objectif

Utilisez-le pour interroger des propriétés string spécifiques d'un symbole :

* Obtenir la description du symbole et ses noms d'affichage
* Récupérer les codes de devise (base, profit, marge)
* Vérifier le chemin et la catégorisation du symbole
* Obtenir les informations sur la place boursière et l'ISIN
* Interroger la formule et les métadonnées du symbole
* Vérifier les informations sur la banque et le pays

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_string - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**Message de requête :**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 Entrée

| Paramètre   | Type                             | Description                                    |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str` (obligatoire)              | Nom du symbole                                 |
| `property`  | `SymbolInfoStringProperty` (enum) | Propriété à récupérer (DESCRIPTION, PATH, etc.) |
| `deadline`    | `datetime` (optionnel)             | Date limite de l'appel gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération |

---

## ⬆️ Sortie

| Champ   | Type     | Type Python | Description                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | La valeur string de la propriété   |

**Valeur de retour :** la méthode renvoie un objet `SymbolInfoStringData` dont le champ `value` contient la propriété demandée.

---

## 🧱 Enums associés (du proto)

> **Note :** dans le code Python, utilisez le chemin complet de l'enum depuis le module market_info.

### `SymbolInfoStringProperty`

Défini dans `mt5-term-api-market-info.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | Base du symbole |
| `SYMBOL_CATEGORY` | 1 | Catégorie du symbole |
| `SYMBOL_COUNTRY` | 2 | Pays du symbole |
| `SYMBOL_SECTOR_NAME` | 3 | Nom du secteur |
| `SYMBOL_INDUSTRY_NAME` | 4 | Nom de l'industrie |
| `SYMBOL_CURRENCY_BASE` | 5 | Devise de base |
| `SYMBOL_CURRENCY_PROFIT` | 6 | Devise de profit |
| `SYMBOL_CURRENCY_MARGIN` | 7 | Devise de marge |
| `SYMBOL_BANK` | 8 | Banque fournisseuse |
| `SYMBOL_DESCRIPTION` | 9 | Description du symbole |
| `SYMBOL_EXCHANGE` | 10 | Nom de la place boursière |
| `SYMBOL_FORMULA` | 11 | Formule pour les symboles personnalisés |
| `SYMBOL_ISIN` | 12 | Code ISIN |
| `SYMBOL_PAGE` | 13 | URL de la page web |
| `SYMBOL_PATH` | 14 | Chemin du symbole dans l'arborescence des symboles |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir la description du symbole
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"Description : {desc.value}")

# Obtenir la paire de devises
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"Paire : {base.value}/{profit.value}")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Accéder à la valeur :** l'objet `SymbolInfoStringData` renvoyé possède un champ `.value` contenant la chaîne.
* **Propriétés de devise :** CURRENCY_BASE, CURRENCY_PROFIT et CURRENCY_MARGIN sont essentielles pour les calculs de marge et de profit.
* **Format du chemin :** SYMBOL_PATH utilise des barres obliques inverses comme séparateurs (par exemple, "Forex\\Majors\\EURUSD").
* **Valeurs vides :** certaines propriétés peuvent renvoyer des chaînes vides si elles ne sont pas définies par le broker.
* **Codes ISIN :** disponibles uniquement pour les titres comme les actions et les obligations.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir la description du symbole

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir la description du symbole
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"Description : {result.value}")  # Sortie : Description : Euro vs US Dollar
```

### 2) Obtenir le triplet de devises (base, profit, marge)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir les trois codes de devise
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"Devises de XAUUSD :")
print(f"  Base : {base.value}")      # XAU (Or)
print(f"  Profit : {profit.value}")  # USD
print(f"  Marge : {margin.value}")  # USD
```

### 3) Obtenir le chemin du symbole et analyser la hiérarchie

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# Analyser la hiérarchie du chemin
path = result.value
folders = path.split("\\")

print(f"Chemin du symbole : {path}")
print(f"Hiérarchie : {' > '.join(folders)}")
# Sortie : Hiérarchie : Forex > Majors > EURUSD
```

### 4) Obtenir le code ISIN d'une action

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"ISIN d'AAPL : {result.value}")
else:
    print("ISIN non disponible")
```

### 5) Obtenir le nom de la place boursière

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"Place boursière : {result.value}")
```

### 6) Afficher les métadonnées du symbole

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """Affiche l'ensemble des métadonnées de type string d'un symbole"""

    # Obtenir la description
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # Obtenir le chemin
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # Obtenir les devises
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"Métadonnées du symbole : {symbol}")
    print(f"  Description : {desc.value}")
    print(f"  Chemin : {path.value}")
    print(f"  Devise de base : {base_curr.value}")
    print(f"  Devise de profit : {profit_curr.value}")

# Utilisation
await display_symbol_metadata(account, "EURUSD")
```

### 7) Obtenir un symbole avec un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"Description : {result.value}")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

---

## 📚 Voir aussi

* [symbol_info_double](./symbol_info_double.md) - Obtenir les propriétés double
* [symbol_info_integer](./symbol_info_integer.md) - Obtenir les propriétés integer
* [symbol_params_many](./symbol_params_many.md) - Obtenir tous les paramètres d'un symbole d'un coup
