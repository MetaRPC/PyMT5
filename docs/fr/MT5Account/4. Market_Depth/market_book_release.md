# Se désabonner de la profondeur de marché

> **Requête :** se désabonner des mises à jour de la profondeur de marché (carnet d'ordres) pour un symbole.

**Informations sur l'API :**

* **API Python :** `MT5Account.market_book_release(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `MarketBookRelease` (définie dans `mt5-term-api-market-info.proto`)
* **Enums dans cette méthode :** 0 enum (résultat booléen simple)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `MarketBookRelease(MarketBookReleaseRequest) -> MarketBookReleaseReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.MarketBookRelease(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_release(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookReleaseData:
        """
        Ferme la profondeur de marché (DOM) d'un symbole et se désabonne des mises à jour.

        Returns:
            MarketBookReleaseData: Résultat du désabonnement.
        """
```

**Message de requête :**

```protobuf
MarketBookReleaseRequest {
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

Retourne un objet `MarketBookReleaseData`.

**Champs de MarketBookReleaseData :**

| Champ                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `closed_successfully`  | `bool` | True si le désabonnement a réussi    |

---

## 💬 L'essentiel

* **Ce que c'est.** Se désabonne des données de marché de niveau 2 (carnet d'ordres) pour un symbole.
* **Pourquoi vous en avez besoin.** Nettoyer les ressources et arrêter de recevoir les mises à jour DOM lorsqu'elles ne sont plus nécessaires.
* **Bonne pratique.** Appelez-le toujours une fois la surveillance du DOM terminée pour libérer les ressources.

---

## 🎯 Objectif

Utilisez-le pour :

* Vous désabonner des mises à jour DOM
* Libérer les ressources système
* Nettoyer après l'analyse du DOM
* Arrêter la surveillance de la profondeur de marché
* Gérer le cycle de vie de l'abonnement
* Réduire l'utilisation de la bande passante

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**[MarketBookRelease - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_release_HOW.md)**

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** toutes les méthodes de `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Nettoyage des ressources :** appelez toujours cette méthode une fois la surveillance du DOM terminée.
* **Pas d'erreur en l'absence d'abonnement :** peut être appelée en toute sécurité même sans abonnement en cours.
* **Par symbole :** chaque symbole doit être libéré séparément.
* **Jumelée avec add :** chaque `market_book_add` doit avoir un `market_book_release` correspondant.
* **Nettoyage de session :** les abonnements persistent jusqu'à leur libération explicite ou la fin de la session.
* **Vérifier le succès :** vérifiez toujours que `closed_successfully == True`.

---

## 🔗 Exemples d'utilisation

### 1) Désabonnement basique

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        symbol = "EURUSD"

        # S'abonner au DOM
        add_result = await account.market_book_add(symbol)
        if add_result.opened_successfully:
            print(f"[SUBSCRIBED] DOM de {symbol}")

        # Faire une analyse...
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} niveaux DOM")

        # Se désabonner une fois terminé
        release_result = await account.market_book_release(symbol)
        if release_result.closed_successfully:
            print(f"[UNSUBSCRIBED] DOM de {symbol} libéré")

    finally:
        await account.channel.close()

asyncio.run(unsubscribe_dom())
```

### 2) Pattern du context manager

```python
import asyncio
from MetaRpcMT5 import MT5Account
from contextlib import asynccontextmanager

@asynccontextmanager
async def dom_subscription(account, symbol):
    """Context manager pour le nettoyage automatique de l'abonnement DOM"""
    try:
        # S'abonner
        result = await account.market_book_add(symbol)
        if not result.opened_successfully:
            raise Exception(f"Échec de l'abonnement au DOM de {symbol}")

        print(f"[SUBSCRIBED] DOM de {symbol}")
        yield
    finally:
        # Toujours libérer à la sortie
        await account.market_book_release(symbol)
        print(f"[RELEASED] DOM de {symbol}")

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
        async with dom_subscription(account, "EURUSD"):
            # Le DOM est actif ici
            dom_data = await account.market_book_get("EURUSD")
            print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} niveaux DOM")
        # Le DOM est automatiquement libéré ici

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 3) Libérer plusieurs symboles

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def release_multiple_symbols():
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
        # S'abonner à plusieurs symboles
        print("[SUBSCRIBING] À plusieurs symboles...")
        for symbol in symbols:
            result = await account.market_book_add(symbol)
            if result.opened_successfully:
                print(f"  [OK] {symbol} abonné")

        # Faire une analyse...
        await asyncio.sleep(5)

        # Libérer tous les symboles
        print("\n[RELEASING] Tous les abonnements...")
        for symbol in symbols:
            result = await account.market_book_release(symbol)
            if result.closed_successfully:
                print(f"  [OK] {symbol} libéré")

    finally:
        await account.channel.close()

asyncio.run(release_multiple_symbols())
```

### 4) Gestion des erreurs et nettoyage

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def safe_dom_usage():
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
    subscribed = False

    try:
        # S'abonner
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Échec de l'abonnement à {symbol}")
            return

        subscribed = True
        print(f"[SUBSCRIBED] DOM de {symbol}")

        # Effectuer l'analyse
        dom_data = await account.market_book_get(symbol)
        print(f"[ANALYSIS] {len(dom_data.mql_book_infos)} niveaux")

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")

    except Exception as e:
        print(f"[ERROR] Erreur inattendue : {e}")

    finally:
        # Toujours nettoyer si abonné
        if subscribed:
            try:
                release_result = await account.market_book_release(symbol)
                if release_result.closed_successfully:
                    print(f"[CLEANUP] DOM de {symbol} libéré avec succès")
                else:
                    print(f"[WARNING] Échec de la libération du DOM de {symbol}")
            except Exception as e:
                print(f"[CLEANUP ERROR] {e}")

        await account.channel.close()

asyncio.run(safe_dom_usage())
```

### 5) Classe de gestion des abonnements

```python
import asyncio
from MetaRpcMT5 import MT5Account

class DOMSubscriptionManager:
    def __init__(self, account):
        self.account = account
        self.active_subscriptions = set()

    async def subscribe(self, symbol: str):
        """S'abonner au DOM avec suivi"""
        result = await self.account.market_book_add(symbol)

        if result.opened_successfully:
            self.active_subscriptions.add(symbol)
            print(f"[SUBSCRIBED] {symbol} (Total : {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Impossible de s'abonner à {symbol}")
            return False

    async def unsubscribe(self, symbol: str):
        """Se désabonner du DOM"""
        if symbol not in self.active_subscriptions:
            print(f"[WARNING] {symbol} ne figure pas dans les abonnements actifs")
            return False

        result = await self.account.market_book_release(symbol)

        if result.closed_successfully:
            self.active_subscriptions.remove(symbol)
            print(f"[UNSUBSCRIBED] {symbol} (Restants : {len(self.active_subscriptions)})")
            return True
        else:
            print(f"[FAILED] Impossible de se désabonner de {symbol}")
            return False

    async def release_all(self):
        """Libérer tous les abonnements actifs"""
        print(f"[RELEASING] Les {len(self.active_subscriptions)} abonnements...")

        for symbol in list(self.active_subscriptions):
            await self.unsubscribe(symbol)

        print(f"[DONE] Tous les abonnements ont été libérés")

    def list_active(self):
        """Lister tous les abonnements actifs"""
        return list(self.active_subscriptions)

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

    manager = DOMSubscriptionManager(account)

    try:
        # S'abonner à plusieurs symboles
        await manager.subscribe("EURUSD")
        await manager.subscribe("GBPUSD")
        await manager.subscribe("USDJPY")

        print(f"\n[ACTIVE] Abonnements : {manager.list_active()}")

        # Faire une analyse...
        await asyncio.sleep(5)

        # Libérer un symbole spécifique
        await manager.unsubscribe("GBPUSD")

        # Libérer tous les restants
        await manager.release_all()

    finally:
        await account.channel.close()

asyncio.run(main())
```

### 6) Fonction utilitaire d'instantané DOM temporaire

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def get_dom_snapshot(account, symbol: str):
    """
    Fonction utilitaire pour obtenir rapidement un instantané DOM avec nettoyage automatique.
    S'abonner -> Obtenir les données -> Libérer
    """
    try:
        # S'abonner
        add_result = await account.market_book_add(symbol)
        if not add_result.opened_successfully:
            print(f"[ERROR] Échec de l'abonnement à {symbol}")
            return None

        # Obtenir les données DOM
        dom_data = await account.market_book_get(symbol)

        return dom_data

    finally:
        # Toujours libérer
        try:
            await account.market_book_release(symbol)
        except Exception as e:
            print(f"[WARNING] Erreur de nettoyage : {e}")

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
        symbols = ["EURUSD", "GBPUSD", "USDJPY"]

        for symbol in symbols:
            print(f"\n[SNAPSHOT] Récupération du DOM de {symbol}...")

            dom_data = await get_dom_snapshot(account, symbol)

            if dom_data:
                sell_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [0, 2])
                buy_volume = sum(e.volume_real for e in dom_data.mql_book_infos if e.type in [1, 3])

                print(f"  Niveaux : {len(dom_data.mql_book_infos)}")
                print(f"  Volume BUY : {buy_volume:.2f} lots")
                print(f"  Volume SELL : {sell_volume:.2f} lots")

            await asyncio.sleep(1)  # Brève pause entre les instantanés

    finally:
        await account.channel.close()

asyncio.run(main())
```

---

## 📚 Voir aussi

* [MarketBookAdd](./market_book_add.md) - S'abonner aux mises à jour DOM
* [MarketBookGet](./market_book_get.md) - Obtenir les données DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Gérer les symboles du Market Watch
