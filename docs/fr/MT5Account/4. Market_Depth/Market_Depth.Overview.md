# MT5Account - Profondeur de marché - Vue d'ensemble

> Abonnez-vous aux données de profondeur de marché (DOM), récupérez-les et gérez-les : surveillez le carnet d'ordres, analysez la liquidité, suivez les niveaux bid/ask.

## 📁 Ce que contient cette section

### Opérations DOM

* **[market_book_add](./market_book_add.md)** - s'abonner aux mises à jour DOM d'un symbole.
* **[market_book_get](./market_book_get.md)** - récupérer les données DOM actuelles.
* **[market_book_release](./market_book_release.md)** - se désabonner des mises à jour DOM.

---

## 📚 Tutoriels pas à pas

**Note :** toutes les opérations DOM sont des méthodes asynchrones. Consultez les pages de chaque méthode pour des exemples détaillés.

* **[market_book_add](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)** - Exemples d'abonnement
* **[market_book_get](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)** - Patterns d'analyse du DOM
* **[market_book_release](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)** - Exemples de nettoyage des ressources

---

## 🧭 En langage simple

* **market_book_add** -> **s'abonner** aux données de marché de niveau 2 (carnet d'ordres).
* **market_book_get** -> **récupérer** l'instantané DOM actuel avec les niveaux bid/ask.
* **market_book_release** -> **se désabonner** et libérer les ressources une fois terminé.

> Règle générale : **abonnez-vous une fois** avec `market_book_add`, **interrogez à plusieurs reprises** avec `market_book_get`, **nettoyez** avec `market_book_release`.

---

## Choix rapide

| Si vous avez besoin de...                        | Utilisez              | Retourne                   | Entrées clés                        |
| ------------------------------------------------ | --------------------- | -------------------------- | ----------------------------------- |
| Vous abonner aux mises à jour DOM                | `market_book_add`     | MarketBookAddData          | symbol                              |
| Obtenir l'instantané du carnet d'ordres actuel   | `market_book_get`     | MarketBookGetData          | symbol                              |
| Vous désabonner du DOM                           | `market_book_release` | MarketBookReleaseData      | symbol                              |
| Analyser la liquidité bid/ask                    | `market_book_get`     | MarketBookGetData          | symbol                              |
| Surveiller le flux d'ordres                      | `market_book_get`     | MarketBookGetData          | symbol (en boucle)                  |
| Trouver les niveaux de support/résistance        | `market_book_get`     | MarketBookGetData          | symbol                              |

---

## ℹ️ Références croisées et pièges

* **Prise en charge par le courtier :** tous les courtiers ne fournissent pas de données DOM - vérifiez auprès de votre courtier.
* **Abonnement requis :** vous devez appeler `market_book_add` avant `market_book_get`.
* **Le symbole doit être sélectionné :** assurez-vous que le symbole est dans le Market Watch avant de vous abonner.
* **Toujours libérer :** appelez `market_book_release` une fois terminé pour libérer les ressources.
* **Données vides :** retourne une liste vide s'il n'y a pas de données DOM disponibles ou en l'absence d'abonnement.
* **Méthodes asynchrones :** toutes les opérations DOM sont asynchrones - utilisez `await`.
* **Reconnexion automatique :** toutes les méthodes disposent d'une reconnexion intégrée via `execute_with_reconnect`.
* **Par symbole :** abonnez-vous/désabonnez-vous à chaque symbole séparément.
* **Enum de type :** dans `MrpcMqlBookInfo`, les types 0 et 2 = ordres SELL, les types 1 et 3 = ordres BUY.
* **Champs de volume :** utilisez `volume_real` (double) plutôt que `volume` (int64).
* **Données en temps réel :** le DOM est mis à jour en temps réel, appelez `market_book_get` de façon répétée pour la surveillance.

---

## 🟢 Extraits minimaux

