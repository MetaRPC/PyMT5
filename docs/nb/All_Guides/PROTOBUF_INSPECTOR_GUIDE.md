# Protobuf Inspector – interaktiv typeutforsker

> **Interaktivt utviklerverktøy for å utforske MT5 protobuf-typer, felt, enums og datastrukturer fra MT5 gRPC-API-et**

---

## 🏛️ Hva dette verktøyet gjør

Protobuf Inspector er et **interaktivt kommandolinjeverktøy** som hjelper deg å utforske strukturen i MT5 gRPC-API-et:

- Interaktivt søk etter typer, felt og enums
- Sanntidsinspeksjon av protobuf-meldingsstrukturer
- Oppdagelse på feltnivå – finn hvilke typer som inneholder bestemte felt
- Oppdagelse av felttype – finn felt etter datatype (double, string, enum osv.)
- Utforskning av enum-verdier – se alle mulige enum-verdier
- Sporing av enum-bruk – finn hvor bestemte enums brukes
- Bla i typer med filtre – list typer etter kategori
- JSON-eksport – eksporter typestrukturer til dokumentasjon
- Statistikkanalyse – felttyper, enum-antall, omfattende målinger

!!! note "Tallene i denne guiden er et øyeblikksbilde"
    Antallene og eksempelutdataene under ble hentet fra den nåværende `MetaRpcMT5` protobuf-pakken. De **vokser etter hvert som API-et utvikler seg**, så kjøringen din kan vise andre totaler — kjør `stats` og kommandoene selv for de levende verdiene. Kommandoene og arbeidsflyten er de samme.

---

## 🏁 Kom i gang

### Kjøre inspectoren

```bash
cd examples
python main.py inspect
```

Du får en interaktiv ledetekst:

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

## 🧰 Tilgjengelige kommandoer

| Kommando | Beskrivelse | Eksempel |
|---------|-------------|---------|
| `list` eller `ls` | Vis alle tilgjengelige protobuf-typer | `list` |
| `list --request` | Vis bare Request-typer | `list --request` |
| `list --reply` | Vis bare Reply-typer | `list --reply` |
| `list --data` | Vis bare Data-typer | `list --data` |
| `list --info` | Vis bare Info-typer | `list --info` |
| `<TypeName>` | Inspiser strukturen til en bestemt type | `PositionInfo` |
| `search <text>` eller `find <text>` | Søk etter typer som inneholder tekst | `search Order` |
| `field <name>` | Finn alle typer med et bestemt felt | `field ticket` |
| `findtype <type>` | Finn alle felt av en bestemt type | `findtype double` |
| `enum <name>` | Vis alle enum-verdier | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Finn hvor enumen brukes | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Eksporter typestruktur til JSON | `export PositionInfo` |
| `stats` | Vis detaljert statistikk | `stats` |
| `help` eller `?` | Vis hjelpemelding | `help` |
| `exit` eller `quit` | Avslutt inspectoren | `exit` |

---

## Praktiske eksempler

### Eksempel 1: Finn ut hvilke felt PositionInfo har

**Kommando:**
```
> PositionInfo
```

**Utdata:**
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

### Eksempel 2: Finn hvilke typer som har feltet "ticket"

**Kommando:**
```
> field ticket
```

**Utdata:**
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

### Eksempel 3: Se alle ORDER_TYPE-enumverdier

**Kommando:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Utdata:**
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

### Eksempel 3a: Se ORDER_TYPE-enum for strømmehendelser

**Kommando:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Utdata:**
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

**Merk:** Bruk `SUB_ENUM_*`-enums for strømmehendelser (on_trade, on_trade_transaction osv.), og `ENUM_*_TF`-enums for handelsfunksjoner (order_send, order_modify osv.).

---

### Eksempel 4: Finn alle typer knyttet til "Position"

**Kommando:**
```
> search Position
```

**Utdata:**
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

### Eksempel 5: Vis alle tilgjengelige typer

**Kommando:**
```
> list
```

**Utdata:**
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

### Eksempel 6: Finn alle double-felt

**Kommando:**
```
> findtype double
```

**Utdata:**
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

### Eksempel 7: Finn hvor enumen brukes

**Kommando:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Utdata:**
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

### Eksempel 8: Eksporter type til JSON

**Kommando:**
```
> export PositionInfo
```

