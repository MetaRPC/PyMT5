# Référence d'utilisation des ENUMs - MT5Account (Python)

> Table de correspondance de présence des ENUMs pour toutes les méthodes bas niveau de MT5Account

---

## ✅ Statistiques récapitulatives

| Groupe de méthodes | Avec ENUMs | Total | Pourcentage |
|--------------|------------|-------|------------|
| **Account Information** | 4 | 4 | 100% |
| **Symbol Information** | 7 | 13 | 54% |
| **Positions & Orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Trading Operations** | 6 | 6 | 100% |
| **Streaming Methods** | 3 | 5 | 60% |
| **TOTAL** | **24** | **37** | **65%** |

---

## 👤 1. Account Information (4 méthodes)

### 4/4 méthodes utilisent des ENUMs (100%)

| Méthode | Nombre d'ENUMs | Description | ENUMs en entrée | ENUMs en sortie |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Total : 1 ENUM (3 valeurs) | Récupère toutes les données du compte en un seul appel (RECOMMANDÉ) | - | `MrpcEnumAccountTradeMode` (3 valeurs) - Type de compte : DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (14 valeurs) | Récupère les propriétés double (Balance, Equity, Margin, etc.) | `AccountInfoDoublePropertyType` (14 valeurs) : ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (11 valeurs) | Récupère les propriétés entières (Login, Leverage, etc.) | `AccountInfoIntegerPropertyType` (11 valeurs) : ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (4 valeurs) | Récupère les propriétés chaîne (Currency, Company, etc.) | `AccountInfoStringPropertyType` (4 valeurs) : ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol Information (13 méthodes)

### 7/13 méthodes utilisent des ENUMs (54%)

| Méthode | Nombre d'ENUMs | Description | ENUMs en entrée | ENUMs en sortie |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Compte les symboles totaux/sélectionnés | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Vérifie si un symbole existe | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Récupère le nom d'un symbole par index | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Ajoute/retire un symbole du Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Vérifie l'état de synchronisation avec le serveur | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (60 valeurs) | Récupère les propriétés double (Bid, Ask, Point, etc.) | `SymbolInfoDoubleProperty` (60 valeurs) - Sélecteur de propriété | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (37 valeurs) | Récupère les propriétés entières (Digits, Spread, etc.) | `SymbolInfoIntegerProperty` (37 valeurs) - Sélecteur de propriété | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (15 valeurs) | Récupère les propriétés chaîne (Description, etc.) | `SymbolInfoStringProperty` (15 valeurs) - Sélecteur de propriété | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (9 valeurs) | Récupère les exigences de margin pour les types d'ordres | `ENUM_ORDER_TYPE` (9 valeurs) - Type d'ordre | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Récupère les données du dernier tick avec horodatage | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (7 valeurs) | Récupère les horaires de la session de cotation | `BMT5_ENUM_DAY_OF_WEEK` (7 valeurs) - Jour de la semaine | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (7 valeurs) | Récupère les horaires de la session de trading | `BMT5_ENUM_DAY_OF_WEEK` (7 valeurs) - Jour de la semaine | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Total : 14 ENUMs | Récupère les paramètres détaillés de plusieurs symboles | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 valeurs) - Mode de tri | **13 ENUMs dans SymbolParameters :** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Positions & Orders Information (6 méthodes)

### 3/6 méthodes utilisent des ENUMs (50%)

| Méthode | Nombre d'ENUMs | Description | ENUMs en entrée | ENUMs en sortie |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Compte les positions ouvertes | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Total : 7 ENUMs | Récupère tous les ordres et positions ouverts | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 valeurs) - Mode de tri | **6 ENUMs :**<br>**Dans PositionInfo :** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**Dans OpenedOrderInfo :** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Récupère uniquement les numéros de ticket (léger) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Total : 8 ENUMs | Récupère les ordres historiques avec pagination | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 valeurs) - Mode de tri | **7 ENUMs :**<br>**Dans OrderHistoryData :** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**Dans DealHistoryData :** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Total : 2 ENUMs | Récupère les positions historiques avec P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 valeurs) - Mode de tri | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 valeurs) - Type d'ordre |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Récupère la valeur et la taille du tick pour des symboles | - | - |

---

## 📚 4. Market Depth / DOM (3 méthodes)

### 1/3 méthodes utilisent des ENUMs (33%)

