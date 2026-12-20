# Obtenir les taux de marge d'un symbole

> **Requête :** récupérer les taux de marge pour un symbole et un type d'ordre.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.symbol_info_margin_rate(...)` (défini dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `SymbolInfoMarginRate` (défini dans `mt5-term-api-market-info.proto`)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `SymbolInfoMarginRate(SymbolInfoMarginRateRequest) -> SymbolInfoMarginRateReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.SymbolInfoMarginRate(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Récupérer les taux de marge initial et de maintenance pour un symbole et un type d'ordre spécifiques.
* **Pourquoi en avez-vous besoin.** Calculer les exigences de marge avant de passer des ordres, comprendre les conditions d'effet de levier.
* **Quand l'utiliser.** Avant de trader pour estimer les besoins de marge, en particulier pour différents types d'ordres (BUY/SELL).

---

## 🎯 Objectif

Utilisez-le pour interroger les exigences de marge :

* Calculer la marge requise avant d'ouvrir des positions
* Comprendre les différences de marge entre les ordres BUY et SELL
* Estimer l'impact de l'effet de levier sur la marge
* Vérifier la marge disponible avant de trader
* Comparer les exigences de marge entre symboles
* Planifier la taille des positions en fonction de la marge disponible

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne, avec des exemples, consultez :
**-> [symbol_info_margin_rate - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**

---

## Signature de la méthode

```python
async def symbol_info_margin_rate(
    self,
    symbol: str,
    order_type: market_info_pb2.ENUM_ORDER_TYPE,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoMarginRateData
```

**Message de requête :**

```protobuf
message SymbolInfoMarginRateRequest {
  string symbol = 1;
  ENUM_ORDER_TYPE order_type = 2;
}
```

**Message de réponse :**

```protobuf
message SymbolInfoMarginRateReply {
  oneof response {
    SymbolInfoMarginRateData data = 1;
    Error error = 2;
  }
}

message SymbolInfoMarginRateData {
  double maintenance_margin_rate = 1;
  double initial_margin_rate = 2;
}
```

---

## 🔽 Entrée

| Paramètre    | Type                     | Description                           |
| ------------ | ------------------------ | ------------------------------------- |
| `symbol`     | `str` (obligatoire)      | Nom du symbole                        |
| `order_type` | `ENUM_ORDER_TYPE` (enum) | Type d'ordre (BUY, SELL, etc.)        |
| `deadline`    | `datetime` (optionnel)   | Date limite de l'appel gRPC (datetime UTC) |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération |

---

## ⬆️ Sortie

| Champ                     | Type     | Type Python | Description                     |
| ------------------------- | -------- | ----------- | ------------------------------- |
| `initial_margin_rate`     | `double` | `float`     | Taux de marge initial           |
| `maintenance_margin_rate` | `double` | `float`     | Taux de marge de maintenance    |

**Valeur de retour :** la méthode renvoie un objet `SymbolInfoMarginRateData` avec les champs des taux de marge.

---

## 🧱 Enums associés (du proto)

> **Note :** dans le code Python, utilisez le chemin complet de l'enum depuis le module market_info.

### `ENUM_ORDER_TYPE`

Défini dans `mt5-term-api-market-info.proto`.

| Constant | Value | Description |
|----------|-------|-------------|
| `ORDER_TYPE_BUY` | 0 | Ordre de marché d'achat |
| `ORDER_TYPE_SELL` | 1 | Ordre de marché de vente |
| `ORDER_TYPE_BUY_LIMIT` | 2 | Ordre en attente Buy Limit |
| `ORDER_TYPE_SELL_LIMIT` | 3 | Ordre en attente Sell Limit |
| `ORDER_TYPE_BUY_STOP` | 4 | Ordre en attente Buy Stop |
| `ORDER_TYPE_SELL_STOP` | 5 | Ordre en attente Sell Stop |
| `ORDER_TYPE_BUY_STOP_LIMIT` | 6 | Ordre en attente Buy Stop Limit |
| `ORDER_TYPE_SELL_STOP_LIMIT` | 7 | Ordre en attente Sell Stop Limit |
| `ORDER_TYPE_CLOSE_BY` | 8 | Clôture par un ordre opposé |

**Utilisation en Python :**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir les taux de marge pour les ordres BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)
print(f"Taux de marge initial : {rates.initial_margin_rate}")
print(f"Taux de marge de maintenance : {rates.maintenance_margin_rate}")
```

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Timeout par défaut :** si `deadline` est `None`, la méthode attendra indéfiniment (ou jusqu'au timeout du serveur).
* **Signification des taux de marge :**
  - **Taux de marge initial :** le taux utilisé à l'ouverture d'une position (multiplié par la valeur du contrat)
  - **Taux de marge de maintenance :** le taux utilisé pour maintenir une position ouverte
* **Différences de taux :** les ordres BUY et SELL peuvent avoir des taux de marge différents pour un même symbole.
* **Comptes hedge :** sur les comptes hedge, les taux de marge sont généralement identiques pour BUY et SELL.
* **Comptes netting :** sur les comptes netting, les calculs de marge peuvent varier selon la direction de la position.
* **Calcul :** Marge requise = (Taille du contrat × Volume × Prix) × Taux de marge
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni. 
  Pour un contrôle explicite (par exemple, dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.
  
---

## 🔗 Exemples d'utilisation

### 1) Obtenir les taux de marge pour un ordre BUY

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir les taux de marge pour un ordre BUY
rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Taux de marge de l'ordre BUY :")
print(f"  Initial : {rates.initial_margin_rate}")
print(f"  Maintenance : {rates.maintenance_margin_rate}")
```

