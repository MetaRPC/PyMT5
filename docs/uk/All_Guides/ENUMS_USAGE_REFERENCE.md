# Довідник з використання ENUM — MT5Account (Python)

> Таблиця наявності ENUM для всіх низькорівневих методів MT5Account

---

## ✅ Зведена статистика

| Група методів | З ENUMs | Всього | Відсоток |
|--------------|------------|-------|------------|
| **Інформація про рахунок** | 4 | 4 | 100% |
| **Інформація про символи** | 7 | 13 | 54% |
| **Позиції та ордери** | 3 | 6 | 50% |
| **Глибина ринку/DOM** | 1 | 3 | 33% |
| **Торгові операції** | 6 | 6 | 100% |
| **Методи streaming** | 3 | 5 | 60% |
| **ВСЬОГО** | **24** | **37** | **65%** |

---

## 👤 1. Інформація про рахунок (4 методи)

### 4/4 методи використовують ENUMs (100%)

| Метод | Кількість ENUM | Опис | Вхідні ENUM | Вихідні ENUM |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[Вх: 0, Вих: 1]**<br>Всього: 1 ENUM (3 значення) | Отримати всі дані рахунку одним викликом (РЕКОМЕНДОВАНО) | - | `MrpcEnumAccountTradeMode` (3 значення) — тип рахунку: DEMO, CONTEST, REAL |
| **account_info_double** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (14 значень) | Отримати властивості типу double (Баланс, Equity, Маржа тощо) | `AccountInfoDoublePropertyType` (14 значень): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (11 значень) | Отримати цілочисельні властивості (Логін, Кредитне плече тощо) | `AccountInfoIntegerPropertyType` (11 значень): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (4 значення) | Отримати рядкові властивості (Валюта, Компанія тощо) | `AccountInfoStringPropertyType` (4 значення): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. Інформація про символи (13 методів)

### 7/13 методів використовують ENUMs (54%)

| Метод | Кількість ENUM | Опис | Вхідні ENUM | Вихідні ENUM |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Підрахувати всі/вибрані символи | - | - |
| **symbol_exist** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Перевірити, чи існує символ | - | - |
| **symbol_name** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Отримати назву символу за індексом | - | - |
| **symbol_select** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Додати/видалити символ з Market Watch | - | - |
| **symbol_is_synchronized** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Перевірити статус синхронізації з сервером | - | - |
| **symbol_info_double** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (60 значень) | Отримати властивості типу double (Bid, Ask, Point тощо) | `SymbolInfoDoubleProperty` (60 значень) — селектор властивості | - |
| **symbol_info_integer** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (37 значень) | Отримати цілочисельні властивості (Digits, Spread тощо) | `SymbolInfoIntegerProperty` (37 значень) — селектор властивості | - |
| **symbol_info_string** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (15 значень) | Отримати рядкові властивості (Опис тощо) | `SymbolInfoStringProperty` (15 значень) — селектор властивості | - |
| **symbol_info_margin_rate** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (9 значень) | Отримати вимоги до маржі для типів ордерів | `ENUM_ORDER_TYPE` (9 значень) — тип ордера | - |
| **symbol_info_tick** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Отримати дані останнього tick з позначкою часу | - | - |
| **symbol_info_session_quote** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (7 значень) | Отримати час сесій котирувань | `BMT5_ENUM_DAY_OF_WEEK` (7 значень) — день тижня | - |
| **symbol_info_session_trade** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (7 значень) | Отримати час торгових сесій | `BMT5_ENUM_DAY_OF_WEEK` (7 значень) — день тижня | - |
| **symbol_params_many** | **[Вх: 1, Вих: 13]**<br>Всього: 14 ENUMs | Отримати детальні параметри для кількох символів | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 значення) — режим сортування | **13 ENUM у SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. Інформація про позиції та ордери (6 методів)

### 3/6 методів використовують ENUMs (50%)

| Метод | Кількість ENUM | Опис | Вхідні ENUM | Вихідні ENUM |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Підрахувати відкриті позиції | - | - |
| **opened_orders** | **[Вх: 1, Вих: 6]**<br>Всього: 7 ENUMs | Отримати всі відкриті ордери та позиції | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 значення) — режим сортування | **6 ENUM:**<br>**У PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**У OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Отримати лише номери ticket (полегшено) | - | - |
| **order_history** | **[Вх: 1, Вих: 7]**<br>Всього: 8 ENUMs | Отримати історичні ордери з пагінацією | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 значень) — режим сортування | **7 ENUM:**<br>**У OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**У DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[Вх: 1, Вих: 1]**<br>Всього: 2 ENUMs | Отримати історичні позиції з P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 значення) — режим сортування | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 значень) — тип ордера |
| **tick_value_with_size** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Отримати значення та розмір tick для символів | - | - |

