# Obtenir une propriété double d'un symbole

> **Requête :** récupérer la valeur d'une propriété de type double d'un symbole.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_double(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoDouble` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer la valeur d'une seule propriété de type double d'un symbole (BID, ASK, VOLUME, etc.).
* **Pourquoi en avez-vous besoin.** Obtenir des propriétés numériques spécifiques d'un symbole sans récupérer l'ensemble de ses données.
* **Quand l'utiliser.** Utilisez `symbol_params_many()` pour plusieurs propriétés. Utilisez cette méthode pour interroger une seule propriété.

---

## 🎯 Objectif

Utilisez-le pour interroger des propriétés double spécifiques d'un symbole :

* Obtenir les prix BID/ASK actuels
* Vérifier les volumes de trading
* Récupérer les exigences de marge
* Obtenir les taux de swap
* Interroger les valeurs de tick et les tailles de contrat
* Surveiller les prix et limites de session

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_double - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**Message de requête :**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 Entrée

| Paramètre   | Type                            | Description                          |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str` (obligatoire)             | Nom du symbole                       |
| `property`  | `SymbolInfoDoubleProperty` (enum) | Propriété à récupérer (BID, ASK, etc.) |
| `deadline`    | `datetime` (optionnel)   | Date limite de l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

---

## ⬆️ Sortie - `SymbolInfoDoubleData`

| Champ   | Type     | Type Python | Description                          |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | La valeur de la propriété demandée   |

**Valeur de retour :** la méthode renvoie un objet `SymbolInfoDoubleData`. Accédez à la valeur numérique via l'attribut `.value`.

## 🧱 Enums associés (du proto)

> **Note :** dans le code Python, utilisez le chemin complet de l'enum depuis le module market_info.

### `SymbolInfoDoubleProperty`

Défini dans `mt5-term-api-market-info.proto`.

### Propriétés de prix

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | Prix Bid actuel |
| `SYMBOL_BIDHIGH` | 1 | Bid maximal du jour |
| `SYMBOL_BIDLOW` | 2 | Bid minimal du jour |
| `SYMBOL_ASK` | 3 | Prix Ask actuel |
| `SYMBOL_ASKHIGH` | 4 | Ask maximal du jour |
| `SYMBOL_ASKLOW` | 5 | Ask minimal du jour |
| `SYMBOL_LAST` | 6 | Prix de la dernière transaction |
| `SYMBOL_LASTHIGH` | 7 | Last maximal du jour |
| `SYMBOL_LASTLOW` | 8 | Last minimal du jour |

### Propriétés de volume

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | Volume réel du jour |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | Volume réel maximal du jour |
| `SYMBOL_VOLUMELOW_REAL` | 11 | Volume réel minimal du jour |
| `SYMBOL_VOLUME_MIN` | 22 | Volume minimal pour une transaction |
| `SYMBOL_VOLUME_MAX` | 23 | Volume maximal pour une transaction |
| `SYMBOL_VOLUME_STEP` | 24 | Pas minimal de variation du volume |
| `SYMBOL_VOLUME_LIMIT` | 25 | Volume agrégé maximal autorisé |

### Propriétés de trading

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | Valeur du point du symbole |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | Prix du tick calculé pour une position |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | Prix du tick calculé pour le profit |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | Prix du tick calculé pour la perte |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | Variation minimale du prix |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | Taille du contrat de trading |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | Intérêts courus |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | Valeur nominale |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | Taux de liquidité |

### Taux de swap

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | Valeur du swap long |
| `SYMBOL_SWAP_SHORT` | 27 | Valeur du swap short |
| `SYMBOL_SWAP_SUNDAY` | 28 | Valeur du swap pour dimanche |
| `SYMBOL_SWAP_MONDAY` | 29 | Valeur du swap pour lundi |
| `SYMBOL_SWAP_TUESDAY` | 30 | Valeur du swap pour mardi |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | Valeur du swap pour mercredi |
| `SYMBOL_SWAP_THURSDAY` | 32 | Valeur du swap pour jeudi |
| `SYMBOL_SWAP_FRIDAY` | 33 | Valeur du swap pour vendredi |
| `SYMBOL_SWAP_SATURDAY` | 34 | Valeur du swap pour samedi |

### Exigences de marge

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | Marge initiale |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | Marge de maintenance |
| `SYMBOL_MARGIN_HEDGED` | 48 | Marge couverte (hedged) |

### Propriétés de session

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | Volume total de la session actuelle |
| `SYMBOL_SESSION_TURNOVER` | 38 | Chiffre d'affaires total de la session actuelle |
| `SYMBOL_SESSION_INTEREST` | 39 | Intérêt ouvert total |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | Volume actuel des ordres d'achat |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | Volume actuel des ordres de vente |
| `SYMBOL_SESSION_OPEN` | 42 | Prix d'ouverture de la session actuelle |
| `SYMBOL_SESSION_CLOSE` | 43 | Prix de clôture de la session actuelle |
| `SYMBOL_SESSION_AW` | 44 | Prix moyen pondéré |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | Prix de règlement de la session actuelle |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | Prix minimal de la session actuelle |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | Prix maximal de la session actuelle |

### Analyse des prix et options

| Constant | Value | Description |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | Prix d'exercice de l'option |
| `SYMBOL_PRICE_CHANGE` | 49 | Variation du prix en % |
| `SYMBOL_PRICE_VOLATILITY` | 50 | Volatilité du prix en % |
| `SYMBOL_PRICE_THEORETICAL` | 51 | Prix théorique de l'option |
| `SYMBOL_PRICE_DELTA` | 52 | Delta de l'option/warrant |
| `SYMBOL_PRICE_THETA` | 53 | Theta de l'option/warrant |
| `SYMBOL_PRICE_GAMMA` | 54 | Gamma de l'option/warrant |
| `SYMBOL_PRICE_VEGA` | 55 | Vega de l'option/warrant |
| `SYMBOL_PRICE_RHO` | 56 | Rho de l'option/warrant |
| `SYMBOL_PRICE_OMEGA` | 57 | Omega de l'option/warrant |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | Sensibilité de l'option/warrant |
| `SYMBOL_COUNT` | 59 | Nombre total de propriétés |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Accéder aux constantes de prix
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# Utiliser dans un appel de méthode
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Disponibilité des propriétés :** toutes les propriétés ne sont pas disponibles pour tous les symboles. Consultez la documentation du broker pour les propriétés propres à chaque symbole.
* **Valeurs de tick :** utilisez les propriétés `SYMBOL_TRADE_TICK_VALUE` pour des calculs précis de profit/perte.
* **Limites de volume :** vérifiez toujours `SYMBOL_VOLUME_MIN`, `SYMBOL_VOLUME_MAX` et `SYMBOL_VOLUME_STEP` avant de passer des ordres.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir les prix BID et ASK

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir le prix BID (format court - recommandé)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# Obtenir le prix ASK
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# Calculer le spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) Obtenir les limites de volume pour le trading

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """Obtient les contraintes de volume d'un symbole"""

    # Obtenir le volume minimal
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # Obtenir le volume maximal
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # Obtenir le pas de volume
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"Limites de volume pour {symbol} :")
    print(f"  Min : {min_vol_data.value:.2f} lots")
    print(f"  Max : {max_vol_data.value:.2f} lots")
    print(f"  Pas : {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# Utilisation :
limits = await get_volume_limits(account, "EURUSD")
```

### 3) Obtenir les taux de swap

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """Obtient les taux de swap long et short"""

    # Obtenir le swap long
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # Obtenir le swap short
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"Swap pour {symbol} :")
    print(f"  Long : {long_swap_data.value:.2f}")
    print(f"  Short : {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# Utilisation :
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) Obtenir la taille du tick et la taille du contrat

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """Obtient la taille du tick et du contrat pour des calculs précis"""

    # Obtenir la taille du tick (variation minimale du prix)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # Obtenir la taille du contrat
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Obtenir la valeur du point
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"Spécifications de trading pour {symbol} :")
    print(f"  Taille du tick : {tick_size_data.value}")
    print(f"  Taille du contrat : {contract_size_data.value}")
    print(f"  Valeur du point : {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# Utilisation :
specs = await get_trading_specs(account, "EURUSD")
```

### 5) Vérifier si le prix est dans les limites de la session

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """Vérifie si le prix est dans les limites de la session actuelle"""

    # Obtenir les limites de prix de la session
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] Le prix {price} est dans les limites [{min_price}, {max_price}]")
        return True
    else:
        print(f"[ERROR] Le prix {price} est hors des limites [{min_price}, {max_price}]")
        return False

# Utilisation :
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## Modèles courants

### Valider le volume avant un ordre

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """Valide que le volume respecte les exigences du symbole"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # Vérifier la plage
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Le volume {volume} est hors de la plage [{min_vol}, {max_vol}]")
        return False

    # Vérifier le pas
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Le volume {volume} ne correspond pas au pas {step}")
        return False

    return True
```

### Obtenir le prix actuel du marché

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """Obtient le prix actuel du marché pour un achat ou une vente"""

    if side.upper() == "BUY":
        # Pour les ordres d'achat, utiliser le prix ASK
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # Pour les ordres de vente, utiliser le prix BID
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 Voir aussi

* [symbol_info_integer](./symbol_info_integer.md) - Obtenir les propriétés integer
* [symbol_info_string](./symbol_info_string.md) - Obtenir les propriétés string
* [symbol_params_many](./symbol_params_many.md) - Obtenir tous les paramètres d'un symbole d'un coup
