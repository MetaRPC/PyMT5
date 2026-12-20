# Protobuf Inspector - Esploratore interattivo di tipi

> **Utility interattiva per sviluppatori per esplorare tipi, campi, enum e strutture dati protobuf di MT5 dall'API gRPC di MT5**

---

## 🏛️ Cosa fa questo strumento

Il Protobuf Inspector è uno **strumento interattivo a riga di comando** che ti aiuta a esplorare la struttura dell'API gRPC di MT5:

- Ricerca interattiva di tipi, campi ed enum
- Ispezione in tempo reale delle strutture dei messaggi protobuf
- Scoperta a livello di campo - trova quali tipi contengono campi specifici
- Scoperta del tipo di campo - trova i campi in base al loro tipo di dato (double, string, enum, ecc.)
- Esplorazione dei valori enum - vedi tutti i possibili valori enum
- Tracciamento dell'uso degli enum - trova dove vengono usati enum specifici
- Navigazione dei tipi con filtri - elenca i tipi per categoria
- Export JSON - esporta le strutture dei tipi per la documentazione
- Analisi statistica - tipi di campo, conteggi degli enum, metriche complete

!!! note "I numeri in questa guida sono uno snapshot live"
    I conteggi e gli output di esempio qui sotto sono stati catturati dall'attuale pacchetto protobuf `MetaRpcMT5`. Essi **crescono man mano che l'API evolve**, quindi la tua esecuzione potrebbe mostrare totali diversi — esegui tu stesso `stats` e i comandi per i valori live. I comandi e il workflow restano gli stessi.

---

## 🏁 Per iniziare

### Eseguire l'Inspector

```bash
cd examples
python main.py inspect
```

Vedrai un prompt interattivo:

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

## 🧰 Comandi disponibili

| Comando | Descrizione | Esempio |
|---------|-------------|---------|
| `list` o `ls` | Mostra tutti i tipi protobuf disponibili | `list` |
| `list --request` | Mostra solo i tipi Request | `list --request` |
| `list --reply` | Mostra solo i tipi Reply | `list --reply` |
| `list --data` | Mostra solo i tipi Data | `list --data` |
| `list --info` | Mostra solo i tipi Info | `list --info` |
| `<TypeName>` | Ispeziona la struttura di un tipo specifico | `PositionInfo` |
| `search <text>` o `find <text>` | Cerca i tipi che contengono il testo | `search Order` |
| `field <name>` | Trova tutti i tipi con un campo specifico | `field ticket` |
| `findtype <type>` | Trova tutti i campi di un tipo specifico | `findtype double` |
| `enum <name>` | Mostra tutti i valori di un enum | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Trova dove viene usato un enum | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Esporta la struttura di un tipo in JSON | `export PositionInfo` |
| `stats` | Mostra statistiche dettagliate | `stats` |
| `help` o `?` | Mostra il messaggio di aiuto | `help` |
| `exit` o `quit` | Esci dall'Inspector | `exit` |

---

## Esempi pratici

### Esempio 1: scoprire quali campi ha PositionInfo

**Comando:**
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

### Esempio 2: trovare quali tipi hanno il campo "ticket"

**Comando:**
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

### Esempio 3: vedere tutti i valori dell'enum ORDER_TYPE

**Comando:**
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

### Esempio 3a: vedere l'enum ORDER_TYPE degli eventi di streaming

**Comando:**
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

**Nota:** Usa gli enum `SUB_ENUM_*` per gli eventi di streaming (on_trade, on_trade_transaction, ecc.) e gli enum `ENUM_*_TF` per le funzioni di trading (order_send, order_modify, ecc.).

---

### Esempio 4: trovare tutti i tipi legati a "Position"

**Comando:**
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

### Esempio 5: mostrare tutti i tipi disponibili

**Comando:**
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

### Esempio 6: trovare tutti i campi double

**Comando:**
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

### Esempio 7: trovare dove viene usato un enum

**Comando:**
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

### Esempio 8: esportare un tipo in JSON

**Comando:**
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

