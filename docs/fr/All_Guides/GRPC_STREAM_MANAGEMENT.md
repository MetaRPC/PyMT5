# Guide de gestion du streaming et des abonnements gRPC

> **Guide complet** pour travailler avec les abonnements en temps réel dans PyMT5

Ce document couvre :

- ✅ **Comment s'abonner correctement** aux streams de données de marché
- ✅ **Comment arrêter les abonnements** sans fuite de ressources
- ✅ **Patterns courants** du plus simple au plus avancé
- ✅ **L'architecture** et les mécanismes de sécurité intégrés
- ✅ **Le dépannage** et les bonnes pratiques

---

## Table des matières

1. [Démarrage rapide - Abonnement simple](#quick-start-simple-subscription)
2. [Méthodes de streaming disponibles](#available-streaming-methods)
3. [Patterns complets (Simple → Avancé)](#complete-patterns-simple-advanced)
4. [Problème : pourquoi les streams nécessitent une gestion](#problem-why-streams-need-management)
5. [Solutions et bonnes pratiques](#solutions-and-best-practices)
6. [Exemples avancés avec enums](#advanced-examples-with-enums)
7. [Streams concurrents multiples](#multiple-concurrent-streams)
8. [Architecture et sécurité](#architecture-notes)
9. [Dépannage](#troubleshooting-and-async-task-leaks)

---

## Démarrage rapide - Abonnement simple

### 1️⃣ Pattern le plus simple (timeout automatique)

**Utilisez asyncio.wait_for** - s'arrête automatiquement une fois le délai écoulé :

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Configuration de la connexion
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # ✅ Stream pendant 10 secondes - s'arrête automatiquement !
    try:
        async def process_ticks():
            tick_count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD", "GBPUSD"]):
                tick_count += 1
                tick = tick_data.symbol_tick
                print(f"[{tick_count}] {tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}")

                if tick_count >= 10:
                    break

        await asyncio.wait_for(process_ticks(), timeout=10.0)
        print("Stream terminé")

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(main())
```

**Quand l'utiliser :** exemples rapides, tests, sessions de surveillance courtes

---

### 2️⃣ Pattern à contrôle manuel

**Pour un contrôle total** - vous décidez quand arrêter :

```python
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

    # ✅ Crée un événement d'annulation
    cancel_event = asyncio.Event()

    async def monitor_prices():
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Prix : {tick.bid:.5f}")

    # Démarre la surveillance en arrière-plan
    monitor_task = asyncio.create_task(monitor_prices())

    # ... effectuez d'autres tâches ...

    # Arrêt au moment voulu
    await asyncio.sleep(5)
    cancel_event.set()  # Signale au stream de s'arrêter
    await asyncio.sleep(0.5)  # Laisse au stream le temps de se nettoyer

    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(main())
```

**Quand l'utiliser :** surveillance à long terme, services en arrière-plan, applications de production

---

## Méthodes de streaming disponibles

### MT5Account (streams bas niveau)

Toutes les méthodes de streaming renvoient des **générateurs asynchrones** qui produisent des objets de données.

| Méthode | Description | Renvoie (générateur asynchrone) |
|--------|-------------|---------------------------|
| `on_symbol_tick()` | Ticks de prix en temps réel pour des symboles | `OnSymbolTickData` |
| `on_trade()` | Événements de trade (ordres exécutés, modifiés, etc.) | `OnTradeData` |
| `on_position_profit()` | Mises à jour du P&L des positions | `OnPositionProfitData` |
| `on_positions_and_pending_orders_tickets()` | Tickets d'ordres/positions | `OnPositionsAndPendingOrdersTicketsData` |
| `on_trade_transaction()` | Événements bas niveau de transaction de trade | `OnTradeTransactionData` |

**Toutes prennent en charge le paramètre `cancellation_event` pour un arrêt propre !**

**Documentation :**

- [Vue d'ensemble des méthodes de streaming](../MT5Account/MT5Account.Master.Overview.md)
- [on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)
- [on_trade](../MT5Account/MT5Account.Master.Overview.md)

**Exemples :**

- `examples/1_lowlevel/03_streaming_methods.py` - Exemples de streaming bas niveau

- `examples/2_service/05_service_streaming.py` - Exemples de streaming niveau intermédiaire

---

## Patterns complets (Simple → Avancé)

### Pattern 1 : exemple rapide (5-10 secondes)

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def quick_stream_example():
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
        # ✅ Timeout automatique - parfait pour les tests
        async def process():
            count = 0
            async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
                tick = tick_data.symbol_tick
                count += 1
                print(f"Tick #{count}: {tick.bid:.5f}")

                if count >= 5:
                    break

        await asyncio.wait_for(process(), timeout=10.0)

    finally:
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(quick_stream_example())
# S'arrête automatiquement après 5 ticks ou 10 secondes ✅
```

---

### Pattern 2 : streaming limité par nombre d'événements

```python
async def event_limited_streaming():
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
    max_events = 100
    count = 0

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            tick = tick_data.symbol_tick
            print(f"[{count}] {tick.symbol}: {tick.bid:.5f}")

            if count >= max_events:
                print(f"Nombre max d'événements ({max_events}) atteint - arrêt")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # Attend un nettoyage propre
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(event_limited_streaming())
```

---

### Pattern 3 : arrêt basé sur une condition

```python
async def condition_based_stop():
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

    try:
        # ✅ Arrêt lorsqu'une condition spécifique est remplie
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            print(f"Prix : {tick.bid:.5f}")

            # Arrêt si le prix franchit le seuil
            if tick.bid > 1.10000:
                print("Prix cible atteint !")
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(condition_based_stop())
```

---

### Pattern 4 : service en arrière-plan avec contrôle manuel

```python
class PriceMonitor:
    def __init__(self, account: MT5Account):
        self.account = account
        self.cancel_event = asyncio.Event()
        self.task = None

    async def start(self, symbols: list[str]):
        """Démarre la surveillance en arrière-plan"""
        self.task = asyncio.create_task(self._monitor_prices(symbols))

    async def _monitor_prices(self, symbols: list[str]):
        """Boucle de surveillance interne"""
        async for tick_data in self.account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=self.cancel_event
        ):
            tick = tick_data.symbol_tick
            self._process_tick(tick)

    def _process_tick(self, tick):
        """Traite chaque tick"""
        print(f"{tick.symbol}: {tick.bid:.5f} / {tick.ask:.5f}")
        # Votre logique ici...

    async def stop(self):
        """Arrête proprement la surveillance"""
        self.cancel_event.set()

        if self.task:
            await asyncio.sleep(0.5)  # Laisse le temps de se nettoyer
            await self.task

# Utilisation :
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

    monitor = PriceMonitor(account)
    await monitor.start(["EURUSD", "GBPUSD"])

    print("Surveillance... Appuyez sur Ctrl+C pour arrêter")
    await asyncio.sleep(30)  # Surveille pendant 30 secondes

    await monitor.stop()
    try:
        await account.disconnect()
    except Exception as e:
        print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(main())
```

---

## Problème : pourquoi les streams nécessitent une gestion

Lorsque vous travaillez avec le streaming gRPC dans PyMT5, comprendre le cycle de vie du stream est essentiel :

**Les abonnements de stream** (`on_symbol_tick`, `on_trade`, etc.) sont des **tâches asynchrones actives avec des connexions réseau** qui continuent de s'exécuter jusqu'à leur arrêt explicite.

---

## Explication du problème

### Ce qui se passe sans nettoyage approprié

```python
# ❌ MAUVAIS : le stream continue de s'exécuter indéfiniment
async def bad_example():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    count = 0
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        count += 1
        print(f"Tick: {tick_data.symbol_tick.bid:.5f}")

        if count >= 10:
            break  # ❌ PROBLÈME : le stream tourne encore en arrière-plan !
                   # ❌ PROBLÈME : la connexion gRPC n'est pas fermée !

    # ❌ Le stream continue de consommer des ressources
    # ❌ La connexion réseau reste ouverte
    # ❌ La mémoire s'accumule progressivement
```

**Résultat :**

- La tâche asynchrone en arrière-plan continue de consommer des ressources
- Le terminal MT5 continue d'envoyer des mises à jour
- **Fuite de tâches asynchrones** - les tâches s'accumulent dans la boucle d'événements
- La connexion réseau reste ouverte
- Plusieurs streams abandonnés = **fuite de ressources sérieuse**

---

## Solutions et bonnes pratiques

## Solution 1 : toujours utiliser cancellation_event ✅

### Pattern 1 : créer cancellation_event tôt

```python
async def proper_cancellation():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ CRITIQUE : crée l'événement d'annulation
    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event  # ✅ Transmet au stream
        ):
            tick = tick_data.symbol_tick
            print(f"Prix : {tick.bid:.5f}")

            if some_condition:
                cancel_event.set()  # ✅ CORRECT : signale l'arrêt
                break

    finally:
        # ✅ CRITIQUE : laisse au stream le temps de se nettoyer
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(proper_cancellation())
```

### Pattern 2 : timeout avec asyncio.wait_for

```python
async def timeout_pattern():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async def stream_with_limit():
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                print(f"Prix : {tick_data.symbol_tick.bid:.5f}")

        # ✅ S'arrête automatiquement après 30 secondes
        await asyncio.wait_for(stream_with_limit(), timeout=30.0)

    except asyncio.TimeoutError:
        print("Le stream a atteint le timeout")
        cancel_event.set()

    finally:
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(timeout_pattern())
```

---

## Solution 2 : toujours nettoyer dans un bloc finally ✅

**CRITIQUE :** déconnectez-vous toujours et attendez le nettoyage du stream

### ✅ CORRECT - Nettoyage approprié

```python
async def proper_cleanup():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Traite les données...
            pass

    finally:
        # ✅ CRITIQUE : séquence de nettoyage appropriée
        # Étape 1 : signale à tous les streams de s'arrêter
        cancel_event.set()

        # Étape 2 : attend un nettoyage propre (0,5-1,0 seconde)
        await asyncio.sleep(0.5)

        # Étape 3 : ferme le canal gRPC
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(proper_cleanup())
```

---

## Erreurs de streaming courantes

### ❌ Erreur 1 : pas d'événement d'annulation

```python
# ❌ FAUX : aucun moyen d'arrêter le stream proprement
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        print(tick_data.symbol_tick.bid)
        # Si vous voulez arrêter - VOUS NE POUVEZ PAS le faire proprement !
```

**Correction :**
```python
# ✅ CORRECT : peut s'arrêter proprement à tout moment
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        print(tick_data.symbol_tick.bid)
        # On peut maintenant appeler cancel_event.set() pour arrêter
```

---

### ❌ Erreur 2 : break sans nettoyage

```python
# ❌ FAUX : break ne nettoie pas les ressources
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        if some_condition:
            break  # ❌ Le stream tourne encore !

    # ❌ Pas de nettoyage - fuite de ressources !
```

**Correction :**
```python
# ✅ CORRECT : nettoyage approprié dans finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            if some_condition:
                cancel_event.set()
                break

    finally:
        await asyncio.sleep(0.5)  # ✅ Temps de nettoyage
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")
```

---

### ❌ Erreur 3 : pas de déconnexion

```python
# ❌ FAUX : le canal n'est jamais fermé
async def bad():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    async for tick_data in account.on_symbol_tick(
        symbols=["EURUSD"],
        cancellation_event=cancel_event
    ):
        # Traite...
        pass

    # ❌ Oubli de se déconnecter - fuite de connexion !
```

**Correction :**
```python
# ✅ CORRECT : toujours se déconnecter dans finally
async def good():
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            # Traite...
            pass

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        await account.disconnect()  # ✅ CRITIQUE : ferme le canal gRPC
```

---

## Exemples avancés avec enums

### Exemple 1 : filtrer les événements de trade par type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_trade_events():
    """
    Surveille les événements de trade et les filtre par type à l'aide des enums protobuf.
    Montre comment travailler avec SUB_ENUM_TRADE_TRANSACTION_TYPE.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Utilisation des enums protobuf pour le filtrage
    ORDER_ADD = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_ADD
    ORDER_DELETE = sub_pb2.SUB_TRADE_TRANSACTION_ORDER_DELETE
    DEAL_ADD = sub_pb2.SUB_TRADE_TRANSACTION_DEAL_ADD

    try:
        print("Surveillance des transactions de trade (filtrées par type)...")

        async for tx_data in account.on_trade_transaction(cancellation_event=cancel_event):
            if tx_data.trade_transaction:
                tx = tx_data.trade_transaction

                # ✅ Filtre par type de transaction à l'aide des enums
                if tx.type == ORDER_ADD:
                    print(f"[NEW ORDER] Ticket={tx.order_ticket}, Symbol={tx.symbol}, "
                          f"Price={tx.price:.5f}, Volume={tx.volume:.2f}")

                elif tx.type == ORDER_DELETE:
                    print(f"[ORDER DELETED] Ticket={tx.order_ticket}")

                elif tx.type == DEAL_ADD:
                    print(f"[NEW DEAL] Deal={tx.deal_ticket}, Order={tx.order_ticket}, "
                          f"Symbol={tx.symbol}, Price={tx.price:.5f}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(filter_trade_events())
```

---

### Exemple 2 : trier et filtrer les positions par profit

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def sort_positions_by_profit():
    """
    Surveille les profits des positions et les trie par P&L.
    Montre un traitement de données avancé avec le streaming.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        print("Surveillance des positions (triées par profit)...")
        print("-" * 60)

        async for profit_data in account.on_position_profit(
            interval_ms=1000,
            ignore_empty=True,
            cancellation_event=cancel_event
        ):
            # ✅ Collecte toutes les positions mises à jour
            positions = list(profit_data.updated_positions)

            if not positions:
                continue

            # ✅ Trie par profit (décroissant - gagnants d'abord)
            positions_sorted = sorted(positions, key=lambda p: p.profit, reverse=True)

            print(f"\n[UPDATE] Total des positions : {len(positions_sorted)}")
            print(f"{'Symbol':<10} {'Ticket':<10} {'Profit':<12} {'Status':<10}")
            print("-" * 60)

            # ✅ Affiche le top 5 des gagnants et le top 5 des perdants
            for pos in positions_sorted[:5]:  # Top 5 des gagnants
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            if len(positions_sorted) > 10:
                print("   ... positions intermédiaires omises ...")

            for pos in positions_sorted[-5:]:  # Top 5 des perdants
                status = "✅ PROFIT" if pos.profit > 0 else "❌ LOSS"
                print(f"{pos.position_symbol:<10} {pos.ticket:<10} {pos.profit:>10.2f}  {status:<10}")

            # ✅ Calcule les statistiques
            total_profit = sum(p.profit for p in positions_sorted)
            winners = sum(1 for p in positions_sorted if p.profit > 0)
            losers = sum(1 for p in positions_sorted if p.profit < 0)

            print("-" * 60)
            print(f"P&L total : {total_profit:+.2f} | Gagnants : {winners} | Perdants : {losers}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(sort_positions_by_profit())
```

---

### Exemple 3 : filtrer les ordres par état et par type

```python
import asyncio
from MetaRpcMT5 import MT5Account
import MetaRpcMT5.mt5_term_api_subscriptions_pb2 as sub_pb2

async def filter_orders_by_state():
    """
    Surveille les événements de trade et filtre les ordres par état et par type.
    Montre un filtrage complexe à l'aide de plusieurs enums.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Définit les valeurs d'enum pour le filtrage
    ORDER_STATE_PLACED = sub_pb2.SUB_ORDER_STATE_PLACED
    ORDER_STATE_FILLED = sub_pb2.SUB_ORDER_STATE_FILLED
    ORDER_STATE_CANCELED = sub_pb2.SUB_ORDER_STATE_CANCELED

    ORDER_TYPE_BUY_LIMIT = sub_pb2.SUB_ORDER_TYPE_BUY_LIMIT
    ORDER_TYPE_SELL_LIMIT = sub_pb2.SUB_ORDER_TYPE_SELL_LIMIT

    try:
        print("Surveillance des ordres en attente (filtrés par état)...")
        print("-" * 70)

        async for trade_data in account.on_trade(cancellation_event=cancel_event):
            event = trade_data.event_data

            # ✅ Traite les nouveaux ordres - ne filtre que les ordres limit en attente
            for order in event.new_orders:
                if order.order_type in [ORDER_TYPE_BUY_LIMIT, ORDER_TYPE_SELL_LIMIT]:
                    order_type_str = "BUY LIMIT" if order.order_type == ORDER_TYPE_BUY_LIMIT else "SELL LIMIT"
                    print(f"[NEW PENDING] {order_type_str} #{order.ticket}: "
                          f"{order.symbol} @ {order.price_open:.5f} "
                          f"Vol={order.volume_initial:.2f} SL={order.stop_loss:.5f}")

            # ✅ Traite les ordres dont l'état a changé - n'affiche que filled ou cancelled
            for state_change in event.state_changed_orders:
                current = state_change.current_order
                previous = state_change.previous_order

                if current.state == ORDER_STATE_FILLED:
                    print(f"[FILLED] L'ordre #{current.ticket} a été exécuté : "
                          f"{current.symbol} @ {current.price_current:.5f}")

                elif current.state == ORDER_STATE_CANCELED:
                    print(f"[CANCELED] L'ordre #{current.ticket} a été annulé : "
                          f"{current.symbol}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(filter_orders_by_state())
```

---

### Exemple 4 : agrégation de ticks multi-symboles avec tri

```python
import asyncio
from collections import defaultdict
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def aggregate_and_sort_ticks():
    """
    Agrège les ticks de plusieurs symboles et les trie par spread.
    Montre un traitement de données avancé avec plusieurs symboles.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    # ✅ Suit le dernier tick de chaque symbole
    latest_ticks = {}
    tick_counts = defaultdict(int)

    symbols = ["EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "USDCAD"]

    try:
        print(f"Surveillance de {len(symbols)} symboles, tri par spread...")
        print("-" * 80)

        update_interval = 5  # Affiche les résultats triés tous les 5 ticks
        total_ticks = 0

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick

            # ✅ Met à jour le dernier tick du symbole
            latest_ticks[tick.symbol] = tick
            tick_counts[tick.symbol] += 1
            total_ticks += 1

            # ✅ Tous les N ticks, affiche un récapitulatif trié
            if total_ticks % update_interval == 0:
                print(f"\n[{datetime.now().strftime('%H:%M:%S')}] Récapitulatif des ticks (triés par spread) :")
                print("-" * 80)
                print(f"{'Rank':<6} {'Symbol':<10} {'Bid':<12} {'Ask':<12} {'Spread':<10} {'Ticks':<8}")
                print("-" * 80)

                # ✅ Calcule les spreads et trie
                symbol_spreads = []
                for symbol, tick in latest_ticks.items():
                    spread = tick.ask - tick.bid
                    symbol_spreads.append((symbol, tick, spread))

                # Trie par spread (croissant - le plus serré d'abord)
                symbol_spreads.sort(key=lambda x: x[2])

                # ✅ Affiche les résultats triés
                for rank, (symbol, tick, spread) in enumerate(symbol_spreads, 1):
                    spread_pips = spread * 10000  # Pour les paires à 4 chiffres
                    print(f"{rank:<6} {symbol:<10} {tick.bid:<12.5f} {tick.ask:<12.5f} "
                          f"{spread_pips:<10.1f} {tick_counts[symbol]:<8}")

                print("-" * 80)
                print(f"Total des ticks reçus : {total_ticks}")

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(aggregate_and_sort_ticks())
```

---

## Streams concurrents multiples

### Exemple : exécuter plusieurs streams simultanément

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def multiple_concurrent_streams():
    """
    Exécute plusieurs méthodes de streaming en parallèle.
    Montre une gestion appropriée de plusieurs streams.
    """
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    # ✅ Un seul événement d'annulation pour TOUS les streams
    cancel_event = asyncio.Event()

    async def stream_ticks():
        """Surveille les données de tick"""
        try:
            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick
                print(f"[TICK] {tick.symbol}: {tick.bid:.5f}")
        except Exception as e:
            print(f"[TICK ERROR] {e}")

    async def stream_trades():
        """Surveille les événements de trade"""
        try:
            async for trade_data in account.on_trade(cancellation_event=cancel_event):
                print(f"[TRADE] Événement reçu : {trade_data.type}")
        except Exception as e:
            print(f"[TRADE ERROR] {e}")

    async def stream_profits():
        """Surveille les profits des positions"""
        try:
            async for profit_data in account.on_position_profit(
                interval_ms=2000,
                ignore_empty=True,
                cancellation_event=cancel_event
            ):
                total_positions = len(profit_data.updated_positions)
                print(f"[PROFIT] {total_positions} positions mises à jour")
        except Exception as e:
            print(f"[PROFIT ERROR] {e}")

    async def auto_stop(duration: float):
        """Arrêt automatique après une durée donnée"""
        await asyncio.sleep(duration)
        print(f"\n[STOP] Arrêt automatique après {duration} secondes...")
        cancel_event.set()

    try:
        print("Démarrage de plusieurs streams concurrents...")
        print("-" * 60)

        # ✅ Exécute tous les streams en parallèle
        await asyncio.gather(
            stream_ticks(),
            stream_trades(),
            stream_profits(),
            auto_stop(30.0)  # Arrête tout après 30 secondes
        )

    finally:
        # ✅ S'assure que l'événement d'annulation est défini
        cancel_event.set()

        # ✅ Attend que tous les streams se nettoient
        await asyncio.sleep(0.5)

        # ✅ Déconnexion (ferme le canal)
        try:
            await account.disconnect()
            print("[DONE] Tous les streams arrêtés proprement")
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

asyncio.run(multiple_concurrent_streams())
```

---

## Notes d'architecture

### Comment fonctionne le streaming Python dans MT5Account

**🔑 Compréhension essentielle :**

**TOUTES les méthodes de streaming** (`on_symbol_tick`, `on_trade`, `on_position_profit`, `on_trade_transaction`, `on_positions_and_pending_orders_tickets`) utilisent en interne le **même mécanisme caché** : `execute_stream_with_reconnect`.

C'est pourquoi :
- Le comportement de la boucle while s'applique à **TOUTES** les opérations de streaming
- Le mécanisme `cancellation_event` est requis pour **TOUTES** les méthodes de streaming
- Les règles de nettoyage des ressources sont **identiques** pour toutes les opérations de streaming

**Les utilisateurs ne voient pas cela directement** - lorsque vous appelez `account.on_symbol_tick()`, en interne cela appelle `execute_stream_with_reconnect` qui contient la boucle de reconnexion infinie.

**Flux de données :**

```
Code utilisateur (boucle async for)
    ↓
Générateur asynchrone (produit des données)
    ↓
execute_stream_with_reconnect (tâche asynchrone en arrière-plan)
    ↓
gRPC ClientStream
    ↓
Réseau (vers le terminal MT5)
```

**Propagation de l'annulation :**
```
Code utilisateur → cancellation_event → générateur asynchrone → appel gRPC → Réseau
```

**Lorsque vous définissez cancellation_event :**

1. L'utilisateur appelle `cancel_event.set()` dans son code
2. La boucle while vérifie la condition à l'itération suivante :
   ```python
   while cancellation_event is None or not cancellation_event.is_set():
   # Après .set() → les deux conditions sont False → la boucle S'ARRÊTE
   ```
3. L'itération courante se termine (async for produit les dernières données)
4. Le bloc `finally` s'exécute → `stream.cancel()` ferme le stream gRPC ✅
5. La boucle se termine (aucun nouveau stream créé)
6. La connexion réseau se ferme
7. Les ressources sont libérées ✅

**Point clé :** la boucle while vérifie `cancellation_event.is_set()` **à chaque itération**. Appeler `.set()` fait sortir la boucle une fois le stream courant terminé.

### Mécanisme de nettoyage de MT5Account

⚠️ **Important :** ce mécanisme est **interne à TOUTES les méthodes de streaming**. Lorsque vous appelez n'importe quelle méthode de streaming (`on_symbol_tick`, `on_trade`, etc.), vous utilisez en réalité `execute_stream_with_reconnect` en coulisses.

La méthode `execute_stream_with_reconnect` dispose d'une logique de reconnexion intégrée avec nettoyage automatique du stream :

```python
# Dans MT5Account (structure réelle)
async def execute_stream_with_reconnect(..., cancellation_event):
    # ⚠️ CRITIQUE : boucle de reconnexion infinie
    while cancellation_event is None or not cancellation_event.is_set():
        reconnect_required = False
        stream = None

        try:
            stream = stream_invoker(request, headers)
            async for response in stream:
                # Produit les données vers l'utilisateur
                yield data

        except grpc.aio.AioRpcError as ex:
            if ex.code() == grpc.StatusCode.UNAVAILABLE:
                reconnect_required = True  # Erreur réseau → tente une reconnexion
            else:
                raise

        finally:
            if stream:
                stream.cancel()  # ✅ Ferme TOUJOURS le stream gRPC courant

        # Logique de reconnexion
        if reconnect_required:
            await asyncio.sleep(0.5)
            await self.reconnect()
            # ⚠️ La boucle continue → crée un NOUVEAU stream
        else:
            break  # Sortie uniquement ici
```

**Ce que cela signifie :**

✅ **Ce qu'il FAIT :**
- Ferme automatiquement le stream gRPC courant (dans le bloc `finally`)
- Gère les erreurs réseau avec reconnexion automatique
- Nettoie les ressources de chaque stream individuel

⚠️ **Ce qu'il NE FAIT PAS :**
- **Arrêter la boucle de reconnexion** sans `cancellation_event`
- **Empêcher la création de nouveaux streams**

**Compréhension essentielle :**

```python
# ❌ SANS cancellation_event :
async for tick in account.on_symbol_tick(["EURUSD"]):  # Pas de cancellation_event !
    if count >= 10:
        break  # L'utilisateur fait break → le stream courant se ferme ✅
                # MAIS la boucle while continue → crée un NOUVEAU stream ❌
                # → FUITE : un stream orphelin continue de tourner

# ✅ AVEC cancellation_event :
cancel_event = asyncio.Event()
async for tick in account.on_symbol_tick(["EURUSD"], cancellation_event=cancel_event):
    if count >= 10:
        cancel_event.set()  # Arrête la boucle while ✅
        break               # Le stream courant se ferme ✅
                            # → PROPRE : aucun nouveau stream créé
```

**En résumé :**

- ✅ `stream.cancel()` nettoie le stream **courant**
- ❌ **Seul** `cancellation_event.set()` arrête la **boucle while de reconnexion**
- 🔑 **Comment ça marche** : `while cancellation_event is None or not cancellation_event.is_set()` vérifie à chaque itération
- 🔴 **Sans cancellation_event** → la condition while est toujours True → la boucle tourne indéfiniment → **FUITE**
- 🔴 **Avec cancellation_event mais sans .set()** → la condition while reste True → la boucle tourne indéfiniment → **FUITE**
- ✅ **Avec cancellation_event.set()** → la condition while devient False → la boucle s'arrête → **PROPRE**
- ✅ **Vous DEVEZ appeler `disconnect()`** pour libérer la connexion gRPC (cela ferme le canal)

---

## Recommandations

### ✅ À FAIRE :

1. **Toujours utiliser `cancellation_event`** avec les méthodes de streaming
2. **Toujours appeler `cancel_event.set()`** avant de sortir
3. **Toujours utiliser des blocs `try/finally`** pour le nettoyage
4. **Toujours attendre 0,5-1,0 seconde** après avoir défini cancellation_event
5. **Toujours se déconnecter** dans le bloc finally : `await account.disconnect()`
6. **Utiliser `asyncio.wait_for()`** pour les timeouts automatiques
7. **Utiliser `asyncio.gather()`** pour exécuter plusieurs streams en parallèle

### ❌ À NE PAS FAIRE :

1. **Ne jamais démarrer un stream sans cancellation_event**
2. **Ne jamais sortir de la boucle (break) sans définir cancellation_event**
3. **Ne jamais oublier le bloc finally** avec le code de nettoyage
4. **Ne jamais ignorer le délai d'attente** après l'annulation
5. **Ne jamais laisser le canal ouvert** après le streaming
6. **Ne jamais ignorer les exceptions** provenant des streams

---

## Dépannage et fuites de tâches asynchrones

### Vérifier les fuites de tâches

```python
import asyncio

async def check_task_leaks():
    # Avant le streaming
    before = len(asyncio.all_tasks())
    print(f"Tâches avant : {before}")

    # Votre code de streaming ici...
    account = MT5Account(user=12345, password="password", grpc_server="mt5.mrpc.pro:443")
    await account.connect_by_server_name(server_name="YourBroker-Demo", base_chart_symbol="EURUSD")

    cancel_event = asyncio.Event()

    try:
        count = 0
        async for tick_data in account.on_symbol_tick(
            symbols=["EURUSD"],
            cancellation_event=cancel_event
        ):
            count += 1
            if count >= 5:
                break

    finally:
        cancel_event.set()
        await asyncio.sleep(0.5)
        try:
            await account.disconnect()
        except Exception as e:
            print(f"⚠️  Avertissement de déconnexion : {e}")

    # Après le streaming (attend un peu pour le nettoyage)
    await asyncio.sleep(1.0)
    after = len(asyncio.all_tasks())
    print(f"Tâches après : {after}")
    print(f"Tâches ayant fuité : {after - before}")
    # Devrait être 0-1 si le nettoyage est correct

asyncio.run(check_task_leaks())
```

### Déboguer les tâches en attente

```python
import asyncio

async def debug_pending_tasks():
    # Récupère toutes les tâches
    tasks = asyncio.all_tasks()

    print(f"Total des tâches en attente : {len(tasks)}")
    print("-" * 60)

    for i, task in enumerate(tasks, 1):
        print(f"Tâche {i}: {task.get_name()}")
        print(f"  Coro: {task.get_coro()}")
        print(f"  Done: {task.done()}")
        if not task.done():
            print(f"  ⚠️  TOUJOURS EN COURS D'EXÉCUTION !")
        print()
```

### Patterns de fuite courants

1. **Ne pas utiliser cancellation_event :**
   ```python
   # ❌ Fuite : le stream ne s'arrête jamais
   async for data in account.on_symbol_tick(symbols=["EURUSD"]):
       # Oubli du paramètre cancellation_event
       pass
   ```

2. **Ne pas définir cancellation_event :**
   ```python
   # ❌ Fuite : le stream continue de tourner après le break
   cancel_event = asyncio.Event()
   async for data in account.on_symbol_tick(symbols=["EURUSD"], cancellation_event=cancel_event):
       if condition:
           break  # Oubli de cancel_event.set()
   ```

3. **Ne pas fermer le canal :**
   ```python
   # ❌ Fuite : la connexion reste ouverte
   cancel_event.set()
   await asyncio.sleep(0.5)
   # Oubli de await account.disconnect()
   ```

---

## Voir aussi

* **[Vue d'ensemble des méthodes de streaming](../MT5Account/MT5Account.Master.Overview.md)** - Documentation complète des méthodes de streaming
* **[on_symbol_tick](../MT5Account/MT5Account.Master.Overview.md)** - Référence du streaming de ticks
* **[on_trade](../MT5Account/MT5Account.Master.Overview.md)** - Référence des événements de trade
* **[Documentation asyncio Python](https://docs.python.org/3/library/asyncio.html)** - Guide officiel d'asyncio
* **[gRPC Python](https://grpc.io/docs/languages/python/)** - Guide officiel gRPC Python

---

**Rappel :** les streams sont des outils puissants pour les données de marché en temps réel, mais ils nécessitent une gestion appropriée du cycle de vie. Maîtrisez cancellation_event, nettoyez toujours dans les blocs finally, et votre code de streaming sera robuste et sans fuite. Bon streaming ! 🚀
