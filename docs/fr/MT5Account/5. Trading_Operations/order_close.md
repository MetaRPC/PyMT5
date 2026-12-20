# Fermer une position ou un ordre

> **Requête :** Fermer une position de marché ou supprimer un ordre en attente.

**Informations sur l'API :**

* **API Python :** `MT5Account.order_close(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.TradingHelper`
* **Définition proto :** `OrderClose` (définie dans `mt5-term-api-trading-helper.proto`)
* **Enums de cette méthode :** 1 enum avec 3 constantes (1 en sortie)

### RPC

* **Service :** `mt5_term_api.TradingHelper`
* **Méthode :** `OrderClose(OrderCloseRequest) -> OrderCloseReply`
* **Client de bas niveau (généré) :** `TradingHelperStub.OrderClose(request, metadata)`


## 💬 L'essentiel

* **Ce que c'est.** Ferme des positions de marché ou supprime des ordres en attente.
* **Pourquoi en avez-vous besoin.** Sortir de positions ou annuler des ordres en attente.
* **Fermeture partielle.** Définissez volume < volume de la position pour fermer partiellement, ou 0 pour tout fermer.

---

## 🎯 Objectif

Utilisez-la pour :

* Fermer des positions de marché complètement ou partiellement
* Supprimer des ordres en attente
* Sortir rapidement de positions perdantes
* Prendre les profits sur les positions gagnantes
* Annuler des ordres en attente non exécutés


```python
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2


class MT5Account:
    # ...

    async def order_close(
        self,
        request: trading_pb2.OrderCloseRequest,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Closes a market or pending order asynchronously.

        Returns:
            OrderCloseData: The close result and return codes.
        """
```

**Message de requête :**

```protobuf
OrderCloseRequest {
  uint64 ticket = 1;      // Order/position ticket to close
  double volume = 2;      // Volume to close (0 = close all)
  int32 slippage = 5;     // Max slippage in points
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `request`            | `OrderCloseRequest`            | Requête de fermeture (voir les champs ci-dessus) |
| `deadline`           | `Optional[datetime]`           | Délai pour l'opération (optionnel)            |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

---

## ⬆️ Sortie

Renvoie un objet `OrderCloseData`.

**Champs de OrderCloseData :**

| Field                         | Type      | Description                          |
| ----------------------------- | --------- | ------------------------------------ |
| `returned_code`               | `int32`   | Code de retour (10009 = succès)      |
| `returned_string_code`        | `string`  | Code de retour sous forme de chaîne  |
| `returned_code_description`   | `string`  | Description du code de retour        |
| `close_mode`                  | `int32`   | Mode de fermeture utilisé            |

---

## 🧱 Enums associés (du proto)

### `MRPC_ORDER_CLOSE_MODE`

Utilisé dans `OrderCloseData` pour indiquer le mode de fermeture.

| Constant Name                      | Value | Description                          |
| ---------------------------------- | ----- | ------------------------------------ |
| `MRPC_MARKET_ORDER_CLOSE`          | 0     | Fermeture complète de la position    |
| `MRPC_MARKET_ORDER_PARTIAL_CLOSE`  | 1     | Fermeture partielle de la position   |
| `MRPC_PENDING_ORDER_REMOVE`        | 2     | Suppression d'un ordre en attente    |

**Utilisation :**
```python
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Access enum values
trading_pb2.MRPC_MARKET_ORDER_CLOSE          # = 0
trading_pb2.MRPC_MARKET_ORDER_PARTIAL_CLOSE  # = 1
trading_pb2.MRPC_PENDING_ORDER_REMOVE        # = 2
```

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OrderClose - Comment ça marche](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_with_reconnect`.
* **Code de retour :** vérifiez toujours `returned_code == 10009` pour confirmer le succès.
* **Tout fermer :** définissez `volume = 0` pour fermer la position entière.
* **Fermeture partielle :** définissez `volume` sur un montant précis pour fermer partiellement.
* **Slippage :** définissez un slippage adapté pour les positions de marché afin d'autoriser le mouvement du prix.
* **Ordres en attente :** le slippage est ignoré lors de la suppression d'ordres en attente.
* **Numéro de ticket :** pour fermer une **position**, utilisez le ticket de la position (`opened_orders().position_infos`) ; pour supprimer un **ordre en attente**, le ticket de l'ordre (`opened_orders().opened_orders`). Ce n'est pas le `deal` d'`order_send`.
  
---

## 🔗 Exemples d'utilisation

