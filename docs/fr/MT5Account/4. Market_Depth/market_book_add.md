# S'abonner à la profondeur de marché (DOM)

> **Requête :** s'abonner aux mises à jour de la profondeur de marché (carnet d'ordres) pour un symbole.

**Informations sur l'API :**

* **API Python :** `MT5Account.market_book_add(...)` (définie dans `package/MetaRpcMT5/mt5_account.py`)
* **Service gRPC :** `mt5_term_api.MarketInfo`
* **Définition Proto :** `MarketBookAdd` (définie dans `mt5-term-api-market-info.proto`)
* **Enums dans cette méthode :** 0 enum (résultat booléen simple)

### RPC

* **Service :** `mt5_term_api.MarketInfo`
* **Méthode :** `MarketBookAdd(MarketBookAddRequest) -> MarketBookAddReply`
* **Client de bas niveau (généré) :** `MarketInfoStub.MarketBookAdd(request, metadata)`

```python
from MetaRpcMT5 import MT5Account

class MT5Account:
    # ...

    async def market_book_add(
        self,
        symbol: str,
        deadline: Optional[datetime] = None,
        cancellation_event: Optional[asyncio.Event] = None,
    ) -> market_info_pb2.MarketBookAddData:
        """
        Ouvre la profondeur de marché (DOM) d'un symbole et s'abonne aux mises à jour.

        Returns:
            MarketBookAddData: Résultat de l'abonnement.
        """
```

**Message de requête :**

