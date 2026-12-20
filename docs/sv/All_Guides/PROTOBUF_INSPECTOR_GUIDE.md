# Protobuf Inspector – interaktiv typutforskare

> **Interaktivt utvecklarverktyg för att utforska MT5 protobuf-typer, fält, enums och datastrukturer från MT5 gRPC API:et**

---

## 🏛️ Vad det här verktyget gör

Protobuf Inspector är ett **interaktivt kommandoradsverktyg** som hjälper dig att utforska strukturen i MT5 gRPC API:et:

- Interaktiv sökning efter typer, fält och enums
- Inspektion av protobuf-meddelandestrukturer i realtid
- Upptäckt på fältnivå – hitta vilka typer som innehåller specifika fält
- Upptäckt av fälttyp – hitta fält efter deras datatyp (double, string, enum, osv.)
- Utforskning av enum-värden – se alla möjliga enum-värden
- Spårning av enum-användning – hitta var specifika enums används
- Typbläddring med filter – lista typer efter kategori
- JSON-export – exportera typstrukturer för dokumentation
- Statistikanalys – fälttyper, enum-antal, omfattande mätvärden

!!! note "Siffrorna i den här guiden är en ögonblicksbild"
    Antalen och exempelutdata nedan fångades från det aktuella `MetaRpcMT5`-protobuf-paketet. De **växer när API:et utvecklas**, så din körning kan visa andra totaler — kör `stats` och kommandona själv för de aktuella värdena. Kommandona och arbetsflödet är desamma.

---

## 🏁 Kom igång

### Köra inspector

```bash
cd examples
python main.py inspect
```

Du får se en interaktiv prompt:

```
===========================================================
MT5 PROTOBUF-TYPINSPEKTÖR
===========================================================

  Hittade 216 protobuf-meddelandetyper
  Hittade 60 enum-typer

  Skriv 'help' för att se tillgängliga kommandon
  Skriv 'list' för att se alla typer
===========================================================

>
```

---

## 🧰 Tillgängliga kommandon

| Kommando | Beskrivning | Exempel |
|---------|-------------|---------|
| `list` eller `ls` | Visa alla tillgängliga protobuf-typer | `list` |
| `list --request` | Visa endast Request-typer | `list --request` |
| `list --reply` | Visa endast Reply-typer | `list --reply` |
| `list --data` | Visa endast Data-typer | `list --data` |
| `list --info` | Visa endast Info-typer | `list --info` |
| `<TypeName>` | Inspektera en specifik typs struktur | `PositionInfo` |
| `search <text>` eller `find <text>` | Sök efter typer som innehåller text | `search Order` |
| `field <name>` | Hitta alla typer med ett specifikt fält | `field ticket` |
| `findtype <type>` | Hitta alla fält av en specifik typ | `findtype double` |
| `enum <name>` | Visa alla enum-värden | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Hitta var ett enum används | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exportera typstruktur till JSON | `export PositionInfo` |
| `stats` | Visa detaljerad statistik | `stats` |
| `help` eller `?` | Visa hjälpmeddelande | `help` |
| `exit` eller `quit` | Avsluta inspector | `exit` |

---

## Praktiska exempel

### Exempel 1: Ta reda på vilka fält PositionInfo har

**Kommando:**
```
> PositionInfo
```

**Utdata:**
```
===========================================================
TYP: PositionInfo
===========================================================
FÄLT (20):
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

### Exempel 2: Hitta vilka typer som har fältet "ticket"

**Kommando:**
```
> field ticket
```

**Utdata:**
```
EXAKT TRÄFF: fältet 'ticket' hittades i:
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

DELVISA TRÄFFAR (fältet innehåller 'ticket'):
-----------------------------------------------------------
    1. MqlTradeRequest
    2. MqlTradeResult
    3. MqlTradeTransaction
    4. OnPositionsAndPendingOrdersTicketsData
    5. OpenedOrdersTicketsData
    6. PositionHistoryInfo
```

---

### Exempel 3: Se alla ORDER_TYPE-enumvärden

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

### Exempel 3a: Se ORDER_TYPE-enum för streaming-händelser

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

**Obs:** Använd `SUB_ENUM_*`-enums för streaming-händelser (on_trade, on_trade_transaction, osv.) och `ENUM_*_TF`-enums för handelsfunktioner (order_send, order_modify, osv.).

---

### Exempel 4: Hitta alla typer relaterade till "Position"

**Kommando:**
```
> search Position
```

**Utdata:**
```
HITTADE 16 TYPER SOM MATCHAR 'Position':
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

