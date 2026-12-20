# Protobuf Inspector - Explorateur interactif de types

> **Utilitaire interactif pour les développeurs permettant d'explorer les types, champs, enums et structures de données protobuf de l'API gRPC MT5**

---

## 🏛️ Ce que fait cet outil

Le Protobuf Inspector est un **outil interactif en ligne de commande** qui vous aide à explorer la structure de l'API gRPC MT5 :

- Recherche interactive de types, champs et enums
- Inspection en temps réel des structures de messages protobuf
- Découverte au niveau des champs - trouvez quels types contiennent des champs spécifiques
- Découverte du type des champs - trouvez des champs par leur type de données (double, string, enum, etc.)
- Exploration des valeurs d'enum - voyez toutes les valeurs d'enum possibles
- Suivi de l'utilisation des enums - trouvez où des enums spécifiques sont utilisés
- Parcours des types avec filtres - listez les types par catégorie
- Export JSON - exportez les structures de types pour la documentation
- Analyse statistique - types de champs, nombre d'enums, métriques complètes

!!! note "Les nombres de ce guide sont un instantané en direct"
    Les comptes et les exemples de sortie ci-dessous ont été capturés depuis le paquet protobuf `MetaRpcMT5` actuel. Ils **augmentent à mesure que l'API évolue**, votre exécution peut donc afficher des totaux différents — exécutez vous-même `stats` et les commandes pour obtenir les valeurs en direct. Les commandes et le workflow restent les mêmes.

---

## 🏁 Prise en main

### Lancer l'inspector

```bash
cd examples
python main.py inspect
```

Vous verrez une invite interactive :

```
===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

  Discovered 216 protobuf message types
  Discovered 60 enum types

  Type 'help' to see available commands
  Type 'list' to see all types
===========================================================

>
```

---

## 🧰 Commandes disponibles

| Commande | Description | Exemple |
|---------|-------------|---------|
| `list` ou `ls` | Affiche tous les types protobuf disponibles | `list` |
| `list --request` | Affiche uniquement les types Request | `list --request` |
| `list --reply` | Affiche uniquement les types Reply | `list --reply` |
| `list --data` | Affiche uniquement les types Data | `list --data` |
| `list --info` | Affiche uniquement les types Info | `list --info` |
| `<TypeName>` | Inspecte la structure d'un type spécifique | `PositionInfo` |
| `search <text>` ou `find <text>` | Recherche les types contenant un texte | `search Order` |
| `field <name>` | Trouve tous les types ayant un champ spécifique | `field ticket` |
| `findtype <type>` | Trouve tous les champs d'un type spécifique | `findtype double` |
| `enum <name>` | Affiche toutes les valeurs d'un enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Trouve où un enum est utilisé | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exporte la structure d'un type en JSON | `export PositionInfo` |
| `stats` | Affiche des statistiques détaillées | `stats` |
| `help` ou `?` | Affiche le message d'aide | `help` |
| `exit` ou `quit` | Quitte l'inspector | `exit` |

---

## Exemples pratiques

### Exemple 1 : découvrir les champs de PositionInfo

**Commande :**
```
> PositionInfo
```

**Sortie :**
```
===========================================================
TYPE: PositionInfo
===========================================================
FIELDS (20):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 open_time                      : Timestamp
  #  4 volume                         : double
  #  5 price_open                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 price_current                  : double
  #  9 swap                           : double
  # 10 profit                         : double
  # 11 last_update_time               : Timestamp
  # 12 type                           : BMT5_ENUM_POSITION_TYPE
  # 13 magic_number                   : int64
  # 14 identifier                     : int64
  # 15 reason                         : BMT5_ENUM_POSITION_REASON
  # 16 symbol                         : string
  # 17 comment                        : string
  # 18 external_id                    : string
  # 19 position_commission            : double
  # 20 account_login                  : int64
```

---

### Exemple 2 : trouver quels types possèdent le champ « ticket »

**Commande :**
```
> field ticket
```

