# Protobuf Inspector - Interaktiv typeudforsker

> **Interaktivt udviklerværktøj til at udforske MT5-protobuf-typer, -felter, -enums og -datastrukturer fra MT5 gRPC-API'et**

---

## 🏛️ Hvad værktøjet gør

Protobuf Inspector er et **interaktivt kommandolinjeværktøj**, der hjælper dig med at udforske strukturen af MT5 gRPC-API'et:

- Interaktiv søgning efter typer, felter og enums
- Realtidsinspektion af protobuf-beskedstrukturer
- Opdagelse på feltniveau - find hvilke typer der indeholder bestemte felter
- Opdagelse af felttyper - find felter ud fra deres datatype (double, string, enum osv.)
- Udforskning af enum-værdier - se alle mulige enum-værdier
- Sporing af enum-brug - find hvor bestemte enums bruges
- Gennemsyn af typer med filtre - vis typer efter kategori
- JSON-eksport - eksportér typestrukturer til dokumentation
- Statistikanalyse - felttyper, enum-antal, omfattende metrikker

!!! note "Tallene i denne guide er et live-øjebliksbillede"
    Antallene og eksempeloutputtene nedenfor blev taget fra den aktuelle `MetaRpcMT5`-protobuf-pakke. De **vokser, efterhånden som API'et udvikler sig**, så din kørsel kan vise andre totaler — kør `stats` og kommandoerne selv for at få de aktuelle værdier. Kommandoerne og arbejdsgangen er de samme.

---

## 🏁 Kom godt i gang

### Kørsel af inspectoren

```bash
cd examples
python main.py inspect
```

Du vil se en interaktiv prompt:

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

## 🧰 Tilgængelige kommandoer

| Kommando | Beskrivelse | Eksempel |
|---------|-------------|---------|
| `list` or `ls` | Vis alle tilgængelige protobuf-typer | `list` |
| `list --request` | Vis kun Request-typer | `list --request` |
| `list --reply` | Vis kun Reply-typer | `list --reply` |
| `list --data` | Vis kun Data-typer | `list --data` |
| `list --info` | Vis kun Info-typer | `list --info` |
| `<TypeName>` | Inspicér en bestemt types struktur | `PositionInfo` |
| `search <text>` or `find <text>` | Søg efter typer, der indeholder tekst | `search Order` |
| `field <name>` | Find alle typer med et bestemt felt | `field ticket` |
| `findtype <type>` | Find alle felter af en bestemt type | `findtype double` |
| `enum <name>` | Vis alle enum-værdier | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Find hvor en enum bruges | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Eksportér typestruktur til JSON | `export PositionInfo` |
| `stats` | Vis detaljeret statistik | `stats` |
| `help` or `?` | Vis hjælpebesked | `help` |
| `exit` or `quit` | Afslut inspectoren | `exit` |

---

## Praktiske eksempler

### Eksempel 1: Find ud af hvilke felter PositionInfo har

**Kommando:**
```
> PositionInfo
```

**Output:**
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

### Eksempel 2: Find hvilke typer der har feltet "ticket"

**Kommando:**
```
> field ticket
```

**Output:**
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

### Eksempel 3: Se alle ORDER_TYPE-enum-værdier

**Kommando:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Output:**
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

### Eksempel 3a: Se streaming-hændelsens ORDER_TYPE-enum

**Kommando:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Output:**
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

**Bemærk:** Brug `SUB_ENUM_*`-enums til streaming-hændelser (on_trade, on_trade_transaction osv.) og `ENUM_*_TF`-enums til handelsfunktioner (order_send, order_modify osv.).

---

### Eksempel 4: Find alle typer relateret til "Position"

**Kommando:**
```
> search Position
```

**Output:**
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

### Eksempel 5: Vis alle tilgængelige typer

**Kommando:**
```
> list
```

**Output:**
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

### Eksempel 6: Find alle double-felter

**Kommando:**
```
> findtype double
```

**Output:**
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

### Eksempel 7: Find hvor en enum bruges

**Kommando:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Output:**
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

### Eksempel 8: Eksportér type til JSON

**Kommando:**
```
> export PositionInfo
```

**Output:**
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

### Eksempel 9: Vis statistik

**Kommando:**
```
> stats
```