**Utdata:**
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

### Eksempel 9: Vis statistikk

**Kommando:**
```
> stats
```

**Utdata:**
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

### Eksempel 10: List bare Request-typer

**Kommando:**
```
> list --request
```

**Utdata:**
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

## 📦 Vanlige brukstilfeller

### BRUKSTILFELLE 1: "Får feilen 'field not found'"

**Problem:** Koden din leser `position.balance`, men det virker ikke

**Løsning:**
```
> field balance
```

**Resultat:** Viser hvilke typer som faktisk har et balance-felt
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Fiks:** Saldo ligger på kontoen, ikke på en posisjon — les `AccountSummaryData.account_balance` (via `MT5Service.get_account_summary()` eller `MT5Sugar.balance`).

---

### BRUKSTILFELLE 2: "Hvilke felt har X?"

**Problem:** Vet ikke hvilke data som ligger i `PositionInfo`

**Løsning:**
```
> PositionInfo
```

**Resultat:** Viser alle 20 felt (ticket, type, symbol, profit osv.)

---

### BRUKSTILFELLE 3: "Hva er gyldige enum-verdier?"

**Problem:** Vet ikke hvilken verdi du skal bruke for `order_type`

**Løsning:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resultat:** Viser alle verdier:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### BRUKSTILFELLE 4: "Må finne posisjonsrelaterte typer"

**Problem:** Du utforsker API-et og trenger å se alle posisjonsrelaterte strukturer

**Løsning:**
```
> search Position
```

**Resultat:** Viser alle 16 typer med "Position" i navnet

---

### BRUKSTILFELLE 5: "Vil bla i det som er tilgjengelig"

**Problem:** Ny på API-et og vil utforske

**Løsning:**
```
> list
```

**Resultat:** Viser alle tilgjengelige typer, gruppert etter kategori

---

### BRUKSTILFELLE 6: "Trenger alle prisfelt"

**Problem:** Vil finne alle prisrelaterte felt i API-et

**Løsning:**
```
> findtype double
```

**Resultat:** Viser alle double-felt (priser, volumer, gevinster osv.) gruppert etter type

---

### BRUKSTILFELLE 7: "Hvor brukes denne enumen?"

**Problem:** Du har en enum og trenger å vite hvilke typer som bruker den

**Løsning:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resultat:** Viser alle typer og felt som bruker denne enumen

---

### BRUKSTILFELLE 8: "Generer dokumentasjon"

**Problem:** Trenger å dokumentere typestruktur for teamet eller eksterne verktøy

**Løsning:**
```
> export PositionInfo
```

**Resultat:** Gir komplett JSON-struktur med feltnumre, typer og enum-verdier

---

## ℹ️ Statistikk

Når du kjører inspectoren, gir den full dekning av den nåværende protobuf-pakken:

- **Totalt antall meldingstyper:** 216 (alle MT5 gRPC protobuf-meldingstyper)
- **Totalt antall enums:** 60 (med 644 enum-verdier)
- **Totalt antall felt:** 945 (på tvers av alle typer)
- **Felttyper:** 167 distinkte protobuf-typer
- **Dekning:** 100 % av de skannede MT5 gRPC-modulene

---

## Viktige enums (ofte brukt)

| Enum-navn | Beskrivelse | Vanlige verdier |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Ordretyper (handelsfunksjoner) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 verdier) |
| `TMT5_ENUM_ORDER_TYPE` | Ordretyper (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT osv. (9 verdier) |
| `SUB_ENUM_ORDER_TYPE` | Ordretyper (strømmehendelser) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL osv. (9 verdier) |
| `BMT5_ENUM_POSITION_TYPE` | Posisjonsretning | BMT5_POSITION_TYPE_BUY, …_SELL (2 verdier) |
| `BMT5_ENUM_ORDER_STATE` | Ordretilstander | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 verdier) |
| `SUB_ENUM_DEAL_TYPE` | Handelstyper (strømming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL osv. (18 verdier) |
| `BMT5_ENUM_DEAL_REASON` | Årsak til utførelse av handel | Client, Expert, SL, TP, Mobile (11 verdier) |
| `BMT5_ENUM_POSITION_REASON` | Hvorfor posisjonen ble åpnet | Client, Mobile, Web, Expert, SL, TP, SO (7 verdier) |
| `SymbolInfoDoubleProperty` | Prisegenskaper for symbol | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 verdier) |
| `SymbolInfoIntegerProperty` | Heltallsegenskaper for symbol | DIGITS, SPREAD, TRADE_MODE osv. (37 verdier) |
| `AccountInfoDoublePropertyType` | Double-egenskaper for konto | BALANCE, EQUITY, MARGIN osv. (14 verdier) |

