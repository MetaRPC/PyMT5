# Obtenir les données de profondeur de marché

> **Requête :** récupérer les données actuelles de profondeur de marché (carnet d'ordres) pour un symbole abonné.

**Informations sur l'API :**

* **API Python :** `MT5Account.market_book_get(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `MarketBookGet` (définie dans `mt5-term-api-market-info.proto`)
* **Enums dans cette méthode :** 1 enum avec 4 constantes (1 en sortie)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `MarketBookGet(MarketBookGetRequest) -> MarketBookGetReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.MarketBookGet(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_get(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookGetData:
        """
        Obtient les données actuelles de profondeur de marché (DOM) d'un symbole.

        Returns:
            MarketBookGetData: Une liste d'entrées du carnet pour le DOM du symbole.
        """
```

**Message de requête :**

```protobuf
MarketBookGetRequest {
  string symbol = 1;  // Symbol name
}
```

---

## 🔽 Entrée

| Paramètre            | Type                           | Description                                   |
| -------------------- | ------------------------------ | --------------------------------------------- |
| `symbol`             | `str`                          | Nom du symbole (par ex. "EURUSD")             |
| `deadline`           | `Optional[datetime]`           | Échéance pour l'opération (optionnel)         |
| `cancellation_event` | `Optional[asyncio.Event]`      | Événement pour annuler la requête (optionnel) |

---

## ⬆️ Sortie

Retourne un objet `MarketBookGetData`.

**Champs de MarketBookGetData :**

| Champ                  | Type                     | Description                          |
| ---------------------- | ------------------------ | ------------------------------------ |
| `mql_book_infos`       | `list[MrpcMqlBookInfo]`  | Liste des entrées du carnet d'ordres |

**Champs de MrpcMqlBookInfo :**

| Champ                  | Type      | Description                          |
| ---------------------- | --------- | ------------------------------------ |
| `type`                 | `BookType` | Type d'ordre (enum)                 |
| `price`                | `double`  | Niveau de prix                       |
| `volume`               | `int64`   | Volume en lots (legacy)              |
| `volume_real`          | `double`  | Volume réel en lots                  |

---

## 🧱 Enums associés (du proto)

### `BookType`

Utilisé dans `MrpcMqlBookInfo` pour indiquer le type d'entrée du carnet d'ordres.

| Nom de constante        | Valeur | Description                          |
| ----------------------- | ----- | ------------------------------------ |
| `BOOK_TYPE_SELL`        | 0     | Ordre Sell                           |
| `BOOK_TYPE_BUY`         | 1     | Ordre Buy                            |
| `BOOK_TYPE_SELL_MARKET` | 2     | Ordre Sell au prix du marché         |
| `BOOK_TYPE_BUY_MARKET`  | 3     | Ordre Buy au prix du marché          |

**Utilisation :**
```python
from MetaRpcMT5 import mt5_term_api_market_info_pb2 as market_pb2

# Accéder aux valeurs de l'enum
market_pb2.BOOK_TYPE_SELL        # = 0
market_pb2.BOOK_TYPE_BUY         # = 1
```

---

## 💬 L'essentiel

* **Ce que c'est.** Récupère les données de marché de niveau 2 actuelles (carnet d'ordres) pour un symbole.
* **Pourquoi vous en avez besoin.** Analyser la profondeur de marché, la liquidité bid/ask et le flux d'ordres.
* **Abonnement requis.** Vous devez d'abord appeler `market_book_add`.

---

## 🎯 Objectif

Utilisez-le pour :

* Obtenir l'instantané DOM actuel
* Analyser les niveaux de liquidité bid/ask
* Surveiller la profondeur du carnet d'ordres
* Identifier les zones de support/résistance
* Calculer le volume aux différents niveaux de prix
* Détecter les gros ordres (détection d'iceberg)
* Analyser la microstructure du marché

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**[MarketBookGet - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_get_HOW.md)**

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** toutes les méthodes de `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Abonnement requis :** vous devez appeler `market_book_add` avant cette méthode.
* **Données vides :** retourne une liste vide s'il n'y a pas de données DOM disponibles.
* **Prise en charge par le courtier :** tous les courtiers ne fournissent pas de données DOM.
* **Instantané en temps réel :** retourne l'état actuel au moment de la requête.
* **Champs de volume :** utilisez `volume_real` (double) plutôt que `volume` (int64).
* **Niveaux de prix :** triés par prix (meilleur bid/ask en premier).

---

## 🔗 Exemples d'utilisation

### 1) Obtenir les données DOM actuelles

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # D'abord, s'abonner au DOM
        await account.market_book_add("EURUSD")

        # Obtenir les données DOM
        dom_data = await account.market_book_get("EURUSD")

        print(f"[DOM] Profondeur de marché de EURUSD :")
        print(f"Total des niveaux : {len(dom_data.mql_book_infos)}\n")

        print(f"{'Type':<10} {'Prix':<15} {'Volume':<15}")
        print("-" * 45)

        for entry in dom_data.mql_book_infos[:10]:  # Afficher les 10 premiers niveaux
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

    finally:
        await account.channel.close()

asyncio.run(get_dom())
```

### 2) Analyser le spread bid/ask

```python
import asyncio
from MetaRpcMT5 import MT5Account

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

        if not dom_data.mql_book_infos:
            print(f"[WARNING] Aucune donnée DOM disponible pour {symbol}")
            return

        # Séparer les ordres d'achat et de vente
        sell_orders = [e for e in dom_data.mql_book_infos if e.type in [0, 2]]
        buy_orders = [e for e in dom_data.mql_book_infos if e.type in [1, 3]]

        if sell_orders and buy_orders:
            best_ask = min(sell_orders, key=lambda x: x.price)
            best_bid = max(buy_orders, key=lambda x: x.price)

            spread = best_ask.price - best_bid.price
            spread_pips = spread / 0.0001

            print(f"[ANALYSE DU SPREAD] {symbol}")
            print(f"  Meilleur Bid: {best_bid.price:.5f} (Volume: {best_bid.volume_real:.2f})")
            print(f"  Meilleur Ask: {best_ask.price:.5f} (Volume: {best_ask.volume_real:.2f})")
            print(f"  Spread: {spread:.5f} ({spread_pips:.1f} pips)")

    finally:
        await account.channel.close()

asyncio.run(analyze_spread())
```

### 3) Calculer la liquidité totale

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def calculate_liquidity():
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

        # Calculer le volume total par côté
        sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
        buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])
        total_volume = sell_volume + buy_volume

        print(f"[LIQUIDITÉ] {symbol}")
        print(f"  Total des niveaux DOM : {len(dom_data.mql_book_infos)}")
        print(f"  Volume côté BUY : {buy_volume:.2f} lots")
        print(f"  Volume côté SELL : {sell_volume:.2f} lots")
        print(f"  Volume total : {total_volume:.2f} lots")

        if total_volume > 0:
            buy_percent = (buy_volume / total_volume) * 100
            sell_percent = (sell_volume / total_volume) * 100
            print(f"\n  BUY: {buy_percent:.1f}% | SELL: {sell_percent:.1f}%")

            if buy_percent > 60:
                print("  [SIGNAL] Forte liquidité côté BUY")
            elif sell_percent > 60:
                print("  [SIGNAL] Forte liquidité côté SELL")
            else:
                print("  [SIGNAL] Liquidité équilibrée")

    finally:
        await account.channel.close()

asyncio.run(calculate_liquidity())
```

### 4) Trouver les niveaux de support/résistance

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        sorted_levels = sorted(dom_data.mql_book_infos, key=lambda x: x.volume_real, reverse=True)

        print(f"[NIVEAUX CLÉS] {symbol} - Niveaux de plus gros volume :\n")
        print(f"{'Rang':<6} {'Type':<10} {'Prix':<15} {'Volume':<15}")
        print("-" * 50)

        for i, entry in enumerate(sorted_levels[:5], 1):
            entry_type = "SELL" if entry.type in [0, 2] else "BUY"
            print(f"{i:<6} {entry_type:<10} {entry.price:<15.5f} {entry.volume_real:<15.2f}")

        print("\n[NOTE] Les gros regroupements de volume peuvent faire office de support/résistance")

    finally:
        await account.channel.close()

asyncio.run(find_key_levels())
```

### 5) Surveiller le déséquilibre du DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_imbalance(duration: int = 30):
    """Surveiller le déséquilibre du DOM pendant une durée spécifiée"""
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
        print(f"[SURVEILLANCE] Déséquilibre du DOM de {symbol} pendant {duration} secondes\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            dom_data = await account.market_book_get(symbol)

            # Calculer le déséquilibre
            sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
            buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

            if sell_volume + buy_volume > 0:
                imbalance = ((buy_volume - sell_volume) / (buy_volume + sell_volume)) * 100

                # Effacer l'écran
                print("\033[2J\033[H")

                print(f"=== Déséquilibre du DOM de {symbol} ===\n")
                print(f"BUY:  {buy_volume:>8.2f} lots")
                print(f"SELL: {sell_volume:>8.2f} lots")
                print(f"\nDéséquilibre : {imbalance:+.2f}%")

                if imbalance > 20:
                    print("\n[SIGNAL] Forte pression à l'achat")
                elif imbalance < -20:
                    print("\n[SIGNAL] Forte pression à la vente")
                else:
                    print("\n[SIGNAL] Marché équilibré")

            await asyncio.sleep(1)

        await account.market_book_release(symbol)
        print(f"\n[ARRÊTÉ] Surveillance terminée")

    finally:
        await account.channel.close()

asyncio.run(monitor_imbalance(duration=30))
```

### 6) Analyse du volume par prix (VAP)

```python
import asyncio
from MetaRpcMT5 import MT5Account
from collections import defaultdict

async def volume_at_price():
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

        # Regrouper le volume par plages de prix (par ex. plages de 5 pips)
        pip_range = 5
        pip_size = 0.0001
        bin_size = pip_range * pip_size

        volume_bins = defaultdict(float)

        for entry in dom_data.mql_book_infos:
            # Arrondir le prix à la plage la plus proche
            bin_price = round(entry.price / bin_size) * bin_size
            volume_bins[bin_price] += entry.volume_real

        # Trier par prix
        sorted_bins = sorted(volume_bins.items(), key=lambda x: x[0])

        print(f"[VOLUME PAR PRIX] {symbol} (plages de {pip_range} pips)\n")
        print(f"{'Plage de prix':<20} {'Volume':<15} {'Barre':<30}")
        print("-" * 70)

        max_volume = max(volume_bins.values()) if volume_bins else 1

        for price, volume in sorted_bins[:15]:  # Afficher les 15 premières plages
            bar_length = int((volume / max_volume) * 30)
            bar = "#" * bar_length
            print(f"{price:.5f}-{price+bin_size:.5f}  {volume:>8.2f} lots  {bar}")

    finally:
        await account.channel.close()

asyncio.run(volume_at_price())
```

---

## 📚 Voir aussi

* [MarketBookAdd](./market_book_add.md) - S'abonner aux mises à jour DOM
* [MarketBookRelease](./market_book_release.md) - Se désabonner du DOM
* [SymbolInfoTick](../2.%20Symbol_Information/symbol_info_tick.md) - Obtenir les prix de tick actuels
