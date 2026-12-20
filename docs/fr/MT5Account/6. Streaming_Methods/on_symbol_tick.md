# Diffuser les ticks de symboles en temps réel

> **Requête :** s'abonner aux données de ticks en temps réel pour les symboles spécifiés.

**Informations sur l'API :**

* **API Python :** `MT5Account.on_symbol_tick(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.SubscriptionService`
* **Définition proto :** `OnSymbolTick` (définie dans `mt5-term-api-subscriptions.proto`)

### RPC

* **Service :** `mt5_term_api.SubscriptionService`
* **Méthode :** `OnSymbolTick(OnSymbolTickRequest) -> stream OnSymbolTickReply`
* **Client de bas niveau (généré) :** `SubscriptionServiceStub.OnSymbolTick(request, metadata)`

---

## 💬 L'essentiel

* **Ce que c'est.** Flux en temps réel des ticks de prix pour les symboles spécifiés.
* **Pourquoi en avez-vous besoin.** Surveiller les prix en direct, implémenter des stratégies basées sur les ticks, suivre les mouvements du marché.
* **Haute fréquence.** Peut générer de nombreuses mises à jour par seconde en période de trading actif.

---

## 🎯 Objectif

Utilisez-la pour :

* Surveiller les changements de prix en temps réel pour les symboles
* Implémenter des stratégies de trading basées sur les ticks
* Suivre les spreads bid/ask en temps réel
* Construire des tableaux de bord de prix en direct
* Détecter immédiatement les mouvements de prix
* Collecter des données de ticks pour analyse


```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def on_symbol_tick(
        self,
        symbols: list[str],
        cancellation_event: Optional[asyncio.Event] = None,
    ):
        """
        Subscribes to real-time tick data for specified symbols.

        Yields:
            OnSymbolTickData: Async stream of tick data responses.
        """
```

**Message de requête :**

```protobuf
message OnSymbolTickRequest {
  repeated string symbol_names = 1;  // List of symbols to subscribe to
}
```

---

## 🔽 Entrée

| Parameter            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbols`            | `list[str]`                    | Noms de symboles auxquels s'abonner (p. ex. ["EURUSD", "GBPUSD"]) |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler le streaming (optionnel) |

---

## ⬆️ Sortie - Générateur asynchrone

Renvoie un générateur asynchrone qui produit des objets `OnSymbolTickData`.

**Champs de OnSymbolTickData :**

| Field                         | Type                      | Description                          |
| ----------------------------- | ------------------------- | ------------------------------------ |
| `symbol_tick`                 | `MrpcSubscriptionMqlTick` | Données du tick (voir ci-dessous)    |
| `terminal_instance_guid_id`   | `str`                     | Identifiant de l'instance du terminal |

**Champs de MrpcSubscriptionMqlTick :**

| Field         | Type                          | Description                              |
| ------------- | ----------------------------- | ---------------------------------------- |
| `symbol`      | `str`                         | Nom du symbole                           |
| `time`        | `google.protobuf.Timestamp`   | Heure de la dernière mise à jour de prix |
| `time_msc`    | `int64`                       | Heure de la dernière mise à jour de prix (millisecondes) |
| `bid`         | `float64`| Prix Bid actuel                          |
| `ask`         | `float64`| Prix Ask actuel                          |
| `last`        | `float64`| Prix du dernier deal (Last)              |
| `volume`      | `uint64` | Volume pour le prix Last actuel          |
| `volume_real` | `float64`| Volume pour le prix Last actuel (réel)   |
| `flags`       | `uint32` | Flags du tick (indication buy/sell)      |


---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, consultez :
**[OnSymbolTick - Comment ça marche](../HOW_IT_WORK/6. Streaming_Methods_HOW/on_symbol_tick_HOW.md)**

---

## 🧩 Notes & astuces

* **Reconnexion automatique :** toutes les méthodes de streaming `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires avec reconnexion automatique via `execute_stream_with_reconnect`.
* **Générateur asynchrone :** la méthode retourne un générateur asynchrone - utilisez `async for` pour consommer les données.
* **Plusieurs symboles :** vous pouvez vous abonner à plusieurs symboles dans un seul flux.
* **Annulation :** passez un `asyncio.Event` et appelez `event.set()` pour arrêter le flux proprement.
* **Haute fréquence :** les flux de ticks peuvent être à très haute fréquence - assurez-vous que votre traitement est efficace.
* **Gestion des ressources :** annulez toujours les flux une fois terminé pour libérer les ressources.
* **Gestion des erreurs :** les erreurs sont levées sous forme d'exceptions - encadrez-les avec try/except pour les gérer.
* **Gestion de l'UUID :** l'UUID de l'instance du terminal est généré automatiquement par le serveur s'il n'est pas fourni.
  Pour un contrôle explicite (p. ex. dans des scénarios de streaming), passez `id_=uuid4()` au constructeur.

---

## 🔗 Exemples d'utilisation

### 1) Surveiller les ticks en direct pour EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_ticks():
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
        # Subscribe to EURUSD ticks
        async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
            tick = tick_data.symbol_tick
            print(f"{tick.symbol}: Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={tick.ask - tick.bid:.5f}")

    except KeyboardInterrupt:
        print("Arrêt du flux de ticks...")

    finally:
        await account.channel.close()

