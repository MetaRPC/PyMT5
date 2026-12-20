# Protobuf Inspector: explorarea interactivă a tipurilor

> Instrument interactiv pentru explorarea tipurilor, câmpurilor, enumerărilor și structurilor de date Protobuf din API-ul gRPC pentru MT5.

---

## 🏛️ Ce poți face cu Protobuf Inspector

Protobuf Inspector este un instrument interactiv în linie de comandă. Îl poți folosi pentru a explora structura API-ului gRPC pentru MT5:

- Caută tipuri, câmpuri și enumerări.
- Inspectează structura mesajelor Protobuf.
- Găsește tipurile care conțin un anumit câmp.
- Caută câmpuri după tipul lor, de exemplu `double`, `string` sau o enumerare.
- Afișează toate valorile unei enumerări.
- Găsește câmpurile care folosesc o anumită enumerare.
- Listează tipurile folosind filtre pe categorii.
- Exportă structura tipurilor în format JSON pentru documentație.
- Consultă statistici despre câmpuri, tipuri și enumerări.

!!! note "Valorile din exemple depind de versiune"
    Numerele și rezultatele din exemple provin dintr-o versiune a pachetului Protobuf `MetaRpcMT5`. Totalurile se pot schimba odată cu API-ul. Rulează `stats` și comenzile din ghid pentru a vedea rezultatele versiunii instalate. Transcrierile păstrează etichetele afișate de utilitar în terminal.

---

## 🏁 Primii pași

### Pornește inspectorul

```bash
cd examples
python main.py inspect
```

În terminal apare promptul interactiv:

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

## 🧰 Comenzi disponibile

| Comandă | Descriere | Exemplu |
|---------|-------------|---------|
| `list` sau `ls` | Afișează toate tipurile Protobuf disponibile | `list` |
| `list --request` | Afișează doar tipurile Request | `list --request` |
| `list --reply` | Afișează doar tipurile Reply | `list --reply` |
| `list --data` | Afișează doar tipurile Data | `list --data` |
| `list --info` | Afișează doar tipurile Info | `list --info` |
| `<TypeName>` | Inspectează structura tipului specificat | `PositionInfo` |
| `search <text>` sau `find <text>` | Caută tipurile al căror nume conține textul dat | `search Order` |
| `field <name>` | Găsește tipurile care conțin câmpul dat | `field ticket` |
| `findtype <type>` | Găsește câmpurile de tipul dat | `findtype double` |
| `enum <name>` | Afișează toate valorile enumerării | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Arată unde este folosită enumerarea | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exportă structura tipului în format JSON | `export PositionInfo` |
| `stats` | Afișează statistici detaliate | `stats` |
| `help` sau `?` | Afișează instrucțiunile de utilizare | `help` |
| `exit` sau `quit` | Închide inspectorul | `exit` |

---

## Exemple practice

### Exemplul 1: Ce câmpuri are PositionInfo?

**Comandă:**
```
> PositionInfo
```

**Rezultat:**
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

### Exemplul 2: Ce tipuri au câmpul ticket?

**Comandă:**
```
> field ticket
```

**Rezultat:**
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

### Exemplul 3: Valorile enumerării pentru tipul de ordin

**Comandă:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Rezultat:**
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

### Exemplul 3a: Enumerarea tipului de ordin în evenimentele din fluxuri

**Comandă:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Rezultat:**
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

Folosește enumerările `SUB_ENUM_*` pentru evenimentele din fluxuri (`on_trade`, `on_trade_transaction` etc.) și enumerările `ENUM_*_TF` pentru funcțiile de tranzacționare care le acceptă, de exemplu `order_calc_margin`.

---

### Exemplul 4: Tipuri cu „Position” în nume

**Comandă:**
```
> search Position
```

**Rezultat:**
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

### Exemplul 5: Lista tuturor tipurilor disponibile

**Comandă:**
```
> list
```

**Rezultat:**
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

### Exemplul 6: Căutarea câmpurilor de tip double

**Comandă:**
```
> findtype double
```

**Rezultat:**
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

### Exemplul 7: Unde este folosită o enumerare?

**Comandă:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Rezultat:**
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

### Exemplul 8: Exportul unui tip în JSON

**Comandă:**
```
> export PositionInfo
```

**Rezultat:**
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

### Exemplul 9: Statistici

**Comandă:**
```
> stats
```

**Rezultat:**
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

### Exemplul 10: Afișarea tipurilor Request

**Comandă:**
```
> list --request
```