| Méthode | Nombre d'ENUMs | Description | ENUMs en entrée | ENUMs en sortie |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | S'abonne aux mises à jour du Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Se désabonne du DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Total : 1 ENUM (4 valeurs) | Récupère un instantané de la profondeur de marché actuelle | - | `BookType` (4 valeurs) - Type d'ordre dans le carnet : BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Trading Operations (6 méthodes)

### 6/6 méthodes utilisent des ENUMs (100%)

| Méthode | Nombre d'ENUMs | Description | ENUMs en entrée | ENUMs en sortie |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Total : 2 ENUMs (13 valeurs) | Envoie un ordre au marché ou un ordre en attente | **2 ENUMs :**<br>`TMT5_ENUM_ORDER_TYPE` (9 valeurs) - Type d'ordre<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 valeurs) - Durée de vie de l'ordre | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (4 valeurs) | Modifie les paramètres d'un ordre existant | `TMT5_ENUM_ORDER_TYPE_TIME` (4 valeurs) - Durée de vie de l'ordre | - |
| **order_close** | **[In: 0, Out: 1]**<br>Total : 1 ENUM (3 valeurs) | Ferme un ordre au marché ou en attente | - | `MRPC_ORDER_CLOSE_MODE` (3 valeurs) : MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Total : 4 ENUMs (23 valeurs) | Valide un ordre avant l'envoi | **4 ENUMs dans MrpcMqlTradeRequest :**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 valeurs) - Type d'action de trade<br>`ENUM_ORDER_TYPE_TF` (9 valeurs) - Type d'ordre<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 valeurs) - Politique de remplissage de l'ordre<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 valeurs) - Durée de vie de l'ordre | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (9 valeurs) | Calcule la margin requise | `ENUM_ORDER_TYPE_TF` (9 valeurs) - Type d'ordre | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Total : 1 ENUM (9 valeurs) | Calcule le profit/la perte potentiels | `ENUM_ORDER_TYPE_TF` (9 valeurs) - Type d'ordre | - |

---

## 📡 6. Streaming Methods (5 méthodes)

### 3/5 méthodes utilisent des ENUMs (60%)

| Méthode | Nombre d'ENUMs | Description | ENUMs en entrée | ENUMs en sortie |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Diffuse en stream les données de tick (mises à jour Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Total : 11 ENUMs (75 valeurs) | Diffuse en stream les événements de trade | - | **1 direct + 10 dans des structures imbriquées :**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valeurs) - OnTradeData.type<br>2-11. **Dans les structures imbriquées event_data :** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Total : 1 ENUM (2 valeurs) | Diffuse en stream les mises à jour du P&L des positions | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valeurs) - Type d'événement dans le champ OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Total : 0 ENUM | Diffuse en stream les changements de ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Total : 9 ENUMs (107 valeurs) | Diffuse en stream les événements de transaction de trade | - | **11 champs ENUM issus de 9 types uniques :**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 valeurs) - OnTradeTransactionData.type<br>2-6. **Dans MqlTradeTransaction :** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 valeurs), SUB_ENUM_ORDER_TYPE (9 valeurs), SUB_ENUM_ORDER_STATE (10 valeurs), SUB_ENUM_DEAL_TYPE (18 valeurs), SUB_ENUM_ORDER_TYPE_TIME (4 valeurs)<br>7-10. **Dans MqlTradeRequest :** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 valeurs), SUB_ENUM_ORDER_TYPE (9 valeurs), SUB_ENUM_ORDER_TYPE_FILLING (4 valeurs), SUB_ENUM_ORDER_TYPE_TIME (4 valeurs)<br>11. **Dans MqlTradeResult :** MqlErrorTradeCode (42 valeurs) |

---

## Notes importantes

### Accès aux ENUMs en Python

Python accède aux ENUMs via les modules protobuf :

**Correct :**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Utilisation d'un ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Incorrect :**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Cas particuliers

**1. AccountInfoInteger et SymbolInfoInteger :**

- Certaines propriétés renvoient des valeurs qui **représentent des ENUMs**, mais sont renvoyées sous forme d'`int64`

- Ce **ne sont PAS des ENUMs typés**, juste des nombres !

**2. ReturnedCode :**

- Le champ ReturnedCode dans les opérations de trading **n'est PAS un ENUM**

- C'est un simple code de retour d'opération uint32

---

## Voir aussi

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — toutes les méthodes bas niveau, regroupées (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Référence des codes de retour](RETURN_CODES_REFERENCE.md) — les codes de retour de trade (ce ne sont pas des enums).
- [Glossaire → Enums](GLOSSARY.md) — comment les enums sont accédés depuis les modules protobuf.
