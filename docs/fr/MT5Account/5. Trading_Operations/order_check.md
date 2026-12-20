# Vérifier la validité d'un ordre

> **Requête :** Valider si une requête de trade peut être exécutée dans les conditions actuelles du marché.

**Informations sur l'API :**

* **API Python :** `MT5Account.order_check(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradeFunctions`
* **Définition proto :** `OrderCheck` (définie dans `mt5-term-api-trade-functions.proto`)
* **Enums de cette méthode :** 4 enums avec 23 constantes (4 en entrée)

### RPC

* **Service :** `mt5_term_api.TradeFunctions`
* **Méthode :** `OrderCheck(OrderCheckRequest) -> OrderCheckReply`
* **Client de bas niveau (généré) :** `TradeFunctionsStub.OrderCheck(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Valide les requêtes de trade avant exécution.
* **Pourquoi en avez-vous besoin.** Vérifier si le compte dispose d'une marge suffisante et valider les paramètres de l'ordre.
* **À utiliser avant l'envoi.** Vérifiez toujours les ordres avant de les envoyer pour éviter les rejets.

---

## 🎯 Objectif

Utilisez-la pour :

* Vérifier une marge suffisante avant d'ouvrir des positions
* Valider les paramètres de l'ordre (prix, volume, SL/TP)
* Vérifier les restrictions du broker
* Calculer les besoins en marge
* Estimer les variations de balance/equity
* Prévenir les ordres rejetés


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

class MT5Account:
    # ...

    async def order_check(
        self,
        request: trade_pb2.OrderCheckRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trade_pb2.OrderCheckData:
        """
        Checks whether a trade request can be successfully executed.

        Returns:
            OrderCheckData: Result of the trade request check.
        """
```

**Message de requête :**

```protobuf
message OrderCheckRequest {
  MrpcMqlTradeRequest mql_trade_request = 1;  // Trade request to validate
}

message MrpcMqlTradeRequest {
  MRPC_ENUM_TRADE_REQUEST_ACTIONS action = 1;  // Trade operation type
  uint64 expert_advisor_magic_number = 2;      // Expert Advisor ID
  uint64 order = 3;                            // Order ticket
  string symbol = 4;                           // Symbol name
  double volume = 5;                           // Volume in lots
  double price = 6;                            // Price
  double stop_limit = 7;                       // Stop limit price
  double stop_loss = 8;                        // Stop loss price
  double take_profit = 9;                      // Take profit price
  uint64 deviation = 10;                       // Maximum deviation from price
  ENUM_ORDER_TYPE_TF order_type = 11;          // Order type
  MRPC_ENUM_ORDER_TYPE_FILLING type_filling = 12;  // Filling mode
  MRPC_ENUM_ORDER_TYPE_TIME type_time = 13;    // Order lifetime
  google.protobuf.Timestamp expiration = 14;   // Expiration time
  string comment = 15;                         // Comment
  uint64 position = 16;                        // Position ticket
  uint64 position_by = 17;                     // Opposite position ticket
  google.protobuf.Timestamp expiration_utc = 18;  // Expiration time (UTC)
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCheckRequest`            | Requête de trade à valider                    |
| `deadline`           | `Optional[datetime]`           | Délai pour l'opération (optionnel)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

---

## ⬆️ Sortie

Renvoie un objet `OrderCheckData` avec les résultats de la validation.

**Champs de OrderCheckData :**

| Field                    | Type                          | Description                          |
| ------------------------ | ----------------------------- | ------------------------------------ |
| `mql_trade_check_result` | `MrpcMqlTradeCheckResult`     | Structure du résultat de validation  |

**Champs de MrpcMqlTradeCheckResult :**

| Field                | Type      | Description                          |
| -------------------- | --------- | ------------------------------------ |
| `returned_code`      | `uint32`  | Code de retour (0 = succès)          |
| `balance_after_deal` | `double`  | Balance après exécution de l'ordre   |
| `equity_after_deal`  | `double`  | Equity après exécution de l'ordre    |
| `profit`             | `double`  | Profit/perte estimé                  |
| `margin`             | `double`  | Marge requise                        |
| `free_margin`        | `double`  | Marge libre après l'ordre            |
| `margin_level`       | `double`  | Pourcentage de niveau de marge       |
| `comment`            | `string`  | Commentaire ou description de l'erreur |