### 2) Comparer les taux de marge BUY et SELL

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# Obtenir les taux de marge BUY
buy_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

# Obtenir les taux de marge SELL
sell_rates = await account.symbol_info_margin_rate(
    symbol="XAUUSD",
    order_type=market_info_pb2.ORDER_TYPE_SELL
)

print(f"Taux de marge de XAUUSD :")
print(f"  BUY  - Initial : {buy_rates.initial_margin_rate}, Maintenance : {buy_rates.maintenance_margin_rate}")
print(f"  SELL - Initial : {sell_rates.initial_margin_rate}, Maintenance : {sell_rates.maintenance_margin_rate}")

if buy_rates.initial_margin_rate == sell_rates.initial_margin_rate:
    print("  Mêmes taux de marge pour les deux directions (compte hedge)")
else:
    print("  Taux de marge différents (vérifiez le type de compte)")
```

### 3) Calculer la marge requise avant de trader

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def calculate_required_margin(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> float:
    """Calcule la marge nécessaire pour ouvrir une position"""

    # Obtenir les taux de marge
    rates = await account.symbol_info_margin_rate(
        symbol=symbol,
        order_type=order_type
    )

    # Obtenir la taille du contrat
    contract_size_data = await account.symbol_info_double(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # Obtenir le prix actuel (ASK pour BUY, BID pour SELL)
    if order_type in [market_info_pb2.ORDER_TYPE_BUY, market_info_pb2.ORDER_TYPE_BUY_LIMIT, market_info_pb2.ORDER_TYPE_BUY_STOP]:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_ASK)
    else:
        price_data = await account.symbol_info_double(symbol=symbol, property=market_info_pb2.SYMBOL_BID)

    # Calculer la marge
    contract_value = contract_size_data.value * volume * price_data.value
    required_margin = contract_value * rates.initial_margin_rate

    return required_margin

# Utilisation
margin = await calculate_required_margin(
    account=account,
    symbol="EURUSD",
    volume=1.0,
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Marge requise pour 1.0 lot EURUSD BUY : ${margin:.2f}")
```

### 4) Vérifier si une marge suffisante est disponible

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
import MetaRpcMT5.mt5_term_api_account_information_pb2 as account_info_pb2

async def can_open_position(
    account,
    symbol: str,
    volume: float,
    order_type: int = market_info_pb2.ORDER_TYPE_BUY
) -> bool:
    """Vérifie si le compte dispose d'une marge suffisante pour ouvrir une position"""

    # Calculer la marge requise (à partir de l'exemple précédent)
    required_margin = await calculate_required_margin(account, symbol, volume, order_type)

    # Obtenir la marge libre
    free_margin = await account.account_info_double(
        property_id=account_info_pb2.ACCOUNT_MARGIN_FREE
    )

    # Vérifier si elle est suffisante
    if free_margin >= required_margin:
        print(f"[OK] Marge suffisante :")
        print(f"  Requise : ${required_margin:.2f}")
        print(f"  Disponible : ${free_margin:.2f}")
        return True
    else:
        print(f"[ERROR] Marge insuffisante :")
        print(f"  Requise : ${required_margin:.2f}")
        print(f"  Disponible : ${free_margin:.2f}")
        print(f"  Déficit : ${required_margin - free_margin:.2f}")
        return False

# Utilisation
if await can_open_position(account, "EURUSD", 2.0):
    print("Le compte dispose d'une marge libre suffisante pour ouvrir la position de 2.0 lots (selon cette estimation)")
```

### 5) Obtenir les taux de marge avec un timeout

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

# Définir la date limite
deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    rates = await account.symbol_info_margin_rate(
        symbol="GBPUSD",
        order_type=market_info_pb2.ORDER_TYPE_BUY,
        deadline=deadline
    )
    print(f"Taux de marge obtenus : {rates.initial_margin_rate}")
except Exception as e:
    print(f"Timeout ou erreur : {e}")
```

### 6) Comparer les exigences de marge entre symboles

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def compare_symbol_margins(account, symbols: list[str]):
    """Compare les exigences de marge de plusieurs symboles"""

    print(f"{'Symbole':<10} {'Taux initial':<15} {'Taux de maintenance':<20}")
    print("=" * 45)

    for symbol in symbols:
        try:
            rates = await account.symbol_info_margin_rate(
                symbol=symbol,
                order_type=market_info_pb2.ORDER_TYPE_BUY
            )
            print(f"{symbol:<10} {rates.initial_margin_rate:<15.4f} {rates.maintenance_margin_rate:<20.4f}")
        except Exception as e:
            print(f"{symbol:<10} ERROR: {e}")

# Utilisation
await compare_symbol_margins(account, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])
```

---

## 📚 Voir aussi

* [symbol_info_double](./symbol_info_double.md) - Obtenir les propriétés double du symbole (taille du contrat, prix)
* [order_calc_margin](../5. Trading_Operations/order_calc_margin.md) - Calculer la marge pour des paramètres d'ordre spécifiques
* [account_info_double](../1. Account_Information/account_info_double.md) - Obtenir les informations de marge du compte
