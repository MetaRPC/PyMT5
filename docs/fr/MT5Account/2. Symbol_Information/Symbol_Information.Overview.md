# MT5Account - Informations sur le symbole - Vue d'ensemble

> Prix, propriétés, paramètres et conditions de trading des symboles. Interrogez des propriétés individuelles ou obtenez l'ensemble des données d'un symbole.

## 📁 Ce que contient cette section

* **[symbols_total](./symbols_total.md)** - **nombre** de symboles disponibles.
* **[symbol_exist](./symbol_exist.md)** - **vérifier si un symbole existe** sur la plateforme.
* **[symbol_name](./symbol_name.md)** - **obtenir le nom d'un symbole** par sa position dans l'index.
* **[symbol_select](./symbol_select.md)** - **ajouter/retirer un symbole** du Market Watch.
* **[symbol_is_synchronized](./symbol_is_synchronized.md)** - **vérifier si les données du symbole** sont synchronisées.
* **[symbol_info_double](./symbol_info_double.md)** - **une seule propriété double** (BID, ASK, POINT, etc.).
* **[symbol_info_integer](./symbol_info_integer.md)** - **une seule propriété integer** (DIGITS, SPREAD, etc.).
* **[symbol_info_string](./symbol_info_string.md)** - **une seule propriété string** (DESCRIPTION, CURRENCY_BASE, etc.).
* **[symbol_info_tick](./symbol_info_tick.md)** - **données du tick actuel** (BID, ASK, volume, heure).
* **[symbol_info_margin_rate](./symbol_info_margin_rate.md)** - **taux de marge** pour le symbole et le type d'ordre.
* **[symbol_info_session_quote](./symbol_info_session_quote.md)** - **horaires des sessions de cotation** pour un jour de la semaine.
* **[symbol_info_session_trade](./symbol_info_session_trade.md)** - **horaires des sessions de trading** pour un jour de la semaine.
* **[symbol_params_many](./symbol_params_many.md)** - **tous les paramètres du symbole d'un coup** (RECOMMANDÉ pour plusieurs propriétés).

---

## 📚 Tutoriels pas à pas

Vous voulez des explications détaillées avec une analyse du code ligne par ligne ? Consultez ces guides :