---

## 🧱 Enums associés (du proto)

### `MRPC_ENUM_TRADE_REQUEST_ACTIONS`

Utilisé dans `MrpcMqlTradeRequest` pour spécifier le type d'opération de trading.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `TRADE_ACTION_DEAL`     | 0     | Placer un ordre au marché            |
| `TRADE_ACTION_PENDING`  | 1     | Placer un ordre en attente           |
| `TRADE_ACTION_SLTP`     | 2     | Modifier le SL/TP                    |
| `TRADE_ACTION_MODIFY`   | 3     | Modifier l'ordre                     |
| `TRADE_ACTION_REMOVE`   | 4     | Supprimer l'ordre                    |
| `TRADE_ACTION_CLOSE_BY` | 5     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.TRADE_ACTION_DEAL     # = 0
trade_pb2.TRADE_ACTION_PENDING  # = 1
```

### `ENUM_ORDER_TYPE_TF`

Utilisé dans `MrpcMqlTradeRequest` pour spécifier le type d'ordre.

| Constant Name                  | Value | Description                          |
| ------------------------------ | ----- | ------------------------------------ |
| `ORDER_TYPE_TF_BUY`            | 0     | Ordre d'achat au marché              |
| `ORDER_TYPE_TF_SELL`           | 1     | Ordre de vente au marché             |
| `ORDER_TYPE_TF_BUY_LIMIT`      | 2     | Ordre en attente Buy Limit           |
| `ORDER_TYPE_TF_SELL_LIMIT`     | 3     | Ordre en attente Sell Limit          |
| `ORDER_TYPE_TF_BUY_STOP`       | 4     | Ordre en attente Buy Stop            |
| `ORDER_TYPE_TF_SELL_STOP`      | 5     | Ordre en attente Sell Stop           |
| `ORDER_TYPE_TF_BUY_STOP_LIMIT` | 6     | Ordre en attente Buy Stop Limit      |
| `ORDER_TYPE_TF_SELL_STOP_LIMIT`| 7     | Ordre en attente Sell Stop Limit     |
| `ORDER_TYPE_TF_CLOSE_BY`       | 8     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TYPE_TF_BUY         # = 0
trade_pb2.ORDER_TYPE_TF_SELL        # = 1
trade_pb2.ORDER_TYPE_TF_BUY_LIMIT   # = 2
```

### `MRPC_ENUM_ORDER_TYPE_FILLING`

Utilisé dans `MrpcMqlTradeRequest` pour spécifier le mode d'exécution de l'ordre.

