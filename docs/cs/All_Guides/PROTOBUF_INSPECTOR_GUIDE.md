# Protobuf Inspector - Interaktivní průzkumník typů

> **Interaktivní vývojářský nástroj pro procházení protobuf typů, polí, enumů a datových struktur MT5 z gRPC API MT5**

---

## 🏛️ Co tento nástroj dělá

Protobuf Inspector je **interaktivní nástroj příkazové řádky**, který vám pomáhá prozkoumat strukturu gRPC API MT5:

- Interaktivní vyhledávání typů, polí a enumů
- Inspekce struktur protobuf zpráv v reálném čase
- Objevování na úrovni polí – najděte, které typy obsahují konkrétní pole
- Objevování podle typu pole – najděte pole podle jejich datového typu (double, string, enum atd.)
- Průzkum hodnot enumů – zobrazte všechny možné hodnoty enumu
- Sledování použití enumů – najděte, kde se konkrétní enumy používají
- Procházení typů s filtry – vypište typy podle kategorie
- Export do JSON – exportujte struktury typů pro dokumentaci
- Analýza statistik – typy polí, počty enumů, komplexní metriky

!!! note "Čísla v této příručce jsou živý snímek"
    Níže uvedené počty a ukázkové výstupy byly zachyceny z aktuálního protobuf balíčku `MetaRpcMT5`. **Rostou s vývojem API**, takže váš běh může ukázat jiné součty — pro živé hodnoty si `stats` a příkazy spusťte sami. Příkazy a postup zůstávají stejné.

---

## 🏁 Začínáme

### Spuštění inspektoru

```bash
cd examples
python main.py inspect
```

Zobrazí se interaktivní výzva:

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

## 🧰 Dostupné příkazy

| Příkaz | Popis | Příklad |
|---------|-------------|---------|
| `list` or `ls` | Zobrazí všechny dostupné protobuf typy | `list` |
| `list --request` | Zobrazí pouze typy Request | `list --request` |
| `list --reply` | Zobrazí pouze typy Reply | `list --reply` |
| `list --data` | Zobrazí pouze typy Data | `list --data` |
| `list --info` | Zobrazí pouze typy Info | `list --info` |
| `<TypeName>` | Prozkoumá strukturu konkrétního typu | `PositionInfo` |
| `search <text>` or `find <text>` | Vyhledá typy obsahující text | `search Order` |
| `field <name>` | Najde všechny typy s konkrétním polem | `field ticket` |
| `findtype <type>` | Najde všechna pole konkrétního typu | `findtype double` |
| `enum <name>` | Zobrazí všechny hodnoty enumu | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Najde, kde se enum používá | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Exportuje strukturu typu do JSON | `export PositionInfo` |
| `stats` | Zobrazí podrobné statistiky | `stats` |
| `help` or `?` | Zobrazí nápovědu | `help` |
| `exit` or `quit` | Ukončí inspektor | `exit` |

---

## Praktické příklady

### Příklad 1: Zjistěte, jaká pole má PositionInfo

**Příkaz:**
```
> PositionInfo
```

**Výstup:**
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

### Příklad 2: Zjistěte, které typy mají pole „ticket“

**Příkaz:**
```
> field ticket
```

**Výstup:**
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

### Příklad 3: Zobrazte všechny hodnoty enumu ORDER_TYPE

**Příkaz:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Výstup:**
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

### Příklad 3a: Zobrazte enum ORDER_TYPE pro streamingové události

**Příkaz:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Výstup:**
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

**Poznámka:** Pro streamingové události (on_trade, on_trade_transaction atd.) používejte enumy `SUB_ENUM_*` a pro obchodní funkce (order_send, order_modify atd.) enumy `ENUM_*_TF`.

---

### Příklad 4: Najděte všechny typy související s „Position“

**Příkaz:**
```
> search Position
```

**Výstup:**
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

### Příklad 5: Zobrazte všechny dostupné typy

**Příkaz:**
```
> list
```

**Výstup:**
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

### Příklad 6: Najděte všechna pole typu double

**Příkaz:**
```
> findtype double
```

**Výstup:**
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

### Příklad 7: Najděte, kde se enum používá

**Příkaz:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Výstup:**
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

### Příklad 8: Exportujte typ do JSON

**Příkaz:**
```
> export PositionInfo
```

**Výstup:**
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

### Příklad 9: Zobrazte statistiky

**Příkaz:**
```
> stats
```

