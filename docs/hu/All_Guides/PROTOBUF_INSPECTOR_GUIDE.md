# Protobuf Inspector – interaktív típusböngésző

> **Interaktív fejlesztői eszköz az MT5 protobuf típusok, mezők, enumok és adatstruktúrák felfedezéséhez az MT5 gRPC API-ból**

---

## 🏛️ Mit csinál ez az eszköz

A Protobuf Inspector egy **interaktív parancssori eszköz**, amellyel az MT5 gRPC API szerkezetét fedezheted fel:

- Interaktív keresés típusokra, mezőkre és enumokra
- Protobuf üzenetstruktúrák valós idejű vizsgálata
- Mezőszintű felfedezés – mely típusok tartalmazzák a megadott mezőt
- Mezőtípus-felfedezés – mezők keresése adattípus szerint (double, string, enum stb.)
- Enum értékek böngészése – minden lehetséges enum érték
- Enum-használat követése – hol használják az adott enumot
- Típusböngészés szűrőkkel – típusok listázása kategória szerint
- JSON export – típusstruktúrák exportja dokumentációhoz
- Statisztikai elemzés – mezőtípusok, enum számok, átfogó metrikák

!!! note "A számok ebben az útmutatóban élő pillanatképek"
    Az alábbi számok és minta kimenetek a jelenlegi `MetaRpcMT5` protobuf csomagból származnak. Az API fejlődésekor **nőnek**, ezért a te futtatásod más összegeket mutathat — futtasd a `stats`-ot és a parancsokat az élő értékekért. A parancsok és a munkafolyamat ugyanaz marad.

---

## 🏁 Első lépések

### Az Inspector futtatása

```bash
cd examples
python main.py inspect
```

Interaktív promptot fogsz látni:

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

## 🧰 Elérhető parancsok

| Parancs | Leírás | Példa |
|---------|--------|-------|
| `list` vagy `ls` | Összes elérhető protobuf típus | `list` |
| `list --request` | Csak Request típusok | `list --request` |
| `list --reply` | Csak Reply típusok | `list --reply` |
| `list --data` | Csak Data típusok | `list --data` |
| `list --info` | Csak Info típusok | `list --info` |
| `<TypeName>` | Adott típus struktúrájának vizsgálata | `PositionInfo` |
| `search <text>` vagy `find <text>` | Típusok keresése szöveg alapján | `search Order` |
| `field <name>` | Típusok keresése adott mezővel | `field ticket` |
| `findtype <type>` | Mezők keresése adott típussal | `findtype double` |
| `enum <name>` | Összes enum érték megjelenítése | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Hol használják az enumot | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Típusstruktúra exportálása JSON-ba | `export PositionInfo` |
| `stats` | Részletes statisztikák | `stats` |
| `help` vagy `?` | Súgó megjelenítése | `help` |
| `exit` vagy `quit` | Kilépés az inspectorból | `exit` |

---

## Gyakorlati példák

### 1. példa: Milyen mezői vannak a PositionInfo-nak

**Parancs:**
```
> PositionInfo
```

**Kimenet:**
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

### 2. példa: Mely típusoknak van „ticket” mezője

**Parancs:**
```
> field ticket
```

**Kimenet:**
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

### 3. példa: Az összes ORDER_TYPE enum érték

**Parancs:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Kimenet:**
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

### 3a. példa: Streaming esemény ORDER_TYPE enum

**Parancs:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Kimenet:**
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

**Megjegyzés:** Streaming eseményekhez (on_trade, on_trade_transaction stb.) `SUB_ENUM_*` enumokat használj, kereskedési függvényekhez (order_send, order_modify stb.) `ENUM_*_TF` enumokat.

---

### 4. példa: Összes „Position”-nel kapcsolatos típus

**Parancs:**
```
> search Position
```

**Kimenet:**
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

### 5. példa: Összes elérhető típus

**Parancs:**
```
> list
```

**Kimenet:**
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

### 6. példa: Összes double mező

**Parancs:**
```
> findtype double
```

**Kimenet:**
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

### 7. példa: Hol használják az enumot

**Parancs:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Kimenet:**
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

### 8. példa: Típus exportálása JSON-ba

**Parancs:**
```
> export PositionInfo
```

**Kimenet:**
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

