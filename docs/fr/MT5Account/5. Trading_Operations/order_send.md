# Envoyer un ordre au marché ou en attente

> **Requête :** Envoyer un ordre au marché ou en attente au serveur de trading.

**Informations sur l'API :**

* **API Python :** `MT5Account.order_send(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradingHelper`
* **Définition proto :** `OrderSend` (définie dans `mt5-term-api-trading-helper.proto`)
* **Enums de cette méthode :** 2 enums avec 13 constantes (2 en entrée)

### RPC

* **Service :** `mt5_term_api.TradingHelper`
* **Méthode :** `OrderSend(OrderSendRequest) -> OrderSendReply`
* **Client de bas niveau (généré) :** `TradingHelperStub.OrderSend(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Envoie des ordres au marché ou en attente au serveur de trading MT5.
* **Pourquoi en avez-vous besoin.** Méthode principale pour ouvrir des positions et placer des ordres en attente.
* **Code de succès.** Le code de retour 10009 signifie succès.

---

## 🎯 Objectif

Utilisez-la pour :

* Ouvrir des positions de marché (BUY ou SELL)
* Placer des ordres en attente (LIMIT, STOP, STOP_LIMIT)
* Définir des niveaux de Stop Loss et de Take Profit
* Spécifier l'expiration de l'ordre
* Ajouter des commentaires d'ordre et des magic numbers

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OrderSend - Comment ça marche](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)**

```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_send(
        self,
        request: trading_pb2.OrderSendRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> trading_pb2.OrderSendData:
        """
        Sends a market or pending order to the trading server asynchronously.

        Returns:
            OrderSendData: Response with deal/order confirmation data.
        """
```

**Message de requête :**

```protobuf
message OrderSendRequest {
  string symbol = 1;                             // Trading symbol
  TMT5_ENUM_ORDER_TYPE operation = 2;            // Order type (BUY, SELL, BUY_LIMIT, etc.)
  double volume = 3;                             // Order volume in lots
  double price = 4;                              // Order price (for pending orders)
  uint64 slippage = 5;                           // Max slippage in points
  double stop_loss = 6;                          // Stop loss price (optional)
  double take_profit = 7;                        // Take profit price (optional)
  string comment = 8;                            // Order comment
  uint64 expert_id = 9;                          // Expert Advisor ID (magic number)
  double stop_limit_price = 10;                  // Stop limit price (for STOP_LIMIT orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 11;  // Expiration type (GTC, DAY, etc.)
  google.protobuf.Timestamp expiration_time = 12;       // Expiration time
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderSendRequest`             | Requête d'ordre (voir les champs ci-dessus)   |
| `deadline`           | `Optional[datetime]`           | Délai pour l'opération (optionnel)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

---

## ⬆️ Sortie

Renvoie un objet `OrderSendData`.

**Champs de OrderSendData :**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `uint32`  | Code de retour (10009 = succès)      |
| `deal`                        | `uint32`  | Ticket du deal (pour ordres au marché) |
| `order`                       | `uint32`  | Ticket de l'ordre (pour ordres en attente) |
| `volume`                      | `double`  | Volume exécuté                       |
| `price`                       | `double`  | Prix d'exécution                     |
| `bid`                         | `double`  | Prix Bid actuel                      |
| `ask`                         | `double`  | Prix Ask actuel                      |
| `comment`                     | `string`  | Commentaire du broker                |
| `request_id`                  | `uint32`  | ID de la requête                     |
| `ret_code_external`           | `uint64`  | Code de retour externe               |
| `returned_string_code`        | `string`  | Code de retour sous forme de chaîne  |
| `returned_code_description`   | `string`  | Description du code de retour        |

---

## 🧱 Enums associés (du proto)

### `TMT5_ENUM_ORDER_TYPE`

Utilisé dans `OrderSendRequest` pour spécifier le type d'ordre.

| Constant Name                     | Value | Description                          |
| --------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TYPE_BUY`             | 0     | Ordre d'achat au marché              |
| `TMT5_ORDER_TYPE_SELL`            | 1     | Ordre de vente au marché             |
| `TMT5_ORDER_TYPE_BUY_LIMIT`       | 2     | Ordre en attente Buy Limit           |
| `TMT5_ORDER_TYPE_SELL_LIMIT`      | 3     | Ordre en attente Sell Limit          |
| `TMT5_ORDER_TYPE_BUY_STOP`        | 4     | Ordre en attente Buy Stop            |
| `TMT5_ORDER_TYPE_SELL_STOP`       | 5     | Ordre en attente Sell Stop           |
| `TMT5_ORDER_TYPE_BUY_STOP_LIMIT`  | 6     | Ordre en attente Buy Stop Limit      |
| `TMT5_ORDER_TYPE_SELL_STOP_LIMIT` | 7     | Ordre en attente Sell Stop Limit     |
| `TMT5_ORDER_TYPE_CLOSE_BY`        | 8     | Fermeture par position opposée       |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TYPE_BUY             # = 0
trading_pb2.TMT5_ORDER_TYPE_SELL            # = 1
trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT       # = 2
trading_pb2.TMT5_ORDER_TYPE_SELL_LIMIT      # = 3
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP        # = 4
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP       # = 5
trading_pb2.TMT5_ORDER_TYPE_BUY_STOP_LIMIT  # = 6
trading_pb2.TMT5_ORDER_TYPE_SELL_STOP_LIMIT # = 7
trading_pb2.TMT5_ORDER_TYPE_CLOSE_BY        # = 8
```

### `TMT5_ENUM_ORDER_TYPE_TIME`

Utilisé dans `OrderSendRequest` pour spécifier la durée de vie de l'ordre.

| Constant Name                   | Value | Description                          |
| ------------------------------- | ----- | ------------------------------------ |
| `TMT5_ORDER_TIME_GTC`           | 0     | Valide jusqu'à annulation            |
| `TMT5_ORDER_TIME_DAY`           | 1     | Valide jusqu'à la fin de la journée de trading en cours |
| `TMT5_ORDER_TIME_SPECIFIED`     | 2     | Valide jusqu'à la date spécifiée     |
| `TMT5_ORDER_TIME_SPECIFIED_DAY` | 3     | Valide jusqu'au jour spécifié        |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.TMT5_ORDER_TIME_GTC            # = 0
trading_pb2.TMT5_ORDER_TIME_DAY            # = 1
trading_pb2.TMT5_ORDER_TIME_SPECIFIED      # = 2
trading_pb2.TMT5_ORDER_TIME_SPECIFIED_DAY  # = 3
```

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_with_reconnect`.
* **Code de retour :** vérifiez toujours `returned_code == 10009` pour confirmer le succès.
* **Marché vs attente :** utilisez l'opération 0 (BUY) ou 1 (SELL) pour les ordres au marché, les autres codes pour les ordres en attente.
* **Slippage :** définissez un slippage adapté pour les ordres au marché afin d'autoriser le mouvement du prix.
* **Volume :** le volume est spécifié en lots (p. ex. 0.01 = 1 micro lot).
* **SL/TP :** peuvent être définis lors du placement de l'ordre ou modifiés ultérieurement.
* **Magic number :** utilisez `expert_id` pour identifier les ordres de votre EA.
* **Résultat (deal/order) :** `order_send` renvoie `deal` (ID du deal) et `order` (ticket de l'ordre en attente). Pour modifier ou fermer la **position** résultante, n'utilisez pas `deal` comme ticket de position : récupérez le ticket depuis `opened_orders().position_infos`.
* **Validation :** utilisez `order_check` avant l'envoi pour valider l'ordre.

---

## 🔗 Exemples d'utilisation

### 1) Envoyer un ordre d'achat au marché (BUY)

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_buy():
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
        # Create market BUY order request
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,  # 0.01 lots (1 micro lot)
            price=0,      # 0 for market orders
            slippage=20,  # 20 points max slippage
            stop_loss=0,  # No SL
            take_profit=0,  # No TP
            comment="Market BUY",
            expert_id=12345
        )

        # Send order
        result = await account.order_send(request)

        # Check result
        if result.returned_code == 10009:
            print(f"[SUCCÈS] Ordre exécuté !")
            print(f"  Deal : #{result.deal}")
            print(f"  Volume : {result.volume}")
            print(f"  Prix : {result.price}")
            print(f"  Bid : {result.bid}, Ask : {result.ask}")
        else:
            print(f"[ÉCHEC] Code : {result.returned_code}")
            print(f"  Description : {result.returned_code_description}")
            print(f"  Commentaire : {result.comment}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

### 2) Envoyer un ordre au marché avec SL/TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def market_order_with_sl_tp():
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
        # Get current price first
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask
        current_bid = tick.bid

        # Calculate SL/TP levels (50 pips)
        pip_size = 0.0001
        sl_price = current_ask - (50 * pip_size)  # 50 pips below
        tp_price = current_ask + (50 * pip_size)  # 50 pips above

        # Create BUY order with SL/TP
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            stop_loss=sl_price,
            take_profit=tp_price,
            comment="BUY with SL/TP",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCÈS] Ordre avec SL/TP exécuté !")
            print(f"  Entrée : {result.price:.5f}")
            print(f"  SL : {sl_price:.5f}")
            print(f"  TP : {tp_price:.5f}")
        else:
            print(f"[ÉCHEC] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_order_with_sl_tp())
```

### 3) Placer un ordre en attente BUY LIMIT

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_limit_order():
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
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")

        current_bid = tick.bid

        # Place BUY LIMIT 20 pips below current price
        pip_size = 0.0001
        limit_price = current_bid - (20 * pip_size)

        # Create BUY LIMIT order
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_LIMIT,
            volume=0.01,
            price=limit_price,
            slippage=0,  # Not used for pending orders
            stop_loss=0,
            take_profit=0,
            comment="BUY LIMIT order",
            expert_id=12345
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCÈS] Ordre BUY LIMIT placé !")
            print(f"  Ordre : #{result.order}")
            print(f"  Prix : {limit_price:.5f}")
            print(f"  Actuel : {current_bid:.5f}")
        else:
            print(f"[ÉCHEC] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_limit_order())
```

### 4) Placer un ordre BUY STOP avec expiration

```python
import asyncio
from datetime import datetime, timedelta, timezone
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def buy_stop_with_expiration():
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
        # Get current price
        tick = await account.symbol_info_tick("EURUSD")

        current_ask = tick.ask

        # Place BUY STOP 20 pips above current price
        pip_size = 0.0001
        stop_price = current_ask + (20 * pip_size)

        # Set expiration to 1 hour from now
        from google.protobuf.timestamp_pb2 import Timestamp
        expiration = datetime.now(timezone.utc) + timedelta(hours=1)
        expiration_timestamp = Timestamp()
        expiration_timestamp.FromDatetime(expiration)

        # Create BUY STOP order
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY_STOP,
            volume=0.01,
            price=stop_price,
            slippage=0,
            stop_loss=0,
            take_profit=0,
            comment="BUY STOP 1h expiry",
            expert_id=12345,
            expiration_time_type=trading_pb2.TMT5_ORDER_TIME_SPECIFIED
        )
        request.expiration_time.CopyFrom(expiration_timestamp)

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCÈS] Ordre BUY STOP placé !")
            print(f"  Ordre : #{result.order}")
            print(f"  Prix : {stop_price:.5f}")
            print(f"  Expire : {expiration.strftime('%Y-%m-%d %H:%M:%S')}")
        else:
            print(f"[ÉCHEC] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(buy_stop_with_expiration())
```

### 5) Plusieurs ordres avec gestion des erreurs

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def multiple_orders():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    orders = [
        ("EURUSD", 0.01, "EUR order"),
        ("GBPUSD", 0.01, "GBP order"),
        ("USDJPY", 0.01, "JPY order"),
    ]

    successful = 0
    failed = 0

    try:
        for symbol, volume, comment in orders:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
                volume=volume,
                price=0,
                slippage=20,
                comment=comment,
                expert_id=12345
            )

            try:
                result = await account.order_send(request)

                if result.returned_code == 10009:
                    successful += 1
                    print(f"[OK] {symbol}: Deal #{result.deal} @ {result.price}")
                else:
                    failed += 1
                    print(f"[ÉCHEC] {symbol}: {result.returned_code_description}")

            except Exception as e:
                failed += 1
                print(f"[ERREUR] {symbol}: {e}")

        print(f"\n[RÉSUMÉ] Réussis : {successful}, Échecs : {failed}")

    finally:
        await account.channel.close()

asyncio.run(multiple_orders())
```

### 6) Ordre avec logique de réessai

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def order_with_retry():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    max_retries = 3
    retry_delay = 1.0  # seconds

    try:
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=trading_pb2.TMT5_ORDER_TYPE_BUY,
            volume=0.01,
            price=0,
            slippage=20,
            comment="Order with retry",
            expert_id=12345
        )

        for attempt in range(1, max_retries + 1):
            print(f"[TENTATIVE {attempt}/{max_retries}]")

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[SUCCÈS] Ordre exécuté à la tentative {attempt} !")
                print(f"  Deal : #{result.deal}")
                print(f"  Prix : {result.price}")
                break
            else:
                print(f"[ÉCHEC] Code : {result.returned_code}")
                print(f"  Description : {result.returned_code_description}")

                if attempt < max_retries:
                    print(f"  Nouvel essai dans {retry_delay} secondes...")
                    await asyncio.sleep(retry_delay)
                else:
                    print(f"  Nombre maximal de tentatives atteint. Abandon.")

    finally:
        await account.channel.close()

asyncio.run(order_with_retry())
```

---

## 📚 Voir aussi

* [OrderCheck](./order_check.md) - Valider un ordre avant de l'envoyer
* [OrderModify](./order_modify.md) - Modifier des ordres existants
* [OrderClose](./order_close.md) - Fermer des positions
* [OrderCalcMargin](./order_calc_margin.md) - Calculer la marge requise
* [OrderCalcProfit](./order_calc_profit.md) - Calculer le profit/perte potentiel