**Output:**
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

### Eksempel 10: Vis kun Request-typer

**Kommando:**
```
> list --request
```

**Output:**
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

## 📦 Almindelige anvendelsestilfælde

### ANVENDELSESTILFÆLDE 1: "Får 'field not found'-fejl"

**Problem:** Din kode læser `position.balance`, men det virker ikke

**Løsning:**
```
> field balance
```

**Resultat:** Viser hvilke typer der faktisk har et balance-felt
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Rettelse:** Balance hører til kontoen, ikke en position — læs `AccountSummaryData.account_balance` (via `MT5Service.get_account_summary()` eller `MT5Sugar.balance`).

---

### ANVENDELSESTILFÆLDE 2: "Hvilke felter har X?"

**Problem:** Ved ikke hvilke data der er i `PositionInfo`

**Løsning:**
```
> PositionInfo
```

**Resultat:** Viser alle 20 felter (ticket, type, symbol, profit osv.)

---

### ANVENDELSESTILFÆLDE 3: "Hvad er gyldige enum-værdier?"

**Problem:** Ved ikke hvilken værdi der skal bruges til `order_type`

**Løsning:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resultat:** Viser alle værdier:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ANVENDELSESTILFÆLDE 4: "Skal finde positionsrelaterede typer"

**Problem:** Udforsker API'et, skal se alle positionsrelaterede strukturer

**Løsning:**
```
> search Position
```

**Resultat:** Viser alle 16 typer med "Position" i navnet

---

### ANVENDELSESTILFÆLDE 5: "Vil gennemse hvad der er tilgængeligt"

**Problem:** Ny med API'et, vil udforske

**Løsning:**
```
> list
```

**Resultat:** Viser alle tilgængelige typer, grupperet efter kategori

---

### ANVENDELSESTILFÆLDE 6: "Skal bruge alle prisfelter"

**Problem:** Vil finde alle prisrelaterede felter i API'et

**Løsning:**
```
> findtype double
```

**Resultat:** Viser alle double-felter (priser, volumener, gevinster osv.) grupperet efter type

---

### ANVENDELSESTILFÆLDE 7: "Hvor bruges denne enum?"

**Problem:** Har en enum, skal vide hvilke typer der bruger den

**Løsning:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resultat:** Viser alle typer og felter, der bruger denne enum

---

### ANVENDELSESTILFÆLDE 8: "Generér dokumentation"

**Problem:** Skal dokumentere typestruktur til teamet eller eksterne værktøjer

**Løsning:**
```
> export PositionInfo
```

**Resultat:** Får en komplet JSON-struktur med feltnumre, typer og enum-værdier

---

## ℹ️ Statistik

Når du kører inspectoren, giver den fuld dækning af den aktuelle protobuf-pakke:

- **Antal beskedtyper i alt:** 216 (alle MT5 gRPC-protobuf-beskedtyper)
- **Antal enums i alt:** 60 (med 644 enum-værdier)
- **Antal felter i alt:** 945 (på tværs af alle typer)
- **Felttyper:** 167 forskellige protobuf-typer
- **Dækning:** 100% af de scannede MT5 gRPC-moduler

---

## Vigtige enums (ofte brugte)

| Enum-navn | Beskrivelse | Almindelige værdier |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Ordretyper (handelsfunktioner) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 værdier) |
| `TMT5_ENUM_ORDER_TYPE` | Ordretyper (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT osv. (9 værdier) |
| `SUB_ENUM_ORDER_TYPE` | Ordretyper (streaming-hændelser) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL osv. (9 værdier) |
| `BMT5_ENUM_POSITION_TYPE` | Positionsretning | BMT5_POSITION_TYPE_BUY, …_SELL (2 værdier) |
| `BMT5_ENUM_ORDER_STATE` | Ordretilstande | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 værdier) |
| `SUB_ENUM_DEAL_TYPE` | Handelstyper (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL osv. (18 værdier) |
| `BMT5_ENUM_DEAL_REASON` | Årsag til handelsudførelse | Client, Expert, SL, TP, Mobile (11 værdier) |
| `BMT5_ENUM_POSITION_REASON` | Hvorfor positionen blev åbnet | Client, Mobile, Web, Expert, SL, TP, SO (7 værdier) |
| `SymbolInfoDoubleProperty` | Symbolets prisegenskaber | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 værdier) |
| `SymbolInfoIntegerProperty` | Symbolets integer-egenskaber | DIGITS, SPREAD, TRADE_MODE osv. (37 værdier) |
| `AccountInfoDoublePropertyType` | Kontoens double-egenskaber | BALANCE, EQUITY, MARGIN osv. (14 værdier) |

