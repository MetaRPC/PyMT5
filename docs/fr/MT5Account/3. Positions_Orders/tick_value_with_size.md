# Obtenir la valeur de tick et la taille de contrat pour des symboles

> **Requête :** informations de valeur de tick et de taille de contrat pour plusieurs symboles.

**Informations sur l'API :**

* **API de bas niveau :** `MT5Account.tick_value_with_size(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.AccountHelper`
* **Définition Proto :** `TickValueWithSize` (définie dans `mt5-term-api-account-helper.proto`)
* **Enums dans cette méthode :** 0 enum (structure de données simple)

### RPC

* **Service :** `mt5_term_api.AccountHelper`
* **Méthode :** `TickValueWithSize(TickValueWithSizeRequest) -> TickValueWithSizeReply`
* **Client de bas niveau (généré) :** `AccountHelperStub.TickValueWithSize(request, metadata, timeout)`

## 💬 L'essentiel

* **Ce que c'est.** Obtenir les valeurs de tick et les tailles de contrat pour plusieurs symboles en un seul appel.
* **Pourquoi vous en avez besoin.** Calculer la valeur d'une position, les exigences de marge et le profit/perte dans la devise du compte.
* **Quand l'utiliser.** Utilisez-le avant de trader pour comprendre la valeur de tick et la taille de contrat en vue du calcul des risques.

---

## 🎯 Objectif

Utilisez-le pour obtenir des paramètres de trading essentiels :

* Obtenir la valeur de tick (valeur d'un mouvement d'un tick)
* Obtenir la taille de tick (variation de prix minimale)
* Obtenir la taille de contrat (taille du lot)
* Calculer le profit/perte par tick
* Comprendre les exigences de marge
* Interroger plusieurs symboles par lot de façon efficace

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**-> [tick_value_with_size - How it works](../HOW_IT_WORK/3. Position_Orders_Information_HOW/tick_value_with_size_HOW.md)**

---

## Signature de la méthode

```python
async def tick_value_with_size(
    self,
    symbols: list[str],
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> account_helper_pb2.TickValueWithSizeData
```

**Message de requête :**

```protobuf
message TickValueWithSizeRequest {
  repeated string symbol_names = 1;
}
```

**Message de réponse :**

```protobuf
message TickValueWithSizeReply {
  TickValueWithSizeData data = 1;
  Error error = 2;
}

message TickValueWithSizeData {
  repeated TickSizeSymbol symbol_tick_size_infos = 1;
}
```

---

## 🔽 Entrée

| Paramètre     | Type                    | Description                                             |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbols`     | `list[str]` (requis)    | Liste des noms de symboles à interroger                 |
| `deadline`    | `datetime` (optionnel)  | Échéance pour l'appel gRPC (datetime UTC)              |
| `cancellation_event` | `asyncio.Event` (optionnel) | Événement pour annuler l'opération               |

**Utilisation :**

```python
from datetime import datetime, timedelta, timezone

# Interroger plusieurs symboles
symbols = ["EURUSD", "GBPUSD", "USDJPY"]