**Sortie :**
```
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    1. DealHistoryData
    2. HistoryOrderInfo
    3. OnPositionProfitPositionInfo
    4. OnTradeHistoryDealInfo
    5. OnTradeHistoryOrderInfo
    6. OnTradeOrderInfo
    7. OnTradePositionInfo
    8. OpenedOrderInfo
    9. OrderCloseRequest
   10. OrderHistoryData
   11. OrderModifyRequest
   12. PositionInfo

PARTIAL MATCHES (field contains 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Exemple 3 : voir toutes les valeurs de l'enum ORDER_TYPE

**Commande :**
```
> enum ENUM_ORDER_TYPE_TF
```

**Sortie :**
```
ENUM: ENUM_ORDER_TYPE_TF
===========================================================
  ORDER_TYPE_TF_BUY                        = 0
  ORDER_TYPE_TF_SELL                       = 1
  ORDER_TYPE_TF_BUY_LIMIT                  = 2
  ORDER_TYPE_TF_SELL_LIMIT                 = 3
  ORDER_TYPE_TF_BUY_STOP                   = 4
  ORDER_TYPE_TF_SELL_STOP                  = 5
  ORDER_TYPE_TF_BUY_STOP_LIMIT             = 6
  ORDER_TYPE_TF_SELL_STOP_LIMIT            = 7
  ORDER_TYPE_TF_CLOSE_BY                   = 8
```

---

### Exemple 3a : voir l'enum ORDER_TYPE des événements de streaming

**Commande :**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Sortie :**
```
ENUM: SUB_ENUM_ORDER_TYPE
===========================================================
  SUB_ORDER_TYPE_BUY                       = 0
  SUB_ORDER_TYPE_SELL                      = 1
  SUB_ORDER_TYPE_BUY_LIMIT                 = 2
  SUB_ORDER_TYPE_SELL_LIMIT                = 3
  SUB_ORDER_TYPE_BUY_STOP                  = 4
  SUB_ORDER_TYPE_SELL_STOP                 = 5
  SUB_ORDER_TYPE_BUY_STOP_LIMIT            = 6
  SUB_ORDER_TYPE_SELL_STOP_LIMIT           = 7
  SUB_ORDER_TYPE_CLOSE_BY                  = 8
```

**Note :** utilisez les enums `SUB_ENUM_*` pour les événements de streaming (on_trade, on_trade_transaction, etc.), et les enums `ENUM_*_TF` pour les fonctions de trading (order_send, order_modify, etc.).

---

### Exemple 4 : trouver tous les types liés à « Position »

**Commande :**
```
> search Position
```

**Sortie :**
```
FOUND 16 TYPES MATCHING 'Position':
-----------------------------------------------------------
    1. OnPositionProfitData
    2. OnPositionProfitPositionInfo
    3. OnPositionProfitReply
    4. OnPositionProfitRequest
    5. OnPositionsAndPendingOrdersTicketsData
    6. OnPositionsAndPendingOrdersTicketsReply
    7. OnPositionsAndPendingOrdersTicketsRequest
    8. OnTradePositionInfo
    9. OnTradePositionUpdate
   10. PositionHistoryInfo
   11. PositionInfo
   12. PositionsHistoryData
   13. PositionsHistoryReply
   14. PositionsHistoryRequest
   15. PositionsTotalData
   16. PositionsTotalReply
```

---

### Exemple 5 : afficher tous les types disponibles

**Commande :**
```
> list
```

**Sortie :**
```
AVAILABLE PROTOBUF TYPES (216)
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 types):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 types):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 types):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 types):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Exemple 6 : trouver tous les champs double

**Commande :**
```
> findtype double
```

**Sortie :**
```
FIELDS OF TYPE 'double' (228 fields):
===========================================================

  AccountInfoDoubleData:
    - requested_value

  AccountSummaryData:
    - account_balance
    - account_credit
    - account_equity

  DealHistoryData:
    - commission
    - fee
    - price
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  PositionInfo:
    - position_commission
    - price_current
    - price_open
    - profit
    - stop_loss
    - swap
    - take_profit
    - volume

  ... (and more)
```

---

### Exemple 7 : trouver où un enum est utilisé

**Commande :**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Sortie :**
```
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Exemple 8 : exporter un type en JSON

**Commande :**
```
> export PositionInfo
```

**Sortie :**
```
TYPE: PositionInfo (JSON export)
===========================================================
{
  "type_name": "PositionInfo",
  "full_name": "mt5_term_api.PositionInfo",
  "fields": [
    {
      "number": 1,
      "name": "index",
      "type": "uint32",
      "label": "optional"
    },
    {
      "number": 2,
      "name": "ticket",
      "type": "uint64",
      "label": "optional"
    },
    {
      "number": 12,
      "name": "type",
      "type": "BMT5_ENUM_POSITION_TYPE",
      "label": "optional",
      "enum_name": "BMT5_ENUM_POSITION_TYPE",
      "enum_values": {
        "BMT5_POSITION_TYPE_BUY": 0,
        "BMT5_POSITION_TYPE_SELL": 1
      }
    },
    ...
  ]
}
```

---

### Exemple 9 : afficher les statistiques

**Commande :**
```
> stats
```

**Sortie :**
```
PROTOBUF INSPECTOR STATISTICS
===========================================================

