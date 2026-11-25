# ENUM-Verwendungsreferenz - MT5Account (Python)

> Nachschlagetabelle für das Vorhandensein von ENUMs für alle Low-Level-Methoden von MT5Account

---

## ✅ Zusammenfassende Statistik

| Methodengruppe | Mit ENUMs | Gesamt | Prozent |
|--------------|------------|-------|------------|
| **Kontoinformationen** | 4 | 4 | 100% |
| **Symbolinformationen** | 7 | 13 | 54% |
| **Positionen & Orders** | 3 | 6 | 50% |
| **Markttiefe/DOM** | 1 | 3 | 33% |
| **Handelsoperationen** | 6 | 6 | 100% |
| **Streaming-Methoden** | 3 | 5 | 60% |
| **GESAMT** | **24** | **37** | **65%** |

---

## 👤 1. Kontoinformationen (4 Methoden)

### 4/4 Methoden verwenden ENUMs (100%)

| Methode | Anzahl ENUMs | Beschreibung | Eingabe-ENUMs | Ausgabe-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Gesamt: 1 ENUM (3 Werte) | Alle Kontodaten in einem Aufruf abrufen (EMPFOHLEN) | - | `MrpcEnumAccountTradeMode` (3 Werte) - Kontotyp: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (14 Werte) | double-Eigenschaften abrufen (Kontostand, Equity, Margin usw.) | `AccountInfoDoublePropertyType` (14 Werte): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (11 Werte) | integer-Eigenschaften abrufen (Login, Hebel usw.) | `AccountInfoIntegerPropertyType` (11 Werte): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (4 Werte) | string-Eigenschaften abrufen (Währung, Firma usw.) | `AccountInfoStringPropertyType` (4 Werte): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Symbolinformationen (13 Methoden)

### 7/13 Methoden verwenden ENUMs (54%)

| Methode | Anzahl ENUMs | Beschreibung | Eingabe-ENUMs | Ausgabe-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Gesamt-/ausgewählte Symbole zählen | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Prüfen, ob ein Symbol existiert | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Symbolnamen nach Index abrufen | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Symbol zu Market Watch hinzufügen/daraus entfernen | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Synchronisationsstatus mit dem Server prüfen | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (60 Werte) | double-Eigenschaften abrufen (Bid, Ask, Point usw.) | `SymbolInfoDoubleProperty` (60 Werte) - Eigenschaftsselektor | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (37 Werte) | integer-Eigenschaften abrufen (Digits, Spread usw.) | `SymbolInfoIntegerProperty` (37 Werte) - Eigenschaftsselektor | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (15 Werte) | string-Eigenschaften abrufen (Beschreibung usw.) | `SymbolInfoStringProperty` (15 Werte) - Eigenschaftsselektor | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (9 Werte) | Margin-Anforderungen für Ordertypen abrufen | `ENUM_ORDER_TYPE` (9 Werte) - Ordertyp | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Daten des letzten Ticks mit Zeitstempel abrufen | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (7 Werte) | Zeiten der Kurssitzungen abrufen | `BMT5_ENUM_DAY_OF_WEEK` (7 Werte) - Wochentag | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (7 Werte) | Zeiten der Handelssitzungen abrufen | `BMT5_ENUM_DAY_OF_WEEK` (7 Werte) - Wochentag | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Gesamt: 14 ENUMs | Detaillierte Parameter für mehrere Symbole abrufen | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 Werte) - Sortiermodus | **13 ENUMs in SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Informationen zu Positionen & Orders (6 Methoden)

### 3/6 Methoden verwenden ENUMs (50%)

| Methode | Anzahl ENUMs | Beschreibung | Eingabe-ENUMs | Ausgabe-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Offene Positionen zählen | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Gesamt: 7 ENUMs | Alle offenen Orders & Positionen abrufen | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 Werte) - Sortiermodus | **6 ENUMs:**<br>**In PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**In OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Nur Ticketnummern abrufen (leichtgewichtig) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Gesamt: 8 ENUMs | Historische Orders mit Seitennummerierung abrufen | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 Werte) - Sortiermodus | **7 ENUMs:**<br>**In OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**In DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Gesamt: 2 ENUMs | Historische Positionen mit G/V abrufen | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 Werte) - Sortiermodus | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 Werte) - Ordertyp |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Tick-Wert und -Größe für Symbole abrufen | - | - |

---

## 📚 4. Markttiefe / DOM (3 Methoden)

### 1/3 Methoden verwenden ENUMs (33%)