**Výstup:**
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

### Příklad 10: Vypište pouze typy Request

**Příkaz:**
```
> list --request
```

**Výstup:**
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

## 📦 Běžné případy použití

### PŘÍPAD POUŽITÍ 1: „Dostávám chybu 'field not found'“

**Problém:** Váš kód čte `position.balance`, ale nefunguje to

**Řešení:**
```
> field balance
```

**Výsledek:** Ukáže, které typy pole balance skutečně nesou
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Oprava:** Zůstatek je na účtu, nikoli na pozici — čtěte `AccountSummaryData.account_balance` (přes `MT5Service.get_account_summary()` nebo `MT5Sugar.balance`).

---

### PŘÍPAD POUŽITÍ 2: „Jaká pole má X?“

**Problém:** Nevíte, jaká data jsou v `PositionInfo`

**Řešení:**
```
> PositionInfo
```

**Výsledek:** Ukáže všech 20 polí (ticket, type, symbol, profit atd.)

---

### PŘÍPAD POUŽITÍ 3: „Jaké jsou platné hodnoty enumu?“

**Problém:** Nevíte, jakou hodnotu použít pro `order_type`

**Řešení:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Výsledek:** Ukáže všechny hodnoty:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### PŘÍPAD POUŽITÍ 4: „Potřebuji najít typy související s pozicemi“

**Problém:** Prozkoumáváte API a potřebujete vidět všechny struktury související s pozicemi

**Řešení:**
```
> search Position
```

**Výsledek:** Ukáže všech 16 typů se slovem „Position“ v názvu

---

### PŘÍPAD POUŽITÍ 5: „Chci procházet, co je k dispozici“

**Problém:** Jste v API noví a chcete ho prozkoumat

**Řešení:**
```
> list
```

**Výsledek:** Ukáže všechny dostupné typy seskupené podle kategorie

---

### PŘÍPAD POUŽITÍ 6: „Potřebuji všechna cenová pole“

**Problém:** Chcete najít všechna pole související s cenou v API

**Řešení:**
```
> findtype double
```

**Výsledek:** Ukáže všechna pole typu double (ceny, objemy, zisky atd.) seskupená podle typu

---

### PŘÍPAD POUŽITÍ 7: „Kde se tento enum používá?“

**Problém:** Máte enum a potřebujete vědět, které typy ho používají

**Řešení:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Výsledek:** Ukáže všechny typy a pole, které tento enum používají

---

### PŘÍPAD POUŽITÍ 8: „Vygenerovat dokumentaci“

**Problém:** Potřebujete zdokumentovat strukturu typu pro tým nebo externí nástroje

**Řešení:**
```
> export PositionInfo
```

**Výsledek:** Získáte kompletní strukturu JSON s čísly polí, typy a hodnotami enumů

---

## ℹ️ Statistiky

Při spuštění inspektoru získáte kompletní pokrytí aktuálního protobuf balíčku:

- **Celkem typů zpráv:** 216 (všechny typy protobuf zpráv gRPC MT5)
- **Celkem enumů:** 60 (s 644 hodnotami enumů)
- **Celkem polí:** 945 (napříč všemi typy)
- **Typy polí:** 167 odlišných protobuf typů
- **Pokrytí:** 100% skenovaných gRPC modulů MT5

---

## Důležité enumy (často používané)

| Název enumu | Popis | Běžné hodnoty |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Typy pokynů (obchodní funkce) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 hodnot) |
| `TMT5_ENUM_ORDER_TYPE` | Typy pokynů (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT atd. (9 hodnot) |
| `SUB_ENUM_ORDER_TYPE` | Typy pokynů (streamingové události) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL atd. (9 hodnot) |
| `BMT5_ENUM_POSITION_TYPE` | Směr pozice | BMT5_POSITION_TYPE_BUY, …_SELL (2 hodnoty) |
| `BMT5_ENUM_ORDER_STATE` | Stavy pokynů | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 hodnot) |
| `SUB_ENUM_DEAL_TYPE` | Typy obchodů (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL atd. (18 hodnot) |
| `BMT5_ENUM_DEAL_REASON` | Důvod provedení obchodu | Client, Expert, SL, TP, Mobile (11 hodnot) |
| `BMT5_ENUM_POSITION_REASON` | Důvod otevření pozice | Client, Mobile, Web, Expert, SL, TP, SO (7 hodnot) |
| `SymbolInfoDoubleProperty` | Cenové vlastnosti symbolu | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 hodnot) |
| `SymbolInfoIntegerProperty` | Celočíselné vlastnosti symbolu | DIGITS, SPREAD, TRADE_MODE atd. (37 hodnot) |
| `AccountInfoDoublePropertyType` | Vlastnosti účtu typu double | BALANCE, EQUITY, MARGIN atd. (14 hodnot) |

