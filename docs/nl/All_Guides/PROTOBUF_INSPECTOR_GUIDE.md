# Protobuf Inspector - Interactieve type-verkenner

> **Interactieve ontwikkelaarstool voor het verkennen van MT5-protobuf-types, -velden, -enums en -datastructuren uit de MT5 gRPC-API**

---

## 🏛️ Wat deze tool doet

De Protobuf Inspector is een **interactieve command-line tool** die je helpt de structuur van de MT5 gRPC-API te verkennen:

- Interactief zoeken naar types, velden en enums
- Realtime inspectie van protobuf-berichtstructuren
- Ontdekking op veldniveau - vind welke types specifieke velden bevatten
- Ontdekking van veldtypes - vind velden op hun datatype (double, string, enum, enz.)
- Verkenning van enum-waarden - bekijk alle mogelijke enum-waarden
- Enum-gebruik volgen - vind waar specifieke enums worden gebruikt
- Types doorbladeren met filters - lijst types per categorie
- JSON-export - exporteer type-structuren voor documentatie
- Statistische analyse - veldtypes, enum-aantallen, uitgebreide metrics

!!! note "Getallen in deze gids zijn een live momentopname"
    De onderstaande aantallen en voorbeelduitvoer zijn vastgelegd uit het huidige `MetaRpcMT5`-protobuf-pakket. Ze **groeien naarmate de API evolueert**, dus jouw run kan andere totalen tonen — draai `stats` en de commando's zelf voor de live waarden. De commando's en workflow blijven hetzelfde.

---

## 🏁 Aan de slag

### De Inspector draaien

```bash
cd examples
python main.py inspect
```

Je ziet een interactieve prompt:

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

## 🧰 Beschikbare commando's

| Commando | Beschrijving | Voorbeeld |
|---------|-------------|---------|
| `list` of `ls` | Toon alle beschikbare protobuf-types | `list` |
| `list --request` | Toon alleen Request-types | `list --request` |
| `list --reply` | Toon alleen Reply-types | `list --reply` |
| `list --data` | Toon alleen Data-types | `list --data` |
| `list --info` | Toon alleen Info-types | `list --info` |
| `<TypeName>` | Inspecteer een specifieke type-structuur | `PositionInfo` |
| `search <text>` of `find <text>` | Zoek types die tekst bevatten | `search Order` |
| `field <name>` | Vind alle types met een specifiek veld | `field ticket` |
| `findtype <type>` | Vind alle velden van een specifiek type | `findtype double` |
| `enum <name>` | Toon alle enum-waarden | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Vind waar een enum wordt gebruikt | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exporteer de type-structuur naar JSON | `export PositionInfo` |
| `stats` | Toon gedetailleerde statistieken | `stats` |
| `help` of `?` | Toon het help-bericht | `help` |
| `exit` of `quit` | Verlaat de inspector | `exit` |

---

## Praktische voorbeelden

### Voorbeeld 1: ontdek welke velden PositionInfo heeft

**Commando:**
```
> PositionInfo
```

**Uitvoer:**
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

### Voorbeeld 2: vind welke types het veld "ticket" hebben

**Commando:**
```
> field ticket
```

**Uitvoer:**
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

### Voorbeeld 3: bekijk alle ORDER_TYPE enum-waarden

**Commando:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Uitvoer:**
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

### Voorbeeld 3a: bekijk de streaming-event ORDER_TYPE enum

**Commando:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Uitvoer:**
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

**Let op:** gebruik `SUB_ENUM_*`-enums voor streaming-events (on_trade, on_trade_transaction, enz.) en `ENUM_*_TF`-enums voor trading-functies (order_send, order_modify, enz.).

---

### Voorbeeld 4: vind alle types gerelateerd aan "Position"

**Commando:**
```
> search Position
```

**Uitvoer:**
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

### Voorbeeld 5: toon alle beschikbare types

**Commando:**
```
> list
```

**Uitvoer:**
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

### Voorbeeld 6: vind alle double-velden

**Commando:**
```
> findtype double
```

**Uitvoer:**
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

### Voorbeeld 7: vind waar een enum wordt gebruikt

**Commando:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Uitvoer:**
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

### Voorbeeld 8: exporteer een type naar JSON