```protobuf
MarketBookAddRequest {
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

Retourne un objet `MarketBookAddData`.

**Champs de MarketBookAddData :**

| Champ                  | Type   | Description                          |
| ---------------------- | ------ | ------------------------------------ |
| `opened_successfully`  | `bool` | True si l'abonnement a réussi        |

---

## 💬 L'essentiel

* **Ce que c'est.** S'abonne aux données de marché de niveau 2 (carnet d'ordres) pour un symbole.
* **Pourquoi vous en avez besoin.** Requis avant de pouvoir appeler `market_book_get` pour récupérer les données DOM.
* **Abonnement unique.** Appelez-le une fois par symbole, puis utilisez `market_book_get` pour récupérer les données.

---

## 🎯 Objectif

Utilisez-le pour :

* Vous abonner aux mises à jour de profondeur de marché (DOM)
* Activer l'accès aux données de niveau 2 pour un symbole
* Préparer l'analyse du carnet d'ordres
* Surveiller les niveaux de liquidité bid/ask
* Analyser la microstructure du marché

---

## 📚 Tutoriel

Pour une explication détaillée ligne par ligne avec des exemples, voir :
**[market_book_add - How it works](../HOW_IT_WORK/4. Market_Depth(DOM)_HOW/market_book_add_HOW.md)**

---

## 🧩 Notes et conseils

* **Reconnexion automatique :** toutes les méthodes de `MT5Account` disposent d'une protection intégrée contre les erreurs gRPC transitoires, avec reconnexion automatique via `execute_with_reconnect`.
* **Abonnement requis :** vous devez appeler cette méthode avant `market_book_get`.
* **Le symbole doit être sélectionné :** assurez-vous que le symbole est dans le Market Watch avant de vous abonner.
* **Prise en charge par le courtier :** tous les courtiers ne fournissent pas de données DOM.
* **Nettoyage des ressources :** appelez `market_book_release` une fois terminé pour vous désabonner.
* **Un seul abonnement :** vous n'avez besoin de vous abonner qu'une seule fois par symbole.
* **Vérifier le succès :** vérifiez toujours que `opened_successfully == True`.

---

## 🔗 Exemples d'utilisation

### 1) S'abonner au DOM de EURUSD

```python
import asyncio
from MetaRpcMT5 import MT5Account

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
        # S'abonner au DOM
        result = await account.market_book_add("EURUSD")

        if result.opened_successfully:
            print(f"[SUCCESS] Abonné au DOM de EURUSD")
        else:
            print(f"[FAILED] Impossible de s'abonner au DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_dom())
```

### 2) S'abonner et vérifier

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_and_verify():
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

        # D'abord, s'assurer que le symbole est sélectionné dans le Market Watch
        await account.symbol_select(symbol=symbol, select=True)
        print(f"[1] Symbole {symbol} sélectionné dans le Market Watch")

        # Maintenant, s'abonner au DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[2] Abonnement réussi au DOM de {symbol}")

            # Vérifier en récupérant les données DOM
            dom_data = await account.market_book_get(symbol)
            print(f"[3] Le DOM a {len(dom_data.mql_book_infos)} niveaux")
        else:
            print(f"[2] Échec de l'abonnement au DOM")

    finally:
        await account.channel.close()

asyncio.run(subscribe_and_verify())
```

### 3) S'abonner à plusieurs symboles

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def subscribe_multiple():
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
        for symbol in symbols:
            result = await account.market_book_add(symbol)

            if result.opened_successfully:
                print(f"[OK] {symbol} - DOM abonné")
            else:
                print(f"[FAIL] {symbol} - Abonnement impossible")

    finally:
        await account.channel.close()

asyncio.run(subscribe_multiple())
```

### 4) S'abonner avec gestion des erreurs

```python
import asyncio
from MetaRpcMT5 import MT5Account, ApiExceptionMT5

async def subscribe_with_error_handling():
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
        # S'abonner au DOM
        result = await account.market_book_add(symbol)

        if result.opened_successfully:
            print(f"[SUCCESS] Abonné au DOM de {symbol}")
            return True
        else:
            print(f"[WARNING] L'abonnement a retourné false")
            return False

    except ApiExceptionMT5 as e:
        print(f"[API ERROR] {e}")
        return False

    except Exception as e:
        print(f"[ERROR] Erreur inattendue : {e}")
        return False

    finally:
        await account.channel.close()

asyncio.run(subscribe_with_error_handling())
```

### 5) Vérifier la prise en charge du DOM par le courtier

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def check_dom_support():
    account = MT5Account(
        user=12345,
        password="password",
        grpc_server="mt5.mrpc.pro:443"
    )

    await account.connect_by_server_name(
        server_name="YourBroker-Demo",
        base_chart_symbol="EURUSD"
    )

    test_symbols = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"]

    try:
        print("Vérification de la prise en charge du DOM pour les symboles :\n")
        print(f"{'Symbol':<10} {'DOM Support':<15}")
        print("-" * 30)

        for symbol in test_symbols:
            try:
                result = await account.market_book_add(symbol)

                if result.opened_successfully:
                    # Essayer d'obtenir les données DOM
                    dom_data = await account.market_book_get(symbol)

                    if len(dom_data.mql_book_infos) > 0:
                        print(f"{symbol:<10} {'YES ('+str(len(dom_data.mql_book_infos))+' levels)':<15}")
                    else:
                        print(f"{symbol:<10} {'NO DATA':<15}")

                    # Nettoyage
                    await account.market_book_release(symbol)
                else:
                    print(f"{symbol:<10} {'NOT SUPPORTED':<15}")

            except Exception as e:
                print(f"{symbol:<10} {'ERROR':<15}")

    finally:
        await account.channel.close()

asyncio.run(check_dom_support())
```

### 6) S'abonner et surveiller le DOM

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def monitor_dom(symbol: str, duration: int = 10):
    """S'abonner et surveiller le DOM pendant une durée spécifiée"""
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
        # S'abonner au DOM
        result = await account.market_book_add(symbol)

        if not result.opened_successfully:
            print(f"[FAILED] Impossible de s'abonner au DOM de {symbol}")
            return

        print(f"[SUBSCRIBED] Surveillance du DOM de {symbol} pendant {duration} secondes\n")

        start_time = asyncio.get_event_loop().time()

        while (asyncio.get_event_loop().time() - start_time) < duration:
            # Obtenir l'état actuel du DOM
            dom_data = await account.market_book_get(symbol)

            # Effacer l'écran
            print("\033[2J\033[H")

            print(f"=== Profondeur de marché de {symbol} ===")
            print(f"Total des niveaux : {len(dom_data.mql_book_infos)}\n")

            print(f"{'Type':<10} {'Price':<15} {'Volume':<15}")
            print("-" * 45)

            for book_entry in dom_data.mql_book_infos[:10]:  # Afficher les 10 premiers niveaux
                entry_type = "BUY" if book_entry.type in [1, 3] else "SELL"
                print(f"{entry_type:<10} {book_entry.price:<15.5f} {book_entry.volume_real:<15.2f}")

            await asyncio.sleep(1)  # Mettre à jour chaque seconde

        # Se désabonner une fois terminé
        await account.market_book_release(symbol)
        print(f"\n[UNSUBSCRIBED] Arrêt de la surveillance du DOM de {symbol}")

    finally:
        await account.channel.close()

asyncio.run(monitor_dom("EURUSD", duration=10))
```

---

## 📚 Voir aussi

* [MarketBookGet](./market_book_get.md) - Obtenir les données DOM actuelles
* [MarketBookRelease](./market_book_release.md) - Se désabonner du DOM
* [SymbolSelect](../2.%20Symbol_Information/symbol_select.md) - Ajouter un symbole au Market Watch