**Poznámka:** Předpony názvů enumů označují kontext jejich použití:

- `TMT5_*` / `ENUM_*_TF` - enumy obchodních funkcí (order_send, order_calc_*)
- `BMT5_*` - základní enumy MT5 (pozice, pokyny, historická data, důvody)
- `SUB_*` - odběrové/streamingové enumy (události v reálném čase)

---

## Funkce

| Funkce | Popis |
|---------|-------------|
| **Vyhledávání bez ohledu na velikost písmen** | `search Order` = `search order` |
| **Částečná shoda polí** | `field profit` najde `profit` i `take_profit` |
| **Kategorizace typů** | Zobrazuje štítky `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Filtrování podle kategorie** | `list --request`, `list --reply` atd. |
| **Vyhledávání podle typu pole** | `findtype double` najde všechna pole typu double |
| **Sledování použití enumů** | `whereenum <name>` ukáže, kde se enum používá |
| **Export do JSON** | `export <TypeName>` vypíše strukturovaný JSON |
| **Podrobné statistiky** | `stats` zobrazí komplexní metriky |
| **Indikátory polí (array)** | Přípona `[]` pro opakovaná/array pole |
| **Čísla protobuf polí** | U každého pole zobrazuje `#N` |
| **Chytré chybové zprávy** | Navrhne alternativy, když typ není nalezen |

---

## Příklad interaktivní relace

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

## Podrobnosti implementace

Protobuf Inspector používá reflexi Pythonu k tomu, aby:

1. Registroval všechny protobuf typy při spuštění
2. Vytvořil indexy v paměti pro:
   - Mapování názvů polí → typy
   - Mapování typů polí → pole
   - Mapování názvů enumů → použití
3. Poskytoval okamžité vyhledávání a dohledávání
4. Formátoval výstup strukturovaně a přehledně
5. Exportoval do JSON s kompletními metadaty

**Zdrojový soubor:** `examples/0_common/16_protobuf_inspector.py`

**Skenované moduly:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streamingové události, enumy SUB_ENUM_*)
- `mt5_term_api_connection_pb2` (správa připojení)

---

## Technické poznámky

- **Není vyžadováno připojení k MT5** - Jde o čistě offline nástroj, který zkoumá definice typů
- **Kompletní pokrytí** - Všechny typy a enumy ze skenovaných gRPC modulů MT5
- **Okamžité vyhledávání** - Indexy v paměti pro rychlé dohledávání
- **Pouze pro vývoj** - Není určeno pro produkční použití
- **Reflexe Pythonu** - Pro introspekci používá protobuf DESCRIPTOR API
- **Export do JSON** - Kompatibilní s externími dokumentačními nástroji

---

## Kdy tento nástroj použít

**Inspektor použijte, když:**

- Se učíte strukturu gRPC API MT5
- Ladíte chyby „field not found“
- Prozkoumáváte dostupné protobuf typy
- Dohledáváte hodnoty enumů
- Hledáte správné typy požadavku/odpovědi pro volání API
- Chcete porozumět strukturám zpráv před psaním kódu
- Identifikujete všechna pole konkrétního typu (např. všechna pole typu double)
- Sledujete použití enumů napříč API
- Generujete dokumentaci pro typy
- Analyzujete statistiky API

**Nepoužívejte pro:**

- Zkoumání dat za běhu (místo toho použijte debugger)
- Produkční kód (toto je vývojový nástroj)
- Testování konektivity API (místo toho použijte demo připojení)

---

## Tipy a triky