### 1) Fermer une position entière

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_position():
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
        # Close position with ticket 123456
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0,  # 0 = close all
            slippage=20  # 20 points max slippage
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCÈS] Position fermée !")
            print(f"  Mode : {result.close_mode}")
        else:
            print(f"[ÉCHEC] Code : {result.returned_code}")
            print(f"  Description : {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position())
```

### 2) Fermer toutes les positions ouvertes

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_all_positions():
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
        # Get all open positions
        positions_data = await account.opened_orders()

        closed_count = 0
        failed_count = 0

        # Close each position
        for position in positions_data.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,  # Close all
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                closed_count += 1
                print(f"[FERMÉE] Position #{position.ticket}")
            else:
                failed_count += 1
                print(f"[ÉCHEC] Position #{position.ticket}: "
                      f"{result.returned_code_description}")

        print(f"\n[RÉSUMÉ] Fermées : {closed_count}, Échecs : {failed_count}")

    finally:
        await account.channel.close()

asyncio.run(close_all_positions())
```

### 3) Fermeture partielle d'une position

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def partial_close():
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
        # Close half of a 0.10 lot position
        request = trading_pb2.OrderCloseRequest(
            ticket=123456,
            volume=0.05,  # Close 0.05 lots
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCÈS] Fermeture partielle exécutée !")
            print(f"  Volume fermé : 0.05 lots")
            print(f"  Restant : 0.05 lots")
        else:
            print(f"[ÉCHEC] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(partial_close())
```

### 4) Supprimer un ordre en attente

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def delete_pending_order():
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
        # Delete pending order
        request = trading_pb2.OrderCloseRequest(
            ticket=789012,
            volume=0,
            slippage=0  # Slippage not used for pending orders
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCÈS] Ordre en attente supprimé !")
        else:
            print(f"[ÉCHEC] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(delete_pending_order())
```

### 5) Fermer les positions par symbole

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_by_symbol(symbol: str):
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
        # Get all open positions
        positions_data = await account.opened_orders()

        closed = []
        failed = []

        # Close positions for specific symbol
        for position in positions_data.position_infos:
            if position.symbol == symbol:
                close_req = trading_pb2.OrderCloseRequest(
                    ticket=position.ticket,
                    volume=0,
                    slippage=20
                )

                result = await account.order_close(close_req)

                if result.returned_code == 10009:
                    closed.append(position.ticket)
                    print(f"[FERMÉE] Position {symbol} #{position.ticket}")
                else:
                    failed.append(position.ticket)
                    print(f"[ÉCHEC] #{position.ticket}: "
                          f"{result.returned_code_description}")

        print(f"\n[{symbol}] Fermées : {len(closed)}, Échecs : {len(failed)}")

    finally:
        await account.channel.close()

# Close all EURUSD positions
asyncio.run(close_by_symbol("EURUSD"))
```

### 6) Fermer avec réessais et gestion des erreurs

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

async def close_with_retry(ticket: int, max_retries=3):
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
        for attempt in range(1, max_retries + 1):
            print(f"[TENTATIVE {attempt}/{max_retries}]")
            # Before (re)sending the close, confirm the position is still open
            # (guards against an already-closed or stale ticket).
            opened = await account.opened_orders()
            if not any(p.ticket == ticket for p in opened.position_infos):
                print(f"[INFO] La position #{ticket} n'est plus ouverte ; rien à fermer.")
                return True


            request = trading_pb2.OrderCloseRequest(
                ticket=ticket,
                volume=0,
                slippage=30  # Allow higher slippage for retries
            )

            try:
                result = await account.order_close(request)

                if result.returned_code == 10009:
                    print(f"[SUCCÈS] Position fermée à la tentative {attempt} !")
                    return True
                else:
                    print(f"[ÉCHEC] Code : {result.returned_code}")
                    print(f"  Description : {result.returned_code_description}")

                    if attempt < max_retries:
                        print(f"  Nouvel essai dans 1 seconde...")
                        await asyncio.sleep(1)

            except Exception as e:
                print(f"[ERREUR] {e}")
                if attempt < max_retries:
                    await asyncio.sleep(1)

        print(f"[ABANDON] Impossible de fermer la position après {max_retries} tentatives")
        return False

    finally:
        await account.channel.close()

asyncio.run(close_with_retry(123456))
```

---

## 📚 Voir aussi

* [OrderSend](./order_send.md) - Ouvrir des positions
* [OrderModify](./order_modify.md) - Modifier des positions/ordres
* [OpenedOrders](../3.%20Positions_Orders/opened_orders.md) - Obtenir les positions ouvertes