**Merk:** Prefiksene i enum-navn angir brukskonteksten:

- `TMT5_*` / `ENUM_*_TF` - enums for handelsfunksjoner (order_send, order_calc_*)
- `BMT5_*` - grunnleggende MT5-enums (posisjoner, ordrer, historiske data, årsaker)
- `SUB_*` - enums for abonnement/strømming (sanntidshendelser)

---

## Funksjoner

| Funksjon | Beskrivelse |
|---------|-------------|
| **Søk uten hensyn til store/små bokstaver** | `search Order` = `search order` |
| **Delvis feltmatching** | `field profit` finner både `profit` og `take_profit` |
| **Typekategorisering** | Viser taggene `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Kategorifiltrering** | `list --request`, `list --reply` osv. |
| **Søk etter felttype** | `findtype double` finner alle double-felt |
| **Sporing av enum-bruk** | `whereenum <name>` viser hvor enumen brukes |
| **JSON-eksport** | `export <TypeName>` skriver strukturert JSON |
| **Detaljert statistikk** | `stats` viser omfattende målinger |
| **Array-indikatorer** | Suffikset `[]` for gjentatte/array-felt |
| **Protobuf-feltnumre** | Viser felt `#N` for hvert felt |
| **Smarte feilmeldinger** | Foreslår alternativer når typen ikke finnes |

---

## Eksempel på interaktiv økt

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

## Implementasjonsdetaljer

Protobuf Inspector bruker Python-refleksjon til å:

1. Registrere alle protobuf-typer ved oppstart
2. Bygge indekser i minnet for:
   - Feltnavn → typer
   - Felttyper → felt
   - Enum-navn → bruk
3. Gi øyeblikkelig søk og oppslag
4. Formatere utdata med struktur og klarhet
5. Eksportere til JSON med fullstendige metadata

**Kildefil:** `examples/0_common/16_protobuf_inspector.py`

**Moduler som skannes:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (strømmehendelser, SUB_ENUM_*-enums)
- `mt5_term_api_connection_pb2` (tilkoblingsstyring)

---

## Tekniske merknader

- **Ingen MT5-tilkobling nødvendig** - Dette er et rent frakoblet verktøy som inspiserer typedefinisjoner
- **Full dekning** - Alle typer og enums fra de skannede MT5 gRPC-modulene
- **Øyeblikkelig søk** - Indekser i minnet for raskt oppslag
- **Bare for utvikling** - Ikke ment for produksjonsbruk
- **Python-refleksjon** - Bruker protobuf DESCRIPTOR-API-et for introspeksjon
- **JSON-eksport** - Kompatibel med eksterne dokumentasjonsverktøy

---

## Når du bør bruke dette verktøyet

**Bruk inspectoren når:**

- Du lærer strukturen i MT5 gRPC-API-et
- Du feilsøker feil av typen "field not found"
- Du utforsker tilgjengelige protobuf-typer
- Du slår opp enum-verdier
- Du finner riktige request/response-typer for API-kall
- Du forstår meldingsstrukturer før du skriver kode
- Du identifiserer alle felt av en bestemt type (f.eks. alle double-felt)
- Du sporer enum-bruk på tvers av API-et
- Du genererer dokumentasjon for typer
- Du analyserer API-statistikk

**Ikke bruk det til:**

- Å inspisere kjøretidsdata (bruk debugger i stedet)
- Produksjonskode (dette er et utviklingsverktøy)
- Å teste API-tilkobling (bruk demotilkoblinger i stedet)

---

## Tips og triks