# Run
asyncio.run(monitor_ticks())
```

### 2) Surveiller plusieurs symboles avec annulation

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_multiple_symbols():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Create cancellation event
    cancel_event = asyncio.Event()

    # Stop after 30 seconds
    async def auto_cancel():
        await asyncio.sleep(30)
        cancel_event.set()
        print("\nArrêt du flux...")

    try:
        # Start auto-cancel task
        cancel_task = asyncio.create_task(auto_cancel())

        # Subscribe to multiple symbols
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread_pips = (tick.ask - tick.bid) * 10000  # for 4-digit pairs

            print(f"[{tick.time_msc}] {tick.symbol}: "
                  f"Bid={tick.bid:.5f}, Ask={tick.ask:.5f}, "
                  f"Spread={spread_pips:.1f} pips")

        await cancel_task

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

### 3) Suivre les statistiques de spread bid-ask

```python
import asyncio
from collections import defaultdict
from MetaRpcMT5 import MT5Account

async def track_spread_stats():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Statistics storage
    spreads = defaultdict(list)
    cancel_event = asyncio.Event()

    async def stop_after_duration(seconds):
        await asyncio.sleep(seconds)
        cancel_event.set()

    try:
        # Stop after 60 seconds
        stop_task = asyncio.create_task(stop_after_duration(60))

        symbols = ["EURUSD", "GBPUSD"]

        async for tick_data in account.on_symbol_tick(
            symbols=symbols,
            cancellation_event=cancel_event
        ):
            tick = tick_data.symbol_tick
            spread = tick.ask - tick.bid
            spreads[tick.symbol].append(spread)

        await stop_task

        # Print statistics
        print("\n=== Statistiques de spread ===")
        for symbol, spread_list in spreads.items():
            avg_spread = sum(spread_list) / len(spread_list)
            min_spread = min(spread_list)
            max_spread = max(spread_list)

            print(f"\n{symbol}:")
            print(f"  Ticks reçus : {len(spread_list)}")
            print(f"  Spread moyen : {avg_spread * 10000:.1f} pips")
            print(f"  Spread min : {min_spread * 10000:.1f} pips")
            print(f"  Spread max : {max_spread * 10000:.1f} pips")

    finally:
        await account.channel.close()

asyncio.run(track_spread_stats())
```

### 4) Système d'alertes de prix

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def price_alert_system():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )
    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    # Set price alerts
    alerts = {
        "EURUSD": {"above": 1.1000, "below": 1.0900},
        "GBPUSD": {"above": 1.2700, "below": 1.2500},
    }

    triggered = set()

    try:
        async for tick_data in account.on_symbol_tick(
            symbols=list(alerts.keys())
        ):
            tick = tick_data.symbol_tick
            symbol = tick.symbol

            if symbol not in alerts:
                continue

            # Check above threshold
            if tick.bid >= alerts[symbol]["above"]:
                alert_key = f"{symbol}_above"
                if alert_key not in triggered:
                    print(f"\n[ALERTE] bid {symbol} {tick.bid:.5f} "
                          f"est AU-DESSUS de {alerts[symbol]['above']:.5f}")
                    triggered.add(alert_key)

            # Check below threshold
            if tick.bid <= alerts[symbol]["below"]:
                alert_key = f"{symbol}_below"
                if alert_key not in triggered:
                    print(f"\n[ALERTE] bid {symbol} {tick.bid:.5f} "
                          f"est EN DESSOUS de {alerts[symbol]['below']:.5f}")
                    triggered.add(alert_key)

            # Stop if all alerts triggered
            if len(triggered) == len(alerts) * 2:
                print("\nToutes les alertes déclenchées. Arrêt...")
                break

    finally:
        await account.channel.close()

asyncio.run(price_alert_system())
```

### 5) Journalisation des ticks en temps réel vers CSV

```python
import asyncio
import csv
from datetime import datetime
from MetaRpcMT5 import MT5Account

async def log_ticks_to_csv():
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

    # Stop after 5 minutes
    async def auto_stop():
        await asyncio.sleep(300)
        cancel_event.set()

    try:
        stop_task = asyncio.create_task(auto_stop())

        # Open CSV file
        with open('ticks.csv', 'w', newline='') as csvfile:
            writer = csv.writer(csvfile)
            writer.writerow(['Timestamp', 'Symbol', 'Bid', 'Ask', 'Last', 'Volume'])

            tick_count = 0

            async for tick_data in account.on_symbol_tick(
                symbols=["EURUSD"],
                cancellation_event=cancel_event
            ):
                tick = tick_data.symbol_tick

                # Write to CSV
                writer.writerow([
                    datetime.fromtimestamp(tick.time_msc / 1000).isoformat(),
                    tick.symbol,
                    tick.bid,
                    tick.ask,
                    tick.last,
                    tick.volume_real
                ])

                tick_count += 1

                if tick_count % 100 == 0:
                    print(f"{tick_count} ticks enregistrés...")
                    csvfile.flush()  # Flush to disk

        await stop_task
        print(f"\nTotal de ticks enregistrés : {tick_count}")

    finally:
        await account.channel.close()

asyncio.run(log_ticks_to_csv())
```

### 6) Surveillance concurrente des ticks avec des tâches

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def process_eurusd_ticks(account):
    """Process EURUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["EURUSD"]):
        tick = tick_data.symbol_tick
        print(f"[EUR] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

async def process_gbpusd_ticks(account):
    """Process GBPUSD ticks"""
    async for tick_data in account.on_symbol_tick(symbols=["GBPUSD"]):
        tick = tick_data.symbol_tick
        print(f"[GBP] {tick.bid:.5f}")
        await asyncio.sleep(0.1)  # Throttle output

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

    try:
        # Run multiple streams concurrently
        await asyncio.gather(
            process_eurusd_ticks(account),
            process_gbpusd_ticks(account),
        )

    except KeyboardInterrupt:
        print("\nArrêt des flux...")

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Voir aussi

* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Obtenir un instantané du tick actuel (ponctuel)
* [OnTrade](./on_trade.md) - Diffuser les événements de trading
* [OnPositionProfit](./on_position_profit.md) - Diffuser les mises à jour de profit des positions
