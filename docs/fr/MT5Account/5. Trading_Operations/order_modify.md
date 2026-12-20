# Modifier un ordre ou une position

> **Requête :** Modifier le Stop Loss, le Take Profit, le prix ou l'expiration d'un ordre/position.

**Informations sur l'API :**

* **API Python :** `MT5Account.order_modify(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradingHelper`
* **Définition proto :** `OrderModify` (définie dans `mt5-term-api-trading-helper.proto`)
* **Enums de cette méthode :** 1 enum avec 4 constantes (1 en entrée)

### RPC

* **Service :** `mt5_term_api.TradingHelper`
* **Méthode :** `OrderModify(OrderModifyRequest) -> OrderModifyReply`
* **Client de bas niveau (généré) :** `TradingHelperStub.OrderModify(request, metadata)`


## 💬 L'essentiel

* **Ce que c'est.** Modifie le SL/TP, le prix ou l'expiration d'ordres/positions existants.
* **Pourquoi en avez-vous besoin.** Ajuster les niveaux de gestion du risque ou les paramètres d'un ordre en attente.
* **Mettre à zéro.** Utilisez 0 pour supprimer le SL ou le TP.

---

## 🎯 Objectif

Utilisez-la pour :

* Ajouter ou modifier des niveaux de Stop Loss
* Ajouter ou modifier des niveaux de Take Profit
* Changer les prix des ordres en attente
* Mettre à jour les heures d'expiration des ordres
* Ajuster les trailing stops
* Supprimer le SL/TP (mettre à 0)


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