### 9. példa: Statisztikák

**Parancs:**
```
> stats
```

**Kimenet:**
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

### 10. példa: Csak Request típusok listázása

**Parancs:**
```
> list --request
```

**Kimenet:**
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

## 📦 Gyakori használati esetek

### ESET 1: „field not found” hiba

**Probléma:** A kódod `position.balance`-t olvas, de nem működik

**Megoldás:**
```
> field balance
```

**Eredmény:** Megmutatja, mely típusokban van ténylegesen balance mező
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Javítás:** Az egyenleg a számlán van, nem a pozíción — olvasd az `AccountSummaryData.account_balance`-t (`MT5Service.get_account_summary()` vagy `MT5Sugar.balance`).

---

### ESET 2: „Milyen mezői vannak X-nek?”

**Probléma:** Nem tudod, milyen adat van a `PositionInfo`-ban

**Megoldás:**
```
> PositionInfo
```

**Eredmény:** Megmutatja mind a 20 mezőt (ticket, type, symbol, profit stb.)

---

### ESET 3: „Mik az érvényes enum értékek?”

**Probléma:** Nem tudod, milyen értéket adj az `order_type`-nak

**Megoldás:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Eredmény:** Megmutatja az összes értéket:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ESET 4: „Pozícióval kapcsolatos típusok kellenek”

**Probléma:** Az API-t fedezed fel, minden pozíció-struktúrát látni akarsz

**Megoldás:**
```
> search Position
```

**Eredmény:** Megmutatja mind a 16 típust „Position”-nel a névben

---

### ESET 5: „Böngészni akarom, mi érhető el”

**Probléma:** Új vagy az API-nál, felfedezni szeretnél

**Megoldás:**
```
> list
```

**Eredmény:** Megmutatja az összes elérhető típust, kategóriák szerint

---

### ESET 6: „Minden ár mező kell”

**Probléma:** Minden ár-kapcsolatos mezőt keresel az API-ban

**Megoldás:**
```
> findtype double
```

**Eredmény:** Megmutatja az összes double mezőt (árak, volumenek, profitok stb.) típus szerint

---

### ESET 7: „Hol használják ezt az enumot?”

**Probléma:** Van egy enumod, tudni akarod, mely típusok használják

**Megoldás:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Eredmény:** Megmutatja az összes típust és mezőt, amely ezt az enumot használja

---

### ESET 8: „Dokumentáció generálása”

**Probléma:** Dokumentálnod kell a típusstruktúrát a csapatnak vagy külső eszközöknek

**Megoldás:**
```
> export PositionInfo
```

**Eredmény:** Teljes JSON struktúra mezőszámokkal, típusokkal és enum értékekkel

---

## ℹ️ Statisztikák

Amikor futtatod az inspectort, a jelenlegi protobuf csomag teljes lefedettségét kapod:

- **Üzenettípusok összesen:** 216 (az összes MT5 gRPC protobuf üzenettípus)
- **Enumok összesen:** 60 (644 enum értékkel)
- **Mezők összesen:** 945 (minden típuson)
- **Mezőtípusok:** 167 különböző protobuf típus
- **Lefedettség:** a beolvasott MT5 gRPC modulok 100%-a

---

## Fontos enumok (gyakran használt)

| Enum név | Leírás | Gyakori értékek |
|----------|--------|-----------------|
| `ENUM_ORDER_TYPE_TF` | Megbízástípusok (kereskedési függvények) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 érték) |
| `TMT5_ENUM_ORDER_TYPE` | Megbízástípusok (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT stb. (9 érték) |
| `SUB_ENUM_ORDER_TYPE` | Megbízástípusok (streaming események) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL stb. (9 érték) |
| `BMT5_ENUM_POSITION_TYPE` | Pozíció iránya | BMT5_POSITION_TYPE_BUY, …_SELL (2 érték) |
| `BMT5_ENUM_ORDER_STATE` | Megbízás állapotok | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 érték) |
| `SUB_ENUM_DEAL_TYPE` | Deal típusok (streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL stb. (18 érték) |
| `BMT5_ENUM_DEAL_REASON` | Deal végrehajtás oka | Client, Expert, SL, TP, Mobile (11 érték) |
| `BMT5_ENUM_POSITION_REASON` | Miért nyílt a pozíció | Client, Mobile, Web, Expert, SL, TP, SO (7 érték) |
| `SymbolInfoDoubleProperty` | Szimbólum ár tulajdonságok | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 érték) |
| `SymbolInfoIntegerProperty` | Szimbólum egész tulajdonságok | DIGITS, SPREAD, TRADE_MODE stb. (37 érték) |
| `AccountInfoDoublePropertyType` | Számla double tulajdonságok | BALANCE, EQUITY, MARGIN stb. (14 érték) |

