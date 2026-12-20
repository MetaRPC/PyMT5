# Dokumentacja użycia ENUM-ów - MT5Account (Python)

> Tabela wyszukiwania obecności ENUM dla wszystkich niskopoziomowych metod MT5Account

---

## ✅ Statystyki podsumowujące

| Grupa metod | Z ENUM-ami | Razem | Procent |
|--------------|------------|-------|------------|
| **Informacje o koncie** | 4 | 4 | 100% |
| **Informacje o symbolach** | 7 | 13 | 54% |
| **Pozycje i zlecenia** | 3 | 6 | 50% |
| **Głębokość rynku/DOM** | 1 | 3 | 33% |
| **Operacje handlowe** | 6 | 6 | 100% |
| **Metody streamingu** | 3 | 5 | 60% |
| **RAZEM** | **24** | **37** | **65%** |

---

## 👤 1. Informacje o koncie (4 metody)

### 4/4 metody używają ENUM-ów (100%)

| Metoda | Liczba ENUM | Opis | ENUM-y wejściowe | ENUM-y wyjściowe |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[Wej: 0, Wyj: 1]**<br>Razem: 1 ENUM (3 wartości) | Pobiera wszystkie dane konta w jednym wywołaniu (ZALECANE) | - | `MrpcEnumAccountTradeMode` (3 wartości) - Typ konta: DEMO, CONTEST, REAL |
| **account_info_double** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (14 wartości) | Pobiera właściwości double (Saldo, Equity, Depozyt itp.) | `AccountInfoDoublePropertyType` (14 wartości): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (11 wartości) | Pobiera właściwości integer (Login, Dźwignia itp.) | `AccountInfoIntegerPropertyType` (11 wartości): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (4 wartości) | Pobiera właściwości string (Waluta, Firma itp.) | `AccountInfoStringPropertyType` (4 wartości): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Informacje o symbolach (13 metod)

### 7/13 metod używa ENUM-ów (54%)

| Metoda | Liczba ENUM | Opis | ENUM-y wejściowe | ENUM-y wyjściowe |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Liczy wszystkie/wybrane symbole | - | - |
| **symbol_exist** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Sprawdza, czy symbol istnieje | - | - |
| **symbol_name** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Pobiera nazwę symbolu według indeksu | - | - |
| **symbol_select** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Dodaje/usuwa symbol z Market Watch | - | - |
| **symbol_is_synchronized** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Sprawdza status synchronizacji z serwerem | - | - |
| **symbol_info_double** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (60 wartości) | Pobiera właściwości double (Bid, Ask, Point itp.) | `SymbolInfoDoubleProperty` (60 wartości) - Selektor właściwości | - |
| **symbol_info_integer** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (37 wartości) | Pobiera właściwości integer (Digits, Spread itp.) | `SymbolInfoIntegerProperty` (37 wartości) - Selektor właściwości | - |
| **symbol_info_string** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (15 wartości) | Pobiera właściwości string (Description itp.) | `SymbolInfoStringProperty` (15 wartości) - Selektor właściwości | - |
| **symbol_info_margin_rate** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (9 wartości) | Pobiera wymagania depozytu dla typów zleceń | `ENUM_ORDER_TYPE` (9 wartości) - Typ zlecenia | - |
| **symbol_info_tick** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Pobiera dane ostatniego ticku ze znacznikiem czasu | - | - |
| **symbol_info_session_quote** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (7 wartości) | Pobiera godziny sesji notowań | `BMT5_ENUM_DAY_OF_WEEK` (7 wartości) - Dzień tygodnia | - |
| **symbol_info_session_trade** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (7 wartości) | Pobiera godziny sesji handlowych | `BMT5_ENUM_DAY_OF_WEEK` (7 wartości) - Dzień tygodnia | - |
| **symbol_params_many** | **[Wej: 1, Wyj: 13]**<br>Razem: 14 ENUM-ów | Pobiera szczegółowe parametry dla wielu symboli | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 wartości) - Tryb sortowania | **13 ENUM-ów w SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Informacje o pozycjach i zleceniach (6 metod)

### 3/6 metod używa ENUM-ów (50%)

| Metoda | Liczba ENUM | Opis | ENUM-y wejściowe | ENUM-y wyjściowe |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Liczy otwarte pozycje | - | - |
| **opened_orders** | **[Wej: 1, Wyj: 6]**<br>Razem: 7 ENUM-ów | Pobiera wszystkie otwarte zlecenia i pozycje | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 wartości) - Tryb sortowania | **6 ENUM-ów:**<br>**W PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**W OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Pobiera tylko numery ticketów (lekkie) | - | - |
| **order_history** | **[Wej: 1, Wyj: 7]**<br>Razem: 8 ENUM-ów | Pobiera historyczne zlecenia z paginacją | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 wartości) - Tryb sortowania | **7 ENUM-ów:**<br>**W OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**W DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[Wej: 1, Wyj: 1]**<br>Razem: 2 ENUM-y | Pobiera historyczne pozycje z P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 wartości) - Tryb sortowania | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 wartości) - Typ zlecenia |
| **tick_value_with_size** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Pobiera wartość i rozmiar ticku dla symboli | - | - |

---

## 📚 4. Głębokość rynku / DOM (3 metody)

### 1/3 metod używa ENUM-ów (33%)