### Exempel 5: Visa alla tillgängliga typer

**Kommando:**
```
> list
```

**Utdata:**
```
TILLGÄNGLIGA PROTOBUF-TYPER (216)
-----------------------------------------------------------

[Request] (64 typer):
    1. AccountInfoDoubleRequest
    2. AccountInfoIntegerRequest
    3. AccountInfoStringRequest
    ...

[Reply] (60 typer):
    1. AccountInfoDoubleReply
    2. AccountInfoIntegerReply
    ...

[Data] (61 typer):
    1. AccountInfoDoubleData
    2. AccountSummaryData
    3. AllHistoryOrdersData
    ...

[Info] (12 typer):
    1. HistoryOrderInfo
    2. MrpcMqlBookInfo
    3. OnEventAccountInfo
    4. OnPositionProfitPositionInfo
    5. OnTradeHistoryDealInfo
    ...

[Other] (19 typer):
    1. ConnectStreamEvent
    2. EaLogRow
    3. MqlTradeResult
    ...
```

---

### Exempel 6: Hitta alla double-fält

**Kommando:**
```
> findtype double
```

**Utdata:**
```
FÄLT AV TYPEN 'double' (228 fält):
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

  ... (och fler)
```

---

### Exempel 7: Hitta var ett enum används

**Kommando:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Utdata:**
```
ENUM 'ENUM_ORDER_TYPE_TF' ANVÄNDS I (3 fält):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type
```

---

### Exempel 8: Exportera en typ till JSON

**Kommando:**
```
> export PositionInfo
```

**Utdata:**
```
TYP: PositionInfo (JSON-export)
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

### Exempel 9: Visa statistik

**Kommando:**
```
> stats
```

**Utdata:**
```
STATISTIK FÖR PROTOBUF INSPECTOR
===========================================================

Meddelandetyper: 216 totalt
-----------------------------------------------------------
  Request         :  64 typer
  Reply           :  60 typer
  Data            :  61 typer
  Info            :  12 typer
  Other           :  19 typer

Enum-typer: 60 totalt
-----------------------------------------------------------
  Totalt antal enum-värden  : 644

  De 5 största enum-typerna:
    BMT5_ENUM_SYMBOL_INDUSTRY                : 152 värden
    SymbolInfoDoubleProperty                 :  60 värden
    SymbolInfoIntegerProperty                :  37 värden
    EnumOpenTerminalChartWithEaChatPeriod    :  22 värden
    BMT5_ENUM_DEAL_TYPE                      :  18 värden

Fälttyper: 167 distinkta typer
-----------------------------------------------------------
  De 10 vanligaste fälttyperna:
    double               : 228 fält
    string               : 167 fält
    int64                :  66 fält
    error                :  62 fält
    int32                :  53 fält
    timestamp            :  49 fält
    uint64               :  43 fält
    bool                 :  36 fält
    uint32               :  24 fält
    bmt5_enum_order_type :   4 fält

Totalt antal fält: 945
===========================================================
```

---

### Exempel 10: Lista endast Request-typer

**Kommando:**
```
> list --request
```

**Utdata:**
```
REQUEST-TYPER
-----------------------------------------------------------

[Request] (64 typer):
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
    ... (och fler)
```

---

## 📦 Vanliga användningsfall

### ANVÄNDNINGSFALL 1: "Får felet 'field not found'"

**Problem:** Din kod läser `position.balance` men det fungerar inte

**Lösning:**
```
> field balance
```

**Resultat:** Visar vilka typer som faktiskt bär ett balance-fält
```
EXAKT TRÄFF: fältet 'balance' hittades i:
-----------------------------------------------------------
    1. OnEventAccountInfo