1. **Start med søk** - Hvis du kjenner det generelle området, bruk `search <keyword>` først
2. **Bruk feltsøk** - Når du ser et feltnavn, men ikke vet hvilken type, bruk `field <name>`
3. **Utforsk enums tidlig** - Å forstå enum-verdier sparer feilsøkingstid senere
4. **List er vennen din** - Når du står fast, bruk `list` for å bla i tilgjengelige typer
5. **Store/små bokstaver spiller ingen rolle** - Skriv kommandoer med små bokstaver, det går raskere
6. **Bruk filtre** - `list --request` viser bare det du trenger
7. **Finn etter type** - `findtype double` for å se alle pris-/volumfelt
8. **Spor enum-bruk** - `whereenum` viser sammenhenger mellom typer
9. **Eksporter til dokumentasjon** - Bruk `export` for å lage JSON til teamdokumentasjon
10. **Sjekk statistikk** - Bruk `stats` for å forstå oversikten over API-strukturen

---

## Hurtigstart-arbeidsflyt

**Nybegynnerflyt for å utforske API-et:**

```bash
# 1. Start inspectoren
cd examples
python main.py inspect

# 2. Bla i det som er tilgjengelig
> list

# 3. Søk etter det du trenger
> search Position

# 4. Inspiser en type
> PositionInfo

# 5. Sjekk enum-verdier
> enum ENUM_ORDER_TYPE_TF

# 6. Finn relaterte typer
> field ticket

# 7. Finn felt etter type
> findtype double

# 8. Sjekk enum-bruk
> whereenum ENUM_ORDER_TYPE_TF

# 9. Hent detaljert statistikk
> stats

# 10. Eksporter til JSON
> export PositionInfo
```

---

## Eksempel på læringsøkt

**Mål:** "Jeg vil lukke en posisjon, hva trenger jeg?"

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

# Nå vet du:
# - Lukk via OrderCloseRequest (ticket, valgfritt delvolum, slippage)
# - Du får OrderCloseReply tilbake — sjekk returned_code == 10009 for suksess
#   (se RETURN_CODES_REFERENCE.md)
# - I praksis pakker MT5Sugar.close_position(ticket) inn alt dette for deg
```

---

## Feilsøking

**S: Type ikke funnet**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**Sv:** Bruk søk med et delvis navn for å finne lignende typer

---

**S: Flere typer matcher**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**Sv:** Velg den spesifikke du mener (f.eks. `OpenedOrderInfo` for en live ventende/åpen ordre).

---

**S: Hva er forskjellen mellom OpenedOrderInfo og OrderSendRequest?**

**Sv:** Bruk inspectoren:

- `OpenedOrderInfo` - Informasjon om en eksisterende ordre (24 felt: tilstand, tider, type osv.)
- `OrderSendRequest` - Forespørsel om å opprette en ny ordre (13 felt med ordreparametere)

Regel:

- `*Request` - Inndata til en API-metode (det du sender)
- `*Reply` - Utdata fra en API-metode (det du mottar)
- `*Info` - Strukturerte data om entiteter (posisjon, ordre, handel, symbol)
- `*Data` - Nyttelastdatastrukturer som returneres inne i svar

---

**S: Hvilke felt er double mot int64?**

**Sv:** Bruk søk etter felttype:

```
> findtype double    # Alle pris-/volum-/gevinstfelt
> findtype int64     # Alle ID-/magic-/ticket-felt
> findtype string    # Alle tekstfelt (symbol, comment osv.)
```

---

**S: Hvor brukes enum X?**

**Sv:** Bruk søk etter enum-bruk:

```
> whereenum ENUM_ORDER_TYPE_TF
# Viser alle typer og felt som bruker denne enumen
```

---

## Hurtigreferanse for kommandoer

```
GRUNNLEGGENDE KOMMANDOER:
  list               - Vis alle typer
  list --request     - Vis bare Request-typer
  <TypeName>         - Inspiser typestruktur
  search <text>      - Finn typer etter navn
  field <name>       - Finn typer med felt
  enum <name>        - Vis enum-verdier

FLERE KOMMANDOER:
  findtype <type>    - Finn felt etter type
  whereenum <name>   - Finn enum-bruk
  export <TypeName>  - Eksporter til JSON
  stats              - Vis statistikk

NAVIGASJON:
  help               - Vis hjelp
  exit               - Avslutt inspectoren
```

---

**Neste steg:**

- Kjør `python main.py inspect` og utforsk!
- Se [MT5Account – hovedoversikt](../MT5Account/MT5Account.Master.Overview.md) for fullstendig API-dokumentasjon
- Prøv demoeksemplene i `examples/`
- Se [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) for feilkoder
- Se [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) for kodeeksempler