---

## 📚 4. Глибина ринку / DOM (3 методи)

### 1/3 методів використовують ENUMs (33%)

| Метод | Кількість ENUM | Опис | Вхідні ENUM | Вихідні ENUM |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Підписатися на оновлення глибини ринку (Depth of Market) | - | - |
| **market_book_release** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Відписатися від DOM | - | - |
| **market_book_get** | **[Вх: 0, Вих: 1]**<br>Всього: 1 ENUM (4 значення) | Отримати поточний знімок глибини ринку | - | `BookType` (4 значення) — тип ордера в книзі: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. Торгові операції (6 методів)

### 6/6 методів використовують ENUMs (100%)

| Метод | Кількість ENUM | Опис | Вхідні ENUM | Вихідні ENUM |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[Вх: 2, Вих: 0]**<br>Всього: 2 ENUMs (13 значень) | Надіслати ринковий або відкладений ордер | **2 ENUM:**<br>`TMT5_ENUM_ORDER_TYPE` (9 значень) — тип ордера<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 значення) — час життя ордера | - |
| **order_modify** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (4 значення) | Змінити параметри наявного ордера | `TMT5_ENUM_ORDER_TYPE_TIME` (4 значення) — час життя ордера | - |
| **order_close** | **[Вх: 0, Вих: 1]**<br>Всього: 1 ENUM (3 значення) | Закрити ринковий або відкладений ордер | - | `MRPC_ORDER_CLOSE_MODE` (3 значення): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[Вх: 4, Вих: 0]**<br>Всього: 4 ENUMs (23 значення) | Перевірити ордер перед надсиланням | **4 ENUM у MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 значень) — тип торгової дії<br>`ENUM_ORDER_TYPE_TF` (9 значень) — тип ордера<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 значення) — політика виконання ордера<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 значення) — час життя ордера | - |
| **order_calc_margin** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (9 значень) | Розрахувати необхідну маржу | `ENUM_ORDER_TYPE_TF` (9 значень) — тип ордера | - |
| **order_calc_profit** | **[Вх: 1, Вих: 0]**<br>Всього: 1 ENUM (9 значень) | Розрахувати потенційний прибуток/збиток | `ENUM_ORDER_TYPE_TF` (9 значень) — тип ордера | - |

---

## 📡 6. Методи streaming (5 методів)

### 3/5 методів використовують ENUMs (60%)

| Метод | Кількість ENUM | Опис | Вхідні ENUM | Вихідні ENUM |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Stream даних tick (оновлення Bid/Ask) | - | - |
| **on_trade** | **[Вх: 0, Вих: 1]**<br>Всього: 11 ENUMs (75 значень) | Stream торгових подій | - | **1 прямий + 10 у вкладених структурах:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 значення) — OnTradeData.type<br>2-11. **У вкладених структурах event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[Вх: 0, Вих: 1]**<br>Всього: 1 ENUM (2 значення) | Stream оновлень P&L позицій | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 значення) — тип події в полі OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[Вх: 0, Вих: 0]**<br>Всього: 0 ENUMs | Stream змін ticket | - | - |
| **on_trade_transaction** | **[Вх: 0, Вих: 9]**<br>Всього: 9 ENUMs (107 значень) | Stream подій торгових транзакцій | - | **11 полів ENUM з 9 унікальних типів:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 значення) — OnTradeTransactionData.type<br>2-6. **У MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 значень), SUB_ENUM_ORDER_TYPE (9 значень), SUB_ENUM_ORDER_STATE (10 значень), SUB_ENUM_DEAL_TYPE (18 значень), SUB_ENUM_ORDER_TYPE_TIME (4 значення)<br>7-10. **У MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 значень), SUB_ENUM_ORDER_TYPE (9 значень), SUB_ENUM_ORDER_TYPE_FILLING (4 значення), SUB_ENUM_ORDER_TYPE_TIME (4 значення)<br>11. **У MqlTradeResult:** MqlErrorTradeCode (42 значення) |

---

## Важливі примітки

### Доступ до ENUM у Python

Python отримує доступ до ENUM через protobuf-модулі:

**Правильно:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Використання ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**Неправильно:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### Особливі випадки

**1. AccountInfoInteger та SymbolInfoInteger:**

- Деякі властивості повертають значення, що **представляють ENUM**, але повертаються як `int64`

- Це **НЕ типізовані ENUM**, просто числа!

**2. ReturnedCode:**

- Поле ReturnedCode у торгових операціях **НЕ є ENUM**

- Це звичайний код повернення операції uint32

---

## Дивіться також

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — усі низькорівневі методи, згруповані (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — коди повернення угод (не enum).
- [Glossary → Enums](GLOSSARY.md) — як отримати доступ до enum з protobuf-модулів.