DELVISA TRÄFFAR (fältet innehåller 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Åtgärd:** Saldot ligger på kontot, inte på en position — läs `AccountSummaryData.account_balance` (via `MT5Service.get_account_summary()` eller `MT5Sugar.balance`).

---

### ANVÄNDNINGSFALL 2: "Vilka fält har X?"

**Problem:** Vet inte vilka data som finns i `PositionInfo`

**Lösning:**
```
> PositionInfo
```

**Resultat:** Visar alla 20 fält (ticket, type, symbol, profit, osv.)

---

### ANVÄNDNINGSFALL 3: "Vilka är giltiga enum-värden?"

**Problem:** Vet inte vilket värde som ska användas för `order_type`

**Lösning:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Resultat:** Visar alla värden:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ANVÄNDNINGSFALL 4: "Behöver hitta positionsrelaterade typer"

**Problem:** Utforskar API:et och behöver se alla positionsrelaterade strukturer

**Lösning:**
```
> search Position
```

**Resultat:** Visar alla 16 typer med "Position" i namnet

---

### ANVÄNDNINGSFALL 5: "Vill bläddra bland det som finns"

**Problem:** Ny på API:et, vill utforska

**Lösning:**
```
> list
```

**Resultat:** Visar alla tillgängliga typer, grupperade efter kategori

---

### ANVÄNDNINGSFALL 6: "Behöver alla prisfält"

**Problem:** Vill hitta alla prisrelaterade fält i API:et

**Lösning:**
```
> findtype double
```

**Resultat:** Visar alla double-fält (priser, volymer, vinster, osv.) grupperade efter typ

---

### ANVÄNDNINGSFALL 7: "Var används detta enum?"

**Problem:** Har ett enum och behöver veta vilka typer som använder det

**Lösning:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Resultat:** Visar alla typer och fält som använder detta enum

---

### ANVÄNDNINGSFALL 8: "Generera dokumentation"

**Problem:** Behöver dokumentera typstruktur för teamet eller externa verktyg

**Lösning:**
```
> export PositionInfo
```

**Resultat:** Ger en komplett JSON-struktur med fältnummer, typer och enum-värden

---

## ℹ️ Statistik

När du kör inspector ger den fullständig täckning av det aktuella protobuf-paketet:

- **Totalt antal meddelandetyper:** 216 (alla MT5 gRPC protobuf-meddelandetyper)
- **Totalt antal enums:** 60 (med 644 enum-värden)
- **Totalt antal fält:** 945 (över alla typer)
- **Fälttyper:** 167 distinkta protobuf-typer
- **Täckning:** 100 % av de skannade MT5 gRPC-modulerna

---

## Viktiga enums (ofta använda)

| Enum-namn | Beskrivning | Vanliga värden |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Ordertyper (handelsfunktioner) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 värden) |
| `TMT5_ENUM_ORDER_TYPE` | Ordertyper (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, osv. (9 värden) |
| `SUB_ENUM_ORDER_TYPE` | Ordertyper (streaming-händelser) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, osv. (9 värden) |
| `BMT5_ENUM_POSITION_TYPE` | Positionsriktning | BMT5_POSITION_TYPE_BUY, …_SELL (2 värden) |
| `BMT5_ENUM_ORDER_STATE` | Orderlägen | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 värden) |
| `SUB_ENUM_DEAL_TYPE` | Affärstyper (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, osv. (18 värden) |
| `BMT5_ENUM_DEAL_REASON` | Orsak till affärsutförande | Client, Expert, SL, TP, Mobile (11 värden) |
| `BMT5_ENUM_POSITION_REASON` | Varför positionen öppnades | Client, Mobile, Web, Expert, SL, TP, SO (7 värden) |
| `SymbolInfoDoubleProperty` | Symbolens prisegenskaper | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 värden) |
| `SymbolInfoIntegerProperty` | Symbolens heltalsegenskaper | DIGITS, SPREAD, TRADE_MODE, osv. (37 värden) |
| `AccountInfoDoublePropertyType` | Kontots double-egenskaper | BALANCE, EQUITY, MARGIN, osv. (14 värden) |

**Obs:** Enum-namnens prefix anger deras användningskontext:

- `TMT5_*` / `ENUM_*_TF` – enums för handelsfunktioner (order_send, order_calc_*)
- `BMT5_*` – bas-MT5-enums (positioner, order, historiska data, orsaker)
- `SUB_*` – prenumerations-/streaming-enums (realtidshändelser)

---

## Funktioner

