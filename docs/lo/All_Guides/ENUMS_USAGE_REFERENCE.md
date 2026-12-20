# ແຫຼ່ງອ້າງອີງການໃຊ້ ENUMs - MT5Account (Python)

> ຕາຕະລາງກວດເບິ່ງວ່າ low-level methods ທັງໝົດຂອງ MT5Account ໃຊ້ ENUMs ຫຼືບໍ່

---

## ✅ ສະຖິຕິສະຫຼຸບ

| ກຸ່ມ methods | ທີ່ໃຊ້ ENUMs | ທັງໝົດ | ເປີເຊັນ |
|--------------|------------|-------|------------|
| **ຂໍ້ມູນບັນຊີ** | 4 | 4 | 100% |
| **ຂໍ້ມູນ Symbol** | 7 | 13 | 54% |
| **Positions ແລະ orders** | 3 | 6 | 50% |
| **Market Depth/DOM** | 1 | 3 | 33% |
| **ການດຳເນີນການຊື້ຂາຍ** | 6 | 6 | 100% |
| **Streaming methods** | 3 | 5 | 60% |
| **ລວມ** | **24** | **37** | **65%** |

---

## 👤 1. ຂໍ້ມູນບັນຊີ (4 methods)

### 4/4 methods ໃຊ້ ENUMs (100%)

| method | ຈຳນວນ ENUMs | ຄຳອະທິບາຍ | ENUMs ຂາເຂົ້າ | ENUMs ຂາອອກ |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>ລວມ: 1 ENUM (3 ຄ່າ) | ອ່ານຂໍ້ມູນບັນຊີທັງໝົດໃນການເອີ້ນຄັ້ງດຽວ (ແນະນຳ) | - | `MrpcEnumAccountTradeMode` (3 ຄ່າ) - ປະເພດບັນຊີ: DEMO, CONTEST, REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (14 ຄ່າ) | ອ່ານ properties ແບບ double (Balance, Equity, Margin ແລະອື່ນໆ) | `AccountInfoDoublePropertyType` (14 ຄ່າ): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (11 ຄ່າ) | ອ່ານ properties ແບບ integer (Login, Leverage ແລະອື່ນໆ) | `AccountInfoIntegerPropertyType` (11 ຄ່າ): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (4 ຄ່າ) | ອ່ານ properties ແບບ string (Currency, Company ແລະອື່ນໆ) | `AccountInfoStringPropertyType` (4 ຄ່າ): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. ຂໍ້ມູນ Symbol (13 methods)

### 7/13 methods ໃຊ້ ENUMs (54%)

| method | ຈຳນວນ ENUMs | ຄຳອະທິບາຍ | ENUMs ຂາເຂົ້າ | ENUMs ຂາອອກ |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ນັບ symbols ທັງໝົດ ຫຼື ທີ່ເລືອກ | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ກວດວ່າມີ symbol ຫຼືບໍ່ | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ອ່ານຊື່ symbol ຕາມ index | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ເພີ່ມ ຫຼື ລຶບ symbol ຈາກ Market Watch | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ກວດສະຖານະ synchronization ກັບ server | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (60 ຄ່າ) | ອ່ານ properties ແບບ double (Bid, Ask, Point ແລະອື່ນໆ) | `SymbolInfoDoubleProperty` (60 ຄ່າ) - ຕົວເລືອກ property | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (37 ຄ່າ) | ອ່ານ properties ແບບ integer (Digits, Spread ແລະອື່ນໆ) | `SymbolInfoIntegerProperty` (37 ຄ່າ) - ຕົວເລືອກ property | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (15 ຄ່າ) | ອ່ານ properties ແບບ string (Description ແລະອື່ນໆ) | `SymbolInfoStringProperty` (15 ຄ່າ) - ຕົວເລືອກ property | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (9 ຄ່າ) | ອ່ານ margin ທີ່ຕ້ອງໃຊ້ຕາມປະເພດ order | `ENUM_ORDER_TYPE` (9 ຄ່າ) - ປະເພດ order | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ອ່ານ tick ຫຼ້າສຸດພ້ອມ timestamp | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (7 ຄ່າ) | ອ່ານເວລາ quote sessions | `BMT5_ENUM_DAY_OF_WEEK` (7 ຄ່າ) - ມື້ໃນອາທິດ | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (7 ຄ່າ) | ອ່ານເວລາ trade sessions | `BMT5_ENUM_DAY_OF_WEEK` (7 ຄ່າ) - ມື້ໃນອາທິດ | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>ລວມ: 14 ENUMs | ອ່ານລາຍລະອຽດຂອງຫຼາຍ symbols | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 ຄ່າ) - ຮູບແບບການຈັດລຽງ | **13 ENUMs in SymbolParameters:** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. ຂໍ້ມູນ positions ແລະ orders (6 methods)

