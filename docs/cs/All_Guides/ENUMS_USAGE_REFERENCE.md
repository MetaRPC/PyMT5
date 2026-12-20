# Reference použití ENUM - MT5Account (Python)

> Vyhledávací tabulka výskytu ENUM pro všechny nízkoúrovňové metody MT5Account

---

## ✅ Souhrnné statistiky

| Skupina metod | S ENUM | Celkem | Procento |
|--------------|------------|-------|------------|
| **Informace o účtu** | 4 | 4 | 100% |
| **Informace o symbolu** | 7 | 13 | 54% |
| **Pozice a pokyny** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **Obchodní operace** | 6 | 6 | 100% |
| **Streamingové metody** | 3 | 5 | 60% |
| **CELKEM** | **24** | **37** | **65%** |

---

## 👤 1. Informace o účtu (4 metody)

### 4/4 metody používají ENUM (100%)

| Metoda | Počet ENUM | Popis | Vstupní ENUM | Výstupní ENUM |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Celkem: 1 ENUM (3 hodnoty) | Získá všechna data účtu jedním voláním (DOPORUČENO) | - | `MrpcEnumAccountTradeMode` (3 hodnoty) - Typ účtu: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (14 hodnot) | Získá vlastnosti typu double (zůstatek, vlastní kapitál, marže atd.) | `AccountInfoDoublePropertyType` (14 hodnot): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (11 hodnot) | Získá celočíselné vlastnosti (Login, páka atd.) | `AccountInfoIntegerPropertyType` (11 hodnot): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (4 hodnoty) | Získá řetězcové vlastnosti (měna, společnost atd.) | `AccountInfoStringPropertyType` (4 hodnoty): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Informace o symbolu (13 metod)

### 7/13 metod používá ENUM (54%)

| Metoda | Počet ENUM | Popis | Vstupní ENUM | Výstupní ENUM |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Spočítá celkový počet / vybrané symboly | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Zkontroluje, zda symbol existuje | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Získá název symbolu podle indexu | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Přidá/odebere symbol z Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Zkontroluje stav synchronizace se serverem | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (60 hodnot) | Získá vlastnosti typu double (Bid, Ask, Point atd.) | `SymbolInfoDoubleProperty` (60 hodnot) - Výběr vlastnosti | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (37 hodnot) | Získá celočíselné vlastnosti (Digits, spread atd.) | `SymbolInfoIntegerProperty` (37 hodnot) - Výběr vlastnosti | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (15 hodnot) | Získá řetězcové vlastnosti (Description atd.) | `SymbolInfoStringProperty` (15 hodnot) - Výběr vlastnosti | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (9 hodnot) | Získá požadavky na marži pro typy pokynů | `ENUM_ORDER_TYPE` (9 hodnot) - Typ pokynu | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Získá data posledního ticku s časovou značkou | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (7 hodnot) | Získá časy relace kotací | `BMT5_ENUM_DAY_OF_WEEK` (7 hodnot) - Den v týdnu | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (7 hodnot) | Získá časy obchodní relace | `BMT5_ENUM_DAY_OF_WEEK` (7 hodnot) - Den v týdnu | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Celkem: 14 ENUM | Získá podrobné parametry pro více symbolů | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 hodnoty) - Režim řazení | **13 ENUM v SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Informace o pozicích a pokynech (6 metod)

### 3/6 metod používá ENUM (50%)

| Metoda | Počet ENUM | Popis | Vstupní ENUM | Výstupní ENUM |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Spočítá otevřené pozice | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Celkem: 7 ENUM | Získá všechny otevřené pokyny a pozice | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 hodnoty) - Režim řazení | **6 ENUM:**<br>**V PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**V OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Získá pouze čísla ticketů (odlehčené) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Celkem: 8 ENUM | Získá historické pokyny se stránkováním | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 hodnot) - Režim řazení | **7 ENUM:**<br>**V OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**V DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Celkem: 2 ENUM | Získá historické pozice se ziskem/ztrátou (P&L) | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 hodnoty) - Režim řazení | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 hodnot) - Typ pokynu |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Získá hodnotu a velikost ticku pro symboly | - | - |

---

## 📚 4. Market Depth / DOM (3 metody)

### 1/3 metod používá ENUM (33%)