**Rezultat:**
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

## 📦 Situații frecvente

### 1. Codul încearcă să citească un câmp inexistent

**Problemă:** încerci să citești `position.balance`, iar câmpul nu există.

**Comandă de verificare:**
```
> field balance
```

Rezultatul arată ce tipuri conțin un câmp al cărui nume include `balance`.
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

Soldul este o proprietate a contului. Îl poți citi din `AccountSummaryData.account_balance` la nivelul MT5Account, din `balance` în rezultatul `MT5Service.get_account_summary()` sau direct cu `await sugar.balance`.

---

### 2. Vrei să afli ce câmpuri are un tip

Vrei să vezi ce date sunt disponibile în `PositionInfo`.

**Comandă:**
```
> PositionInfo
```

În exemplu apar toate cele 20 de câmpuri, printre care `ticket`, `type`, `symbol` și `profit`.

---

### 3. Vrei să afli valorile unei enumerări

Vrei să verifici ce valori poți transmite pentru `order_type`.

**Comandă:**
```
> enum ENUM_ORDER_TYPE_TF
```

Inspectorul afișează valorile enumerării:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### 4. Cauți tipurile legate de poziții

Vrei să găsești structurile de date pe care API-ul le folosește pentru poziții.

**Comandă:**
```
> search Position
```

În exemplu apar cele 16 tipuri cu „Position” în nume.

---

### 5. Vrei o vedere de ansamblu a API-ului

Poți începe cu lista completă a tipurilor.

**Comandă:**
```
> list
```

Rezultatul grupează tipurile disponibile pe categorii.

---

### 6. Cauți câmpuri pentru prețuri

Poți căuta după tipul `double`, pe care API-ul îl folosește pentru prețuri.

**Comandă:**
```
> findtype double
```

Rezultatul include câmpurile `double` pentru prețuri, volume, profit și alte valori, grupate după tipul mesajului.

---

### 7. Cauți unde este folosită o enumerare

Ai numele enumerării și vrei să afli ce mesaje o folosesc.

**Comandă:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

Rezultatul identifică tipurile și câmpurile care folosesc enumerarea.

---

### 8. Pregătești documentația unui tip

Poți exporta definiția pentru echipa ta sau pentru alte instrumente.

**Comandă:**
```
> export PositionInfo
```

Rezultatul JSON include numerele câmpurilor, tipurile și valorile enumerărilor.

---

## ℹ️ Statistici

În versiunea folosită pentru exemple, inspectorul a raportat:

- **Tipuri de mesaje:** 216 tipuri Protobuf din API-ul gRPC pentru MT5.
- **Enumerări:** 60, cu 644 de valori în total.
- **Câmpuri:** 945 în toate mesajele analizate.
- **Tipuri de câmpuri:** 167 de tipuri Protobuf distincte.
- **Acoperire:** toate tipurile din modulele gRPC scanate pentru MT5.

---

## Enumerări frecvent folosite

| Enumerare | Descriere | Valori frecvente |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Tipurile de ordin folosite în funcțiile de tranzacționare | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 valori) |
| `TMT5_ENUM_ORDER_TYPE` | Tipurile de ordin acceptate de `order_send` | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT etc. (9 valori) |
| `SUB_ENUM_ORDER_TYPE` | Tipurile de ordin din evenimentele fluxurilor | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL etc. (9 valori) |
| `BMT5_ENUM_POSITION_TYPE` | Direcția poziției | BMT5_POSITION_TYPE_BUY, …_SELL (2 valori) |
| `BMT5_ENUM_ORDER_STATE` | Stările ordinului | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 valori) |
| `SUB_ENUM_DEAL_TYPE` | Tipurile de execuție din fluxuri | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL etc. (18 valori) |
| `BMT5_ENUM_DEAL_REASON` | Motivul execuției | Client, Expert, SL, TP, Mobile (11 valori) |
| `BMT5_ENUM_POSITION_REASON` | Motivul deschiderii poziției | Client, Mobile, Web, Expert, SL, TP, SO (7 valori) |
| `SymbolInfoDoubleProperty` | Proprietățile instrumentului de tip `double` | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 de valori) |
| `SymbolInfoIntegerProperty` | Proprietățile întregi ale instrumentului | DIGITS, SPREAD, TRADE_MODE etc. (37 de valori) |
| `AccountInfoDoublePropertyType` | Proprietățile contului de tip `double` | BALANCE, EQUITY, MARGIN etc. (14 valori) |