### 3/6 methods ໃຊ້ ENUMs (50%)

| method | ຈຳນວນ ENUMs | ຄຳອະທິບາຍ | ENUMs ຂາເຂົ້າ | ENUMs ຂາອອກ |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ນັບ positions ທີ່ເປີດຢູ່ | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>ລວມ: 7 ENUMs | ອ່ານ orders ແລະ positions ທີ່ເປີດຢູ່ທັງໝົດ | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 ຄ່າ) - ຮູບແບບການຈັດລຽງ | **6 ENUMs:**<br>**ໃນ PositionInfo:** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**ໃນ OpenedOrderInfo:** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ອ່ານສະເພາະເລກ ticket (ຂໍ້ມູນໜ້ອຍ) | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>ລວມ: 8 ENUMs | ອ່ານປະຫວັດ orders ແບບແບ່ງໜ້າ | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 ຄ່າ) - ຮູບແບບການຈັດລຽງ | **7 ENUMs:**<br>**ໃນ OrderHistoryData:** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**ໃນ DealHistoryData:** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>ລວມ: 2 ENUMs | ອ່ານປະຫວັດ positions ພ້ອມ P&L | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 ຄ່າ) - ຮູບແບບການຈັດລຽງ | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 ຄ່າ) - ປະເພດ order |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ອ່ານ tick value ແລະ tick size ຂອງ symbols | - | - |

---

## 📚 4. Market Depth / DOM (3 ວິທີ)

### 1/3 methods ໃຊ້ ENUMs (33%)

| method | ຈຳນວນ ENUMs | ຄຳອະທິບາຍ | ENUMs ຂາເຂົ້າ | ENUMs ຂາອອກ |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | Subscribe ຮັບການອັບເດດ DOM | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | Unsubscribe ຈາກ DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>ລວມ: 1 ENUM (4 ຄ່າ) | ອ່ານ snapshot ຂອງ DOM ປັດຈຸບັນ | - | `BookType` (4 ຄ່າ) - ປະເພດ order ໃນ book: BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. ການດຳເນີນການຊື້ຂາຍ (6 methods)

### 6/6 methods ໃຊ້ ENUMs (100%)

| method | ຈຳນວນ ENUMs | ຄຳອະທິບາຍ | ENUMs ຂາເຂົ້າ | ENUMs ຂາອອກ |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>ລວມ: 2 ENUMs (13 ຄ່າ) | ສົ່ງ market ຫຼື pending order | **2 ENUMs:**<br>`TMT5_ENUM_ORDER_TYPE` (9 ຄ່າ) - ປະເພດ order<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 ຄ່າ) - ໄລຍະເວລາຂອງ order | - |
| **order_modify** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (4 ຄ່າ) | ແກ້ໄຂ parameters ຂອງ order ທີ່ມີຢູ່ | `TMT5_ENUM_ORDER_TYPE_TIME` (4 ຄ່າ) - ໄລຍະເວລາຂອງ order | - |
| **order_close** | **[In: 0, Out: 1]**<br>ລວມ: 1 ENUM (3 ຄ່າ) | ປິດ market ຫຼື pending order | - | `MRPC_ORDER_CLOSE_MODE` (3 ຄ່າ): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>ລວມ: 4 ENUMs (23 ຄ່າ) | ກວດສອບ order ກ່ອນສົ່ງ | **4 ENUMs in MrpcMqlTradeRequest:**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 ຄ່າ) - ປະເພດການກະທຳຊື້ຂາຍ<br>`ENUM_ORDER_TYPE_TF` (9 ຄ່າ) - ປະເພດ order<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 ຄ່າ) - ນະໂຍບາຍການຈັບຄູ່ order<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 ຄ່າ) - ໄລຍະເວລາຂອງ order | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (9 ຄ່າ) | ຄຳນວນ margin ທີ່ຕ້ອງໃຊ້ | `ENUM_ORDER_TYPE_TF` (9 ຄ່າ) - ປະເພດ order | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>ລວມ: 1 ENUM (9 ຄ່າ) | ຄຳນວນກຳໄລ/ຂາດທຶນທີ່ອາດເກີດ | `ENUM_ORDER_TYPE_TF` (9 ຄ່າ) - ປະເພດ order | - |

