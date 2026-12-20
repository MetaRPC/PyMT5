# MT5Account - Vue d'ensemble générale

> Une seule page pour **s'orienter rapidement** : ce qui se trouve où, comment choisir la bonne API, et des liens directs vers chaque **vue d'ensemble** et chaque **spécification de méthode** de cette documentation.

---

## 🚦 Commencez ici - Vues d'ensemble des sections

* **[1. Account Information - Vue d'ensemble](./1.%20Account_Information/Account_Information.Overview.md)**
  Balance/equity/margin/levier du compte, instantané complet ou propriétés individuelles.

* **[2. Symbol Information - Vue d'ensemble](./2.%20Symbol_Information/Symbol_Information.Overview.md)**
  Cotations, propriétés des symboles, règles de trading, gestion de Market Watch.

* **[3. Positions & Orders - Vue d'ensemble](./3.%20Positions_Orders/Positions_Orders.Overview.md)**
  Positions ouvertes, ordres en attente, opérations historiques, historique des ordres.

* **[4. Market Depth (DOM) - Vue d'ensemble](./4.%20Market_Depth/Market_Depth.Overview.md)**
  Cotations de niveau II, données du carnet d'ordres, abonnement à la profondeur de marché.

* **[5. Trading Operations - Vue d'ensemble](./5.%20Trading_Operations/Trading_Operations.Overview.md)**
  Exécution des ordres, gestion des positions, calculs de margin, validation des opérations.

* **[6. Streaming Methods - Vue d'ensemble](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)**
  Flux en temps réel : ticks, opérations, mises à jour de profit, journal des transactions.

---

## 🧭 Comment choisir une API

| Si vous avez besoin de...        | Allez vers...                 | Méthodes typiques                                                            |
| -------------------------------- | ----------------------------- | ---------------------------------------------------------------------------- |
| Instantané du compte             | Account Information           | `account_summary()`, `account_info_double()`, `account_info_integer()`       |
| Cotations et propriétés de symboles | Symbol Information          | `symbol_info_tick()`, `symbol_info_double()`, `symbols_total()`              |
| Positions et ordres actuels      | Positions & Orders            | `positions_total()`, `opened_orders()`, `opened_orders_tickets()`            |
| Opérations historiques           | Positions & Orders            | `order_history()`, `positions_history()`                                     |
| Valeurs de tick pour le calcul P&L | Positions & Orders          | `tick_value_with_size()`                                                     |
| Niveau II / Carnet d'ordres      | Market Depth (DOM)            | `market_book_add()`, `market_book_get()`, `market_book_release()`            |
| Opérations de trading            | Trading Operations            | `order_send()`, `order_modify()`, `order_close()`                            |
| Calculs avant trade              | Trading Operations            | `order_calc_margin()`, `order_check()`                                       |
| Mises à jour en temps réel       | Streaming Methods             | `on_symbol_tick()`, `on_trade()`, `on_position_profit()`                     |

---

## 🔌  Modèle d'utilisation (Python async/await)

Chaque méthode suit un modèle asynchrone avec gRPC en arrière-plan :

```python
import asyncio
from MetaRpcMT5 import MT5Account

async def main():
    # Créer une instance MT5Account via create() - RECOMMANDÉ
    account = MT5Account.create(
        user=591129415,
        password="IpoHj17tYu67@",
        grpc_server="mt5.mrpc.pro:443"
    )

    # Se connecter au terminal MT5
    await account.connect_by_server_name(
        server_name="FxPro-MT5 Demo",
        base_chart_symbol="EURUSD",
        timeout_seconds=120
    )

    try:
        # Appeler une méthode asynchrone - via account_summary() (RECOMMANDÉ)
        summary = await account.account_summary()
        print(f"Solde: ${summary.account_balance:.2f}")
        print(f"Equity:  ${summary.account_equity:.2f}")

    finally:
        # Toujours fermer la connexion
        await account.channel.close()

asyncio.run(main())
```

---

Chaque méthode suit la même structure :

* **Async/Await :** Les méthodes requête-réponse sont `async` - appelez-les avec `await`. Les méthodes de streaming renvoient des générateurs asynchrones et se consomment avec `async for` (pas avec `await`)
* **Reconnexion automatique :** Les appels RPC normaux utilisent le wrapper `execute_with_reconnect` ; les méthodes de streaming utilisent `execute_stream_with_reconnect`
* **Messages Protobuf :** Les requêtes/réponses utilisent des structures protobuf en arrière-plan
* **Codes de retour :** Les opérations de trading renvoient des codes de statut (10009 = succès)
* **Méthodes de streaming :** Utilisez `async for` pour consommer les flux de données en temps réel

**Marques de temps :** Marques de temps Unix (secondes depuis l'epoch) ou objets `datetime`.

**Méthodes de streaming :** Renvoient des générateurs asynchrones - utilisez une boucle `async for` pour recevoir les mises à jour.

---

# 📚 Index complet - Toutes les spécifications de méthodes

---

## 📄 1. Account Information

* **Vue d'ensemble :** [Account_Information.Overview.md](./1.%20Account_Information/Account_Information.Overview.md)

### Instantané complet

* [account_summary.md](./1.%20Account_Information/account_summary.md) - Toutes les infos du compte d'un coup (balance, equity, margin, etc.)

### Propriétés individuelles

* [account_info_double.md](./1.%20Account_Information/account_info_double.md) - Une seule valeur double (balance, equity, margin, profit, etc.)
* [account_info_integer.md](./1.%20Account_Information/account_info_integer.md) - Une seule valeur entière (login, levier, limit orders, etc.)
* [account_info_string.md](./1.%20Account_Information/account_info_string.md) - Une seule valeur de type chaîne (nom, serveur, devise, entreprise)

---

## 📊 2. Symbol Information

* **Vue d'ensemble :** [Symbol_Information.Overview.md](./2.%20Symbol_Information/Symbol_Information.Overview.md)

### Gestion des symboles

* [symbols_total.md](./2.%20Symbol_Information/symbols_total.md) - Nombre de symboles disponibles
* [symbol_exist.md](./2.%20Symbol_Information/symbol_exist.md) - Vérifier si un symbole existe sur la plateforme
* [symbol_name.md](./2.%20Symbol_Information/symbol_name.md) - Obtenir le nom d'un symbole par sa position d'index
* [symbol_select.md](./2.%20Symbol_Information/symbol_select.md) - Ajouter/retirer un symbole de Market Watch
* [symbol_is_synchronized.md](./2.%20Symbol_Information/symbol_is_synchronized.md) - Vérifier si les données du symbole sont synchronisées

### Propriétés des symboles

* [symbol_info_double.md](./2.%20Symbol_Information/symbol_info_double.md) - Une propriété double unique (BID, ASK, POINT, etc.)
* [symbol_info_integer.md](./2.%20Symbol_Information/symbol_info_integer.md) - Une propriété entière unique (DIGITS, SPREAD, etc.)
* [symbol_info_string.md](./2.%20Symbol_Information/symbol_info_string.md) - Une propriété de type chaîne unique (DESCRIPTION, CURRENCY_BASE, etc.)
* [symbol_info_tick.md](./2.%20Symbol_Information/symbol_info_tick.md) - Données du tick actuel (BID, ASK, volume, time)
* [symbol_params_many.md](./2.%20Symbol_Information/symbol_params_many.md) - Tous les paramètres du symbole d'un coup (RECOMMANDÉ)

### Conditions de trading

* [symbol_info_margin_rate.md](./2.%20Symbol_Information/symbol_info_margin_rate.md) - Taux de margin pour le symbole et le type d'ordre
* [symbol_info_session_quote.md](./2.%20Symbol_Information/symbol_info_session_quote.md) - Horaires des sessions de cotation pour le jour de la semaine
* [symbol_info_session_trade.md](./2.%20Symbol_Information/symbol_info_session_trade.md) - Horaires des sessions de trading pour le jour de la semaine

---

## 📦 3. Positions & Orders

* **Vue d'ensemble :** [Positions_Orders.Overview.md](./3.%20Positions_Orders/Positions_Orders.Overview.md)

### Positions et ordres actuels

* [positions_total.md](./3.%20Positions_Orders/positions_total.md) - Nombre de positions ouvertes (léger)
* [opened_orders.md](./3.%20Positions_Orders/opened_orders.md) - Détails complets de tous les ordres/positions ouverts
* [opened_orders_tickets.md](./3.%20Positions_Orders/opened_orders_tickets.md) - Identifiants de ticket seulement (charge utile plus légère)

### Données historiques

* [order_history.md](./3.%20Positions_Orders/order_history.md) - Ordres/opérations historiques dans un intervalle de temps
* [positions_history.md](./3.%20Positions_Orders/positions_history.md) - Positions clôturées historiques

### Calculs

* [tick_value_with_size.md](./3.%20Positions_Orders/tick_value_with_size.md) - Valeurs de tick et tailles de contrat pour le calcul P&L

---

## 📈 4. Market Depth (DOM)

* **Vue d'ensemble :** [Market_Depth.Overview.md](./4.%20Market_Depth/Market_Depth.Overview.md)

### Cotations de niveau II

* [market_book_add.md](./4.%20Market_Depth/market_book_add.md) - S'abonner à la profondeur de marché pour un symbole
* [market_book_get.md](./4.%20Market_Depth/market_book_get.md) - Obtenir les données actuelles du carnet d'ordres
* [market_book_release.md](./4.%20Market_Depth/market_book_release.md) - Se désabonner de la profondeur de marché

---

## 🛠 5. Trading Operations

* **Vue d'ensemble :** [Trading_Operations.Overview.md](./5.%20Trading_Operations/Trading_Operations.Overview.md)

### Exécution et gestion des ordres

* [order_send.md](./5.%20Trading_Operations/order_send.md) - Passer des ordres au marché ou en attente
* [order_modify.md](./5.%20Trading_Operations/order_modify.md) - Modifier SL/TP ou les paramètres de l'ordre
* [order_close.md](./5.%20Trading_Operations/order_close.md) - Clôturer des positions (totale ou partielle)

### Calculs avant trade

* [order_calc_margin.md](./5.%20Trading_Operations/order_calc_margin.md) - Calculer le margin requis pour un trade
* [order_check.md](./5.%20Trading_Operations/order_check.md) - Valider une requête de trade avant exécution

---

## 📡 6. Streaming Methods

* **Vue d'ensemble :** [Streaming_Methods.Overview.md](./6.%20Streaming_Methods/Streaming_Methods.Overview.md)

### Mises à jour de prix en temps réel

* [on_symbol_tick.md](./6.%20Streaming_Methods/on_symbol_tick.md) - Flux de ticks en temps réel pour les symboles

### Événements de trading

* [on_trade.md](./6.%20Streaming_Methods/on_trade.md) - Changements de position/ordre (ouverture, clôture, modification)
* [on_trade_transaction.md](./6.%20Streaming_Methods/on_trade_transaction.md) - Journal détaillé des transactions (piste d'audit complète)

### Surveillance des positions

* [on_position_profit.md](./6.%20Streaming_Methods/on_position_profit.md) - Mises à jour périodiques de profit/perte
* [on_positions_and_pending_orders_tickets.md](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) - Listes de tickets périodiques (léger)

---

## 🎯 Navigation rapide par cas d'usage

| Je veux...                            | Utiliser cette méthode                                                        |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| **ACCOUNT INFORMATION**               |                                                                              |
| Obtenir un instantané complet du compte | [account_summary](./1.%20Account_Information/account_summary.md)             |
| Obtenir la balance du compte          | [account_info_double](./1.%20Account_Information/account_info_double.md) (BALANCE) |
| Obtenir l'equity du compte            | [account_info_double](./1.%20Account_Information/account_info_double.md) (EQUITY) |
| Obtenir le levier du compte           | [account_info_integer](./1.%20Account_Information/account_info_integer.md) (LEVERAGE) |
| Obtenir la devise du compte           | [account_info_string](./1.%20Account_Information/account_info_string.md) (CURRENCY) |
| **POSITIONS & ORDERS**                |                                                                              |
| Obtenir le nombre de positions ouvertes | [positions_total](./3.%20Positions_Orders/positions_total.md)                |
| Obtenir tous les ordres/positions ouverts | [opened_orders](./3.%20Positions_Orders/opened_orders.md)                    |
| Obtenir les identifiants de ticket seulement | [opened_orders_tickets](./3.%20Positions_Orders/opened_orders_tickets.md)    |
| Obtenir l'historique des ordres       | [order_history](./3.%20Positions_Orders/order_history.md)                    |
| Obtenir l'historique des positions clôturées | [positions_history](./3.%20Positions_Orders/positions_history.md)            |
| Obtenir les valeurs de tick pour le calcul P&L | [tick_value_with_size](./3.%20Positions_Orders/tick_value_with_size.md)      |
| **MARKET DEPTH**                      |                                                                              |
| S'abonner aux cotations de niveau II  | [market_book_add](./4.%20Market_Depth/market_book_add.md)                    |
| Obtenir les données du carnet d'ordres | [market_book_get](./4.%20Market_Depth/market_book_get.md)                    |
| Se désabonner du niveau II            | [market_book_release](./4.%20Market_Depth/market_book_release.md)            |
| **TRADING OPERATIONS**                |                                                                              |
| Ouvrir une position BUY au marché     | [order_send](./5.%20Trading_Operations/order_send.md) (operation=0)          |
| Ouvrir une position SELL au marché    | [order_send](./5.%20Trading_Operations/order_send.md) (operation=1)          |
| Placer un ordre BUY LIMIT             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=2)          |
| Placer un ordre SELL LIMIT            | [order_send](./5.%20Trading_Operations/order_send.md) (operation=3)          |
| Placer un ordre BUY STOP              | [order_send](./5.%20Trading_Operations/order_send.md) (operation=4)          |
| Placer un ordre SELL STOP             | [order_send](./5.%20Trading_Operations/order_send.md) (operation=5)          |
| Modifier le SL/TP d'une position      | [order_modify](./5.%20Trading_Operations/order_modify.md)                    |
| Clôturer une position                 | [order_close](./5.%20Trading_Operations/order_close.md)                      |
| Calculer le margin avant un trade     | [order_calc_margin](./5.%20Trading_Operations/order_calc_margin.md)          |
| Valider un trade avant exécution      | [order_check](./5.%20Trading_Operations/order_check.md)                      |
| **REAL-TIME SUBSCRIPTIONS**           |                                                                              |
| Streamer les prix en direct           | [on_symbol_tick](./6.%20Streaming_Methods/on_symbol_tick.md)                 |
| Surveiller les événements de trading  | [on_trade](./6.%20Streaming_Methods/on_trade.md)                             |
| Suivre les changements de profit      | [on_position_profit](./6.%20Streaming_Methods/on_position_profit.md)         |
| Surveiller les changements de ticket  | [on_positions_and_pending_orders_tickets](./6.%20Streaming_Methods/on_positions_and_pending_orders_tickets.md) |
| Journal détaillé des transactions     | [on_trade_transaction](./6.%20Streaming_Methods/on_trade_transaction.md)     |

---

## 💡 Concepts clés

### Codes de retour (opérations de trading)

* **10009** = Succès / DONE
* **10004** = Requote
* **10006** = Requête rejetée
* **10013** = Requête non valide
* **10014** = Volume non valide
* **10015** = Prix non valide
* **10016** = Stops non valides
* **10018** = Marché fermé
* **10019** = Fonds insuffisants
* **10031** = Pas de connexion avec le serveur de trading

Vérifiez toujours le champ `returned_code` dans les résultats des opérations de trading.

---

## Notes importantes

* **Vérifiez les codes de retour :** Chaque opération de trading renvoie un code de statut (10009 = succès)
* **Validez les paramètres :** Utilisez `order_check()` avant `order_send()`
* **Gérez les exceptions :** Des erreurs de réseau/protocole peuvent survenir
* **Contexte asynchrone :** Toutes les méthodes doivent être appelées dans un contexte asynchrone
* **Nettoyage des flux :** Annulez correctement les flux à l'aide de `cancellation_event`
* **Marques de temps :** Toutes les heures ne sont pas en UTC. Les champs `*_utc` (p. ex. `time_utc`, `time_msc_utc`) sont en UTC ; `time`/`time_msc` utilisent le fuseau horaire du serveur du broker, et les horaires des sessions de trading sont propres à chaque session. Vérifiez le type de chaque champ.
* **Limitations du broker :** Tous les brokers ne prennent pas en charge toutes les fonctionnalités (DOM, hedging, etc.)
* **Reconnexion automatique :** Toutes les méthodes intègrent une logique de reconnexion

---

"Tradez en sécurité, codez proprement, et que vos flux asynchrones s'écoulent toujours sans accroc."
