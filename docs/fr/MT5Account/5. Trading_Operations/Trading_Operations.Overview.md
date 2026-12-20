# MT5Account - Opérations de trading - Vue d'ensemble

> Exécutez, modifiez et gérez les trades : envoyez des ordres, fermez des positions, validez des requêtes, calculez la marge.

## 📁 Ce que contient cette section

### Exécution d'ordres

* **[order_send](./order_send.md)** - envoyer des ordres au marché ou en attente.
* **[order_close](./order_close.md)** - fermer des positions ou supprimer des ordres en attente.
* **[order_modify](./order_modify.md)** - modifier le SL/TP, le prix ou l'expiration.

### Validation et calcul d'ordres

* **[order_check](./order_check.md)** - valider les ordres avant exécution.
* **[order_calc_margin](./order_calc_margin.md)** - calculer la marge requise.
* **[order_calc_profit](./order_calc_profit.md)** - calculer le profit/perte potentiel.

---

## 📚 Tutoriels pas à pas

**Note :** toutes les opérations de trading sont des méthodes asynchrones. Consultez les pages de chaque méthode pour des exemples détaillés.

* **[order_send](../HOW_IT_WORK/5. Trading_Operations_HOW/order_send_HOW.md)** - Exemples d'exécution d'ordres
* **[order_close](../HOW_IT_WORK/5. Trading_Operations_HOW/order_close_HOW.md)** - Patterns de fermeture de positions
* **[order_modify](../HOW_IT_WORK/5. Trading_Operations_HOW/order_modify_HOW.md)** - Exemples de modification de SL/TP
* **[order_check](../HOW_IT_WORK/5. Trading_Operations_HOW/order_check_HOW.md)** - Patterns de validation d'ordres
* **[order_calc_margin](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_margin_HOW.md)** - Exemples de calcul de marge
* **[order_calc_profit](../HOW_IT_WORK/5. Trading_Operations_HOW/order_calc_profit_HOW.md)** - Exemples de calcul de profit/perte

---

## 🧭 En langage simple

* **order_send** -> **ouvrir des positions** ou placer des ordres en attente (BUY, SELL, LIMIT, STOP).
* **order_close** -> **fermer des positions** complètement ou partiellement, ou supprimer des ordres en attente.
* **order_modify** -> **changer le SL/TP** ou modifier les paramètres d'un ordre en attente.
* **order_check** -> **valider les ordres** avant de les envoyer (vérifier la marge, les paramètres).
* **order_calc_margin** -> **calculer la marge** requise pour des trades prévus.
* **order_calc_profit** -> **calculer le profit/perte** pour des trades prévus (analyse risque/récompense).

> Règle générale : **ouvrir** -> `order_send` ; **fermer** -> `order_close` ; **ajuster** -> `order_modify` ; **valider** -> `order_check` ; **planifier la marge** -> `order_calc_margin` ; **planifier le profit** -> `order_calc_profit`.

---

## Choix rapide

| Si vous avez besoin de...                        | Utilisez            | Retourne                   | Entrées clés                        |
| ------------------------------------------------ | ------------------- | -------------------------- | ----------------------------------- |
| Ouvrir une position au marché (BUY/SELL)         | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Placer un ordre en attente (LIMIT/STOP)          | `order_send`        | OrderSendData              | symbol, operation, volume, price    |
| Fermer complètement une position                 | `order_close`       | OrderCloseData             | ticket, volume=0, slippage          |
| Fermer partiellement une position               | `order_close`       | OrderCloseData             | ticket, volume, slippage            |
| Supprimer un ordre en attente                    | `order_close`       | OrderCloseData             | ticket, volume=0                    |
| Ajouter/modifier un Stop Loss ou un Take Profit  | `order_modify`      | OrderModifyData            | ticket, stop_loss, take_profit      |
| Changer le prix d'un ordre en attente            | `order_modify`      | OrderModifyData            | ticket, price                       |
| Valider un ordre avant de l'envoyer              | `order_check`       | OrderCheckData             | MrpcMqlTradeRequest (dans OrderCheckRequest)                 |
| Calculer la marge pour un trade prévu            | `order_calc_margin` | OrderCalcMarginData        | symbol, order_type, volume, open_price           |
| Calculer le profit/perte pour un trade prévu     | `order_calc_profit` | OrderCalcProfitData        | order_type, symbol, volume, open_price, close_price |

