# Protobuf-Inspector - Interaktiver Typen-Explorer

> **Interaktives Entwicklerwerkzeug zum Erkunden von MT5-protobuf-Typen, -Feldern, -Enums und -Datenstrukturen aus der MT5-gRPC-API**

---

## 🏛️ Was dieses Werkzeug tut

Der Protobuf-Inspector ist ein **interaktives Kommandozeilenwerkzeug**, das Ihnen hilft, die Struktur der MT5-gRPC-API zu erkunden:

- Interaktive Suche nach Typen, Feldern und Enums
- Echtzeit-Inspektion von protobuf-Nachrichtenstrukturen
- Entdeckung auf Feldebene - finden, welche Typen bestimmte Felder enthalten
- Entdeckung nach Feldtyp - Felder nach ihrem Datentyp finden (double, string, enum usw.)
- Erkundung von Enum-Werten - alle möglichen Enum-Werte sehen
- Verfolgung der Enum-Nutzung - finden, wo bestimmte Enums verwendet werden
- Typen-Durchsuchen mit Filtern - Typen nach Kategorie auflisten
- JSON-Export - Typstrukturen für die Dokumentation exportieren
- Statistische Analyse - Feldtypen, Enum-Anzahlen, umfassende Metriken

!!! note "Die Zahlen in diesem Leitfaden sind eine Live-Momentaufnahme"
    Die unten stehenden Anzahlen und Beispielausgaben wurden aus dem aktuellen `MetaRpcMT5`-protobuf-Paket erfasst. Sie **wachsen mit der Weiterentwicklung der API**, daher kann Ihr Durchlauf andere Summen anzeigen — führen Sie `stats` und die Befehle selbst aus, um die aktuellen Werte zu erhalten. Die Befehle und der Arbeitsablauf bleiben gleich.

---

## 🏁 Erste Schritte

### Den Inspector ausführen

```bash
cd examples
python main.py inspect
```

Sie sehen eine interaktive Eingabeaufforderung:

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

## 🧰 Verfügbare Befehle

| Befehl | Beschreibung | Beispiel |
|---------|-------------|---------|
| `list` oder `ls` | Alle verfügbaren protobuf-Typen anzeigen | `list` |
| `list --request` | Nur Request-Typen anzeigen | `list --request` |
| `list --reply` | Nur Reply-Typen anzeigen | `list --reply` |
| `list --data` | Nur Data-Typen anzeigen | `list --data` |
| `list --info` | Nur Info-Typen anzeigen | `list --info` |
| `<TypeName>` | Struktur eines bestimmten Typs inspizieren | `PositionInfo` |
| `search <text>` oder `find <text>` | Nach Typen suchen, die den Text enthalten | `search Order` |
| `field <name>` | Alle Typen mit einem bestimmten Feld finden | `field ticket` |
| `findtype <type>` | Alle Felder eines bestimmten Typs finden | `findtype double` |
| `enum <name>` | Alle Enum-Werte anzeigen | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | Finden, wo ein Enum verwendet wird | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | Typstruktur nach JSON exportieren | `export PositionInfo` |
| `stats` | Detaillierte Statistik anzeigen | `stats` |
| `help` oder `?` | Hilfemeldung anzeigen | `help` |
| `exit` oder `quit` | Den Inspector beenden | `exit` |

---

## Praktische Beispiele

### Beispiel 1: Herausfinden, welche Felder PositionInfo hat

**Befehl:**
```
> PositionInfo
```

**Ausgabe:**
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

### Beispiel 2: Finden, welche Typen das Feld "ticket" haben

**Befehl:**
```
> field ticket
```

**Ausgabe:**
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

### Beispiel 3: Alle ORDER_TYPE-Enum-Werte sehen

**Befehl:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Ausgabe:**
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

### Beispiel 3a: Das ORDER_TYPE-Enum für Streaming-Ereignisse sehen

**Befehl:**
```
> enum SUB_ENUM_ORDER_TYPE
```

**Ausgabe:**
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

**Hinweis:** Verwenden Sie die `SUB_ENUM_*`-Enums für Streaming-Ereignisse (on_trade, on_trade_transaction usw.) und die `ENUM_*_TF`-Enums für Handelsfunktionen (order_send, order_modify usw.).

---

### Beispiel 4: Alle mit "Position" verwandten Typen finden

**Befehl:**
```
> search Position
```

**Ausgabe:**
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

### Beispiel 5: Alle verfügbaren Typen anzeigen

**Befehl:**
```
> list
```

**Ausgabe:**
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

### Beispiel 6: Alle double-Felder finden

**Befehl:**
```
> findtype double
```

**Ausgabe:**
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

### Beispiel 7: Finden, wo ein Enum verwendet wird

**Befehl:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Ausgabe:**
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