**Commando:**
```
> export PositionInfo
```

**Uitvoer:**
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

### Voorbeeld 9: toon statistieken

**Commando:**
```
> stats
```

**Uitvoer:**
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

### Voorbeeld 10: lijst alleen Request-types

**Commando:**
```
> list --request
```

**Uitvoer:**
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

## 📦 Veelvoorkomende use cases

### USE CASE 1: "'field not found'-error krijgen"

**Probleem:** je code leest `position.balance`, maar het werkt niet

**Oplossing:**
```
> field balance
```

**Resultaat:** toont welke types daadwerkelijk een balance-veld bevatten
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Oplossing:** Saldo bevindt zich op het account, niet op een positie — lees `AccountSummaryData.account_balance` (via `MT5Service.get_account_summary()` of `MT5Sugar.balance`).

---

### USE CASE 2: "Welke velden heeft X?"

**Probleem:** je weet niet welke data in `PositionInfo` zit

**Oplossing:**
```
> PositionInfo
```

**Resultaat:** toont alle 20 velden (ticket, type, symbol, profit, enz.)

---

### USE CASE 3: "Wat zijn geldige enum-waarden?"

**Probleem:** je weet niet welke waarde je voor `order_type` moet gebruiken

**Oplossing:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resultaat:** toont alle waarden:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### USE CASE 4: "Positie-gerelateerde types vinden"

**Probleem:** je verkent de API en wilt alle positie-gerelateerde structuren zien

**Oplossing:**
```
> search Position
```

**Resultaat:** toont alle 16 types met "Position" in de naam

---

### USE CASE 5: "Bladeren door wat beschikbaar is"

**Probleem:** nieuw met de API, je wilt verkennen

**Oplossing:**
```
> list
```

**Resultaat:** toont alle beschikbare types, gegroepeerd per categorie

---

### USE CASE 6: "Alle prijsvelden nodig"

**Probleem:** je wilt alle prijs-gerelateerde velden in de API vinden

**Oplossing:**
```
> findtype double
```

**Resultaat:** toont alle double-velden (prijzen, volumes, winsten, enz.) gegroepeerd per type

---

### USE CASE 7: "Waar wordt deze enum gebruikt?"

**Probleem:** je hebt een enum en wilt weten welke types die gebruiken

**Oplossing:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resultaat:** toont alle types en velden die deze enum gebruiken

---

### USE CASE 8: "Documentatie genereren"

**Probleem:** je moet de type-structuur documenteren voor je team of externe tools

**Oplossing:**
```
> export PositionInfo
```

**Resultaat:** levert de complete JSON-structuur met veldnummers, types en enum-waarden

---

## ℹ️ Statistieken

Wanneer je de inspector draait, biedt die volledige dekking van het huidige protobuf-pakket:

- **Totaal berichttypes:** 216 (alle MT5 gRPC-protobuf-berichttypes)
- **Totaal enums:** 60 (met 644 enum-waarden)
- **Totaal velden:** 945 (over alle types)
- **Veldtypes:** 167 verschillende protobuf-types
- **Dekking:** 100% van de gescande MT5 gRPC-modules

---

## Belangrijke enums (veelgebruikt)

| Enum-naam | Beschrijving | Veelvoorkomende waarden |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Ordertypes (trade-functies) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 waarden) |
| `TMT5_ENUM_ORDER_TYPE` | Ordertypes (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, enz. (9 waarden) |
| `SUB_ENUM_ORDER_TYPE` | Ordertypes (streaming-events) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, enz. (9 waarden) |
| `BMT5_ENUM_POSITION_TYPE` | Positierichting | BMT5_POSITION_TYPE_BUY, …_SELL (2 waarden) |
| `BMT5_ENUM_ORDER_STATE` | Order-states | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 waarden) |
| `SUB_ENUM_DEAL_TYPE` | Deal-types (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, enz. (18 waarden) |
| `BMT5_ENUM_DEAL_REASON` | Reden van deal-uitvoering | Client, Expert, SL, TP, Mobile (11 waarden) |
| `BMT5_ENUM_POSITION_REASON` | Waarom positie geopend | Client, Mobile, Web, Expert, SL, TP, SO (7 waarden) |
| `SymbolInfoDoubleProperty` | Symbool-prijs-properties | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 waarden) |
| `SymbolInfoIntegerProperty` | Symbool-integer-properties | DIGITS, SPREAD, TRADE_MODE, enz. (37 waarden) |
| `AccountInfoDoublePropertyType` | Account-double-properties | BALANCE, EQUITY, MARGIN, enz. (14 waarden) |

