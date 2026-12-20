# Obtenir une propriété integer d'un symbole

> **Requête :** récupérer la valeur d'une propriété de type integer d'un symbole.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_integer(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoInteger` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer la valeur d'une seule propriété de type integer d'un symbole (DIGITS, SPREAD, TRADE_MODE, etc.).
* **Pourquoi en avez-vous besoin.** Obtenir des propriétés integer spécifiques d'un symbole sans récupérer l'ensemble de ses données.
* **Quand l'utiliser.** Utilisez `symbol_params_many()` pour plusieurs propriétés. Utilisez cette méthode pour interroger une seule propriété.

---

## 🎯 Objectif

Utilisez-le pour interroger des propriétés integer spécifiques d'un symbole :

* Obtenir les décimales du symbole (positions décimales)
* Vérifier le spread actuel en points
* Interroger les modes de trading et d'exécution
* Obtenir des horodatages (heure de début, expiration)
* Vérifier les paramètres de volume
* Récupérer les niveaux de stops et de freeze de trading
* Interroger les réglages de rollover du swap
* Surveiller les modes d'ordre et de remplissage

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_integer - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**Message de requête :**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 Entrée

| Paramètre   | Type                              | Description                               |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str` (obligatoire)               | Nom du symbole                            |
| `property`  | `SymbolInfoIntegerProperty` (enum) | Propriété à récupérer (DIGITS, SPREAD, etc.) |
| `deadline`    | `datetime` (optionnel)             | Date limite de l'appel gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération |

---

## ⬆️ Sortie

| Champ   | Type    | Type Python | Description                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | La valeur entière de la propriété  |

**Valeur de retour :** la méthode renvoie un objet `SymbolInfoIntegerData` dont le champ `value` contient la propriété demandée.

---

## 🧱 Enums associés (du proto)

> **Note :** dans le code Python, utilisez le chemin complet de l'enum depuis le module market_info.

### `SymbolInfoIntegerProperty`

Défini dans `mt5-term-api-market-info.proto`.

### État et affichage du symbole

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | Indicateur d'existence du symbole |
| `SYMBOL_SELECT` | 7 | Symbole sélectionné dans MarketWatch |
| `SYMBOL_VISIBLE` | 8 | Symbole visible dans MarketWatch |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | Délai d'abonnement |
| `SYMBOL_CUSTOM` | 3 | Indicateur de symbole personnalisé |
| `SYMBOL_BACKGROUND_COLOR` | 4 | Couleur de fond |
| `SYMBOL_CHART_MODE` | 5 | Mode du graphique |

### Classification

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | Secteur |
| `SYMBOL_INDUSTRY` | 2 | Industrie |

### Temps et précision

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | Heure de la dernière cotation |
| `SYMBOL_TIME_MSC` | 16 | Heure de la dernière cotation en millisecondes |
| `SYMBOL_DIGITS` | 17 | Décimales après la virgule |
| `SYMBOL_START_TIME` | 23 | Heure de début du symbole |
| `SYMBOL_EXPIRATION_TIME` | 24 | Heure d'expiration du symbole |

### Spread et volume

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | Valeur du spread en points |
| `SYMBOL_SPREAD_FLOAT` | 18 | Indicateur de spread flottant |
| `SYMBOL_VOLUME` | 12 | Volume de la dernière transaction |
| `SYMBOL_VOLUMEHIGH` | 13 | Volume maximal du jour |
| `SYMBOL_VOLUMELOW` | 14 | Volume minimal du jour |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | Nombre maximal de requêtes affichées dans le DOM |

### Données de session

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | Nombre de transactions dans la session actuelle |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | Nombre d'ordres d'achat |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | Nombre d'ordres de vente |

### Propriétés de trading

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | Mode de calcul du prix du contrat |
| `SYMBOL_TRADE_MODE` | 22 | Mode de trading autorisé pour le symbole |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Distance minimale des stops |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | Distance de gel des opérations de trading |
| `SYMBOL_TRADE_EXEMODE` | 27 | Mode d'exécution des transactions |

### Modes d'ordre et d'expiration

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | Indicateurs des modes d'expiration autorisés |
| `SYMBOL_FILLING_MODE` | 32 | Indicateurs des modes de remplissage autorisés |
| `SYMBOL_ORDER_MODE` | 33 | Indicateurs des types d'ordres autorisés |
| `SYMBOL_ORDER_GTC_MODE` | 34 | Mode GTC d'expiration des ordres en attente |

### Swap et marge

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Modèle de calcul du swap |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | Jour de la semaine où le swap de 3 jours est appliqué |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | Calcul de la marge couverte à partir de la plus grande jambe |

### Options

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | Type d'option |
| `SYMBOL_OPTION_RIGHT` | 36 | Droit de l'option (Call/Put) |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir les décimales du symbole
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Décimales : {digits_data.value}")

# Vérifier le spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Accéder à la valeur :** l'objet `SymbolInfoIntegerData` renvoyé possède un champ `.value` contenant l'entier.
* **Modes de trading :** les propriétés de mode renvoient des indicateurs entiers - consultez la documentation MT5 pour la signification des indicateurs.
* **Horodatages :** les propriétés TIME et TIME_MSC renvoient des horodatages Unix (secondes ou millisecondes).
* **Unités du spread :** SYMBOL_SPREAD renvoie le spread en points, pas en pips.
* **Indicateurs booléens :** des propriétés comme SYMBOL_EXIST, SYMBOL_SELECT, SYMBOL_VISIBLE renvoient 0 ou 1.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir les décimales du symbole et le spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir les décimales (positions décimales)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Décimales : {result.value}")  # Sortie : Décimales : 5

# Obtenir le spread en points
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # Sortie : Spread: 10 points
```

### 2) Vérifier si le symbole est sélectionné dans MarketWatch

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("Le symbole est dans MarketWatch")
else:
    print("Le symbole n'est PAS dans MarketWatch")
```

### 3) Obtenir le mode de trading

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# Associer aux noms des modes de trading
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"Mode de trading : {mode_name} (valeur : {result.value})")
```

### 4) Obtenir l'horodatage de la dernière cotation

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# Obtenir l'horodatage en secondes
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# Convertir en datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"Heure de la dernière cotation : {quote_time}")

# Ou obtenir l'horodatage en millisecondes
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"Heure de la dernière cotation (précision ms) : {quote_time_msc}")
```

### 5) Vérifier le niveau de stops avant de passer un ordre

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"Niveau minimal de stops : {stops_level} points")
print(f"SL/TP doit être à au moins {stops_level} points du prix actuel")
```

### 6) Obtenir le niveau de freeze

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Niveau de freeze : {freeze_level} points")
    print(f"Les ordres ne peuvent pas être modifiés lorsque le prix est à moins de {freeze_level} points")
else:
    print("Aucun niveau de freeze défini")
```

### 7) Vérifier les types d'ordres autorisés

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE est un champ de bits
order_flags = result.value

# Vérifier des types d'ordres spécifiques (valeurs d'indicateurs à titre d'exemple)
if order_flags & 1:
    print("Ordres de marché autorisés")
if order_flags & 2:
    print("Ordres Limit autorisés")
if order_flags & 4:
    print("Ordres Stop autorisés")
if order_flags & 8:
    print("Ordres Stop Limit autorisés")
```

---

## 📚 Voir aussi

* [symbol_info_double](./symbol_info_double.md) - Obtenir les propriétés double
* [symbol_info_string](./symbol_info_string.md) - Obtenir les propriétés string
* [symbol_params_many](./symbol_params_many.md) - Obtenir tous les paramètres d'un symbole d'un coup