### Beispiel 8: Einen Typ nach JSON exportieren

**Befehl:**
```
> export PositionInfo
```

**Ausgabe:**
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

### Beispiel 9: Statistik anzeigen

**Befehl:**
```
> stats
```

**Ausgabe:**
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

### Beispiel 10: Nur Request-Typen auflisten

**Befehl:**
```
> list --request
```

**Ausgabe:**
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

## 📦 Häufige Anwendungsfälle

### ANWENDUNGSFALL 1: „Ich erhalte den Fehler 'field not found'"

**Problem:** Ihr Code liest `position.balance`, aber es funktioniert nicht

**Lösung:**
```
> field balance
```

**Ergebnis:** Zeigt, welche Typen tatsächlich ein balance-Feld tragen
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**Korrektur:** Der Kontostand liegt auf dem Konto, nicht auf einer Position — lesen Sie `AccountSummaryData.account_balance` (über `MT5Service.get_account_summary()` oder `MT5Sugar.balance`).

---

### ANWENDUNGSFALL 2: „Welche Felder hat X?"

**Problem:** Sie wissen nicht, welche Daten in `PositionInfo` sind

**Lösung:**
```
> PositionInfo
```

**Ergebnis:** Zeigt alle 20 Felder (ticket, type, symbol, profit usw.)

---

### ANWENDUNGSFALL 3: „Welche Enum-Werte sind gültig?"

**Problem:** Sie wissen nicht, welchen Wert Sie für `order_type` verwenden sollen

**Lösung:**
```
> enum ENUM_ORDER_TYPE_TF
```

**Ergebnis:** Zeigt alle Werte:
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### ANWENDUNGSFALL 4: „Ich muss positionsbezogene Typen finden"

**Problem:** Sie erkunden die API und müssen alle positionsbezogenen Strukturen sehen

**Lösung:**
```
> search Position
```

**Ergebnis:** Zeigt alle 16 Typen mit „Position" im Namen

---

### ANWENDUNGSFALL 5: „Ich möchte durchsuchen, was verfügbar ist"

**Problem:** Neu in der API, möchten Sie erkunden

**Lösung:**
```
> list
```

**Ergebnis:** Zeigt alle verfügbaren Typen, nach Kategorie gruppiert

---

### ANWENDUNGSFALL 6: „Ich brauche alle Preisfelder"

**Problem:** Sie möchten alle preisbezogenen Felder in der API finden

**Lösung:**
```
> findtype double
```

**Ergebnis:** Zeigt alle double-Felder (Preise, Volumina, Gewinne usw.), nach Typ gruppiert

---

### ANWENDUNGSFALL 7: „Wo wird dieses Enum verwendet?"

**Problem:** Sie haben ein Enum und müssen wissen, welche Typen es verwenden

**Lösung:**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**Ergebnis:** Zeigt alle Typen und Felder, die dieses Enum verwenden

---

### ANWENDUNGSFALL 8: „Dokumentation generieren"

**Problem:** Sie müssen eine Typstruktur für das Team oder externe Werkzeuge dokumentieren

**Lösung:**
```
> export PositionInfo
```

**Ergebnis:** Erhält die vollständige JSON-Struktur mit Feldnummern, Typen und Enum-Werten

---

## ℹ️ Statistik

Wenn Sie den Inspector ausführen, bietet er eine vollständige Abdeckung des aktuellen protobuf-Pakets:

- **Nachrichtentypen gesamt:** 216 (alle MT5-gRPC-protobuf-Nachrichtentypen)
- **Enums gesamt:** 60 (mit 644 Enum-Werten)
- **Felder gesamt:** 945 (über alle Typen hinweg)
- **Feldtypen:** 167 unterschiedliche protobuf-Typen
- **Abdeckung:** 100% der gescannten MT5-gRPC-Module

---

## Wichtige Enums (häufig verwendet)

| Enum-Name | Beschreibung | Gängige Werte |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | Ordertypen (Handelsfunktionen) | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP (9 Werte) |
| `TMT5_ENUM_ORDER_TYPE` | Ordertypen (order_send) | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT usw. (9 Werte) |
| `SUB_ENUM_ORDER_TYPE` | Ordertypen (Streaming-Ereignisse) | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL usw. (9 Werte) |
| `BMT5_ENUM_POSITION_TYPE` | Positionsrichtung | BMT5_POSITION_TYPE_BUY, …_SELL (2 Werte) |
| `BMT5_ENUM_ORDER_STATE` | Orderzustände | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED (10 Werte) |
| `SUB_ENUM_DEAL_TYPE` | Deal-Typen (Streaming) | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL usw. (18 Werte) |
| `BMT5_ENUM_DEAL_REASON` | Grund der Deal-Ausführung | Client, Expert, SL, TP, Mobile (11 Werte) |
| `BMT5_ENUM_POSITION_REASON` | Warum die Position eröffnet wurde | Client, Mobile, Web, Expert, SL, TP, SO (7 Werte) |
| `SymbolInfoDoubleProperty` | Preiseigenschaften des Symbols | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT (60 Werte) |
| `SymbolInfoIntegerProperty` | Ganzzahlige Eigenschaften des Symbols | DIGITS, SPREAD, TRADE_MODE usw. (37 Werte) |
| `AccountInfoDoublePropertyType` | double-Eigenschaften des Kontos | BALANCE, EQUITY, MARGIN usw. (14 Werte) |