**Let op:** de prefixen van enum-namen geven hun gebruikscontext aan:

- `TMT5_*` / `ENUM_*_TF` - enums voor trading-functies (order_send, order_calc_*)
- `BMT5_*` - basis-MT5-enums (posities, orders, historische data, redenen)
- `SUB_*` - abonnement-/streaming-enums (realtime events)

---

## Functies

| Functie | Beschrijving |
|---------|-------------|
| **Hoofdletterongevoelig zoeken** | `search Order` = `search order` |
| **Gedeeltelijke veldovereenkomst** | `field profit` vindt zowel `profit` als `take_profit` |
| **Type-categorisering** | Toont `[Request]`-, `[Reply]`-, `[Data]`-, `[Info]`-tags |
| **Categoriefiltering** | `list --request`, `list --reply`, enz. |
| **Zoeken op veldtype** | `findtype double` vindt alle double-velden |
| **Enum-gebruik volgen** | `whereenum <name>` toont waar een enum wordt gebruikt |
| **JSON-export** | `export <TypeName>` levert gestructureerde JSON |
| **Gedetailleerde statistieken** | `stats` toont uitgebreide metrics |
| **Array-indicatoren** | `[]`-suffix voor repeated-/array-velden |
| **Protobuf-veldnummers** | Toont veld `#N` voor elk veld |
| **Slimme error-berichten** | Stelt alternatieven voor wanneer een type niet wordt gevonden |

---

## Voorbeeld van een interactieve sessie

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

## Implementatiedetails

De Protobuf Inspector gebruikt Python-reflectie om:

1. Alle protobuf-types bij het opstarten te registreren
2. In-memory indexen op te bouwen voor:
   - Mapping van veldnamen → types
   - Mapping van veldtypes → velden
   - Mapping van enum-namen → gebruik
3. Direct zoeken en opzoeken te bieden
4. Uitvoer gestructureerd en helder te formatteren
5. Naar JSON te exporteren met volledige metadata

**Bronbestand:** `examples/0_common/16_protobuf_inspector.py`

**Gescande modules:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming-events, SUB_ENUM_*-enums)
- `mt5_term_api_connection_pb2` (connectiebeheer)

---

## Technische opmerkingen

- **Geen MT5-verbinding vereist** - dit is een puur offline tool die type-definities inspecteert
- **Volledige dekking** - alle types en enums uit de gescande MT5 gRPC-modules
- **Direct zoeken** - in-memory indexen voor snel opzoeken
- **Alleen voor ontwikkeling** - niet bedoeld voor productiegebruik
- **Python-reflectie** - gebruikt de protobuf DESCRIPTOR-API voor introspectie
- **JSON-export** - compatibel met externe documentatietools

---

## Wanneer deze tool te gebruiken

**Gebruik de inspector wanneer je:**

- De structuur van de MT5 gRPC-API leert
- "field not found"-errors debugt
- Beschikbare protobuf-types verkent
- Enum-waarden opzoekt
- De juiste request-/response-types voor API-aanroepen zoekt
- Berichtstructuren begrijpt voordat je code schrijft
- Alle velden van een specifiek type identificeert (bijv. alle double-velden)
- Enum-gebruik in de hele API volgt
- Documentatie voor types genereert
- API-statistieken analyseert

**Gebruik het niet voor:**

- Het inspecteren van runtime-data (gebruik in plaats daarvan een debugger)
- Productiecode (dit is een ontwikkeltool)
- Het testen van API-connectiviteit (gebruik in plaats daarvan demo-verbindingen)

---

## Tips en trucs