> Note : chaque méthode reçoit un objet `request` ; les valeurs de la dernière colonne sont des **champs à l'intérieur de cette requête**, pas des arguments de méthode isolés.

---

## ℹ️ Références croisées et pièges

* **Codes de retour :** vérifiez toujours `returned_code == 10009` pour un succès (order_send/close), `== 0` pour les méthodes de validation.
* **Méthodes asynchrones :** toutes les opérations de trading sont asynchrones - utilisez `await`.
* **Reconnexion automatique :** toutes les méthodes disposent d'une reconnexion intégrée via `execute_with_reconnect`.
* **Volume = 0 :** dans `order_close`, volume=0 signifie fermer la position entière.
* **Tickets :** `order_send` retourne `deal` (ID de transaction) et `order` (ticket d'ordre) ; **aucun des deux n'est automatiquement un ticket de position**. Pour modifier ou fermer une position, obtenez son `ticket` depuis `opened_orders().position_infos`.
* **Slippage :** définissez un slippage approprié pour les ordres au marché (par ex. 20 points).
* **SL/TP = 0 :** dans `order_modify`, utilisez 0 pour retirer le SL ou le TP.
* **Vérifier avant d'envoyer :** utilisez toujours `order_check` avant `order_send` pour les gros ordres.
* **Calcul de marge :** `order_check` inclut la marge, `order_calc_margin` calcule uniquement la marge.
* **Calcul de profit :** `order_calc_profit` calcule le profit/perte potentiel pour l'analyse risque/récompense.
* **Freeze level :** vous ne pouvez pas modifier des ordres trop proches du prix du marché (paramètre du courtier).
* **Distance minimale :** le courtier impose une distance minimale par rapport au prix actuel pour le SL/TP.

---

## 🟢 Extraits minimaux

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_trading_helper_pb2 as trading_pb2

# Envoyer un ordre BUY au marché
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
        request = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,  # 0 = BUY
            volume=0.01,
            price=0,
            slippage=20,
            comment="Market BUY"
        )

        result = await account.order_send(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Deal: #{result.deal}, Price: {result.price}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(market_buy())
```

```python
# Fermer une position
async def close_position(ticket):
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
        request = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,  # Tout fermer
            slippage=20
        )

        result = await account.order_close(request)

        if result.returned_code == 10009:
            print(f"[SUCCESS] Position fermée")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(close_position(123456))
```

```python
# Modifier le Stop Loss
async def modify_sl(ticket, new_sl):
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
        request = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=new_sl,
            take_profit=0,  # 0 retire le TP ; pour le conserver, passez sa valeur actuelle
            price=0
        )

        result = await account.order_modify(request)
        print(f"[SUCCESS] SL modifié à {new_sl}")

    finally:
        await account.channel.close()

asyncio.run(modify_sl(123456, 1.08500))
```

```python
# Vérifier un ordre avant de l'envoyer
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # Créer la requête de trade
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,  # TRADE_ACTION_DEAL
            symbol="EURUSD",
            volume=0.10,
            order_type=0,  # ORDER_TYPE_BUY
            type_filling=2,  # ORDER_FILLING_RETURN
            type_time=0  # ORDER_TIME_GTC
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)

        # Vérifier d'abord
        check_result = await account.order_check(check_req)

        if check_result.mql_trade_check_result.returned_code == 0:
            print(f"[VALID] Marge : ${check_result.mql_trade_check_result.margin:.2f}")

            # Envoyer l'ordre
            send_request = trading_pb2.OrderSendRequest(
                symbol="EURUSD",
                operation=0,
                volume=0.10,
                price=0,
                slippage=20
            )

            send_result = await account.order_send(send_request)

            if send_result.returned_code == 10009:
                print(f"[SUCCESS] Deal: #{send_result.deal}")
        else:
            print(f"[INVALID] {check_result.mql_trade_check_result.comment}")

    finally:
        await account.channel.close()

asyncio.run(check_and_send())
```

```python
# Calculer la marge
async def calc_margin():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        request = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,  # ORDER_TYPE_BUY
            volume=0.10,
            open_price=1.10000
        )

        result = await account.order_calc_margin(request)

        if result.returned_code == 0:
            print(f"Marge requise : ${result.margin:,.2f}")
        else:
            print(f"[FAILED] {result.returned_code_description}")

    finally:
        await account.channel.close()