Message Types: 216 total
-----------------------------------------------------------
  Request         :  64 types
  Reply           :  60 types
  Data            :  61 types
  Info            :  12 types
  Other           :  19 types

Enum Types: 60 total
-----------------------------------------------------------
  Total enum values  : 644

  Top 5 largest enums:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 values
    SymbolInfoDoubleProperty                 :  60 values
    SymbolInfoIntegerProperty                :  37 values
    EnumOpenTerminalChartWithEaChatPeriod    :  22 values
    BMT5_ENUM_DEAL_TYPE                      :  18 values

Field Types: 167 distinct types
-----------------------------------------------------------
  Top 10 most common field types:
    double               : 228 fields
    string               : 167 fields
    int64                :  66 fields
    error                :  62 fields
    int32                :  53 fields
    timestamp            :  49 fields
    uint64               :  43 fields
    bool                 :  36 fields
    uint32               :  24 fields
    bmt5_enum_order_type :   4 fields

Total Fields: 945
===========================================================
```

---

### Exemple 10 : lister uniquement les types Request

**Commande :**
```
> list --request
```

**Sortie :**
```
REQUEST TYPES
-----------------------------------------------------------

[Request] (64 types):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    4. AccountSummaryRequest
    5. AllHistoryOrdersRequest
    6. AttachEaRequest
    7. CheckConnectRequest
    8. ConnectByTokenRequest
    9. ConnectExRequest
   10. ConnectRequest
   11. MarketBookAddRequest
   12. MarketBookGetRequest
   13. OpenedOrdersRequest
   14. OrderCalcMarginRequest
   15. OrderCalcProfitRequest
   16. OrderCheckRequest
   17. OrderCloseRequest
   18. OrderModifyRequest
   19. OrderSendRequest
   20. SymbolInfoDoubleRequest
    ... (and more)