```python
import asyncio
from MetaRpcMT5 import MT5Account

# S'abonner au DOM
async def subscribe_dom():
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
        # S'abonner au DOM de EURUSD
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCÈS] Abonné au DOM de EURUSD")
        else:
            print(f"[ÉCHEC] Abonnement impossible")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

```python
# Obtenir les données DOM
async def get_dom():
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
        # S'abonner d'abord
        await account.market_book_add("EURUSD")

        # Obtenir l'instantané DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] EURUSD a {len(dom_data.mql_book_infos)} niveaux")

        for entry in dom_data.mql_book_infos[:5]:  # Afficher les 5 premiers
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<6} {entry.price:.5f} Vol: {entry.volume_real:.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

```python
# Se désabonner du DOM
async def unsubscribe_dom():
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
        # S'abonner
        await account.market_book_add("EURUSD")

        # Faire l'analyse...
        dom_data = await account.market_book_get("EURUSD")
        print(f"[ANALYSE] {len(dom_data.mql_book_infos)} niveaux")

        # Se désabonner une fois terminé
        result = await account.market_book_release("EURUSD")

        if result.closed_successfully:
            print(f"[SUCCÈS] DOM libéré")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

```python
# Flux de travail DOM complet
async def dom_workflow():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    symbol = "EURUSD"

    try:
        # 1. S'abonner au DOM
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Impossible de s'abonner à {symbol}")
            return

        print(f"[1] Abonné au DOM de {symbol}")

        # 2. Surveiller le DOM pendant 10 secondes
        print(f"[2] Surveillance du DOM...")

        for i in range(10):
            dom_data = await account.market_book_get(symbol)

            # Calculer la liquidité
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            print(f"  [{i+1}/10] Niveaux : {len(dom_data.mql_book_infos)}, "
                  f"BUY: {buy_volume:.2f}, SELL: {sell_volume:.2f}")

            await asyncio.sleep(1)

        # 3. Se désabonner
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[3] DOM libéré avec succès")

    finally:
        await account.channel.close()

asyncio.run(dom_workflow())
```

```python
# Analyser le spread bid/ask
async def analyze_spread():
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
        symbol = "EURUSD"

        # S'abonner et obtenir le DOM
        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Séparer les ordres d'achat et de vente
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[SPREAD] {symbol}")
            print(f"  Meilleur Bid: {best_bid.price:.5f}")
            print(f"  Meilleur Ask: {best_ask.price:.5f}")
            print(f"  Spread: {spread_pips:.1f} pips")

        # Nettoyage
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

```python
# Surveiller plusieurs symboles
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

    symbols = ["EURUSD", "GBPUSD", "USDJPY"]

    try:
        # S'abonner à tous les symboles
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"[ABONNÉ] {symbol}")

        # Surveiller tous les symboles
        print("\n[SURVEILLANCE] DOM pour tous les symboles :")

        for _ in range(5):  # Surveiller pendant 5 itérations
            print("\n" + "="*50)

            for symbol in symbols:
                dom_data = await account.market_book_get(symbol)

                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"{symbol:<8} Niveaux : {len(dom_data.mql_book_infos):<4} "
                      f"BUY: {buy_volume:>8.2f}  SELL: {sell_volume:>8.2f}")

            await asyncio.sleep(2)

        # Se désabonner de tous les symboles
        print("\n[LIBÉRATION] Tous les abonnements...")
        for symbol in symbols:
            await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(monitor_multiple_symbols())
```

```python
# Context manager pour un nettoyage automatique
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager pour le nettoyage automatique de l'abonnement DOM"""
    try:
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Échec de l'abonnement au DOM de {symbol}")
        yield
    finally:
        await account.market_book_release(symbol)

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
        # Le DOM est automatiquement libéré à la sortie
        async with dom_subscription(account, "EURUSD"):
            dom_data = await account.market_book_get("EURUSD")
            print(f"[DOM] {len(dom_data.mql_book_infos)} niveaux")

    finally:
        await account.channel.close()

asyncio.run(main())
```

```python
# Trouver les niveaux de liquidité clés
async def find_key_levels():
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
        symbol = "EURUSD"

        await account.market_book_add(symbol)
        dom_data = await account.market_book_get(symbol)

        # Trouver les 5 niveaux de plus gros volume
        sorted_levels = sorted(dom_data.mql_book_infos,
                             key=lambda x: x.volume_real,
                             reverse=True)

        print(f"[NIVEAUX CLÉS] {symbol} - Top 5 des niveaux de volume :\n")

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i}. {entry_type:<6} {entry.price:.5f} - {entry.volume_real:.2f} lots")

        # Nettoyage
        await account.market_book_release(symbol)

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

---

## 📚 Voir aussi

* **Symboles :** [symbol_select](../2.%20Symbol_Information/symbol_select.md) - ajouter un symbole au Market Watch avant de s'abonner
* **Prix :** [symbol_info_tick](../2.%20Symbol_Information/symbol_info_tick.md) - obtenir les prix de tick actuels
* **Streaming :** [on_symbol_tick](../6.%20Streaming_Methods/on_symbol_tick.md) - flux de ticks en temps réel