---

## 📡 6. Streaming methods (5 ວິທີ)

### 3/5 methods ໃຊ້ ENUMs (60%)

| method | ຈຳນວນ ENUMs | ຄຳອະທິບາຍ | ENUMs ຂາເຂົ້າ | ENUMs ຂາອອກ |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ຮັບ tick data (ການອັບເດດ Bid/Ask) | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>ລວມ: 11 ENUMs (75 ຄ່າ) | ຮັບ trade events | - | **1 ໂດຍກົງ + 10 ໃນ nested structures:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 ຄ່າ) - OnTradeData.type<br>2-11. **ໃນ nested structures ຂອງ event_data:** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>ລວມ: 1 ENUM (2 ຄ່າ) | ຮັບການອັບເດດ P&L ຂອງ positions | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 ຄ່າ) - ປະເພດ event ໃນ field OnPositionProfitData.type |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>ລວມ: 0 ENUMs | ຮັບການປ່ຽນແປງ tickets | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>ລວມ: 9 ENUMs (107 ຄ່າ) | ຮັບ trade transaction events | - | **11 fields ຂອງ ENUM ຈາກ 9 types ທີ່ຕ່າງກັນ:**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 ຄ່າ) - OnTradeTransactionData.type<br>2-6. **ໃນ MqlTradeTransaction:** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 ຄ່າ), SUB_ENUM_ORDER_TYPE (9 ຄ່າ), SUB_ENUM_ORDER_STATE (10 ຄ່າ), SUB_ENUM_DEAL_TYPE (18 ຄ່າ), SUB_ENUM_ORDER_TYPE_TIME (4 ຄ່າ)<br>7-10. **ໃນ MqlTradeRequest:** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 ຄ່າ), SUB_ENUM_ORDER_TYPE (9 ຄ່າ), SUB_ENUM_ORDER_TYPE_FILLING (4 ຄ່າ), SUB_ENUM_ORDER_TYPE_TIME (4 ຄ່າ)<br>11. **ໃນ MqlTradeResult:** MqlErrorTradeCode (42 ຄ່າ) |

---

## ໝາຍເຫດສຳຄັນ

### ການເຂົ້າເຖິງ ENUM ໃນ Python

Python ເຂົ້າເຖິງ ENUMs ຜ່ານ protobuf modules:

**ຖືກຕ້ອງ:**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# ໃຊ້ ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**ບໍ່ຖືກຕ້ອງ:**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### ກໍລະນີພິເສດ

**1. AccountInfoInteger ແລະ SymbolInfoInteger:**

- ບາງ properties ສົ່ງຄ່າທີ່ **ແທນ ENUMs** ແຕ່ຄ່າທີ່ໄດ້ເປັນ `int64`

- ຄ່າເຫຼົ່ານີ້ເປັນພຽງຕົວເລກ ແລະ **ບໍ່ແມ່ນ typed ENUMs**.

**2. ReturnedCode:**

- Field ReturnedCode ໃນການຊື້ຂາຍ **ບໍ່ແມ່ນ ENUM**

- ມັນເປັນ return code ແບບ uint32 ຂອງການດຳເນີນງານ

---

## ເບິ່ງເພີ່ມເຕີມ

- [MT5Account — Master Overview](../MT5Account/MT5Account.Master.Overview.md) — low-level methods ທັງໝົດແບ່ງຕາມກຸ່ມ (Account, Symbol, Positions & Orders, Market Depth, Trading, Streaming).
- [Return Codes Reference](RETURN_CODES_REFERENCE.md) — trade return codes ທີ່ບໍ່ແມ່ນ enums.
- [Glossary → Enums](GLOSSARY.md) — ວິທີເຂົ້າເຖິງ enums ຈາກ protobuf modules.