### Esempio 9: mostrare le statistiche

**Comando:**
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

### Esempio 10: elencare solo i tipi Request

**Comando:**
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

## 📦 Casi d'uso comuni

### CASO D'USO 1: "Ottengo un error 'field not found'"

**Problema:** Il tuo codice legge `position.balance` ma non funziona

**Soluzione:**
```
> field balance
```

**Risultato:** Mostra quali tipi portano effettivamente un campo balance
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Correzione:** Il balance vive sull'account, non su una posizione — leggi `AccountSummaryData.account_balance` (tramite `MT5Service.get_account_summary()` o `MT5Sugar.balance`).

---

### CASO D'USO 2: "Quali campi ha X?"

**Problema:** Non sai quali dati ci sono in `PositionInfo`

**Soluzione:**
```
> PositionInfo
```

**Risultato:** Mostra tutti i 20 campi (ticket, type, symbol, profit, ecc.)

---

### CASO D'USO 3: "Quali sono i valori enum validi?"

**Problema:** Non sai quale valore usare per `order_type`

**Soluzione:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Risultato:** Mostra tutti i valori:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### CASO D'USO 4: "Devo trovare i tipi legati alle posizioni"

**Problema:** Stai esplorando l'API, hai bisogno di vedere tutte le strutture legate alle posizioni

**Soluzione:**
```
> search Position
```

**Risultato:** Mostra tutti i 16 tipi con "Position" nel nome

---

### CASO D'USO 5: "Voglio sfogliare ciò che è disponibile"

**Problema:** Sei nuovo all'API, vuoi esplorare

**Soluzione:**
```
> list
```

**Risultato:** Mostra tutti i tipi disponibili, raggruppati per categoria

---

### CASO D'USO 6: "Mi servono tutti i campi di prezzo"

**Problema:** Vuoi trovare tutti i campi legati al prezzo nell'API

**Soluzione:**
```
> findtype double
```

**Risultato:** Mostra tutti i campi double (prezzi, volumi, profitti, ecc.) raggruppati per tipo

---

### CASO D'USO 7: "Dove viene usato questo enum?"

**Problema:** Hai un enum, devi sapere quali tipi lo usano

**Soluzione:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Risultato:** Mostra tutti i tipi e i campi che usano questo enum

---

### CASO D'USO 8: "Generare documentazione"

**Problema:** Devi documentare la struttura di un tipo per il team o per strumenti esterni

**Soluzione:**
```
> export PositionInfo
```

**Risultato:** Ottiene la struttura JSON completa con numeri di campo, tipi e valori enum

---

## ℹ️ Statistiche

Quando esegui l'Inspector, fornisce una copertura completa dell'attuale pacchetto protobuf:

- **Totale tipi di messaggio:** 216 (tutti i tipi di messaggio protobuf gRPC di MT5)
- **Totale enum:** 60 (con 644 valori enum)
- **Totale campi:** 945 (su tutti i tipi)
- **Tipi di campo:** 167 tipi protobuf distinti
- **Copertura:** 100% dei moduli gRPC di MT5 scansionati

---

## Enum importanti (usati di frequente)

| Nome enum | Descrizione | Valori comuni |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Tipi di ordine (funzioni di trade) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 valori) |
| `TMT5_ENUM_ORDER_TYPE` | Tipi di ordine (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT, ecc. (9 valori) |
| `SUB_ENUM_ORDER_TYPE` | Tipi di ordine (eventi di streaming) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL, ecc. (9 valori) |
| `BMT5_ENUM_POSITION_TYPE` | Direzione della posizione | BMT5_POSITION_TYPE_BUY, …_SELL (2 valori) |
| `BMT5_ENUM_ORDER_STATE` | State degli ordini | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 valori) |
| `SUB_ENUM_DEAL_TYPE` | Tipi di operazione (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL, ecc. (18 valori) |
| `BMT5_ENUM_DEAL_REASON` | Motivo di esecuzione dell'operazione | Client, Expert, SL, TP, Mobile (11 valori) |
| `BMT5_ENUM_POSITION_REASON` | Perché la posizione è stata aperta | Client, Mobile, Web, Expert, SL, TP, SO (7 valori) |
| `SymbolInfoDoubleProperty` | Proprietà di prezzo del simbolo | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 valori) |
| `SymbolInfoIntegerProperty` | Proprietà integer del simbolo | DIGITS, SPREAD, TRADE_MODE, ecc. (37 valori) |
| `AccountInfoDoublePropertyType` | Proprietà double dell'account | BALANCE, EQUITY, MARGIN, ecc. (14 valori) |