* **[symbols_total - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbols_total_HOW.md)**
* **[symbol_exist - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**
* **[symbol_name - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_name_HOW.md)**
* **[symbol_select - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_select_HOW.md)**
* **[symbol_is_synchronized - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_is_synchronized_HOW.md)**
* **[symbol_info_double - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**
* **[symbol_info_integer - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**
* **[symbol_info_string - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**
* **[symbol_info_tick - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_tick_HOW.md)**
* **[symbol_info_margin_rate - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_margin_rate_HOW.md)**
* **[symbol_info_session_quote - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_quote_HOW.md)**
* **[symbol_info_session_trade - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_session_trade_HOW.md)**
* **[symbol_params_many - Comment ça marche](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_params_many_HOW.md)**

---

## 🧭 En langage clair

* **symbols_total** - combien de symboles sont disponibles (tous ou uniquement ceux du Market Watch).
* **symbol_exist** - vérifie si le nom d'un symbole est valide.
* **symbol_name** - obtient le nom d'un symbole par son numéro de position.
* **symbol_select** - affiche/masque un symbole dans le Market Watch.
* **symbol_is_synchronized** - vérifie que les données du symbole sont à jour.
* **symbol_info_double** - obtient une valeur numérique (prix, spread, etc.).
* **symbol_info_integer** - obtient une valeur entière (décimales, points de spread, etc.).
* **symbol_info_string** - obtient une valeur de texte (description, devise, etc.).
* **symbol_info_tick** - obtient un instantané du prix actuel.
* **symbol_info_margin_rate** - obtient les exigences de marge.
* **symbol_info_session_quote/trade** - obtient les horaires de trading.
* **symbol_params_many** - obtient TOUTES les propriétés en un seul appel (la méthode la plus efficace).

> Règle générale : besoin de **toutes les propriétés** - `symbol_params_many()` (RECOMMANDÉ) ; besoin d'**une seule propriété** - `symbol_info_*` ; besoin du **prix actuel** - `symbol_info_tick()`.

---

## Quick choose

| Si vous avez besoin de                               | Utilisez                      | Renvoie                    | Entrées principales                 |
| ---------------------------------------------------- | ----------------------------- | -------------------------- | ----------------------------------- |
| Nombre de symboles                                   | `symbols_total`               | SymbolsTotalData (nombre)  | selected_only (bool)                |
| Vérifier qu'un symbole existe                        | `symbol_exist`                | SymbolExistData (bool)     | nom du symbole                      |
| Nom du symbole par position                          | `symbol_name`                 | SymbolNameData (string)    | index, selected                     |
| Ajouter/retirer du Market Watch                      | `symbol_select`               | SymbolSelectData (bool)    | symbol, select                      |
| Vérifier la synchronisation des données              | `symbol_is_synchronized`      | SymbolIsSynchronizedData   | nom du symbole                      |
| Une valeur double                                    | `symbol_info_double`          | SymbolInfoDoubleData       | symbol, property enum               |
| Une valeur integer                                   | `symbol_info_integer`         | SymbolInfoIntegerData      | symbol, property enum               |
| Une valeur string                                    | `symbol_info_string`          | SymbolInfoStringData       | symbol, property enum               |
| Tick actuel (BID/ASK/volume)                         | `symbol_info_tick`            | MrpcMqlTick                | nom du symbole                      |
| Taux de marge                                        | `symbol_info_margin_rate`     | SymbolInfoMarginRateData   | symbol, order_type                  |
| Horaires des sessions de cotation                    | `symbol_info_session_quote`   | SymbolInfoSessionQuoteData | symbol, day, session_index          |
| Horaires des sessions de trading                     | `symbol_info_session_trade`   | SymbolInfoSessionTradeData | symbol, day, session_index          |
| TOUS les paramètres du symbole (RECOMMANDÉ)          | `symbol_params_many`          | SymbolParamsManyData       | symbol_name (optionnel), pagination |

---

## ℹ️ Références croisées et points d'attention

* **symbol_params_many** - RECOMMANDÉ pour obtenir plusieurs propriétés (un seul appel au lieu de plusieurs).
* **BID vs ASK** - BID est le prix de vente, ASK est le prix d'achat. Spread = ASK - BID.
* **DIGITS** - nombre de décimales du symbole (par exemple, 5 pour EURUSD = 1.12345).
* **SPREAD** - spread actuel en points, pas en pips (pour 5 décimales : 1 pip = 10 points).
* **Market Watch** - les symboles doivent être dans le Market Watch pour obtenir leurs prix.
* **Synchronisation** - vérifiez `symbol_is_synchronized()` avant de trader.
* **Horaires des sessions** - renvoyés en secondes depuis minuit (à convertir en heures:minutes).
* **Données du tick** - utilisez `symbol_info_tick()` pour un instantané du prix en temps réel.

---

## 🟢 Extraits de code minimaux

```python
from MetaRpcMT5.mt5_account import MT5Account
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

# Obtenir l'ensemble des paramètres du symbole (RECOMMANDÉ)
request = account_helper_pb2.SymbolParamsManyRequest(symbol_name="EURUSD")
data = await account.symbol_params_many(request=request)
if data.symbol_infos:
    info = data.symbol_infos[0]
    print(f"BID: {info.bid}, ASK: {info.ask}")
    print(f"Spread: {info.spread}, Décimales : {info.digits}")
    print(f"Taille du contrat : {info.trade_contract_size}")
```

```python
# Obtenir le tick actuel
tick = await account.symbol_info_tick(symbol="EURUSD")
print(f"BID: {tick.bid}, ASK: {tick.ask}")
print(f"Spread: {tick.ask - tick.bid}")
```

```python
# Obtenir des propriétés spécifiques
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

bid_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_BID
)

digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

print(f"BID: {bid_data.value:.{digits_data.value}f}")
```

```python
# Vérifier si un symbole existe
data = await account.symbol_exist(symbol="EURUSD")
if data.exists:
    print(f"[OK] EURUSD existe ({'personnalisé' if data.is_custom else 'standard'})")
```

```python
# Obtenir tous les symboles du Market Watch
count_data = await account.symbols_total(selected_only=True)

symbols = []
for i in range(count_data.total):
    name_data = await account.symbol_name(index=i, selected=True)
    symbols.append(name_data.name)

print(f"Symboles du Market Watch : {symbols}")
```

```python
# Ajouter un symbole au Market Watch
result = await account.symbol_select(symbol="EURUSD", select=True)
if result.success:
    print("[OK] Symbole ajouté au Market Watch")
```

```python
# Calculer le spread en pips
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

tick = await account.symbol_info_tick(symbol="EURUSD")
digits_data = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)

digits = digits_data.value
spread_points = (tick.ask - tick.bid) * (10 ** digits)
spread_pips = spread_points / 10 if digits == 5 else spread_points

print(f"Spread: {spread_pips:.1f} pips")
```

```python
# Obtenir tous les symboles avec leurs paramètres
import MetaRpcMT5.mt5_term_api_account_helper_pb2 as account_helper_pb2

request = account_helper_pb2.SymbolParamsManyRequest(items_per_page=100)
data = await account.symbol_params_many(request=request)

print(f"Total de symboles : {data.symbols_total}")
for info in data.symbol_infos:
    print(f"{info.name}: BID={info.bid}, ASK={info.ask}, Spread={info.spread}")
```

```python
# Obtenir les taux de marge
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

rates = await account.symbol_info_margin_rate(
    symbol="EURUSD",
    order_type=market_info_pb2.ORDER_TYPE_BUY
)

print(f"Marge initiale : {rates.initial_margin_rate}")
print(f"Marge de maintenance : {rates.maintenance_margin_rate}")
```

```python
# Vérifier les horaires de trading
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

session = await account.symbol_info_session_trade(
    symbol="EURUSD",
    day_of_week=market_info_pb2.MONDAY,
    session_index=0
)

from_hours = getattr(session, 'from').seconds // 3600
from_mins = (getattr(session, 'from').seconds % 3600) // 60
to_hours = session.to.seconds // 3600
to_mins = (session.to.seconds % 3600) // 60

print(f"Trading du lundi : {from_hours:02d}:{from_mins:02d} - {to_hours:02d}:{to_mins:02d}")
```

---

## 📚 Voir aussi

* **Informations sur le compte :** [Account_Information.Overview](../1. Account_Information/Account_Information.Overview.md) - obtenir le solde, l'equity et l'effet de levier du compte
* **Positions et ordres :** [Positions_Orders.Overview](../3. Positions_Orders/Positions_Orders.Overview.md) - gérer les positions ouvertes et les ordres
* **Opérations de trading :** [Trading_Operations.Overview](../5. Trading_Operations/Trading_Operations.Overview.md) - passer et gérer des trades