| Metoda | Počet ENUM | Popis | Vstupní ENUM | Výstupní ENUM |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Přihlásí se k odběru aktualizací Depth of Market | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Zruší odběr DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Celkem: 1 ENUM (4 hodnoty) | Získá aktuální snímek hloubky trhu | - | `BookType` (4 hodnoty) - Typ pokynu v knize: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Obchodní operace (6 metod)

### 6/6 metod používá ENUM (100%)

| Metoda | Počet ENUM | Popis | Vstupní ENUM | Výstupní ENUM |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Celkem: 2 ENUM (13 hodnot) | Odešle tržní nebo čekající pokyn | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 hodnot) - Typ pokynu<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 hodnoty) - Životnost pokynu | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (4 hodnoty) | Upraví parametry existujícího pokynu | `TMT5_ENUM_ORDER_TYPE_TIME` (4 hodnoty) - Životnost pokynu | - |
| **order_close** | **[In: 0, Out: 1]**<br>Celkem: 1 ENUM (3 hodnoty) | Zavře tržní nebo čekající pokyn | - | `MRPC_ORDER_CLOSE_MODE` (3 hodnoty): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Celkem: 4 ENUM (23 hodnoty) | Ověří pokyn před odesláním | **4 ENUM v MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 hodnot) - Typ obchodní akce<br>`ENUM_ORDER_TYPE_TF` (9 hodnot) - Typ pokynu<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 hodnoty) - Zásada plnění pokynu<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 hodnoty) - Životnost pokynu | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (9 hodnot) | Vypočítá požadovanou marži | `ENUM_ORDER_TYPE_TF` (9 hodnot) - Typ pokynu | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Celkem: 1 ENUM (9 hodnot) | Vypočítá potenciální zisk/ztrátu | `ENUM_ORDER_TYPE_TF` (9 hodnot) - Typ pokynu | - |

---

## 📡 6. Streamingové metody (5 metod)

### 3/5 metod používá ENUM (60%)

| Metoda | Počet ENUM | Popis | Vstupní ENUM | Výstupní ENUM |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Streamuje data ticků (aktualizace Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Celkem: 11 ENUM (75 hodnot) | Streamuje obchodní události | - | **1 přímý + 10 ve vnořených strukturách:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 hodnoty) - OnTradeData.type<br>2-11. **Ve vnořených strukturách event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Celkem: 1 ENUM (2 hodnoty) | Streamuje aktualizace zisku/ztráty (P&L) pozice | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 hodnoty) - Typ události v poli OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Celkem: 0 ENUM | Streamuje změny ticketů | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Celkem: 9 ENUM (107 hodnot) | Streamuje události obchodních transakcí | - | **11 ENUM polí z 9 jedinečných typů:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 hodnoty) - OnTradeTransactionData.type<br>2-6. **V MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 hodnot), SUB_ENUM_ORDER_TYPE (9 hodnot), SUB_ENUM_ORDER_STATE (10 hodnot), SUB_ENUM_DEAL_TYPE (18 hodnot), SUB_ENUM_ORDER_TYPE_TIME (4 hodnoty)<br>7-10. **V MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 hodnot), SUB_ENUM_ORDER_TYPE (9 hodnot), SUB_ENUM_ORDER_TYPE_FILLING (4 hodnoty), SUB_ENUM_ORDER_TYPE_TIME (4 hodnoty)<br>11. **V MqlTradeResult:** MqlErrorTradeCode (42 hodnot) |

---

## Důležité poznámky

### Přístup k ENUM v Pythonu

Python přistupuje k ENUM přes protobuf moduly:

**Správně:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Použití ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Nesprávně:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Speciální případy

**1. AccountInfoInteger a SymbolInfoInteger:**

- Některé vlastnosti vracejí hodnoty, které **reprezentují ENUM**, ale jsou vráceny jako `int64`

- Nejde o **typované ENUM**, jsou to jen čísla!

**2. ReturnedCode:**

- Pole ReturnedCode v obchodních operacích **není ENUM**

- Je to prostý návratový kód operace typu uint32

---

## Viz také

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — všechny nízkoúrovňové metody, seskupené (účet, symboly, pozice a pokyny, Market Depth, obchodování, streaming).
- [Reference návratových kódů](RETURN_CODES_REFERENCE.md) — obchodní návratové kódy (nikoli enumy).
- [Glosář → Enumy](GLOSSARY.md) — jak se k enumům přistupuje z protobuf modulů.