**Nota:** I prefissi dei nomi degli enum indicano il loro contesto d'uso:

- `TMT5_*` / `ENUM_*_TF` - enum delle funzioni di trading (order_send, order_calc_*)
- `BMT5_*` - enum di base di MT5 (posizioni, ordini, dati storici, motivi)
- `SUB_*` - enum di subscription/streaming (eventi in tempo reale)

---

## Funzionalità

| Funzionalità | Descrizione |
|---------|-------------|
| **Ricerca case-insensitive** | `search Order` = `search order` |
| **Match parziale dei campi** | `field profit` trova sia `profit` che `take_profit` |
| **Categorizzazione dei tipi** | Mostra i tag `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Filtraggio per categoria** | `list --request`, `list --reply`, ecc. |
| **Ricerca per tipo di campo** | `findtype double` trova tutti i campi double |
| **Tracciamento dell'uso degli enum** | `whereenum <name>` mostra dove viene usato un enum |
| **Export JSON** | `export <TypeName>` produce JSON strutturato |
| **Statistiche dettagliate** | `stats` mostra metriche complete |
| **Indicatori di array** | Suffisso `[]` per i campi repeated/array |
| **Numeri di campo protobuf** | Mostra il campo `#N` per ciascun campo |
| **Messaggi di error intelligenti** | Suggerisce alternative quando il tipo non viene trovato |

---

## Esempio di sessione interattiva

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

## Dettagli di implementazione

Il Protobuf Inspector usa la reflection di Python per:

1. Registrare tutti i tipi protobuf all'avvio
2. Costruire indici in memoria per:
   - Mappatura nomi di campo → Tipi
   - Mappatura tipi di campo → Campi
   - Mappatura nomi di enum → Uso
3. Fornire ricerca e lookup istantanei
4. Formattare l'output con struttura e chiarezza
5. Esportare in JSON con metadati completi

**File sorgente:** `examples/0_common/16_protobuf_inspector.py`

