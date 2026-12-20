# ENUMs 使用參考 - MT5Account (Python)

> 所有 MT5Account 底層方法的 ENUM 存在對照表

---

## ✅ 統計摘要

| 方法群組 | 含 ENUMs | 總計 | 百分比 |
|--------------|------------|-------|------------|
| **帳戶資訊** | 4 | 4 | 100% |
| **商品資訊** | 7 | 13 | 54% |
| **部位與訂單** | 3 | 6 | 50% |
| **市場深度/DOM** | 1 | 3 | 33% |
| **交易操作** | 6 | 6 | 100% |
| **串流方法** | 3 | 5 | 60% |
| **總計** | **24** | **37** | **65%** |

---

## 👤 1. 帳戶資訊（4 個方法）

### 4/4 個方法使用 ENUMs（100%）

| 方法 | ENUMs 數量 | 說明 | 輸入 ENUMs | 輸出 ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (3 values) | 一次呼叫取得所有帳戶資料（推薦） | - | `MrpcEnumAccountTradeMode` (3 values) - 帳戶類型：DEMO、CONTEST、REAL |
| **account_info_double** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (14 values) | 取得 double 屬性（餘額、Equity、保證金等） | `AccountInfoDoublePropertyType` (14 values): ACCOUNT_BALANCE, ACCOUNT_CREDIT, ACCOUNT_PROFIT, ACCOUNT_EQUITY, ACCOUNT_MARGIN, ACCOUNT_MARGIN_FREE, ACCOUNT_MARGIN_LEVEL, ACCOUNT_MARGIN_SO_CALL, ACCOUNT_MARGIN_SO_SO, ACCOUNT_MARGIN_INITIAL, ACCOUNT_MARGIN_MAINTENANCE, ACCOUNT_ASSETS, ACCOUNT_LIABILITIES, ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (11 values) | 取得 integer 屬性（Login、槓桿等） | `AccountInfoIntegerPropertyType` (11 values): ACCOUNT_LOGIN, ACCOUNT_TRADE_MODE, ACCOUNT_LEVERAGE, ACCOUNT_LIMIT_ORDERS, ACCOUNT_MARGIN_SO_MODE, ACCOUNT_TRADE_ALLOWED, ACCOUNT_TRADE_EXPERT, ACCOUNT_MARGIN_MODE, ACCOUNT_CURRENCY_DIGITS, ACCOUNT_FIFO_CLOSE, ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (4 values) | 取得 string 屬性（貨幣、公司等） | `AccountInfoStringPropertyType` (4 values): ACCOUNT_NAME, ACCOUNT_SERVER, ACCOUNT_CURRENCY, ACCOUNT_COMPANY | - |

---

## 📊 2. 商品資訊（13 個方法）

### 7/13 個方法使用 ENUMs（54%）