| Metoda | Liczba ENUM | Opis | ENUM-y wejściowe | ENUM-y wyjściowe |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Subskrybuje aktualizacje głębokości rynku | - | - |
| **market_book_release** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Anuluje subskrypcję DOM | - | - |
| **market_book_get** | **[Wej: 0, Wyj: 1]**<br>Razem: 1 ENUM (4 wartości) | Pobiera migawkę bieżącej głębokości rynku | - | `BookType` (4 wartości) - Typ zlecenia w arkuszu: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Operacje handlowe (6 metod)

### 6/6 metod używa ENUM-ów (100%)

| Metoda | Liczba ENUM | Opis | ENUM-y wejściowe | ENUM-y wyjściowe |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[Wej: 2, Wyj: 0]**<br>Razem: 2 ENUM-y (13 wartości) | Wysyła zlecenie rynkowe lub oczekujące | **2 ENUM-y:**<br>`TMT5_ENUM_ORDER_TYPE` (9 wartości) - Typ zlecenia<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 wartości) - Czas życia zlecenia | - |
| **order_modify** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (4 wartości) | Modyfikuje parametry istniejącego zlecenia | `TMT5_ENUM_ORDER_TYPE_TIME` (4 wartości) - Czas życia zlecenia | - |
| **order_close** | **[Wej: 0, Wyj: 1]**<br>Razem: 1 ENUM (3 wartości) | Zamyka zlecenie rynkowe lub oczekujące | - | `MRPC_ORDER_CLOSE_MODE` (3 wartości): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[Wej: 4, Wyj: 0]**<br>Razem: 4 ENUM-y (23 wartości) | Waliduje zlecenie przed wysłaniem | **4 ENUM-y w MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 wartości) - Typ akcji handlowej<br>`ENUM_ORDER_TYPE_TF` (9 wartości) - Typ zlecenia<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 wartości) - Polityka realizacji zlecenia<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 wartości) - Czas życia zlecenia | - |
| **order_calc_margin** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (9 wartości) | Oblicza wymagany depozyt | `ENUM_ORDER_TYPE_TF` (9 wartości) - Typ zlecenia | - |
| **order_calc_profit** | **[Wej: 1, Wyj: 0]**<br>Razem: 1 ENUM (9 wartości) | Oblicza potencjalny zysk/stratę | `ENUM_ORDER_TYPE_TF` (9 wartości) - Typ zlecenia | - |

---

## 📡 6. Metody streamingu (5 metod)

### 3/5 metod używa ENUM-ów (60%)

| Metoda | Liczba ENUM | Opis | ENUM-y wejściowe | ENUM-y wyjściowe |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Strumieniuje dane ticków (aktualizacje Bid/Ask) | - | - |
| **on_trade** | **[Wej: 0, Wyj: 1]**<br>Razem: 11 ENUM-ów (75 wartości) | Strumieniuje zdarzenia handlowe | - | **1 bezpośredni + 10 w zagnieżdżonych strukturach:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 wartości) - OnTradeData.type<br>2-11. **W zagnieżdżonych strukturach event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[Wej: 0, Wyj: 1]**<br>Razem: 1 ENUM (2 wartości) | Strumieniuje aktualizacje P&L pozycji | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 wartości) - Typ zdarzenia w polu OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[Wej: 0, Wyj: 0]**<br>Razem: 0 ENUM | Strumieniuje zmiany ticketów | - | - |
| **on_trade_transaction** | **[Wej: 0, Wyj: 9]**<br>Razem: 9 ENUM-ów (107 wartości) | Strumieniuje zdarzenia transakcji handlowych | - | **11 pól ENUM z 9 unikalnych typów:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 wartości) - OnTradeTransactionData.type<br>2-6. **W MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 wartości), SUB_ENUM_ORDER_TYPE (9 wartości), SUB_ENUM_ORDER_STATE (10 wartości), SUB_ENUM_DEAL_TYPE (18 wartości), SUB_ENUM_ORDER_TYPE_TIME (4 wartości)<br>7-10. **W MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 wartości), SUB_ENUM_ORDER_TYPE (9 wartości), SUB_ENUM_ORDER_TYPE_FILLING (4 wartości), SUB_ENUM_ORDER_TYPE_TIME (4 wartości)<br>11. **W MqlTradeResult:** MqlErrorTradeCode (42 wartości) |

---

## Ważne uwagi

### Dostęp do ENUM-ów w Pythonie

Python uzyskuje dostęp do ENUM-ów przez moduły protobuf:

**Poprawnie:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Użycie ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Niepoprawnie:**
```python
ACCOUNT_BALANCE  # NameError: nazwa 'ACCOUNT_BALANCE' nie jest zdefiniowana
```

### Przypadki szczególne

**1. AccountInfoInteger i SymbolInfoInteger:**

- Niektóre właściwości zwracają wartości, które **reprezentują ENUM-y**, ale są zwracane jako `int64`

- To **NIE są typowane ENUM-y**, tylko liczby!

**2. ReturnedCode:**

- Pole ReturnedCode w operacjach handlowych **NIE jest ENUM-em**

- To zwykły kod zwrotny operacji typu uint32

---

## Zobacz także

- [MT5Account — Przegląd główny](../MT5Account/MT5Account.Master.Overview.md) — wszystkie niskopoziomowe metody, pogrupowane (Konto, Symbole, Pozycje i zlecenia, Głębokość rynku, Handel, Streaming).
- [Dokumentacja kodów zwrotnych](RETURN_CODES_REFERENCE.md) — kody zwrotne handlu (nie enumy).
- [Słownik → Enumy](GLOSSARY.md) — jak uzyskać dostęp do enumów z modułów protobuf.