**Bemærk:** Enum-navnets præfikser angiver deres anvendelseskontekst:

- `TMT5_*` / `ENUM_*_TF` - handelsfunktions-enums (order_send, order_calc_*)
- `BMT5_*` - grundlæggende MT5-enums (positioner, ordrer, historiske data, årsager)
- `SUB_*` - abonnements-/streaming-enums (realtidshændelser)

---

## Funktioner

| Funktion | Beskrivelse |
|---------|-------------|
| **Søgning uden forskel på store/små bogstaver** | `search Order` = `search order` |
| **Delvis feltmatchning** | `field profit` finder både `profit` og `take_profit` |
| **Typekategorisering** | Viser tags `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Kategorifiltrering** | `list --request`, `list --reply` osv. |
| **Søgning efter felttype** | `findtype double` finder alle double-felter |
| **Sporing af enum-brug** | `whereenum <name>` viser hvor en enum bruges |
| **JSON-eksport** | `export <TypeName>` udsender struktureret JSON |
| **Detaljeret statistik** | `stats` viser omfattende metrikker |
| **Array-indikatorer** | `[]`-suffiks for gentagne/array-felter |
| **Protobuf-feltnumre** | Viser felt `#N` for hvert felt |
| **Smarte fejlbeskeder** | Foreslår alternativer, når en type ikke findes |

---

## Eksempel på en interaktiv session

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

## Implementeringsdetaljer

Protobuf Inspector bruger Python-refleksion til at:

1. Registrere alle protobuf-typer ved opstart
2. Opbygge indekser i hukommelsen for:
   - Feltnavne → Typer-mapping
   - Felttyper → Felter-mapping
   - Enum-navne → Brug-mapping
3. Give øjeblikkelig søgning og opslag
4. Formatere output med struktur og klarhed
5. Eksportere til JSON med komplette metadata

**Kildefil:** `examples/0_common/16_protobuf_inspector.py`

**Scannede moduler:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming-hændelser, SUB_ENUM_*-enums)
- `mt5_term_api_connection_pb2` (forbindelsesstyring)

---

## Tekniske bemærkninger

- **Ingen MT5-forbindelse påkrævet** - Dette er et rent offline-værktøj, der inspicerer typedefinitioner
- **Fuld dækning** - Alle typer og enums fra de scannede MT5 gRPC-moduler
- **Øjeblikkelig søgning** - Indekser i hukommelsen for hurtige opslag
- **Kun til udvikling** - Ikke beregnet til produktionsbrug
- **Python-refleksion** - Bruger protobuf-DESCRIPTOR-API'et til introspektion
- **JSON-eksport** - Kompatibel med eksterne dokumentationsværktøjer

---

## Hvornår du skal bruge dette værktøj

**Brug inspectoren, når du:**

- Lærer strukturen af MT5 gRPC-API'et
- Fejlfinder "field not found"-fejl
- Udforsker tilgængelige protobuf-typer
- Slår enum-værdier op
- Finder de korrekte anmodnings-/svartyper til API-kald
- Forstår beskedstrukturer, før du skriver kode
- Identificerer alle felter af en bestemt type (f.eks. alle double-felter)
- Sporer enum-brug på tværs af API'et
- Genererer dokumentation for typer
- Analyserer API-statistik

**Brug det ikke til:**

- At inspicere runtime-data (brug en debugger i stedet)
- Produktionskode (dette er et udviklingsværktøj)
- At teste API-forbindelse (brug demo-forbindelser i stedet)

---

## Tips og tricks

