# MT5Account - Méthodes de streaming - Vue d'ensemble

> Flux en temps réel : ticks, trades, mises à jour de profit, journal des transactions. Utilisez cette page pour choisir la bonne API pour les abonnements en temps réel.

## 📁 Ce que contient cette section

### Mises à jour de prix en temps réel

* **[on_symbol_tick](./on_symbol_tick.md)** - flux de ticks en temps réel pour les symboles.

### Événements de trading

* **[on_trade](./on_trade.md)** - changements de positions/ordres (ouverts, fermés, modifiés).
* **[on_trade_transaction](./on_trade_transaction.md)** - journal détaillé des transactions (piste d'audit complète).

### Surveillance des positions

* **[on_position_profit](./on_position_profit.md)** - mises à jour périodiques du profit/perte.
* **[on_positions_and_pending_orders_tickets](./on_positions_and_pending_orders_tickets.md)** - listes de tickets périodiques (léger).

---

## 📚 Tutoriels pas à pas

**Note :** les méthodes de streaming sont des API basées sur des générateurs asynchrones. Consultez les pages de chaque méthode pour des exemples détaillés de patterns asyncio et de gestion des événements.

* **[on_symbol_tick](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)** - Exemples détaillés de streaming de ticks
* **[on_trade](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_HOW.md)** - Patterns de surveillance des événements de trading
* **[on_trade_transaction](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_trade_transaction_HOW.md)** - Exemples de journalisation des transactions
* **[on_position_profit](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_position_profit_HOW.md)** - Patterns de surveillance du P&L
* **[on_positions_and_pending_orders_tickets](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_positions_and_pending_orders_tickets_HOW.md)** - Exemples de suivi des tickets

---

## 🧭 En langage simple

* **on_symbol_tick** -> **diffuser les prix en direct** pour les symboles (mises à jour bid, ask, volume).
* **on_trade** -> **surveiller les événements de trading** (position ouverte/fermée/modifiée).
* **on_trade_transaction** -> **journal d'audit détaillé** de toutes les opérations de trading.
* **on_position_profit** -> **mises à jour périodiques du P&L** pour les positions ouvertes.
* **on_positions_and_pending_orders_tickets** -> **listes de tickets périodiques** (surveillance légère).

> Règle générale : besoin de **prix en direct** -> `on_symbol_tick` ; besoin de **notifications de trading** -> `on_trade` ; besoin d'un **audit détaillé** -> `on_trade_transaction` ; besoin de **surveiller le P&L** -> `on_position_profit`.

---

## Choix rapide

| Si vous avez besoin de...                        | Utiliser                                    | Retourne (flux asynchrone)         | Paramètres clés                     |
| ------------------------------------------------ | ------------------------------------------- | ---------------------------------- | ----------------------------------- |
| Ticks de prix en temps réel                      | `on_symbol_tick`                            | OnSymbolTickData                   | Liste de noms de symboles           |
| Notifications d'événements de trading            | `on_trade`                                  | OnTradeData                        | *(aucun)*                           |
| Journal d'audit détaillé des transactions        | `on_trade_transaction`                      | OnTradeTransactionData             | *(aucun)*                           |
| Mises à jour du profit/perte en temps réel       | `on_position_profit`                        | OnPositionProfitData               | Intervalle (ms), indicateur ignore_empty |
| Changements de la liste de tickets en temps réel | `on_positions_and_pending_orders_tickets`   | OnPositionsAndPendingOrdersTicketsData | Intervalle (ms)                 |

---

## ℹ️ Références croisées & pièges

* **Streaming = générateurs asynchrones** - Les méthodes retournent des générateurs asynchrones, utilisez `async for` pour consommer les données.
* **Annulation** - Utilisez `asyncio.Event` et appelez `event.set()` pour arrêter les flux proprement.
* **Générateurs asynchrones (pas `await`)** - Les méthodes de streaming retournent des générateurs asynchrones et se consomment avec `async for`, pas avec un simple `await`.
* **on_symbol_tick** - Haute fréquence, peut générer de nombreuses mises à jour par seconde.
* **on_trade** - Déclenché à chaque événement de trading (ouverture, fermeture, modification, suppression).
* **on_trade_transaction** - Le plus détaillé, inclut tous les types et états de transactions.
* **on_position_profit** - Mises à jour périodiques aux intervalles spécifiés (p. ex. toutes les 500 ms).
* **Gestion des ressources** - Annulez toujours les flux une fois terminé pour fermer les connexions et libérer les ressources.
* **Gestion des erreurs** - Les erreurs sont levées sous forme d'exceptions - encadrez-les avec try/except pour les gérer.
* **Reconnexion automatique** - Tous les flux disposent d'une reconnexion intégrée via `execute_stream_with_reconnect`.

---

## 🟢 Extraits minimaux

```python
import asyncio
from MetaRpcMT5 import MT5Account

# Stream live ticks for EURUSD
async def stream_ticks():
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
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"EURUSD: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

    except KeyboardInterrupt:
        print("Arrêt...")
    finally:
        await account.channel.close()

asyncio.run(stream_ticks())
```

```python
# Monitor trade events
async def monitor_trades():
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
        async for trade_data in account.on_trade():
            event = trade_data.event_data

            if event.new_positions:
                print(f"Nouvelles positions : {len(event.new_positions)}")
            if event.disappeared_positions:
                print(f"Positions fermées : {len(event.disappeared_positions)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_trades())
```

```python
# Monitor position profit/loss
async def monitor_pnl():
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
        async for update in account.on_position_profit(
            interval_ms=500,
            ignore_empty=True
        ):
            for pos in update.updated_positions:
                print(f"#{pos.ticket} ({pos.position_symbol}): ${pos.profit:.2f}")

    finally:
        await account.channel.close()

asyncio.run(monitor_pnl())
```

```python
# Monitor position tickets
async def monitor_tickets():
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
        async for update in account.on_positions_and_pending_orders_tickets(
            interval_ms=1000
        ):
            print(f"Positions ouvertes : {len(update.position_tickets)}")
            print(f"Ordres en attente : {len(update.pending_order_tickets)}")

    finally:
        await account.channel.close()

asyncio.run(monitor_tickets())
```

```python
# Detailed transaction log
async def transaction_log():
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
        async for tx_data in account.on_trade_transaction():
            tx = tx_data.trade_transaction
            print(f"Transaction : Ordre #{tx.order_ticket}, "
                  f"Deal #{tx.deal_ticket}, État : {tx.order_state}")

    finally:
        await account.channel.close()

asyncio.run(transaction_log())
```

```python
# Multiple streams with cancellation
async def multiple_streams():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def stop_after(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    async def stream_ticks():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"[TICK] {tick.bid:.5f}")

    async def stream_trades():
        async for trade_data in account.on_trade(
            cancellation_event=cancel_event
        ):
            print(f"[TRADE] Événement reçu")

    try:
        # Run multiple streams concurrently
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stop_after(30)  # Stop all after 30 seconds
        )
    finally:
        await account.channel.close()

asyncio.run(multiple_streams())
```

```python
# Using cancellation event for graceful shutdown
async def stream_with_cancellation():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    cancel_event = asyncio.Event()

    async def handle_keyboard_interrupt():
        """Wait for Ctrl+C and trigger cancellation"""
        try:
            await asyncio.Event().wait()  # Wait forever
        except asyncio.CancelledError:
            cancel_event.set()

    try:
        # Create task for keyboard interrupt handling
        interrupt_task = asyncio.create_task(handle_keyboard_interrupt())

        # Stream with cancellation support
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD", "GBPUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: {tick.bid:.5f}")

        interrupt_task.cancel()

    except KeyboardInterrupt:
        cancel_event.set()
        print("\nArrêt ordonné du flux...")

    finally:
        await account.channel.close()

asyncio.run(stream_with_cancellation())
```

---

## 📚 Voir aussi

* **Informations du compte :** [account_summary](../1.%20Account_Information/account_summary.md) - obtenir l'état actuel du compte
* **Positions :** [opened_orders](../3.%20Positions_Orders/opened_orders.md) - obtenir un instantané des positions actuelles
* **Informations du symbole :** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - obtenir un instantané du prix actuel