```

---

## 📦 Cas d'usage courants

### CAS D'USAGE 1 : « J'obtiens une erreur "field not found" »

**Problème :** votre code lit `position.balance` mais cela ne fonctionne pas

**Solution :**
```
> field balance
```

**Résultat :** montre quels types portent réellement un champ balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Correction :** balance appartient au compte, pas à une position — lisez `AccountSummaryData.account_balance` (via `MT5Service.get_account_summary()` ou `MT5Sugar.balance`).

---

### CAS D'USAGE 2 : « Quels champs possède X ? »

**Problème :** vous ne savez pas quelles données se trouvent dans `PositionInfo`

**Solution :**
```
> PositionInfo
```

**Résultat :** affiche les 20 champs (ticket, type, symbol, profit, etc.)

---

### CAS D'USAGE 3 : « Quelles sont les valeurs d'enum valides ? »

**Problème :** vous ne savez pas quelle valeur utiliser pour `order_type`

**Solution :**
```
> enum ENUM_ORDER_TYPE_TF
```

**Résultat :** affiche toutes les valeurs :
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### CAS D'USAGE 4 : « Je dois trouver les types liés aux positions »

**Problème :** vous explorez l'API et avez besoin de voir toutes les structures liées aux positions

**Solution :**
```
> search Position
```

**Résultat :** affiche les 16 types ayant « Position » dans leur nom

---

### CAS D'USAGE 5 : « Je veux parcourir ce qui est disponible »

**Problème :** vous découvrez l'API et voulez l'explorer

**Solution :**
```
> list
```

**Résultat :** affiche tous les types disponibles, regroupés par catégorie

---

### CAS D'USAGE 6 : « J'ai besoin de tous les champs de prix »

**Problème :** vous voulez trouver tous les champs liés aux prix dans l'API

**Solution :**
```
> findtype double
```

**Résultat :** affiche tous les champs double (prix, volumes, profits, etc.) regroupés par type

---

### CAS D'USAGE 7 : « Où cet enum est-il utilisé ? »

**Problème :** vous avez un enum et devez savoir quels types l'utilisent

**Solution :**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Résultat :** affiche tous les types et champs qui utilisent cet enum

---

### CAS D'USAGE 8 : « Générer de la documentation »

**Problème :** vous devez documenter la structure d'un type pour l'équipe ou des outils externes

**Solution :**
```
> export PositionInfo
```

**Résultat :** obtient la structure JSON complète avec les numéros de champ, les types et les valeurs d'enum

---

## ℹ️ Statistiques

Lorsque vous lancez l'inspector, il fournit une couverture complète du paquet protobuf actuel :

- **Total des types de message :** 216 (tous les types de message protobuf de l'API gRPC MT5)
- **Total des enums :** 60 (avec 644 valeurs d'enum)
- **Total des champs :** 945 (tous types confondus)
- **Types de champs :** 167 types protobuf distincts
- **Couverture :** 100% des modules gRPC MT5 scannés

---

## Enums importants (fréquemment utilisés)

| Nom de l'enum | Description | Valeurs courantes |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Types d'ordre (fonctions de trade) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 valeurs) |
| `TMT5_ENUM_ORDER_TYPE` | Types d'ordre (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, etc. (9 valeurs) |
| `SUB_ENUM_ORDER_TYPE` | Types d'ordre (événements de streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, etc. (9 valeurs) |
| `BMT5_ENUM_POSITION_TYPE` | Direction de la position | BMT5_POSITION_TYPE_BUY, …_SELL (2 valeurs) |
| `BMT5_ENUM_ORDER_STATE` | États de l'ordre | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 valeurs) |
| `SUB_ENUM_DEAL_TYPE` | Types de deal (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, etc. (18 valeurs) |
| `BMT5_ENUM_DEAL_REASON` | Raison d'exécution du deal | Client, Expert, SL, TP, Mobile (11 valeurs) |
| `BMT5_ENUM_POSITION_REASON` | Pourquoi la position a été ouverte | Client, Mobile, Web, Expert, SL, TP, SO (7 valeurs) |
| `SymbolInfoDoubleProperty` | Propriétés de prix du symbole | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 valeurs) |
| `SymbolInfoIntegerProperty` | Propriétés entières du symbole | DIGITS, SPREAD, TRADE_MODE, etc. (37 valeurs) |
| `AccountInfoDoublePropertyType` | Propriétés double du compte | BALANCE, EQUITY, MARGIN, etc. (14 valeurs) |

**Note :** les préfixes des noms d'enum indiquent leur contexte d'utilisation :

- `TMT5_*` / `ENUM_*_TF` - enums de fonctions de trading (order_send, order_calc_*)
- `BMT5_*` - enums MT5 de base (positions, ordres, données historiques, raisons)
- `SUB_*` - enums d'abonnement/streaming (événements en temps réel)

---

## Fonctionnalités

| Fonctionnalité | Description |
|---------|-------------|
| **Recherche insensible à la casse** | `search Order` = `search order` |
| **Correspondance partielle de champ** | `field profit` trouve à la fois `profit` et `take_profit` |
| **Catégorisation des types** | Affiche les étiquettes `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Filtrage par catégorie** | `list --request`, `list --reply`, etc. |
| **Recherche par type de champ** | `findtype double` trouve tous les champs double |
| **Suivi de l'utilisation des enums** | `whereenum <name>` montre où un enum est utilisé |
| **Export JSON** | `export <TypeName>` produit du JSON structuré |
| **Statistiques détaillées** | `stats` affiche des métriques complètes |
| **Indicateurs de tableau** | Suffixe `[]` pour les champs répétés/tableaux |
| **Numéros de champ protobuf** | Affiche le champ `#N` pour chaque champ |
| **Messages d'erreur intelligents** | Suggère des alternatives quand un type est introuvable |

---

## Exemple de session interactive

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF TYPES INSPECTOR
===========================================================

> search Order
FOUND 40 TYPES MATCHING 'Order':
-----------------------------------------------------------
    1. AllHistoryOrdersData
    2. HistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
    5. OpenedOrdersData
    6. OrderCalcMarginRequest
    7. OrderCheckRequest
    8. OrderCloseRequest
    9. OrderModifyRequest
   10. OrderSendRequest
   ...