1. **Start med søgning** - Hvis du kender det overordnede område, så brug `search <keyword>` først
2. **Brug feltsøgning** - Når du ser et feltnavn, men ikke ved hvilken type, så brug `field <name>`
3. **Udforsk enums tidligt** - At forstå enum-værdier sparer fejlfindingstid senere
4. **List er din ven** - Når du sidder fast, så brug `list` til at gennemse tilgængelige typer
5. **Store/små bogstaver er ligegyldige** - Skriv kommandoer med små bogstaver, det er hurtigere
6. **Brug filtre** - `list --request` viser kun det, du har brug for
7. **Find efter type** - `findtype double` for at se alle pris-/volumenfelter
8. **Spor enum-brug** - `whereenum` viser relationer mellem typer
9. **Eksportér til docs** - Brug `export` til at generere JSON til teamdokumentation
10. **Tjek statistik** - Brug `stats` for at få overblik over API-strukturen

---

## Hurtig start-arbejdsgang

**Begynder-arbejdsgang til at udforske API'et:**

```bash
# 1. Start inspectoren
cd examples
python main.py inspect

# 2. Gennemse hvad der er tilgængeligt
> list

# 3. Søg efter det, du har brug for
> search Position

# 4. Inspicér en type
> PositionInfo

# 5. Tjek enum-værdier
> enum ENUM_ORDER_TYPE_TF

# 6. Find relaterede typer
> field ticket

# 7. Find felter efter type
> findtype double

# 8. Tjek enum-brug
> whereenum ENUM_ORDER_TYPE_TF

# 9. Få detaljeret statistik
> stats

# 10. Eksportér til JSON
> export PositionInfo
```

---

## Eksempel på en læringssession

**Mål:** "Jeg vil lukke en position, hvad har jeg brug for?"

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

# Nu ved du:
# - Luk via OrderCloseRequest (ticket, valgfri delvis volumen, slippage)
# - Du får OrderCloseReply tilbage — tjek returned_code == 10009 for succes
#   (se RETURN_CODES_REFERENCE.md)
# - I praksis pakker MT5Sugar.close_position(ticket) alt dette ind for dig
```

---

## Fejlfinding

**Q: Type ikke fundet**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**A:** Brug search med et delvist navn for at finde lignende typer

---

**Q: Flere typer matcher**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**A:** Vælg den specifikke, du mener (f.eks. `OpenedOrderInfo` for en live pending/åben ordre).

---

**Q: Hvad er forskellen mellem OpenedOrderInfo og OrderSendRequest?**

**A:** Brug inspectoren:

- `OpenedOrderInfo` - Oplysninger om en eksisterende ordre (24 felter: state, tider, type osv.)
- `OrderSendRequest` - Anmodning om at oprette en ny ordre (13 felter med ordreparametre)

Regel:

- `*Request` - Input til en API-metode (det, du sender)
- `*Reply` - Output fra en API-metode (det, du modtager)
- `*Info` - Strukturerede data om entiteter (position, ordre, handel, symbol)
- `*Data` - Payload-datastrukturer, der returneres inde i svar

---

**Q: Hvilke felter er double vs int64?**

**A:** Brug søgning efter felttype:

```
> findtype double    # Alle pris-/volumen-/gevinstfelter
> findtype int64     # Alle ID-/magic-/ticket-felter
> findtype string    # Alle tekstfelter (symbol, comment osv.)
```

---

**Q: Hvor bruges enum X?**

**A:** Brug søgning efter enum-brug:

```
> whereenum ENUM_ORDER_TYPE_TF
# Viser alle typer og felter, der bruger denne enum
```

---

## Hurtig kommandoreference

```
GRUNDLÆGGENDE KOMMANDOER:
  list               - Vis alle typer
  list --request     - Vis kun Request-typer
  <TypeName>         - Inspicér typestruktur
  search <text>      - Find typer efter navn
  field <name>       - Find typer med felt
  enum <name>        - Vis enum-værdier

FLERE KOMMANDOER:
  findtype <type>    - Find felter efter type
  whereenum <name>   - Find enum-brug
  export <TypeName>  - Eksportér til JSON
  stats              - Vis statistik

NAVIGATION:
  help               - Vis hjælp
  exit               - Afslut inspectoren
```

---

**Næste trin:**

- Kør `python main.py inspect` og udforsk!
- Se [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) for komplet API-dokumentation
- Prøv demo-eksemplerne i `examples/`
- Se [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) for fejlkoder
- Se [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) for kodeeksempler