**Hinweis:** Die Präfixe der Enum-Namen geben ihren Verwendungskontext an:

- `TMT5_*` / `ENUM_*_TF` - Enums für Handelsfunktionen (order_send, order_calc_*)
- `BMT5_*` - Basis-MT5-Enums (Positionen, Orders, historische Daten, Gründe)
- `SUB_*` - Abonnement-/Streaming-Enums (Echtzeit-Ereignisse)

---

## Funktionen

| Funktion | Beschreibung |
|---------|-------------|
| **Suche ohne Beachtung der Groß-/Kleinschreibung** | `search Order` = `search order` |
| **Teilweise Feldübereinstimmung** | `field profit` findet sowohl `profit` als auch `take_profit` |
| **Typkategorisierung** | Zeigt die Tags `[Request]`, `[Reply]`, `[Data]`, `[Info]` |
| **Kategoriefilterung** | `list --request`, `list --reply` usw. |
| **Feldtypsuche** | `findtype double` findet alle double-Felder |
| **Verfolgung der Enum-Nutzung** | `whereenum <name>` zeigt, wo das Enum verwendet wird |
| **JSON-Export** | `export <TypeName>` gibt strukturiertes JSON aus |
| **Detaillierte Statistik** | `stats` zeigt umfassende Metriken |
| **Array-Indikatoren** | `[]`-Suffix für wiederholte/Array-Felder |
| **protobuf-Feldnummern** | Zeigt `#N` für jedes Feld |
| **Intelligente Fehlermeldungen** | Schlägt Alternativen vor, wenn ein Typ nicht gefunden wird |

---

## Beispiel einer interaktiven Sitzung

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

## Implementierungsdetails

Der Protobuf-Inspector verwendet Python-Reflexion, um:

1. Alle protobuf-Typen beim Start zu registrieren
2. In-Memory-Indizes aufzubauen für:
   - Zuordnung von Feldnamen → Typen
   - Zuordnung von Feldtypen → Feldern
   - Zuordnung von Enum-Namen → Nutzung
3. Sofortige Suche und Nachschlagen zu bieten
4. Die Ausgabe strukturiert und übersichtlich zu formatieren
5. Nach JSON mit vollständigen Metadaten zu exportieren

**Quelldatei:** `examples/0_common/16_protobuf_inspector.py`

**Gescannte Module:**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2` (Streaming-Ereignisse, SUB_ENUM_*-Enums)
- `mt5_term_api_connection_pb2` (Verbindungsverwaltung)

---

## Technische Hinweise

- **Keine MT5-Verbindung erforderlich** - Dies ist ein rein offline arbeitendes Werkzeug, das Typdefinitionen inspiziert
- **Vollständige Abdeckung** - Alle Typen und Enums aus den gescannten MT5-gRPC-Modulen
- **Sofortige Suche** - In-Memory-Indizes für schnelles Nachschlagen
- **Nur für die Entwicklung** - Nicht für den Produktionseinsatz gedacht
- **Python-Reflexion** - Verwendet die protobuf-DESCRIPTOR-API zur Introspektion
- **JSON-Export** - Kompatibel mit externen Dokumentationswerkzeugen

---

## Wann dieses Werkzeug zu verwenden ist

**Verwenden Sie den Inspector, wenn Sie:**

- Die Struktur der MT5-gRPC-API lernen
- „field not found"-Fehler debuggen
- Verfügbare protobuf-Typen erkunden
- Enum-Werte nachschlagen
- Die richtigen Request-/Response-Typen für API-Aufrufe finden
- Nachrichtenstrukturen verstehen, bevor Sie Code schreiben
- Alle Felder eines bestimmten Typs identifizieren (z. B. alle double-Felder)
- Die Enum-Nutzung über die gesamte API hinweg verfolgen
- Dokumentation für Typen generieren
- API-Statistiken analysieren

**Nicht verwenden für:**

- Die Inspektion von Laufzeitdaten (verwenden Sie stattdessen einen Debugger)
- Produktionscode (dies ist ein Entwicklungswerkzeug)
- Das Testen der API-Konnektivität (verwenden Sie stattdessen Demo-Verbindungen)

---

## Tipps und Tricks

1. **Beginnen Sie mit der Suche** - Wenn Sie den groben Bereich kennen, verwenden Sie zuerst `search <keyword>`
2. **Verwenden Sie die Feldsuche** - Wenn Sie einen Feldnamen sehen, aber den Typ nicht kennen, verwenden Sie `field <name>`
3. **Erkunden Sie Enums frühzeitig** - Das Verständnis der Enum-Werte spart später Debugging-Zeit
4. **list ist Ihr Freund** - Wenn Sie nicht weiterkommen, verwenden Sie `list`, um verfügbare Typen zu durchsuchen
5. **Groß-/Kleinschreibung spielt keine Rolle** - Tippen Sie Befehle in Kleinbuchstaben, das geht schneller
6. **Verwenden Sie Filter** - `list --request` zeigt nur, was Sie brauchen
7. **Suche nach Typ** - `findtype double`, um alle Preis-/Volumenfelder zu sehen
8. **Verfolgen Sie die Enum-Nutzung** - `whereenum` zeigt Beziehungen zwischen Typen
9. **Export für die Doku** - Verwenden Sie `export`, um JSON für die Team-Dokumentation zu generieren
10. **Prüfen Sie die Statistik** - Verwenden Sie `stats`, um einen Überblick über die API-Struktur zu erhalten

---

## Schnellstart-Arbeitsablauf

**Einsteiger-Arbeitsablauf zum Erkunden der API:**

```bash
# 1. Den Inspector starten
cd examples
python main.py inspect