1. **Začněte vyhledáváním** - Pokud znáte přibližnou oblast, použijte nejprve `search <keyword>`
2. **Používejte vyhledávání polí** - Když vidíte název pole, ale nevíte, ke kterému typu patří, použijte `field <name>`
3. **Prozkoumejte enumy včas** - Pochopení hodnot enumů vám později ušetří čas při ladění
4. **`list` je váš přítel** - Když uvíznete, procházejte dostupné typy pomocí `list`
5. **Na velikosti písmen nezáleží** - Pište příkazy malými písmeny, je to rychlejší
6. **Používejte filtry** - `list --request` zobrazí jen to, co potřebujete
7. **Hledejte podle typu** - `findtype double` zobrazí všechna cenová/objemová pole
8. **Sledujte použití enumů** - `whereenum` ukáže vztahy mezi typy
9. **Exportujte pro dokumentaci** - Pomocí `export` vygenerujete JSON pro týmovou dokumentaci
10. **Zkontrolujte statistiky** - Pomocí `stats` získáte přehled o struktuře API

---

## Postup rychlého startu

**Postup pro začátečníky při prozkoumávání API:**

```bash
# 1. Spusťte inspektor
cd examples
python main.py inspect

# 2. Projděte, co je k dispozici
> list

# 3. Vyhledejte, co potřebujete
> search Position

# 4. Prozkoumejte typ
> PositionInfo

# 5. Zkontrolujte hodnoty enumu
> enum ENUM_ORDER_TYPE_TF

# 6. Najděte související typy
> field ticket

# 7. Najděte pole podle typu
> findtype double

# 8. Zkontrolujte použití enumu
> whereenum ENUM_ORDER_TYPE_TF

# 9. Získejte podrobné statistiky
> stats

# 10. Exportujte do JSON
> export PositionInfo
```

---

## Příklad výukové relace

**Cíl:** „Chci zavřít pozici, co k tomu potřebuji?“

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

# Nyní víte:
# - Zavřete přes OrderCloseRequest (ticket, volitelně částečný volume, slippage)
# - Zpět dostanete OrderCloseReply — pro úspěch zkontrolujte returned_code == 10009
#   (viz RETURN_CODES_REFERENCE.md)
# - V praxi to vše za vás obalí MT5Sugar.close_position(ticket)
```

---

## Řešení potíží

**Otázka: Typ nenalezen**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**Odpověď:** Pro nalezení podobných typů použijte vyhledávání s částečným názvem

---

**Otázka: Odpovídá více typů**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**Odpověď:** Vyberte konkrétní typ, který máte na mysli (např. `OpenedOrderInfo` pro živý čekající/otevřený pokyn).

---

**Otázka: Jaký je rozdíl mezi OpenedOrderInfo a OrderSendRequest?**

**Odpověď:** Použijte inspektor:

- `OpenedOrderInfo` - Informace o existujícím pokynu (24 polí: stav, časy, typ atd.)
- `OrderSendRequest` - Požadavek na vytvoření nového pokynu (13 polí parametrů pokynu)

Pravidlo:

- `*Request` - Vstup pro metodu API (co odesíláte)
- `*Reply` - Výstup z metody API (co dostáváte)
- `*Info` - Strukturovaná data o entitách (pozice, pokyn, obchod, symbol)
- `*Data` - Datové struktury (payload) vracené uvnitř odpovědí

---

**Otázka: Která pole jsou double a která int64?**

**Odpověď:** Použijte vyhledávání podle typu pole:

```
> findtype double    # Všechna pole cen/objemů/zisků
> findtype int64     # Všechna pole ID/magic/ticket
> findtype string    # Všechna textová pole (symbol, comment atd.)
```

---

**Otázka: Kde se používá enum X?**

**Odpověď:** Použijte vyhledávání použití enumu:

```
> whereenum ENUM_ORDER_TYPE_TF
# Ukáže všechny typy a pole, které tento enum používají
```

---

## Rychlý přehled příkazů

```
ZÁKLADNÍ PŘÍKAZY:
  list               - Zobrazí všechny typy
  list --request     - Zobrazí pouze typy Request
  <TypeName>         - Prozkoumá strukturu typu
  search <text>      - Najde typy podle názvu
  field <name>       - Najde typy s polem
  enum <name>        - Zobrazí hodnoty enumu

DALŠÍ PŘÍKAZY:
  findtype <type>    - Najde pole podle typu
  whereenum <name>   - Najde použití enumu
  export <TypeName>  - Exportuje do JSON
  stats              - Zobrazí statistiky

NAVIGACE:
  help               - Zobrazí nápovědu
  exit               - Ukončí inspektor
```

---

**Další kroky:**

- Spusťte `python main.py inspect` a prozkoumávejte!
- Kompletní dokumentaci API najdete v [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)
- Vyzkoušejte demo příklady ve složce `examples/`
- Chybové kódy najdete v [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- Příklady kódu najdete v [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)