| Funktion | Beskrivning |
|---------|-------------|
| **Skiftlägesokänslig sökning** | `search Order` = `search order` |
| **Delvis fältmatchning** | `field profit` hittar både `profit` och `take_profit` |
| **Typkategorisering** | Visar taggarna `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Kategorifiltrering** | `list --request`, `list --reply`, osv. |
| **Sökning efter fälttyp** | `findtype double` hittar alla double-fält |
| **Spårning av enum-användning** | `whereenum <name>` visar var ett enum används |
| **JSON-export** | `export <TypeName>` ger strukturerad JSON |
| **Detaljerad statistik** | `stats` visar omfattande mätvärden |
| **Array-indikatorer** | `[]`-suffix för repeated-/array-fält |
| **Protobuf-fältnummer** | Visar fält `#N` för varje fält |
| **Smarta felmeddelanden** | Föreslår alternativ när en typ inte hittas |

---

## Exempel på interaktiv session

```bash
$ cd examples
$ python main.py inspect

===========================================================
MT5 PROTOBUF-TYPINSPEKTÖR
===========================================================

> search Order
HITTADE 40 TYPER SOM MATCHAR 'Order':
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
TYP: OpenedOrderInfo
===========================================================
FÄLT (24):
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
EXAKT TRÄFF: fältet 'magic' hittades i:
-----------------------------------------------------------
    1. HistoryOrderInfo
    2. MqlTradeRequest
    3. OnTradeHistoryDealInfo
    4. OnTradeHistoryOrderInfo
    5. OnTradeOrderInfo
    6. OnTradePositionInfo
    7. PositionHistoryInfo

DELVISA TRÄFFAR (fältet innehåller 'magic'):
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
ENUM 'ENUM_ORDER_TYPE_TF' ANVÄNDS I (3 fält):
===========================================================

  MrpcMqlTradeRequest:
    - order_type

  OrderCalcMarginRequest:
    - order_type

  OrderCalcProfitRequest:
    - order_type

> exit

[+] Hej då!
```

---

## Implementeringsdetaljer

Protobuf Inspector använder Python-reflektion för att:

1. Registrera alla protobuf-typer vid start
2. Bygga index i minnet för:
   - Fältnamn → Typer-mappning
   - Fälttyper → Fält-mappning
   - Enum-namn → Användning-mappning
3. Tillhandahålla omedelbar sökning och uppslagning
4. Formatera utdata med struktur och tydlighet
5. Exportera till JSON med fullständiga metadata

**Källfil:** `examples/0_common/16_protobuf_inspector.py`

**Skannade moduler:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming-händelser, SUB_ENUM_*-enums)
- `mt5_term_api_connection_pb2` (anslutningshantering)

---

## Tekniska anteckningar

- **Ingen MT5-anslutning krävs** – Det här är ett helt offline-verktyg som inspekterar typdefinitioner
- **Fullständig täckning** – Alla typer och enums från de skannade MT5 gRPC-modulerna
- **Omedelbar sökning** – Index i minnet för snabb uppslagning
- **Endast utveckling** – Inte avsett för produktionsbruk
- **Python-reflektion** – Använder protobuf DESCRIPTOR API för introspektion
- **JSON-export** – Kompatibel med externa dokumentationsverktyg

---

## När du ska använda det här verktyget

**Använd inspector när du:**

- Lär dig strukturen i MT5 gRPC API:et
- Felsöker "field not found"-fel
- Utforskar tillgängliga protobuf-typer
- Slår upp enum-värden
- Hittar rätt request/response-typer för API-anrop
- Förstår meddelandestrukturer innan du skriver kod
- Identifierar alla fält av en specifik typ (t.ex. alla double-fält)
- Spårar enum-användning i hela API:et
- Genererar dokumentation för typer
- Analyserar API-statistik

**Använd inte för:**

- Inspektera runtime-data (använd debugger istället)
- Produktionskod (det här är ett utvecklingsverktyg)
- Testa API-anslutning (använd demo-anslutningar istället)

---

## Tips och tricks

1. **Börja med search** – Om du vet det ungefärliga området, använd `search <keyword>` först
2. **Använd fältsökning** – När du ser ett fältnamn men inte vet vilken typ, använd `field <name>`
3. **Utforska enums tidigt** – Att förstå enum-värden sparar felsökningstid senare
4. **List är din vän** – När du kör fast, använd `list` för att bläddra bland tillgängliga typer
5. **Skiftläge spelar ingen roll** – Skriv kommandon med gemener, det går snabbare
6. **Använd filter** – `list --request` visar bara det du behöver
7. **Hitta efter typ** – `findtype double` för att se alla pris-/volymfält
8. **Spåra enum-användning** – `whereenum` visar relationer mellan typer
9. **Exportera för dokumentation** – Använd `export` för att generera JSON för teamdokumentation
10. **Kolla statistik** – Använd `stats` för att få en översikt över API-strukturen