> OpenedOrderInfo
===========================================================
TYPE: OpenedOrderInfo
===========================================================
FIELDS (24):
-----------------------------------------------------------
  #  1 index                          : uint32
  #  2 ticket                         : uint64
  #  3 price_current                  : double
  #  4 price_open                     : double
  #  5 stop_limit                     : double
  #  6 stop_loss                      : double
  #  7 take_profit                    : double
  #  8 volume_current                 : double
  #  9 volume_initial                 : double
  # 10 magic_number                   : int64
  # 11 reason                         : int32
  # 12 type                           : BMT5_ENUM_ORDER_TYPE
  # 13 state                          : BMT5_ENUM_ORDER_STATE
  # 14 time_expiration                : Timestamp
  # 15 time_setup                     : Timestamp
  # 16 time_done                      : Timestamp
  # 17 type_filling                   : BMT5_ENUM_ORDER_TYPE_FILLING
  # 18 type_time                      : BMT5_ENUM_ORDER_TYPE_TIME
  # 19 position_id                    : int64
  # 20 position_by_id                 : int64
  # 21 symbol                         : string
  # 22 external_id                    : string
  # 23 comment                        : string
  # 24 account_login                  : int64

> field magic
EXACT MATCH: field 'magic' found in:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

PARTIAL MATCHES (field contains 'magic'):
-----------------------------------------------------------
    1. MrpcMqlTradeRequest
    2. OpenedOrderInfo
    3. OrderHistoryData
    4. PositionInfo

> enum BMT5_ENUM_ORDER_STATE
===========================================================
ENUM: BMT5_ENUM_ORDER_STATE
===========================================================
  BMT5_ORDER_STATE_STARTED                 = 0
  BMT5_ORDER_STATE_PLACED                  = 1
  BMT5_ORDER_STATE_CANCELED                = 2
  BMT5_ORDER_STATE_PARTIAL                 = 3
  BMT5_ORDER_STATE_FILLED                  = 4
  BMT5_ORDER_STATE_REJECTED                = 5
  BMT5_ORDER_STATE_EXPIRED                 = 6
  BMT5_ORDER_STATE_REQUEST_ADD             = 7
  BMT5_ORDER_STATE_REQUEST_MODIFY          = 8
  BMT5_ORDER_STATE_REQUEST_CANCEL          = 9

> whereenum ENUM_ORDER_TYPE_TF
ENUM 'ENUM_ORDER_TYPE_TF' USED IN (3 fields):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Goodbye!
```

---

## Détails d'implémentation

Le Protobuf Inspector utilise la réflexion Python pour :

1. Enregistrer tous les types protobuf au démarrage
2. Construire des index en mémoire pour :
   - La correspondance noms de champs → types
   - La correspondance types de champs → champs
   - La correspondance noms d'enums → utilisation
3. Fournir une recherche et une consultation instantanées
4. Formater la sortie avec structure et clarté
5. Exporter en JSON avec des métadonnées complètes

**Fichier source :** `examples/0_common/16_protobuf_inspector.py`

**Modules scannés :**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (événements de streaming, enums SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (gestion de la connexion)

---

## Notes techniques

- **Aucune connexion MT5 requise** - c'est un outil purement hors ligne qui inspecte les définitions de types
- **Couverture complète** - tous les types et enums des modules gRPC MT5 scannés
- **Recherche instantanée** - index en mémoire pour une consultation rapide
- **Développement uniquement** - non destiné à un usage en production
- **Réflexion Python** - utilise l'API DESCRIPTOR de protobuf pour l'introspection
- **Export JSON** - compatible avec les outils de documentation externes

---

## Quand utiliser cet outil

**Utilisez l'inspector pour :**

- Apprendre la structure de l'API gRPC MT5
- Déboguer les erreurs « field not found »
- Explorer les types protobuf disponibles
- Consulter les valeurs d'enum
- Trouver les bons types de requête/réponse pour les appels d'API
- Comprendre les structures de message avant d'écrire du code
- Identifier tous les champs d'un type spécifique (par ex. tous les champs double)
- Suivre l'utilisation des enums dans toute l'API
- Générer de la documentation pour les types
- Analyser les statistiques de l'API

**Ne l'utilisez pas pour :**

- Inspecter des données d'exécution (utilisez plutôt un débogueur)
- Du code de production (c'est un outil de développement)
- Tester la connectivité de l'API (utilisez plutôt des connexions démo)

---

## Trucs et astuces

1. **Commencez par search** - si vous connaissez le domaine général, utilisez d'abord `search <keyword>`
2. **Utilisez la recherche de champ** - quand vous voyez un nom de champ mais ignorez le type, utilisez `field <name>`
3. **Explorez les enums tôt** - comprendre les valeurs d'enum fait gagner du temps de débogage plus tard
4. **list est votre ami** - en cas de blocage, utilisez `list` pour parcourir les types disponibles
5. **La casse n'a pas d'importance** - tapez les commandes en minuscules, c'est plus rapide
6. **Utilisez les filtres** - `list --request` n'affiche que ce dont vous avez besoin
7. **Recherchez par type** - `findtype double` pour voir tous les champs de prix/volume
8. **Suivez l'utilisation des enums** - `whereenum` montre les relations entre types
9. **Exportez pour la doc** - utilisez `export` pour générer du JSON pour la documentation d'équipe
10. **Consultez les stats** - utilisez `stats` pour comprendre la vue d'ensemble de la structure de l'API

---

## Workflow de démarrage rapide

**Workflow pour débutant pour explorer l'API :**

```bash
# 1. Démarrer l'inspector
cd examples
python main.py inspect