**Megjegyzés:** Az enum név előtagok a használati kontextust jelzik:

- `TMT5_*` / `ENUM_*_TF` – kereskedési függvény enumok (order_send, order_calc_*)
- `BMT5_*` – alap MT5 enumok (pozíciók, megbízások, historikus adatok, okok)
- `SUB_*` – feliratkozás/streaming enumok (valós idejű események)

---

## Funkciók

| Funkció | Leírás |
|---------|--------|
| **Kis-/nagybetű független keresés** | `search Order` = `search order` |
| **Részleges mezőegyezés** | `field profit` megtalálja a `profit` és a `take_profit` mezőt is |
| **Típuskategorizálás** | Mutatja a `[Request]`, `[Reply]`, `[Data]`, `[Info]` címkéket |
| **Kategóriaszűrés** | `list --request`, `list --reply` stb. |
| **Mezőtípus-keresés** | `findtype double` megtalálja az összes double mezőt |
| **Enum-használat követése** | `whereenum <name>` megmutatja, hol használják az enumot |
| **JSON export** | `export <TypeName>` strukturált JSON-t ad |
| **Részletes statisztikák** | `stats` átfogó metrikákat mutat |
| **Tömbjelzők** | `[]` utótag ismételt/tömb mezőkhöz |
| **Protobuf mezőszámok** | Minden mezőnél mutatja a `#N` számot |
| **Okos hibaüzenetek** | Alternatívákat javasol, ha a típus nincs meg |

---

## Példa interaktív munkamenet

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

## Implementációs részletek

A Protobuf Inspector Python reflectiont használ, hogy:

1. Indításkor regisztrálja az összes protobuf típust
2. Memóriabeli indexeket építsen:
   - Mezőnevek → típusok leképezés
   - Mezőtípusok → mezők leképezés
   - Enum nevek → használat leképezés
3. Azonnali keresést és lookupot adjon
4. Strukturált, átlátható kimenetet formázzon
5. JSON-ba exportáljon teljes metaadattal

**Forrásfájl:** `examples/0_common/16_protobuf_inspector.py`

**Beolvasott modulok:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (streaming események, SUB_ENUM_* enumok)
- `mt5_term_api_connection_pb2` (kapcsolatkezelés)

---

## Technikai megjegyzések

- **Nem kell MT5 kapcsolat** – tisztán offline eszköz, típusdefiníciókat vizsgál
- **Teljes lefedettség** – a beolvasott MT5 gRPC modulok összes típusa és enumja
- **Azonnali keresés** – memóriabeli indexek a gyors lookupra
- **Csak fejlesztéshez** – nem production használatra
- **Python reflection** – a protobuf DESCRIPTOR API-t használja
- **JSON export** – kompatibilis külső dokumentációs eszközökkel

---

## Mikor használd ezt az eszközt

**Használd az inspectort, ha:**

- Az MT5 gRPC API szerkezetét tanulod
- „field not found” hibákat debuggolsz
- Elérhető protobuf típusokat fedezel fel
- Enum értékeket keresel
- A helyes request/response típusokat keresed API-hívásokhoz
- Üzenetstruktúrákat értesz meg kódírás előtt
- Adott típus összes mezőjét azonosítod (pl. összes double)
- Enum-használatot követsz az API-ban
- Dokumentációt generálsz típusokhoz
- API-statisztikákat elemzel

**Ne használd:**

- Futásidejű adatok vizsgálatára (használj debuggert)
- Production kódra (ez fejlesztői eszköz)
- API-kapcsolat tesztelésére (használj demo kapcsolatokat)

---

## Tippek és trükkök

