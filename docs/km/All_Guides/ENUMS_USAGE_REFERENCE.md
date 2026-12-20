# ឯកសារយោងការប្រើ ENUM — MT5Account (Python)

> តារាងស្វែងរក ENUM សម្រាប់វិធីកម្រិតទាបទាំងអស់របស់ MT5Account

---

## ✅ ស្ថិតិសង្ខេប

| ក្រុមវិធី | មាន ENUM | សរុប | ភាគរយ |
|--------------|------------|-------|------------|
| **ព័ត៌មានគណនី** | 4 | 4 | 100% |
| **ព័ត៌មាននិមិត្តសញ្ញា** | 7 | 13 | 54% |
| **ទីតាំង និងពាក្យបញ្ជា** | 3 | 6 | 50% |
| **ជម្រៅទីផ្សារ / DOM** | 1 | 3 | 33% |
| **ប្រតិបត្តិការជួញ** | 6 | 6 | 100% |
| **វិធី streaming** | 3 | 5 | 60% |
| **សរុប** | **24** | **37** | **65%** |

---

## 👤 1. ព័ត៌មានគណនី (4 វិធី)

### 4/4 វិធីប្រើ ENUM (100%)

| វិធី | ចំនួន ENUM | ការពិពណ៌នា | ENUM បញ្ចូល | ENUM លទ្ធផល |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>សរុប៖ 1 ENUM (3 តម្លៃ) | យកទិន្នន័យគណនីទាំងអស់ក្នុងការហៅមួយ (ណែនាំ) | - | `MrpcEnumAccountTradeMode` (3 តម្លៃ) — ប្រភេទគណនី៖ DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (14 តម្លៃ) | យកលក្ខណៈ double (Balance, Equity, Margin ។ល។) | `AccountInfoDoublePropertyType` (14 តម្លៃ)៖ ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (11 តម្លៃ) | យកលក្ខណៈចំនួនគត់ (Login, Leverage ។ល។) | `AccountInfoIntegerPropertyType` (11 តម្លៃ)៖ ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (4 តម្លៃ) | យកលក្ខណៈអក្សរ (រូបិយប័ណ្ណ, ក្រុមហ៊ុន ។ល។) | `AccountInfoStringPropertyType` (4 តម្លៃ)៖ ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. ព័ត៌មាននិមិត្តសញ្ញា (13 វិធី)

### 7/13 វិធីប្រើ ENUM (54%)

| វិធី | ចំនួន ENUM | ការពិពណ៌នា | ENUM បញ្ចូល | ENUM លទ្ធផល |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | រាប់និមិត្តសញ្ញាសរុប / ដែលបានជ្រើស | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | ពិនិត្យថានិមិត្តសញ្ញាមានឬអត់ | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | យកឈ្មោះនិមិត្តសញ្ញាតាមលិបិក្រម | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | បន្ថែម/ដកនិមិត្តសញ្ញាពី Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | ពិនិត្យស្ថានភាពធ្វើសមកាលកម្មជាមួយម៉ាស៊ីនមេ | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (60 តម្លៃ) | យកលក្ខណៈ double (Bid, Ask, Point ។ល។) | `SymbolInfoDoubleProperty` (60 តម្លៃ) — អ្នកជ្រើសលក្ខណៈ | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (37 តម្លៃ) | យកលក្ខណៈចំនួនគត់ (Digits, Spread ។ល។) | `SymbolInfoIntegerProperty` (37 តម្លៃ) — អ្នកជ្រើសលក្ខណៈ | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (15 តម្លៃ) | យកលក្ខណៈអក្សរ (ការពិពណ៌នា ។ល។) | `SymbolInfoStringProperty` (15 តម្លៃ) — អ្នកជ្រើសលក្ខណៈ | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (9 តម្លៃ) | យកតម្រូវការ margin តាមប្រភេទពាក្យបញ្ជា | `ENUM_ORDER_TYPE` (9 តម្លៃ) — ប្រភេទពាក្យបញ្ជា | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | យកទិន្នន័យ tick ចុងក្រោយជាមួយពេលវេលា | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (7 តម្លៃ) | យកម៉ោងសម័យតម្លៃ | `BMT5_ENUM_DAY_OF_WEEK` (7 តម្លៃ) — ថ្ងៃក្នុងសប្តាហ៍ | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (7 តម្លៃ) | យកម៉ោងសម័យជួញ | `BMT5_ENUM_DAY_OF_WEEK` (7 តម្លៃ) — ថ្ងៃក្នុងសប្តាហ៍ | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>សរុប៖ 14 ENUM | យកប៉ារ៉ាម៉ែត្រលម្អិតសម្រាប់និមិត្តសញ្ញាច្រើន | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 តម្លៃ) — របៀបតម្រៀប | **13 ENUM ក្នុង SymbolParameters៖** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. ព័ត៌មានទីតាំង និងពាក្យបញ្ជា (6 វិធី)