| 方法 | ENUMs 數量 | 說明 | 輸入 ENUMs | 輸出 ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 計算全部/已選取的商品數量 | - | - |
| **symbol_exist** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 檢查商品是否存在 | - | - |
| **symbol_name** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 依索引取得商品名稱 | - | - |
| **symbol_select** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 從 Market Watch 新增/移除商品 | - | - |
| **symbol_is_synchronized** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 檢查與伺服器的同步狀態 | - | - |
| **symbol_info_double** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (60 values) | 取得 double 屬性（Bid、Ask、Point 等） | `SymbolInfoDoubleProperty` (60 values) - 屬性選擇器 | - |
| **symbol_info_integer** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (37 values) | 取得 integer 屬性（Digits、Spread 等） | `SymbolInfoIntegerProperty` (37 values) - 屬性選擇器 | - |
| **symbol_info_string** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (15 values) | 取得 string 屬性（Description 等） | `SymbolInfoStringProperty` (15 values) - 屬性選擇器 | - |
| **symbol_info_margin_rate** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 values) | 取得各訂單類型的保證金需求 | `ENUM_ORDER_TYPE` (9 values) - 訂單類型 | - |
| **symbol_info_tick** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 取得帶時間戳記的最新 tick 資料 | - | - |
| **symbol_info_session_quote** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (7 values) | 取得報價時段時間 | `BMT5_ENUM_DAY_OF_WEEK` (7 values) - 星期幾 | - |
| **symbol_info_session_trade** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (7 values) | 取得交易時段時間 | `BMT5_ENUM_DAY_OF_WEEK` (7 values) - 星期幾 | - |
| **symbol_params_many** | **[In: 1, Out: 13]**<br>Total: 14 ENUMs | 取得多個商品的詳細參數 | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE` (4 values) - 排序模式 | **SymbolParameters 中的 13 個 ENUMs：** BMT5_ENUM_SYMBOL_SECTOR, BMT5_ENUM_SYMBOL_INDUSTRY, BMT5_ENUM_SYMBOL_CHART_MODE, BMT5_ENUM_SYMBOL_CALC_MODE, BMT5_ENUM_SYMBOL_TRADE_MODE, BMT5_ENUM_SYMBOL_TRADE_EXECUTION, BMT5_ENUM_SYMBOL_SWAP_MODE, BMT5_ENUM_DAY_OF_WEEK, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_SYMBOL_ORDER_GTC_MODE, BMT5_ENUM_SYMBOL_OPTION_MODE, BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. 部位與訂單資訊（6 個方法）

### 3/6 個方法使用 ENUMs（50%）

| 方法 | ENUMs 數量 | 說明 | 輸入 ENUMs | 輸出 ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 計算開倉部位數量 | - | - |
| **opened_orders** | **[In: 1, Out: 6]**<br>Total: 7 ENUMs | 取得所有已開啟的訂單與部位 | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE` (4 values) - 排序模式 | **6 個 ENUMs：**<br>**在 PositionInfo 中：** BMT5_ENUM_POSITION_TYPE, BMT5_ENUM_POSITION_REASON<br>**在 OpenedOrderInfo 中：** BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 只取得 ticket 編號（輕量） | - | - |
| **order_history** | **[In: 1, Out: 7]**<br>Total: 8 ENUMs | 以分頁方式取得歷史訂單 | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE` (6 values) - 排序模式 | **7 個 ENUMs：**<br>**在 OrderHistoryData 中：** BMT5_ENUM_ORDER_STATE, BMT5_ENUM_ORDER_TYPE, BMT5_ENUM_ORDER_TYPE_FILLING, BMT5_ENUM_ORDER_TYPE_TIME<br>**在 DealHistoryData 中：** BMT5_ENUM_DEAL_ENTRY_TYPE, BMT5_ENUM_DEAL_TYPE, BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[In: 1, Out: 1]**<br>Total: 2 ENUMs | 取得含 P&L 的歷史部位 | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE` (4 values) - 排序模式 | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE` (9 values) - 訂單類型 |
| **tick_value_with_size** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 取得商品的 tick 值與大小 | - | - |

---

## 📚 4. 市場深度 / DOM（3 個方法）

### 1/3 個方法使用 ENUMs（33%）

| 方法 | ENUMs 數量 | 說明 | 輸入 ENUMs | 輸出 ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 訂閱市場深度（Depth of Market）更新 | - | - |
| **market_book_release** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 取消訂閱 DOM | - | - |
| **market_book_get** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (4 values) | 取得目前的市場深度快照 | - | `BookType` (4 values) - 委託簿中的訂單類型：BOOK_TYPE_SELL, BOOK_TYPE_BUY, BOOK_TYPE_SELL_MARKET, BOOK_TYPE_BUY_MARKET |

---

## 💰 5. 交易操作（6 個方法）

### 6/6 個方法使用 ENUMs（100%）

| 方法 | ENUMs 數量 | 說明 | 輸入 ENUMs | 輸出 ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[In: 2, Out: 0]**<br>Total: 2 ENUMs (13 values) | 送出市價單或掛單 | **2 個 ENUMs：**<br>`TMT5_ENUM_ORDER_TYPE` (9 values) - 訂單類型<br>`TMT5_ENUM_ORDER_TYPE_TIME` (4 values) - 訂單存續時間 | - |
| **order_modify** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (4 values) | 修改既有訂單的參數 | `TMT5_ENUM_ORDER_TYPE_TIME` (4 values) - 訂單存續時間 | - |
| **order_close** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (3 values) | 平倉市價單或移除掛單 | - | `MRPC_ORDER_CLOSE_MODE` (3 values): MRPC_MARKET_ORDER_CLOSE, MRPC_MARKET_ORDER_PARTIAL_CLOSE, MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[In: 4, Out: 0]**<br>Total: 4 ENUMs (23 values) | 送出前驗證訂單 | **MrpcMqlTradeRequest 中的 4 個 ENUMs：**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS` (6 values) - 交易動作類型<br>`ENUM_ORDER_TYPE_TF` (9 values) - 訂單類型<br>`MRPC_ENUM_ORDER_TYPE_FILLING` (4 values) - 訂單成交政策<br>`MRPC_ENUM_ORDER_TYPE_TIME` (4 values) - 訂單存續時間 | - |
| **order_calc_margin** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 values) | 計算所需保證金 | `ENUM_ORDER_TYPE_TF` (9 values) - 訂單類型 | - |
| **order_calc_profit** | **[In: 1, Out: 0]**<br>Total: 1 ENUM (9 values) | 計算潛在的獲利/虧損 | `ENUM_ORDER_TYPE_TF` (9 values) - 訂單類型 | - |