Prefixele indică în ce parte a API-ului se folosește enumerarea:

- `TMT5_*` / `ENUM_*_TF` — funcții de tranzacționare, precum `order_send` și `order_calc_*`.
- `BMT5_*` — tipuri de bază MT5 pentru poziții, ordine, istoric și motive de execuție.
- `SUB_*` — abonamente la fluxuri și evenimente în timp real.

---

## Funcționalități

| Funcționalitate | Descriere |
|---------|-------------|
| **Căutare fără a ține cont de majuscule** | `search Order` și `search order` dau același rezultat. |
| **Căutare după o parte din numele câmpului** | `field profit` găsește `profit` și `take_profit`. |
| **Categorii de tipuri** | Inspectorul afișează etichetele `[Request]`, `[Reply]`, `[Data]` și `[Info]`. |
| **Filtrare după categorie** | Folosește `list --request`, `list --reply` și filtrele similare. |
| **Căutare după tipul câmpului** | `findtype double` găsește toate câmpurile de tip `double`. |
| **Căutarea utilizărilor unei enumerări** | `whereenum <name>` arată unde se folosește enumerarea. |
| **Export JSON** | `export <TypeName>` afișează structura tipului în format JSON. |
| **Statistici detaliate** | `stats` afișează totaluri și o defalcare pe categorii. |
| **Marcarea câmpurilor repetate** | Sufixul `[]` indică un câmp care poate conține mai multe valori. |
| **Numerele câmpurilor Protobuf** | Fiecare câmp are în dreptul lui numărul `#N`. |
| **Sugestii la căutare** | Dacă nu găsește un tip, inspectorul propune nume asemănătoare. |

---

## Exemplu de sesiune interactivă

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

## Detalii de implementare

Protobuf Inspector folosește introspecția Python pentru a:

1. Înregistra toate tipurile Protobuf la pornire.
2. Construi trei indexuri în memorie:
   - nume de câmp → tipuri care îl conțin;
   - tip de câmp → câmpuri de acel tip;
   - nume de enumerare → locurile unde se folosește.
3. Răspunde rapid la căutări.
4. Formata rezultatele pentru citire în terminal.
5. Exporta în JSON toate metadatele tipului.

**Fișierul sursă:** `examples/0_common/16_protobuf_inspector.py`

**Module analizate:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (evenimente din fluxuri și enumerări `SUB_ENUM_*`)
- `mt5_term_api_connection_pb2` (gestionarea conexiunii)

---

## Note tehnice

- **Funcționează offline.** Inspectează definițiile tipurilor fără o conexiune la MT5.
- **Acoperă integral modulele scanate.** Include toate tipurile și enumerările găsite în ele.
- **Caută rapid.** Folosește indexuri ținute în memorie.
- **Este un instrument de dezvoltare.** Folosește-l la explorarea API-ului.
- **Folosește introspecția Python.** Citește metadatele prin API-ul Protobuf `DESCRIPTOR`.
- **Exportă în format JSON.** Rezultatul se poate folosi în alte instrumente de documentare.

---

## Când să folosești inspectorul

Inspectorul te ajută când:

- înveți structura API-ului gRPC pentru MT5;
- depanezi erori legate de câmpuri inexistente;
- explorezi tipurile Protobuf disponibile;
- cauți valorile unei enumerări;
- identifici tipurile corecte de cerere și răspuns pentru un apel API;
- verifici structura mesajelor înainte de a scrie cod;
- cauți toate câmpurile de un anumit tip, de exemplu `double`;
- urmărești utilizările unei enumerări în API;
- generezi documentația tipurilor;
- analizezi statisticile API-ului.

Pentru alte tipuri de verificări:

- Folosește un depanator ca să vezi valorile din timpul execuției.
- În aplicațiile de producție, folosește direct tipurile generate ale SDK-ului.
- Testează conexiunea API folosind un cont demo.

---

## Sfaturi de utilizare

1. Dacă știi aproximativ ce cauți, începe cu `search <keyword>`.
2. Dacă ai numele câmpului, folosește `field <name>` ca să afli ce tipuri îl conțin.
3. Verifică din timp valorile enumerărilor folosite în cod.
4. Dacă nu știi de unde să începi, rulează `list`.
5. Poți tasta comenzile cu litere mici. Căutarea acceptă ambele forme.
6. Restrânge rezultatele după categorie, de exemplu cu `list --request`.
7. Folosește `findtype double` ca să găsești câmpurile numerice pentru prețuri și volume.
8. Folosește `whereenum` ca să vezi ce tipuri folosesc o enumerare.
9. Generează definiții JSON pentru documentația echipei cu `export`.
10. Rulează `stats` pentru o vedere de ansamblu a tipurilor și câmpurilor.