### 3/6 វិធីប្រើ ENUM (50%)

| វិធី | ចំនួន ENUM | ការពិពណ៌នា | ENUM បញ្ចូល | ENUM លទ្ធផល |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | រាប់ទីតាំងបើក | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>សរុប៖ 7 ENUM | យកពាក្យបញ្ជា និងទីតាំងដែលបើកទាំងអស់ | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 តម្លៃ) — របៀបតម្រៀប | **6 ENUM៖**<br>**ក្នុង PositionInfo៖** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**ក្នុង OpenedOrderInfo៖** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | យកតែលេខ ticket (ស្រាល) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>សរុប៖ 8 ENUM | យកប្រវត្តិពាក្យបញ្ជាជាមួយទំព័រ | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 តម្លៃ) — របៀបតម្រៀប | **7 ENUM៖**<br>**ក្នុង OrderHistoryData៖** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**ក្នុង DealHistoryData៖** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>សរុប៖ 2 ENUM | យកប្រវត្តិទីតាំងជាមួយ P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 តម្លៃ) — របៀបតម្រៀប | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 តម្លៃ) — ប្រភេទពាក្យបញ្ជា |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | យកតម្លៃ tick និងទំហំសម្រាប់និមិត្តសញ្ញា | - | - |

---

## 📚 4. ជម្រៅទីផ្សារ / DOM (3 វិធី)

### 1/3 វិធីប្រើ ENUM (33%)

| វិធី | ចំនួន ENUM | ការពិពណ៌នា | ENUM បញ្ចូល | ENUM លទ្ធផល |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | ជាវបច្ចុប្បន្នភាពជម្រៅទីផ្សារ | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | លុបការជាវ DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>សរុប៖ 1 ENUM (4 តម្លៃ) | យកស្ថានភាពជម្រៅទីផ្សារពេលនេះ | - | `BookType` (4 តម្លៃ) — ប្រភេទក្នុងសៀវភៅ៖ BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. ប្រតិបត្តិការជួញ (6 វិធី)

### 6/6 វិធីប្រើ ENUM (100%)

| វិធី | ចំនួន ENUM | ការពិពណ៌នា | ENUM បញ្ចូល | ENUM លទ្ធផល |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>សរុប៖ 2 ENUM (13 តម្លៃ) | ផ្ញើពាក្យបញ្ជាទីផ្សារ ឬពាក្យបញ្ជារង់ចាំ | **2 ENUM៖**<br>`TMT5_ENUM_ORDER_TYPE` (9 តម្លៃ) — ប្រភេទពាក្យបញ្ជា<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 តម្លៃ) — អាយុពាក្យបញ្ជា | - |
| **order_modify** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (4 តម្លៃ) | កែប៉ារ៉ាម៉ែត្រពាក្យបញ្ជាដែលមានស្រាប់ | `TMT5_ENUM_ORDER_TYPE_TIME` (4 តម្លៃ) — អាយុពាក្យបញ្ជា | - |
| **order_close** | **[In: 0, Out: 1]**<br>សរុប៖ 1 ENUM (3 តម្លៃ) | បិទពាក្យបញ្ជាទីផ្សារ ឬពាក្យបញ្ជារង់ចាំ | - | `MRPC_ORDER_CLOSE_MODE` (3 តម្លៃ)៖ MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>សរុប៖ 4 ENUM (23 តម្លៃ) | ផ្ទៀងផ្ទាត់ពាក្យបញ្ជាមុនផ្ញើ | **4 ENUM ក្នុង MrpcMqlTradeRequest៖**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 តម្លៃ) — ប្រភេទសកម្មភាពជួញ<br>`ENUM_ORDER_TYPE_TF` (9 តម្លៃ) — ប្រភេទពាក្យបញ្ជា<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 តម្លៃ) — គោលការណ៍បំពេញ<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 តម្លៃ) — អាយុពាក្យបញ្ជា | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (9 តម្លៃ) | គណនា margin ដែលត្រូវការ | `ENUM_ORDER_TYPE_TF` (9 តម្លៃ) — ប្រភេទពាក្យបញ្ជា | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>សរុប៖ 1 ENUM (9 តម្លៃ) | គណនាប្រាក់ចំណេញ/ខាតដែលអាចកើត | `ENUM_ORDER_TYPE_TF` (9 តម្លៃ) — ប្រភេទពាក្យបញ្ជា | - |