class MT5Account:
    # ...

    async def order_modify(
        self,
        request: trading_pb2.OrderModifyRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Modifies an existing order or position asynchronously.

        Returns:
            OrderModifyData: Response containing updated order/deal info.
        """
```

**Message de requête :**

```protobuf
OrderModifyRequest {
  uint64 ticket = 1;                             // Order/position ticket to modify
  double stop_loss = 2;                          // New Stop Loss price (0 = remove)
  double take_profit = 3;                        // New Take Profit price (0 = remove)
  double price = 4;                              // New price (for pending orders)
  TMT5_ENUM_ORDER_TYPE_TIME expiration_time_type = 5;  // New expiration type
  google.protobuf.Timestamp expiration_time = 6;       // New expiration time
  double stop_limit = 8;                         // New stop limit price
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderModifyRequest`           | Requête de modification (voir les champs ci-dessus) |
| `deadline`           | `Optional[datetime]`           | Délai pour l'opération (optionnel)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

---

## ⬆️ Sortie

Renvoie un objet `OrderModifyData`.

**Champs de OrderModifyData :**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Code de retour (10009 = succès)      |
| `returned_string_code`        | `string`  | Code de retour sous forme de chaîne  |
| `returned_code_description`   | `string`  | Description du code de retour        |
| `deal`                        | `uint64`  | Ticket du deal (si exécuté)          |
| `order`                       | `uint64`  | Ticket de l'ordre                    |
| `volume`                      | `double`  | Volume                               |
| `price`                       | `double`  | Prix d'exécution                     |
| `bid`                         | `double`  | Prix Bid actuel                      |
| `ask`                         | `double`  | Prix Ask actuel                      |
| `comment`                     | `string`  | Commentaire du broker                |
| `request_id`                  | `uint64`  | ID de la requête                     |
| `ret_code_external`           | `uint32`  | Code de retour externe               |

---

## 🧱 Enums associés (du proto)

### `TMT5_ENUM_ORDER_TYPE_TIME`

Utilisé dans `OrderModifyRequest` pour spécifier le type d'expiration.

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


## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OrderModify - Comment ça marche](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_with_reconnect`.
* **Zéro pour supprimer :** mettez `stop_loss=0` ou `take_profit=0` pour les supprimer.
* **Conserver un niveau :** comme 0 supprime le niveau, pour changer l'un et conserver l'autre, renvoyez la valeur actuelle de celui que vous voulez conserver (lisez-la depuis `opened_orders().position_infos`).
* **Tickets :** pour une position, utilisez le ticket de la position ; pour un ordre en attente, le ticket de l'ordre. Le `deal` d'`order_send` n'est pas, en soi, un ticket de position.
* **Ordres en attente :** permet de modifier le prix et l'expiration des ordres en attente.
* **Positions de marché :** seul le SL/TP peut être modifié pour les positions de marché.
* **Distance minimale :** le broker impose une distance minimale par rapport au prix actuel pour le SL/TP.
* **Freeze level :** impossible de modifier des ordres trop proches du prix de marché (paramètre du broker).

---

## 🔗 Exemples d'utilisation

### 1) Ajouter un Stop Loss à une position

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def add_stop_loss():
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

        # Set SL 50 pips below current price
        pip_size = 0.0001
        sl_price = current_bid - (50 * pip_size)

        # Modify position to add SL
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=sl_price,
            take_profit=0,  # 0 removes the TP (to keep it, pass its current value)
            price=0         # Not used for market positions
        )

        result = await account.order_modify(request)
        print(f"[SUCCÈS] Stop Loss ajouté à {sl_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(add_stop_loss())
```

### 2) Modifier le SL et le TP

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_sl_tp():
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

        pip_size = 0.0001
        new_sl = current_bid - (30 * pip_size)  # 30 pips SL
        new_tp = current_bid + (60 * pip_size)  # 60 pips TP (2:1 R:R)

        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=new_sl,
            take_profit=new_tp,
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCÈS] SL/TP modifiés !")
        print(f"  Nouveau SL : {new_sl:.5f}")
        print(f"  Nouveau TP : {new_tp:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl_tp())
```

### 3) Supprimer le Stop Loss

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def remove_stop_loss():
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
        # Set SL to 0 to remove it
        request = trading_pb2.OrderModifyRequest(
            ticket=123456,
            stop_loss=0,     # Remove SL
            take_profit=0,   # 0 removes the TP (to keep it, pass its current value)
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCÈS] Stop Loss supprimé !")

    finally:
        await account.channel.close()

asyncio.run(remove_stop_loss())
```

### 4) Modifier le prix d'un ordre en attente

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def modify_pending_order_price():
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

        # New BUY LIMIT price (15 pips below current)
        pip_size = 0.0001
        new_price = current_bid - (15 * pip_size)

        request = trading_pb2.OrderModifyRequest(
            ticket=789012,  # Pending order ticket
            stop_loss=0,
            take_profit=0,
            price=new_price  # New entry price
        )

        result = await account.order_modify(request)
        print(f"[SUCCÈS] Prix de l'ordre en attente mis à jour à {new_price:.5f}")

    finally:
        await account.channel.close()

asyncio.run(modify_pending_order_price())
```

### 5) Mise en œuvre d'un trailing stop

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def trailing_stop(ticket: int, trail_distance_pips: int):
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    pip_size = 0.0001
    last_sl = None

    try:
        while True:
            # Get current price
            tick = await account.symbol_info_tick("EURUSD")
            current_bid = tick.bid

            # Calculate new SL
            new_sl = current_bid - (trail_distance_pips * pip_size)

            # Only update if new SL is higher (for BUY)
            if last_sl is None or new_sl > last_sl:
                request = trading_pb2.OrderModifyRequest(
                    ticket=ticket,
                    stop_loss=new_sl,
                    take_profit=0,
                    price=0
                )

                result = await account.order_modify(request)
                print(f"[TRAIL] SL mis à jour à {new_sl:.5f}")
                last_sl = new_sl

            await asyncio.sleep(1)  # Check every second

    except KeyboardInterrupt:
        print("\nTrailing stop arrêté")

    finally:
        await account.channel.close()

# Trail stop 30 pips behind price
asyncio.run(trailing_stop(123456, 30))
```

### 6) Stop Loss au point d'équilibre (break-even)

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def move_to_breakeven(ticket: int, breakeven_trigger_pips: int):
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
        # Get position details
        positions_data = await account.opened_orders()

        position = next((p for p in positions_data.position_infos if p.ticket == ticket), None)

        if not position:
            print(f"[ERREUR] Position #{ticket} introuvable")
            return

        entry_price = position.price_open
        pip_size = 0.0001
        is_buy = position.type == 0  # 0 = BUY, 1 = SELL

        # Profit in pips depends on the position direction
        if is_buy:
            profit_pips = (position.price_current - entry_price) / pip_size
        else:
            profit_pips = (entry_price - position.price_current) / pip_size

        if profit_pips >= breakeven_trigger_pips:
            # Move SL to breakeven
            request = trading_pb2.OrderModifyRequest(
                ticket=ticket,
                stop_loss=entry_price,  # Set SL to entry price
                take_profit=0,
                price=0
            )

            result = await account.order_modify(request)
            print(f"[BREAKEVEN] SL déplacé au prix d'entrée {entry_price:.5f}")
            print(f"  Profit actuel : {profit_pips:.1f} pips")
        else:
            print(f"[ATTENTE] Profit {profit_pips:.1f} pips < seuil de déclenchement {breakeven_trigger_pips} pips")

    finally:
        await account.channel.close()

# Move to breakeven when profit reaches 20 pips
asyncio.run(move_to_breakeven(123456, 20))
```

---

## 📚 Voir aussi

* [OrderSend](./order_send.md) - Ouvrir des positions
* [OrderClose](./order_close.md) - Fermer des positions
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtenir les détails des positions