---

## Snabbstartsflöde

**Nybörjarflöde för att utforska API:et:**

```bash
# 1. Starta inspector
cd examples
python main.py inspect

# 2. Bläddra bland det som finns
> list

# 3. Sök efter det du behöver
> search Position

# 4. Inspektera en typ
> PositionInfo

# 5. Kontrollera enum-värden
> enum ENUM_ORDER_TYPE_TF

# 6. Hitta relaterade typer
> field ticket

# 7. Hitta fält efter typ
> findtype double

# 8. Kontrollera enum-användning
> whereenum ENUM_ORDER_TYPE_TF

# 9. Hämta detaljerad statistik
> stats

# 10. Exportera till JSON
> export PositionInfo
```

---

## Exempel på inlärningssession

**Mål:** "Jag vill stänga en position, vad behöver jag?"

```bash
> field ticket
EXAKT TRÄFF: fältet 'ticket' hittades i:
-----------------------------------------------------------
    ...
    8. OpenedOrderInfo
    9. OrderCloseRequest
   ...

> OrderCloseRequest
===========================================================
TYP: OrderCloseRequest
===========================================================
FÄLT (3):
-----------------------------------------------------------
  #  1 ticket                         : uint64
  #  2 volume                         : double
  #  5 slippage                       : int32

# Nu vet du:
# - Stäng via OrderCloseRequest (ticket, valfri partiell volym, slippage)
# - Du får OrderCloseReply tillbaka — kontrollera returned_code == 10009 för framgång
#   (se RETURN_CODES_REFERENCE.md)
# - I praktiken omsluter MT5Sugar.close_position(ticket) allt detta åt dig
```

---

## Felsökning

**F: Typ hittas inte**

```
> MyType
[!] Typ hittades inte: MyType
    Menade du: MqlTradeRequest, MqlTradeResult, ...
```

**S:** Använd search med ett partiellt namn för att hitta liknande typer

---

**F: Flera typer matchar**

```
> OrderInfo
[!] Flera typer matchar 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**S:** Välj den specifika du menar (t.ex. `OpenedOrderInfo` för en aktiv väntande/öppen order).

---

**F: Vad är skillnaden mellan OpenedOrderInfo och OrderSendRequest?**

**S:** Använd inspector:

- `OpenedOrderInfo` – Information om en befintlig order (24 fält: state, tider, type, osv.)
- `OrderSendRequest` – Begäran om att skapa en ny order (13 fält med orderparametrar)

Regel:

- `*Request` – Indata till en API-metod (det du skickar)
- `*Reply` – Utdata från en API-metod (det du tar emot)
- `*Info` – Strukturerade data om entiteter (position, order, affär, symbol)
- `*Data` – Datastrukturer för nyttolast som returneras i svar

---

**F: Vilka fält är double respektive int64?**

**S:** Använd sökning efter fälttyp:

```
> findtype double    # Alla pris-/volym-/vinstfält
> findtype int64     # Alla ID-/magic-/ticketfält
> findtype string    # Alla textfält (symbol, comment, osv.)
```

---

**F: Var används enum X?**

**S:** Använd sökning efter enum-användning:

```
> whereenum ENUM_ORDER_TYPE_TF
# Visar alla typer och fält som använder detta enum
```

---

## Snabbreferens för kommandon

```
GRUNDLÄGGANDE KOMMANDON:
  list               - Visa alla typer
  list --request     - Visa endast Request-typer
  <TypeName>         - Inspektera typstruktur
  search <text>      - Hitta typer efter namn
  field <name>       - Hitta typer med fält
  enum <name>        - Visa enum-värden

FLER KOMMANDON:
  findtype <type>    - Hitta fält efter typ
  whereenum <name>   - Hitta enum-användning
  export <TypeName>  - Exportera till JSON
  stats              - Visa statistik

NAVIGERING:
  help               - Visa hjälp
  exit               - Avsluta inspector
```

---

**Nästa steg:**

- Kör `python main.py inspect` och utforska!
- Se [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) för fullständig API-dokumentation
- Prova demo-exemplen i `examples/`
- Se [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) för felkoder
- Se [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) för kodexempel