deadline = datetime.now(timezone.utc) + timedelta(seconds=5)
data = await account.tick_value_with_size(
    symbols=symbols,
    deadline=deadline
)
```

---

## ⬆️ Sortie - `TickValueWithSizeData`

| Champ                    | Type                      | Type Python            | Description                              |
| ------------------------ | ------------------------- | ---------------------- | ---------------------------------------- |
| `symbol_tick_size_infos` | `repeated TickSizeSymbol` | `list[TickSizeSymbol]` | Liste des infos de valeur/taille de tick par symbole |

**Chaque TickSizeSymbol contient :**

| Champ                  | Type     | Type Python | Description                                          |
| ---------------------- | -------- | ----------- | ---------------------------------------------------- |
| `Index`                | `int32`  | `int`       | Index dans l'ensemble de résultats                   |
| `Name`                 | `string` | `str`       | Nom du symbole                                       |
| `TradeTickValue`       | `double` | `float`     | Valeur de tick (à la fois pour le profit et la perte) |
| `TradeTickValueProfit` | `double` | `float`     | Valeur de tick pour le calcul du profit              |
| `TradeTickValueLoss`   | `double` | `float`     | Valeur de tick pour le calcul de la perte            |
| `TradeTickSize`        | `double` | `float`     | Variation de prix minimale (taille de tick)          |
| `TradeContractSize`    | `double` | `float`     | Taille de contrat (taille du lot, par ex. 100000 pour EURUSD) |

---

## 🧩 Notes et conseils

* **Requête par lot :** interrogez plusieurs symboles en un seul appel pour plus d'efficacité.
* **Valeur de tick :** la valeur, dans la devise du compte, d'un mouvement d'un tick.
* **Taille de contrat :** la taille d'un lot standard (par ex. 100000 unités pour EURUSD).
* **Calcul du profit/perte :** utilisez la valeur de tick et la taille de tick pour calculer le P/L par pip/tick.
* **Reconnexion automatique :** protection intégrée contre les erreurs gRPC transitoires.
* **Connexion requise :** appelez d'abord `connect_by_host_port()` ou `connect_by_server_name()`.
* **Sûreté vis-à-vis des threads :** peut être appelée de façon concurrente en toute sécurité depuis plusieurs tâches asyncio.

---

## 🔗 Exemples d'utilisation

### 1) Obtenir les valeurs de tick pour plusieurs symboles

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account

async def main():
    account = MT5Account(
        user=12345678,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]
        deadline = datetime.now(timezone.utc) + timedelta(seconds=5)

        data = await account.tick_value_with_size(
            symbols=symbols,
            deadline=deadline
        )

        for info in data.symbol_tick_size_infos:
            print(f"\n{info.Name}:")
            print(f"  Valeur de tick : ${info.TradeTickValue:.2f}")
            print(f"  Taille de tick : {info.TradeTickSize}")
            print(f"  Taille de contrat : {info.TradeContractSize:.0f}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 2) Calculer le profit par pip

```python
async def calculate_profit_per_pip(
    account: MT5Account,
    symbol: str,
    lots: float
) -> float:
    """Calculer le profit par pip pour un symbole et un volume donnés"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbole {symbol} introuvable")

    info = data.symbol_tick_size_infos[0]

    # Calculer le profit par pip (en supposant 10 ticks par pip pour la plupart des paires)
    profit_per_pip = info.TradeTickValue * 10 * lots

    print(f"{symbol}:")
    print(f"  Volume : {lots} lots")
    print(f"  Profit par pip : ${profit_per_pip:.2f}")

    return profit_per_pip

# Utilisation :
profit_per_pip = await calculate_profit_per_pip(account, "EURUSD", 1.0)
```

### 3) Calculer l'exigence de marge

```python
async def calculate_margin(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float,
    leverage: int
) -> float:
    """Calculer l'exigence de marge pour une position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbole {symbol} introuvable")

    info = data.symbol_tick_size_infos[0]

    # Marge = (Taille de contrat * Lots * Prix) / Levier
    contract_value = info.TradeContractSize * lots * price
    margin = contract_value / leverage

    print(f"Calcul de la marge pour {symbol}:")
    print(f"  Volume : {lots} lots")
    print(f"  Prix : {price}")
    print(f"  Levier : 1:{leverage}")
    print(f"  Taille de contrat : {info.TradeContractSize:.0f}")
    print(f"  Marge requise : ${margin:.2f}")

    return margin

# Utilisation :
margin = await calculate_margin(account, "EURUSD", 1.0, 1.10000, 100)
```

### 4) Obtenir les infos de tick pour toutes les paires majeures

```python
async def get_major_pairs_info(account: MT5Account):
    """Obtenir les infos de valeur de tick pour les principales paires de devises"""
    major_pairs = [
        "EURUSD", "GBPUSD", "USDJPY", "USDCHF",
        "AUDUSD", "USDCAD", "NZDUSD"
    ]

    data = await account.tick_value_with_size(symbols=major_pairs)

    print("\nInformations de tick des paires majeures :")
    print(f"{'Symbole':<10} {'Valeur de tick':<12} {'Taille de tick':<12} {'Taille de contrat':<15}")
    print("-" * 60)

    for info in data.symbol_tick_size_infos:
        print(f"{info.Name:<10} ${info.TradeTickValue:<11.2f} "
              f"{info.TradeTickSize:<12} {info.TradeContractSize:<15.0f}")

    return data