| Methode | Anzahl ENUMs | Beschreibung | Eingabe-ENUMs | Ausgabe-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Auf Aktualisierungen der Markttiefe abonnieren | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Von DOM abmelden | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Gesamt: 1 ENUM (4 Werte) | Aktuelle Momentaufnahme der Markttiefe abrufen | - | `BookType` (4 Werte) - Ordertyp im Buch: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Handelsoperationen (6 Methoden)

### 6/6 Methoden verwenden ENUMs (100%)

| Methode | Anzahl ENUMs | Beschreibung | Eingabe-ENUMs | Ausgabe-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Gesamt: 2 ENUMs (13 Werte) | Market- oder Pending-Order senden | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 Werte) - Ordertyp<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 Werte) - Lebensdauer der Order | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (4 Werte) | Parameter einer bestehenden Order ändern | `TMT5_ENUM_ORDER_TYPE_TIME` (4 Werte) - Lebensdauer der Order | - |
| **order_close** | **[In: 0, Out: 1]**<br>Gesamt: 1 ENUM (3 Werte) | Market- oder Pending-Order schließen | - | `MRPC_ORDER_CLOSE_MODE` (3 Werte): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Gesamt: 4 ENUMs (23 Werte) | Order vor dem Senden validieren | **4 ENUMs in MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 Werte) - Art der Handelsaktion<br>`ENUM_ORDER_TYPE_TF` (9 Werte) - Ordertyp<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 Werte) - Order-Ausführungsrichtlinie<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 Werte) - Lebensdauer der Order | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (9 Werte) | Erforderliche Margin berechnen | `ENUM_ORDER_TYPE_TF` (9 Werte) - Ordertyp | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Gesamt: 1 ENUM (9 Werte) | Potenziellen Gewinn/Verlust berechnen | `ENUM_ORDER_TYPE_TF` (9 Werte) - Ordertyp | - |

---

## 📡 6. Streaming-Methoden (5 Methoden)

### 3/5 Methoden verwenden ENUMs (60%)

| Methode | Anzahl ENUMs | Beschreibung | Eingabe-ENUMs | Ausgabe-ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Streaming von Tick-Daten (Bid/Ask-Aktualisierungen) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Gesamt: 11 ENUMs (75 Werte) | Streaming von Handelsereignissen | - | **1 direkt + 10 in verschachtelten Strukturen:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 Werte) - OnTradeData.type<br>2-11. **In verschachtelten event_data-Strukturen:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Gesamt: 1 ENUM (2 Werte) | Streaming von G/V-Aktualisierungen der Positionen | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 Werte) - Ereignistyp im Feld OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Gesamt: 0 ENUMs | Streaming von Ticket-Änderungen | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Gesamt: 9 ENUMs (107 Werte) | Streaming von Handelstransaktionsereignissen | - | **11 ENUM-Felder aus 9 eindeutigen Typen:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 Werte) - OnTradeTransactionData.type<br>2-6. **In MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 Werte), SUB_ENUM_ORDER_TYPE (9 Werte), SUB_ENUM_ORDER_STATE (10 Werte), SUB_ENUM_DEAL_TYPE (18 Werte), SUB_ENUM_ORDER_TYPE_TIME (4 Werte)<br>7-10. **In MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 Werte), SUB_ENUM_ORDER_TYPE (9 Werte), SUB_ENUM_ORDER_TYPE_FILLING (4 Werte), SUB_ENUM_ORDER_TYPE_TIME (4 Werte)<br>11. **In MqlTradeResult:** MqlErrorTradeCode (42 Werte) |

---

## Wichtige Hinweise

### ENUM-Zugriff in Python

Python greift über protobuf-Module auf ENUMs zu:

**Richtig:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ENUM verwenden
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Falsch:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Sonderfälle

**1. AccountInfoInteger und SymbolInfoInteger:**

- Einige Eigenschaften geben Werte zurück, die **ENUMs darstellen**, aber als `int64` zurückgegeben werden

- Dies sind **KEINE typisierten ENUMs**, sondern einfach Zahlen!

**2. ReturnedCode:**

- Das Feld ReturnedCode in Handelsoperationen ist **KEIN ENUM**

- Es handelt sich um einen einfachen uint32-Rückgabecode der Operation

---

## Siehe auch

- [MT5Account — Hauptübersicht](../MT5Account/MT5Account.Master.Overview.md) — alle Low-Level-Methoden, gruppiert (Konto, Symbol, Positionen & Orders, Markttiefe, Handel, Streaming).
- [Referenz der Rückgabecodes](RETURN_CODES_REFERENCE.md) — die Handels-Rückgabecodes (keine Enums).
- [Glossar → Enums](GLOSSARY.md) — wie auf Enums aus protobuf-Modulen zugegriffen wird.