---

## 📡 6. 串流方法（5 個方法）

### 3/5 個方法使用 ENUMs（60%）

| 方法 | ENUMs 數量 | 說明 | 輸入 ENUMs | 輸出 ENUMs |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 串流 tick 資料（Bid/Ask 更新） | - | - |
| **on_trade** | **[In: 0, Out: 1]**<br>Total: 11 ENUMs (75 values) | 串流交易事件 | - | **1 個直接 + 10 個在巢狀結構中：**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 values) - OnTradeData.type<br>2-11. **在 event_data 巢狀結構中：** SUB_ENUM_POSITION_TYPE (2), SUB_ENUM_POSITION_REASON (4), SUB_ENUM_ORDER_TYPE (9), SUB_ENUM_ORDER_STATE (10), SUB_ENUM_DEAL_TYPE (18), SUB_ENUM_ORDER_TYPE_TIME (4), SUB_ENUM_ORDER_TYPE_FILLING (4), SUB_ENUM_ORDER_REASON (7), SUB_ENUM_DEAL_ENTRY (4), SUB_ENUM_DEAL_REASON (11) |
| **on_position_profit** | **[In: 0, Out: 1]**<br>Total: 1 ENUM (2 values) | 串流部位 P&L 更新 | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 values) - OnPositionProfitData.type 欄位中的事件類型 |
| **on_positions_and_pending_orders_tickets** | **[In: 0, Out: 0]**<br>Total: 0 ENUMs | 串流 ticket 變動 | - | - |
| **on_trade_transaction** | **[In: 0, Out: 9]**<br>Total: 9 ENUMs (107 values) | 串流交易事務事件 | - | **來自 9 個唯一型別的 11 個 ENUM 欄位：**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE` (2 values) - OnTradeTransactionData.type<br>2-6. **在 MqlTradeTransaction 中：** SUB_ENUM_TRADE_TRANSACTION_TYPE (11 values), SUB_ENUM_ORDER_TYPE (9 values), SUB_ENUM_ORDER_STATE (10 values), SUB_ENUM_DEAL_TYPE (18 values), SUB_ENUM_ORDER_TYPE_TIME (4 values)<br>7-10. **在 MqlTradeRequest 中：** SUB_ENUM_TRADE_REQUEST_ACTIONS (7 values), SUB_ENUM_ORDER_TYPE (9 values), SUB_ENUM_ORDER_TYPE_FILLING (4 values), SUB_ENUM_ORDER_TYPE_TIME (4 values)<br>11. **在 MqlTradeResult 中：** MqlErrorTradeCode (42 values) |

---

## 重要備註

### Python ENUM 存取

Python 透過 protobuf 模組存取 ENUMs：

**正確：**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# 使用 ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**錯誤：**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### 特殊情況

**1. AccountInfoInteger 與 SymbolInfoInteger：**

- 某些屬性回傳的值**代表 ENUMs**，但以 `int64` 回傳

- 這些**並非具型別的 ENUMs**，只是數字！

**2. ReturnedCode：**

- 交易操作中的 ReturnedCode 欄位**不是 ENUM**

- 它是單純的 uint32 操作回傳碼

---

## 另請參閱

- [MT5Account — 主總覽](../MT5Account/MT5Account.Master.Overview.md) — 所有底層方法，依群組分類（Account、Symbol、Positions & Orders、Market Depth、Trading、Streaming）。
- [回傳碼參考](RETURN_CODES_REFERENCE.md) — 交易回傳碼（非 enums）。
- [詞彙表 → Enums](GLOSSARY.md) — enums 如何從 protobuf 模組存取。