1. **Begin met search** - als je het globale gebied kent, gebruik dan eerst `search <keyword>`
2. **Gebruik veld-zoeken** - als je een veldnaam ziet maar niet weet welk type, gebruik dan `field <name>`
3. **Verken enums vroeg** - het begrijpen van enum-waarden bespaart later debugtijd
4. **List is je vriend** - als je vastzit, gebruik `list` om door beschikbare types te bladeren
5. **Hoofdletters maken niet uit** - typ commando's in kleine letters, dat is sneller
6. **Gebruik filters** - `list --request` toont alleen wat je nodig hebt
7. **Zoek op type** - `findtype double` om alle prijs-/volumevelden te zien
8. **Volg enum-gebruik** - `whereenum` toont relaties tussen types
9. **Exporteer voor docs** - gebruik `export` om JSON te genereren voor teamdocumentatie
10. **Bekijk stats** - gebruik `stats` voor een overzicht van de API-structuur

---

## Snelstart-workflow

**Beginner-workflow voor het verkennen van de API:**

```bash
# 1. Start de inspector
cd examples
python main.py inspect

# 2. Blader door wat beschikbaar is
> list

# 3. Zoek wat je nodig hebt
> search Position

# 4. Inspecteer een type
> PositionInfo

# 5. Controleer enum-waarden
> enum ENUM_ORDER_TYPE_TF

# 6. Vind gerelateerde types
> field ticket

# 7. Vind velden op type
> findtype double

# 8. Controleer enum-gebruik
> whereenum ENUM_ORDER_TYPE_TF

# 9. Haal gedetailleerde stats op
> stats

# 10. Exporteer naar JSON
> export PositionInfo
```

---

## Voorbeeld van een leersessie

**Doel:** "Ik wil een positie sluiten, wat heb ik nodig?"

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

# Nu weet je:
# - Sluit via OrderCloseRequest (ticket, optioneel gedeeltelijk volume, slippage)
# - Je krijgt OrderCloseReply terug — controleer returned_code == 10009 voor succes
#   (zie RETURN_CODES_REFERENCE.md)
# - In de praktijk wikkelt MT5Sugar.close_position(ticket) dit allemaal voor je
```

---

## Probleemoplossing

**V: Type niet gevonden**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**A:** gebruik search met een gedeeltelijke naam om vergelijkbare types te vinden

---

**V: Meerdere types komen overeen**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**A:** kies de specifieke die je bedoelt (bijv. `OpenedOrderInfo` voor een live pending/open order).

---

**V: Wat is het verschil tussen OpenedOrderInfo en OrderSendRequest?**

**A:** gebruik de inspector:

- `OpenedOrderInfo` - Informatie over een bestaande order (24 velden: state, tijden, type, enz.)
- `OrderSendRequest` - Verzoek om een nieuwe order te maken (13 velden met order-parameters)

Regel:

- `*Request` - Invoer voor een API-methode (wat je verstuurt)
- `*Reply` - Uitvoer van een API-methode (wat je ontvangt)
- `*Info` - Gestructureerde data over entiteiten (positie, order, deal, symbool)
- `*Data` - Payload-datastructuren die in replies worden teruggegeven

---

**V: Welke velden zijn double vs int64?**

**A:** gebruik zoeken op veldtype:

```
> findtype double    # Alle prijs-/volume-/winstvelden
> findtype int64     # Alle ID-/magic-/ticketvelden
> findtype string    # Alle tekstvelden (symbol, comment, enz.)
```

---

**V: Waar wordt enum X gebruikt?**

**A:** gebruik zoeken op enum-gebruik:

```
> whereenum ENUM_ORDER_TYPE_TF
# Toont alle types en velden die deze enum gebruiken
```

---

## Snelle commando-referentie

```
BASIS-COMMANDO'S:
  list               - Toon alle types
  list --request     - Toon alleen Request-types
  <TypeName>         - Inspecteer de type-structuur
  search <text>      - Vind types op naam
  field <name>       - Vind types met veld
  enum <name>        - Toon enum-waarden

MEER COMMANDO'S:
  findtype <type>    - Vind velden op type
  whereenum <name>   - Vind enum-gebruik
  export <TypeName>  - Exporteer naar JSON
  stats              - Toon statistieken

NAVIGATIE:
  help               - Toon help
  exit               - Verlaat de inspector
```

---

**Volgende stappen:**

- Draai `python main.py inspect` en verken!
- Bekijk [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) voor volledige API-documentatie
- Probeer de demo-voorbeelden in `examples/`
- Zie [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) voor error-codes
- Zie [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) voor codevoorbeelden