---

## Flux de lucru pentru început

Pornind de la lista de tipuri, poți ajunge la definiția exactă a unui mesaj astfel:

```bash
# 1. Pornește inspectorul
cd examples
python main.py inspect

# 2. Consultă tipurile disponibile
> list

# 3. Caută un tip după nume
> search Position

# 4. Inspectează tipul
> PositionInfo

# 5. Verifică valorile enumerării
> enum ENUM_ORDER_TYPE_TF

# 6. Caută tipurile care conțin câmpul
> field ticket

# 7. Găsește câmpurile după tip
> findtype double

# 8. Verifică unde se folosește enumerarea
> whereenum ENUM_ORDER_TYPE_TF

# 9. Consultă statisticile detaliate
> stats

# 10. Exportă în format JSON
> export PositionInfo
```

---

## Exemplu de explorare ghidată

**Obiectiv:** află ce trebuie să trimiți pentru a închide o poziție.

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

# Concluzia sesiunii:
# - Folosește OrderCloseRequest cu identificatorul poziției, volumul parțial opțional și slippage.
# - Primești OrderCloseReply. Verifică dacă returned_code este 10009 pentru a confirma reușita.
#   (vezi RETURN_CODES_REFERENCE.md)
# - MT5Sugar.close_position(ticket) grupează acești pași într-un singur apel.
```

---

## Depanare

**Inspectorul nu găsește tipul**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

Caută după o parte din nume pentru a găsi tipuri asemănătoare.

---

**Căutarea găsește mai multe tipuri**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

Alege tipul care corespunde operațiunii. De exemplu, `OpenedOrderInfo` descrie un ordin activ.

---

**Care este diferența dintre OpenedOrderInfo și OrderSendRequest?**

Inspectează cele două tipuri:

- `OpenedOrderInfo` descrie un ordin existent (24 de câmpuri pentru stare, momentele din ciclul de viață, tip etc.).
- `OrderSendRequest` conține parametrii pentru plasarea unui ordin nou (13 câmpuri).

Sufixul îți arată rolul tipului:

- `*Request` — cererea pe care o trimiți metodei API.
- `*Reply` — răspunsul pe care îl primești.
- `*Info` — date structurate despre o poziție, un ordin, o execuție sau un instrument.
- `*Data` — structura care conține datele propriu-zise din răspuns.

---

**Cum afli ce câmpuri sunt double și ce câmpuri sunt int64?**

Caută după tipul câmpului:

```
> findtype double    # Câmpuri numerice, cum ar fi prețul, volumul și profitul
> findtype int64     # Câmpuri întregi, inclusiv unele identificatoare și numere magic
> findtype string    # Câmpuri text, cum ar fi simbolul sau comentariul
```

---

**Unde este folosită o enumerare?**

Caută după numele ei:

```
> whereenum ENUM_ORDER_TYPE_TF
# Afișează toate tipurile și câmpurile care folosesc enumerarea
```

---

## Referință rapidă a comenzilor

```
COMENZI DE BAZĂ:
  list               - Afișează toate tipurile
  list --request     - Afișează doar tipurile Request
  <TypeName>         - Inspectează structura tipului
  search <text>      - Caută tipuri după nume
  field <name>       - Găsește tipurile care conțin câmpul
  enum <name>        - Afișează valorile enumerării

ALTE COMENZI:
  findtype <type>    - Caută câmpuri după tip
  whereenum <name>   - Arată unde se folosește enumerarea
  export <TypeName>  - Exportă tipul în JSON
  stats              - Afișează statisticile

NAVIGARE:
  help               - Afișează instrucțiunile
  exit               - Închide inspectorul
```

---

**Pașii următori:**

- Rulează `python main.py inspect` și încearcă comenzile.
- Consultă [prezentarea MT5Account](../MT5Account/MT5Account.Master.Overview.md) pentru documentația completă a API-ului.
- Încearcă exemplele demo din `examples/`.
- Pentru codurile de eroare, vezi [referința codurilor de rezultat](RETURN_CODES_REFERENCE.md).
- Pentru exemple de cod, consultă [ghidul mediului izolat de rulare](USERCODE_SANDBOX_GUIDE.md).