# Utilisation :
await get_major_pairs_info(account)
```

### 5) Calculer la valeur d'une position

```python
async def calculate_position_value(
    account: MT5Account,
    symbol: str,
    lots: float,
    price: float
) -> dict:
    """Calculer la valeur totale d'une position"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbole {symbol} introuvable")

    info = data.symbol_tick_size_infos[0]

    # Valeur de la position = Taille de contrat * Lots * Prix
    position_value = info.TradeContractSize * lots * price

    result = {
        "symbol": symbol,
        "lots": lots,
        "price": price,
        "contract_size": info.TradeContractSize,
        "position_value": position_value,
        "tick_value": info.TradeTickValue,
        "tick_size": info.TradeTickSize
    }

    print(f"\nCalcul de la valeur de la position :")
    print(f"  Symbole : {symbol}")
    print(f"  Volume : {lots} lots")
    print(f"  Prix : {price}")
    print(f"  Taille de contrat : {info.TradeContractSize:.0f}")
    print(f"  Valeur de la position : ${position_value:,.2f}")

    return result

# Utilisation :
value = await calculate_position_value(account, "EURUSD", 1.0, 1.10000)
```

### 6) Comparer les valeurs de tick entre symboles

```python
async def compare_tick_values(account: MT5Account, symbols: list[str]):
    """Comparer les valeurs de tick entre plusieurs symboles"""
    data = await account.tick_value_with_size(symbols=symbols)

    # Trier par valeur de tick
    sorted_infos = sorted(
        data.symbol_tick_size_infos,
        key=lambda x: x.TradeTickValue,
        reverse=True
    )

    print("\nSymboles triés par valeur de tick :")
    for i, info in enumerate(sorted_infos, 1):
        print(f"{i}. {info.Name}: ${info.TradeTickValue:.2f} par tick")

    return sorted_infos

# Utilisation :
symbols = ["EURUSD", "GBPUSD", "USDJPY", "GOLD", "OIL"]
await compare_tick_values(account, symbols)
```

### 7) Calculer la distance du stop loss

```python
async def calculate_sl_distance(
    account: MT5Account,
    symbol: str,
    lots: float,
    max_loss: float
) -> float:
    """Calculer la distance de SL maximale pour une perte maximale donnée"""
    data = await account.tick_value_with_size(symbols=[symbol])

    if not data.symbol_tick_size_infos:
        raise ValueError(f"Symbole {symbol} introuvable")

    info = data.symbol_tick_size_infos[0]

    # Calculer les pips autorisés
    profit_per_pip = info.TradeTickValue * 10 * lots
    max_pips = max_loss / profit_per_pip if profit_per_pip > 0 else 0

    print(f"\nCalcul du Stop Loss pour {symbol}:")
    print(f"  Volume : {lots} lots")
    print(f"  Perte max : ${max_loss:.2f}")
    print(f"  Profit par pip : ${profit_per_pip:.2f}")
    print(f"  Distance de SL max : {max_pips:.1f} pips")

    return max_pips

# Utilisation :
max_pips = await calculate_sl_distance(account, "EURUSD", 1.0, 100.0)
```

### 8) Valider l'existence des symboles

```python
async def validate_symbols(
    account: MT5Account,
    symbols: list[str]
) -> dict:
    """Vérifier quels symboles sont valides et disponibles"""
    data = await account.tick_value_with_size(symbols=symbols)

    returned_symbols = {info.Name for info in data.symbol_tick_size_infos}
    requested_symbols = set(symbols)

    valid = list(returned_symbols)
    invalid = list(requested_symbols - returned_symbols)

    result = {
        "valid": valid,
        "invalid": invalid,
        "valid_count": len(valid),
        "invalid_count": len(invalid)
    }

    print(f"\nValidation des symboles :")
    print(f"  Symboles valides : {valid}")
    if invalid:
        print(f"  Symboles invalides : {invalid}")

    return result

# Utilisation :
symbols = ["EURUSD", "INVALID_SYMBOL", "GBPUSD"]
validation = await validate_symbols(account, symbols)
```

---

## Patterns courants

### Obtenir la valeur de tick pour un seul symbole

```python
async def get_symbol_tick_value(account: MT5Account, symbol: str) -> float:
    """Obtenir la valeur de tick pour un seul symbole"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if data.symbol_tick_size_infos:
        return data.symbol_tick_size_infos[0].TradeTickValue
    return 0.0
```

### Calculer le risque par position

```python
async def calculate_risk(
    account: MT5Account,
    symbol: str,
    lots: float,
    sl_pips: float
) -> float:
    """Calculer le montant du risque pour une position avec SL"""
    data = await account.tick_value_with_size(symbols=[symbol])
    if not data.symbol_tick_size_infos:
        return 0.0

    info = data.symbol_tick_size_infos[0]
    profit_per_pip = info.TradeTickValue * 10 * lots
    risk = profit_per_pip * sl_pips

    return risk
```

---

## 📚 Voir aussi

* [opened_orders](./opened_orders.md) - Obtenir les positions actuellement ouvertes
* [positions_total](./positions_total.md) - Obtenir le nombre de positions ouvertes