# 2. Parcourir ce qui est disponible
> list

# 3. Rechercher ce dont vous avez besoin
> search Position

# 4. Inspecter un type
> PositionInfo

# 5. Vérifier les valeurs d'enum
> enum ENUM_ORDER_TYPE_TF

# 6. Trouver les types liés
> field ticket

# 7. Trouver les champs par type
> findtype double

# 8. Vérifier l'utilisation d'un enum
> whereenum ENUM_ORDER_TYPE_TF

# 9. Obtenir des stats détaillées
> stats

# 10. Exporter en JSON
> export PositionInfo
```

---

## Exemple de session d'apprentissage

**Objectif :** « Je veux fermer une position, de quoi ai-je besoin ? »

```bash
> field ticket
EXACT MATCH: field 'ticket' found in:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYPE: OrderCloseRequest
===========================================================
FIELDS (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Maintenant vous savez :
# - Fermez via OrderCloseRequest (ticket, volume partiel optionnel, slippage)
# - Vous recevez un OrderCloseReply en retour — vérifiez returned_code == 10009 pour le succès
#   (voir RETURN_CODES_REFERENCE.md)
# - En pratique, MT5Sugar.close_position(ticket) encapsule tout cela pour vous
```

---

## Dépannage

**Q : Type introuvable**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**R :** utilisez search avec un nom partiel pour trouver des types similaires

---

**Q : Plusieurs types correspondent**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**R :** choisissez le type spécifique que vous visez (par ex. `OpenedOrderInfo` pour un ordre en attente/ouvert en direct).

---

**Q : Quelle est la différence entre OpenedOrderInfo et OrderSendRequest ?**

**R :** utilisez l'inspector :

- `OpenedOrderInfo` - Informations sur un ordre existant (24 champs : state, horaires, type, etc.)
- `OrderSendRequest` - Requête pour créer un nouvel ordre (13 champs de paramètres d'ordre)

Règle :

- `*Request` - Entrée d'une méthode d'API (ce que vous envoyez)
- `*Reply` - Sortie d'une méthode d'API (ce que vous recevez)
- `*Info` - Données structurées sur des entités (position, ordre, deal, symbole)
- `*Data` - Structures de données de payload renvoyées à l'intérieur des réponses

---

**Q : Quels champs sont double vs int64 ?**

**R :** utilisez la recherche par type de champ :

```
> findtype double    # Tous les champs prix/volume/profit
> findtype int64     # Tous les champs ID/magic/ticket
> findtype string    # Tous les champs texte (symbol, comment, etc.)
```

---

**Q : Où l'enum X est-il utilisé ?**

**R :** utilisez la recherche d'utilisation d'enum :

```
> whereenum ENUM_ORDER_TYPE_TF
# Affiche tous les types et champs qui utilisent cet enum
```

---

## Référence rapide des commandes

```
COMMANDES DE BASE :
  list               - Affiche tous les types
  list --request     - Affiche uniquement les types Request
  <TypeName>         - Inspecte la structure d'un type
  search <text>      - Trouve les types par nom
  field <name>       - Trouve les types ayant un champ
  enum <name>        - Affiche les valeurs d'un enum

AUTRES COMMANDES :
  findtype <type>    - Trouve les champs par type
  whereenum <name>   - Trouve l'utilisation d'un enum
  export <TypeName>  - Exporte en JSON
  stats              - Affiche les statistiques

NAVIGATION :
  help               - Affiche l'aide
  exit               - Quitte l'inspector
```

---

**Étapes suivantes :**

- Lancez `python main.py inspect` et explorez !
- Consultez [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) pour la documentation complète de l'API
- Essayez les exemples de démo dans `examples/`
- Voir [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) pour les codes d'erreur
- Voir [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) pour des exemples de code