# 2. Durchsuchen, was verfügbar ist
> list

# 3. Nach dem suchen, was man braucht
> search Position

# 4. Einen Typ inspizieren
> PositionInfo

# 5. Enum-Werte prüfen
> enum ENUM_ORDER_TYPE_TF

# 6. Verwandte Typen finden
> field ticket

# 7. Felder nach Typ finden
> findtype double

# 8. Enum-Nutzung prüfen
> whereenum ENUM_ORDER_TYPE_TF

# 9. Detaillierte Statistik erhalten
> stats

# 10. Nach JSON exportieren
> export PositionInfo
```

---

## Beispiel einer Lernsitzung

**Ziel:** „Ich möchte eine Position schließen, was brauche ich?"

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

# Jetzt wissen Sie:
# - Schließen über OrderCloseRequest (ticket, optionales Teilvolumen, slippage)
# - Sie erhalten OrderCloseReply zurück — prüfen Sie returned_code == 10009 auf Erfolg
#   (siehe RETURN_CODES_REFERENCE.md)
# - In der Praxis fasst MT5Sugar.close_position(ticket) all dies für Sie zusammen
```

---

## Fehlerbehebung

**F: Typ nicht gefunden**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**A:** Verwenden Sie die Suche mit einem Teilnamen, um ähnliche Typen zu finden

---

**F: Mehrere Typen passen**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**A:** Wählen Sie den konkreten, den Sie meinen (z. B. `OpenedOrderInfo` für eine aktive Pending-/offene Order).

---

**F: Was ist der Unterschied zwischen OpenedOrderInfo und OrderSendRequest?**

**A:** Verwenden Sie den Inspector:

- `OpenedOrderInfo` - Informationen über eine bestehende Order (24 Felder: state, times, type usw.)
- `OrderSendRequest` - Anfrage zum Erstellen einer neuen Order (13 Felder mit Orderparametern)

Regel:

- `*Request` - Eingabe für eine API-Methode (was Sie senden)
- `*Reply` - Ausgabe einer API-Methode (was Sie erhalten)
- `*Info` - Strukturierte Daten über Entitäten (Position, Order, Deal, Symbol)
- `*Data` - Nutzdaten-Strukturen, die innerhalb von Replies zurückgegeben werden

---

**F: Welche Felder sind double vs. int64?**

**A:** Verwenden Sie die Feldtypsuche:

```
> findtype double    # All price/volume/profit fields
> findtype int64     # All ID/magic/ticket fields
> findtype string    # All text fields (symbol, comment, etc.)
```

---

**F: Wo wird Enum X verwendet?**

**A:** Verwenden Sie die Suche nach der Enum-Nutzung:

```
> whereenum ENUM_ORDER_TYPE_TF
# Shows all types and fields that use this enum
```

---

## Kurzreferenz der Befehle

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

**Nächste Schritte:**

- Führen Sie `python main.py inspect` aus und erkunden Sie!
- Siehe [MT5Account Master Overview](../MT5Account/MT5Account.Master.Overview.md) für die vollständige API-Dokumentation
- Probieren Sie die Demo-Beispiele in `examples/` aus
- Siehe [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) für Fehlercodes
- Siehe [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) für Code-Beispiele