1. **Kezdj kereséssel** – ha tudod a területet, először `search <kulcsszó>`
2. **Használj mezőkeresést** – ha látod a mezőnevet, de nem a típust: `field <név>`
3. **Fedezd fel az enumokat korán** – az enum értékek megértése később időt spórol
4. **A list a barátod** – ha elakadtál, `list` a böngészéshez
5. **A kis-/nagybetű nem számít** – írd kisbetűvel, gyorsabb
6. **Használj szűrőket** – `list --request` csak azt mutatja, ami kell
7. **Keresés típus szerint** – `findtype double` az összes ár/volumen mezőhöz
8. **Kövesd az enum-használatot** – `whereenum` a típusok közötti kapcsolatokat mutatja
9. **Export dokumentációhoz** – `export` JSON-t ad a csapat dokumentációjához
10. **Nézd a stats-ot** – `stats` az API szerkezet áttekintéséhez

---

## Gyorskezdő munkafolyamat

**Kezdő munkafolyamat az API felfedezéséhez:**

```bash
# 1. Indítsd az inspectort
cd examples
python main.py inspect

# 2. Böngészd, mi érhető el
> list

# 3. Keresd, amire szükséged van
> search Position

# 4. Vizsgálj egy típust
> PositionInfo

# 5. Nézd az enum értékeket
> enum ENUM_ORDER_TYPE_TF

# 6. Kapcsolódó típusok
> field ticket

# 7. Mezők típus szerint
> findtype double

# 8. Enum-használat
> whereenum ENUM_ORDER_TYPE_TF

# 9. Részletes stats
> stats

# 10. Export JSON-ba
> export PositionInfo
```

---

## Tanulási munkamenet példa

**Cél:** „Pozíciót akarok zárni, mire van szükségem?”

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

# Most tudod:
# - Zárás OrderCloseRequesttel (ticket, opcionális részleges volumen, slippage)
# - OrderCloseReply jön vissza — sikerhez returned_code == 10009
#   (lásd RETURN_CODES_REFERENCE.md)
# - Gyakorlatban az MT5Sugar.close_position(ticket) ezt mind becsomagolja
```

---

## Hibaelhárítás

**K: Típus nem található**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**V:** Használj keresést részleges névvel a hasonló típusokhoz

---

**K: Több típus egyezik**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**V:** Válaszd a konkrétat (pl. `OpenedOrderInfo` élő pending/nyitott megbízáshoz).

---

**K: Mi a különbség az OpenedOrderInfo és az OrderSendRequest között?**

**V:** Használd az inspectort:

- `OpenedOrderInfo` – meglévő megbízás adatai (24 mező: state, times, type stb.)
- `OrderSendRequest` – kérés új megbízás létrehozásához (13 mező paraméter)

Szabály:

- `*Request` – API-metódus bemenete (amit küldesz)
- `*Reply` – API-metódus kimenete (amit kapsz)
- `*Info` – entitások strukturált adatai (pozíció, megbízás, deal, szimbólum)
- `*Data` – payload struktúrák a reply-eken belül

---

**K: Mely mezők double vs int64?**

**V:** Használj mezőtípus-keresést:

```
> findtype double    # Összes ár/volumen/profit mező
> findtype int64     # Összes ID/magic/ticket mező
> findtype string    # Összes szöveges mező (symbol, comment stb.)
```

---

**K: Hol használják az X enumot?**

**V:** Használj enum-használat keresést:

```
> whereenum ENUM_ORDER_TYPE_TF
# Megmutatja az összes típust és mezőt, amely ezt az enumot használja
```

---

## Parancs gyorsreferencia

```
ALAP PARANCSOK:
  list               - Összes típus
  list --request     - Csak Request típusok
  <TypeName>         - Típus struktúra vizsgálata
  search <text>      - Típusok név szerint
  field <name>       - Típusok mezővel
  enum <name>        - Enum értékek

TOVÁBBI PARANCSOK:
  findtype <type>    - Mezők típus szerint
  whereenum <name>   - Enum-használat
  export <TypeName>  - Export JSON-ba
  stats              - Statisztikák

NAVIGÁCIÓ:
  help               - Súgó
  exit               - Kilépés
```

---

**Következő lépések:**

- Futtasd: `python main.py inspect` és fedezd fel!
- Teljes API-dokumentáció: [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md)
- Próbáld a demo példákat az `examples/` mappában
- Hibakódok: [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)
- Kódolási példák: [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)