| Constant Name           | Value | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `ORDER_FILLING_FOK`     | 0     | Fill or Kill                         |
| `ORDER_FILLING_IOC`     | 1     | Immediate or Cancel                  |
| `ORDER_FILLING_RETURN`  | 2     | Exécuter le volume disponible, laisser le reste dans le système                         |
| `ORDER_FILLING_BOC`     | 3     | Book or Cancel                       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_FILLING_FOK     # = 0
trade_pb2.ORDER_FILLING_IOC     # = 1
```

### `MRPC_ENUM_ORDER_TYPE_TIME`

Utilisé dans `MrpcMqlTradeRequest` pour spécifier la durée de vie de l'ordre.

| Constant Name              | Value | Description                          |
| -------------------------- | ----- | ------------------------------------ |
| `ORDER_TIME_GTC`           | 0     | Valide jusqu'à annulation            |
| `ORDER_TIME_DAY`           | 1     | Valide jusqu'à la fin de la journée de trading en cours |
| `ORDER_TIME_SPECIFIED`     | 2     | Valide jusqu'à la date et l'heure spécifiées             |
| `ORDER_TIME_SPECIFIED_DAY` | 3     | Valide jusqu'au jour spécifié        |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

# Access enum values
trade_pb2.ORDER_TIME_GTC        # = 0
trade_pb2.ORDER_TIME_DAY        # = 1
```

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OrderCheck - Comment ça marche](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_with_reconnect`.
* **Aucune exécution :** cette méthode n'exécute PAS l'ordre, elle le valide uniquement.
* **Structure imbriquée :** la requête utilise `OrderCheckRequest`, qui contient `MrpcMqlTradeRequest`.
* **Vérification de la marge :** renvoie la marge requise et la marge libre après l'ordre.
* **Code de retour :** vérifiez le champ `returned_code` (0 = succès).
* **Bonne pratique :** vérifiez toujours avant d'envoyer, surtout pour les gros volumes.
* **Ne garantit pas l'exécution :** une vérification réussie ne garantit pas le fill ; les conditions du marché (prix, spread, marge) peuvent changer avant `order_send`.

---

## 🔗 Exemples d'utilisation

### 1) Validation d'ordre de base

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_order():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Create order check request
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = 0.10
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        request.mql_trade_request.comment = "Check order"

        # Check order validity
        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:  # 0 = valid
            print(f"[VALIDE] L'ordre peut être exécuté !")
            print(f"  Marge requise : ${result.mql_trade_check_result.margin:.2f}")
            print(f"  Marge libre après : ${result.mql_trade_check_result.free_margin:.2f}")
            print(f"  Balance après : ${result.mql_trade_check_result.balance_after_deal:.2f}")
        else:
            print(f"[INVALIDE] L'ordre ne peut pas être exécuté !")
            print(f"  Code : {result.mql_trade_check_result.returned_code}")
            print(f"  Commentaire : {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_order())
```

### 2) Pattern « vérifier et envoyer »

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def check_and_send():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Create order check request
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        check_request.mql_trade_request.symbol = "EURUSD"
        check_request.mql_trade_request.volume = 0.05
        check_request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        check_request.mql_trade_request.price = 0.0
        check_request.mql_trade_request.deviation = 20
        check_request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        check_request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC
        check_request.mql_trade_request.comment = "Checked order"

        # First, check the order
        check_result = await account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VÉRIFICATION RÉUSSIE] L'ordre est valide")
            print(f"  Marge : ${check_result.mql_trade_check_result.margin:.2f}")

            # Now send the order as a market order.
            # OrderSendRequest is flat (no mql_trade_request) and lives in trading_helper.
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=0.05,
                price=0.0,
                slippage=20,
                comment="Checked order",
            )
            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCÈS] Ordre exécuté !")
                print(f"  Deal : #{send_result.deal}")
                print(f"  Prix : {send_result.price}")
            else:
                print(f"[ÉCHEC] {send_result.returned_code_description}")
        else:
            print(f"[VÉRIFICATION ÉCHOUÉE] Impossible d'envoyer l'ordre")
            print(f"  Raison : {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

### 3) Vérifier plusieurs volumes

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def check_multiple_volumes():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    volumes = [0.01, 0.05, 0.10, 0.50, 1.00]

    try:
        print("Vérification des volumes pour EURUSD BUY :")
        print("-" * 60)

        for volume in volumes:
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = volume
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if result.mql_trade_check_result.returned_code == 0:
                print(f"[OK] {volume:>6.2f} lots - "
                      f"Marge : ${result.mql_trade_check_result.margin:>10,.2f}, "
                      f"Libre : ${result.mql_trade_check_result.free_margin:>10,.2f}")
            else:
                print(f"[ÉCHEC] {volume:>6.2f} lots - "
                      f"{result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_multiple_volumes())
```

### 4) Trouver le volume maximal

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def find_max_volume():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        max_volume = 0.01
        step = 0.01

        # Binary search for maximum volume
        current = 0.01

        while current <= 10.0:  # Max check up to 10 lots
            request = trade_pb2.OrderCheckRequest()
            request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
            request.mql_trade_request.symbol = "EURUSD"
            request.mql_trade_request.volume = current
            request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
            request.mql_trade_request.price = 0.0
            request.mql_trade_request.deviation = 20
            request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
            request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

            result = await account.order_check(request)

            if (result.mql_trade_check_result.returned_code == 0 and
                result.mql_trade_check_result.free_margin > 0):
                max_volume = current
                current += step
            else:
                break

        print(f"[RÉSULTAT] Volume maximal : {max_volume:.2f} lots")

    finally:
        await account.channel.close()

asyncio.run(find_max_volume())
```

### 5) Calculateur d'utilisation de la marge

> **Note :** la marge requise n'est pas la perte maximale du trade. Ceci mesure l'**utilisation de la marge**, pas le risque ; pour le risque réel (perte jusqu'au SL), utilisez `order_calc_profit`.

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

async def calculate_margin_usage_percent(volume: float):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    try:
        # Get current balance
        summary = await account.account_summary()
        current_balance = summary.account_balance

        # Check order
        request = trade_pb2.OrderCheckRequest()
        request.mql_trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        request.mql_trade_request.symbol = "EURUSD"
        request.mql_trade_request.volume = volume
        request.mql_trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        request.mql_trade_request.price = 0.0
        request.mql_trade_request.deviation = 20
        request.mql_trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        request.mql_trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await account.order_check(request)

        if result.mql_trade_check_result.returned_code == 0:
            margin_required = result.mql_trade_check_result.margin
            margin_use_percent = (margin_required / current_balance) * 100

            print(f"[UTILISATION DE LA MARGE]")
            print(f"  Volume : {volume:.2f} lots")
            print(f"  Balance actuelle : ${current_balance:,.2f}")
            print(f"  Marge requise : ${margin_required:,.2f}")
            print(f"  Utilisation de la marge : {margin_use_percent:.2f}% du balance")
            print(f"  Marge libre après : ${result.mql_trade_check_result.free_margin:,.2f}")
        else:
            print(f"[ERREUR] {result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(calculate_margin_usage_percent(0.10))
```

### 6) Valider un ordre avant le trading automatisé

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class OrderValidator:
    def __init__(self, account):
        self.account = account

    async def validate_and_execute(self, trade_request):
        """Validate order before execution"""

        # Check order
        check_request = trade_pb2.OrderCheckRequest()
        check_request.mql_trade_request.CopyFrom(trade_request)
        check_result = await self.account.order_check(check_request)

        if check_result.mql_trade_check_result.returned_code != 0:
            return {
                'success': False,
                'stage': 'validation',
                'error': check_result.mql_trade_check_result.comment
            }

        # Check free margin threshold (e.g., 30% minimum)
        balance = check_result.mql_trade_check_result.balance_after_deal
        margin_free = check_result.mql_trade_check_result.free_margin

        if margin_free < (balance * 0.30):
            return {
                'success': False,
                'stage': 'margin_check',
                'error': 'Marge libre insuffisante (< 30%)'
            }

        # Execute order. OrderSendRequest is flat (no mql_trade_request) and lives
        # in trading_helper; map the validated fields across (TF and TMT5 order
        # types share the same numeric values, so order_type -> operation is safe).
        send_request = trading_pb2.OrderSendRequest(
            symbol=trade_request.symbol,
            operation=trade_request.order_type,
            volume=trade_request.volume,
            price=trade_request.price,
            slippage=trade_request.deviation,
            stop_loss=trade_request.stop_loss,
            take_profit=trade_request.take_profit,
            comment=trade_request.comment,
        )
        send_result = await self.account.order_send(send_request)

        if send_result.returned_code == 10009:
            return {
                'success': True,
                'deal': send_result.deal,
                'price': send_result.price
            }
        else:
            return {
                'success': False,
                'stage': 'execution',
                'error': send_result.returned_code_description
            }

async def main():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    validator = OrderValidator(account)

    try:
        # Create trade request
        trade_request = trade_pb2.MrpcMqlTradeRequest()
        trade_request.action = trade_pb2.TRADE_ACTION_DEAL
        trade_request.symbol = "EURUSD"
        trade_request.volume = 0.05
        trade_request.order_type = trade_pb2.ORDER_TYPE_TF_BUY
        trade_request.price = 0.0
        trade_request.deviation = 20
        trade_request.type_filling = trade_pb2.ORDER_FILLING_FOK
        trade_request.type_time = trade_pb2.ORDER_TIME_GTC

        result = await validator.validate_and_execute(trade_request)

        if result['success']:
            print(f"[SUCCÈS] Deal : #{result['deal']}, Prix : {result['price']}")
        else:
            print(f"[ÉCHEC] Étape : {result['stage']}, Erreur : {result['error']}")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Voir aussi

* [OrderSend](./order_send.md) - Envoyer des ordres après validation
* [OrderCalcMargin](./order_calc_margin.md) - Calculer uniquement la marge
* [OrderCalcProfit](./order_calc_profit.md) - Calculer le profit/perte potentiel
* [AccountSummary](../1.%20Account_Information/account_summary.md) - Obtenir la balance/marge du compte