**Moduli scansionati:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (eventi di streaming, enum SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (gestione della connessione)

---

## Note tecniche

- **Nessuna connessione MT5 richiesta** - Questo è uno strumento puramente offline che ispeziona le definizioni dei tipi
- **Copertura completa** - Tutti i tipi e gli enum dai moduli gRPC di MT5 scansionati
- **Ricerca istantanea** - Indici in memoria per un lookup veloce
- **Solo sviluppo** - Non destinato all'uso in produzione
- **Reflection di Python** - Usa l'API DESCRIPTOR di protobuf per l'introspezione
- **Export JSON** - Compatibile con strumenti di documentazione esterni

---

## Quando usare questo strumento

**Usa l'Inspector quando:**

- Impari la struttura dell'API gRPC di MT5
- Fai il debug di error "field not found"
- Esplori i tipi protobuf disponibili
- Cerchi i valori di un enum
- Trovi i tipi request/response corretti per le chiamate API
- Comprendi le strutture dei messaggi prima di scrivere codice
- Identifichi tutti i campi di un tipo specifico (ad es. tutti i campi double)
- Tracci l'uso degli enum nell'API
- Generi documentazione per i tipi
- Analizzi le statistiche dell'API

**Non usarlo per:**

- Ispezionare dati runtime (usa invece un debugger)
- Codice di produzione (questo è uno strumento di sviluppo)
- Testare la connettività dell'API (usa invece connessioni demo)

---

## Suggerimenti e trucchi

1. **Inizia con search** - Se conosci l'area generale, usa prima `search <keyword>`
2. **Usa la ricerca per campo** - Quando vedi un nome di campo ma non sai quale tipo, usa `field <name>`
3. **Esplora gli enum presto** - Comprendere i valori degli enum fa risparmiare tempo di debug dopo
4. **list è tuo amico** - Quando sei bloccato, usa `list` per sfogliare i tipi disponibili
5. **La maiuscola non conta** - Scrivi i comandi in minuscolo, è più veloce
6. **Usa i filtri** - `list --request` mostra solo ciò che ti serve
7. **Trova per tipo** - `findtype double` per vedere tutti i campi di prezzo/volume
8. **Traccia l'uso degli enum** - `whereenum` mostra le relazioni tra i tipi
9. **Esporta per la documentazione** - Usa `export` per generare JSON per la documentazione del team
10. **Controlla le stats** - Usa `stats` per capire una panoramica della struttura dell'API

---

## Workflow di Quick Start

**Workflow per principianti per esplorare l'API:**

```bash
# 1. Start the inspector
cd examples
python main.py inspect

# 2. Browse what's available
> list

# 3. Search for what you need
> search Position

# 4. Inspect a type
> PositionInfo

# 5. Check enum values
> enum ENUM_ORDER_TYPE_TF

# 6. Find related types
> field ticket

# 7. Find fields by type
> findtype double

# 8. Check enum usage
> whereenum ENUM_ORDER_TYPE_TF

# 9. Get detailed stats
> stats

# 10. Export to JSON
> export PositionInfo
```

---

## Esempio di sessione di apprendimento

**Obiettivo:** "Voglio chiudere una posizione, cosa mi serve?"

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

# Now you know:
# - Close via OrderCloseRequest (ticket, optional partial volume, slippage)
# - You get OrderCloseReply back — check returned_code == 10009 for success
#   (see RETURN_CODES_REFERENCE.md)
# - In practice, MT5Sugar.close_position(ticket) wraps all of this for you
```

---

## Risoluzione dei problemi

**D: Tipo non trovato**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**R:** Usa search con un nome parziale per trovare tipi simili

---

**D: Più tipi corrispondono**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**R:** Scegli quello specifico che intendi (ad es. `OpenedOrderInfo` per un ordine pendente/aperto live).

---

**D: Qual è la differenza tra OpenedOrderInfo e OrderSendRequest?**

**R:** Usa l'Inspector:

- `OpenedOrderInfo` - Informazioni su un ordine esistente (24 campi: state, orari, type, ecc.)
- `OrderSendRequest` - Richiesta di creazione di un nuovo ordine (13 campi di parametri dell'ordine)

Regola:

- `*Request` - Input per un metodo API (ciò che invii)
- `*Reply` - Output da un metodo API (ciò che ricevi)
- `*Info` - Dati strutturati su entità (posizione, ordine, operazione, simbolo)
- `*Data` - Strutture dati di payload restituite all'interno delle reply

---

**D: Quali campi sono double e quali int64?**

**R:** Usa la ricerca per tipo di campo:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**D: Dove viene usato l'enum X?**

**R:** Usa la ricerca dell'uso degli enum:

```
> whereenum ENUM_ORDER_TYPE_TF
# Shows all types and fields that use this enum
```

---

## Riferimento rapido dei comandi

```
BASIC COMMANDS:
  list               - Show all types
  list --request     - Show only Request types
  <TypeName>         - Inspect type structure
  search <text>      - Find types by name
  field <name>       - Find types with field
  enum <name>        - Show enum values

MORE COMMANDS:
  findtype <type>    - Find fields by type
  whereenum <name>   - Find enum usage
  export <TypeName>  - Export to JSON
  stats              - Show statistics

NAVIGATION:
  help               - Show help
  exit               - Exit inspector
```

---

**Prossimi passi:**

- Esegui `python main.py inspect` ed esplora!
- Consulta [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) per la documentazione API completa
- Prova gli esempi demo in `examples/`
- Vedi [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) per i codici di error
- Vedi [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) per esempi di codice