asyncio.run(calc_margin())
```

```python
# Flux de travail de trading complet
async def trading_workflow():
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
        import MetaRpcMT5.mt5_term_api_trade_functions_pb2 as trade_pb2

        # 1. Calculer la marge
        margin_req = trade_pb2.OrderCalcMarginRequest(
            symbol="EURUSD",
            order_type=0,
            volume=0.10,
            open_price=1.10000
        )

        margin_result = await account.order_calc_margin(margin_req)
        print(f"[1] Marge : ${margin_result.margin:.2f}")

        # 2. Vérifier l'ordre
        trade_request = trade_pb2.MrpcMqlTradeRequest(
            action=0,
            symbol="EURUSD",
            volume=0.10,
            order_type=0,
            type_filling=2,
            type_time=0
        )

        check_req = trade_pb2.OrderCheckRequest(mql_trade_request=trade_request)
        check_result = await account.order_check(check_req)
        if check_result.mql_trade_check_result.returned_code != 0:
            print(f"[2] Vérification échouée : {check_result.mql_trade_check_result.comment}")
            return

        print(f"[2] Ordre valide, marge libre après : ${check_result.mql_trade_check_result.free_margin:.2f}")

        # 3. Envoyer l'ordre
        send_req = trading_pb2.OrderSendRequest(
            symbol="EURUSD",
            operation=0,
            volume=0.10,
            price=0,
            slippage=20
        )

        send_result = await account.order_send(send_req)
        if send_result.returned_code != 10009:
            print(f"[3] Envoi échoué : {send_result.returned_code_description}")
            return

        print(f"[3] Ordre envoyé ! Deal: #{send_result.deal}")
        opened = await account.opened_orders()
        position = next((p for p in opened.position_infos if p.symbol == "EURUSD"), None)
        if position is None:
            return
        ticket = position.ticket

        # 4. Modifier pour ajouter SL/TP
        await asyncio.sleep(1)  # Attendre un instant


        tick = await account.symbol_info_tick("EURUSD")

        pip_size = 0.0001
        sl = tick.bid - (50 * pip_size)
        tp = tick.bid + (100 * pip_size)

        modify_req = trading_pb2.OrderModifyRequest(
            ticket=ticket,
            stop_loss=sl,
            take_profit=tp,
            price=0
        )

        await account.order_modify(modify_req)
        print(f"[4] SL/TP ajoutés : SL={sl:.5f}, TP={tp:.5f}")

        # 5. Plus tard... fermer la position
        await asyncio.sleep(5)

        close_req = trading_pb2.OrderCloseRequest(
            ticket=ticket,
            volume=0,
            slippage=20
        )

        close_result = await account.order_close(close_req)
        if close_result.returned_code == 10009:
            print(f"[5] Position fermée")

    finally:
        await account.channel.close()

asyncio.run(trading_workflow())
```

```python
# Opérations par lot
async def batch_operations():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # Ouvrir plusieurs positions

        for symbol in symbols:
            request = trading_pb2.OrderSendRequest(
                symbol=symbol,
                operation=0,
                volume=0.01,
                price=0,
                slippage=20,
                comment=f"{symbol} position"
            )

            result = await account.order_send(request)

            if result.returned_code == 10009:
                print(f"[OPENED] {symbol}: #{result.deal}")

        # Attendre...
        await asyncio.sleep(10)

        # Fermer toutes les positions
        opened = await account.opened_orders()
        for position in opened.position_infos:
            close_req = trading_pb2.OrderCloseRequest(
                ticket=position.ticket,
                volume=0,
                slippage=20
            )

            result = await account.order_close(close_req)

            if result.returned_code == 10009:
                print(f"[CLOSED] {position.symbol}: #{position.ticket}")

    finally:
        await account.channel.close()

asyncio.run(batch_operations())
```

---

## 📚 Voir aussi

* **Positions :** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - obtenir les positions actuelles
* **Historique :** [order_history](../3.%20Positions_Orders/order_history.md) - obtenir l'historique des ordres
* **Compte :** [account_summary](../1.%20Account_Information/account_summary.md) - obtenir l'état du compte
* **Prix :** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - obtenir les prix actuels