---

## 📡 6. វិធី streaming (5 វិធី)

### 3/5 វិធីប្រើ ENUM (60%)

| វិធី | ចំនួន ENUM | ការពិពណ៌នា | ENUM បញ្ចូល | ENUM លទ្ធផល |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | Stream ទិន្នន័យ tick (បច្ចុប្បន្នភាព Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>សរុប៖ 11 ENUM (75 តម្លៃ) | Stream ព្រឹត្តិការណ៍ជួញ | - | **1 ផ្ទាល់ + 10 ក្នុងរចនាសម្ព័ន្ធដាក់គ្នា៖**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 តម្លៃ) — OnTradeData.type<br>2-11. **ក្នុង event_data៖** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>សរុប៖ 1 ENUM (2 តម្លៃ) | Stream បច្ចុប្បន្នភាព P&L ទីតាំង | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 តម្លៃ) — ប្រភេទព្រឹត្តិការណ៍ក្នុងវាល OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>សរុប៖ 0 ENUM | Stream ការផ្លាស់ប្តូរ ticket | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>សរុប៖ 9 ENUM (107 តម្លៃ) | Stream ព្រឹត្តិការណ៍ប្រតិបត្តិការជួញ | - | **11 វាល ENUM ពី 9 ប្រភេទផ្សេងគ្នា៖**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 តម្លៃ) — OnTradeTransactionData.type<br>2-6. **ក្នុង MqlTradeTransaction៖** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 តម្លៃ), SUB_ENUM_ORDER_TYPE (9 តម្លៃ), SUB_ENUM_ORDER_STATE (10 តម្លៃ), SUB_ENUM_DEAL_TYPE (18 តម្លៃ), SUB_ENUM_ORDER_TYPE_TIME (4 តម្លៃ)<br>7-10. **ក្នុង MqlTradeRequest៖** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 តម្លៃ), SUB_ENUM_ORDER_TYPE (9 តម្លៃ), SUB_ENUM_ORDER_TYPE_FILLING (4 តម្លៃ), SUB_ENUM_ORDER_TYPE_TIME (4 តម្លៃ)<br>11. **ក្នុង MqlTradeResult៖** MqlErrorTradeCode (42 តម្លៃ) |

---

## កំណត់សម្គាល់សំខាន់

### ការចូលប្រើ ENUM ក្នុង Python

Python ចូលប្រើ ENUM តាមម៉ូឌុល protobuf៖

**ត្រឹមត្រូវ៖**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# Using ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**មិនត្រឹមត្រូវ៖**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### ករណីពិសេស

**1. AccountInfoInteger និង SymbolInfoInteger៖**

- លក្ខណៈខ្លះត្រឡប់តម្លៃដែល **តំណាង ENUM** ប៉ុន្តែត្រឡប់ជា `int64`

- ទាំងនេះ **មិនមែន ENUM មានប្រភេទ** ទេ គ្រាន់តែជាលេខ!

**2. ReturnedCode៖**

- វាល ReturnedCode ក្នុងប្រតិបត្តិការជួញ **មិនមែន ENUM**

- វាជាកូដត្រឡប់ uint32 ធម្មតា

---

## មើលផងដែរ

- [MT5Account — ទិដ្ឋភាពទូទៅសំខាន់](../MT5Account/MT5Account.Master.Overview.md) — វិធីកម្រិតទាបទាំងអស់ តាមក្រុម (គណនី, និមិត្តសញ្ញា, ទីតាំង និងពាក្យបញ្ជា, ជម្រៅទីផ្សារ, ជួញ, streaming)។
- [ឯកសារយោងកូដត្រឡប់](RETURN_CODES_REFERENCE.md) — កូដត្រឡប់ជួញ (មិនមែន enum)។
- [សទ្ទានុក្រម → Enum](GLOSSARY.md) — របៀបចូលប្រើ enum ពីម៉ូឌុល protobuf។
