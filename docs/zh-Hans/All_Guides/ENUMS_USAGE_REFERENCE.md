# ENUM 使用参考 — MT5Account（Python）

> MT5Account 所有底层方法中 ENUM 的使用情况一览

---

## ✅ 统计摘要

| 方法组 | 使用 ENUM 的方法 | 方法总数 | 占比 |
|--------------|------------|-------|------------|
| **账户信息** | 4 | 4 | 100% |
| **Symbol 信息** | 7 | 13 | 54% |
| **持仓与订单** | 3 | 6 | 50% |
| **市场深度 / DOM** | 1 | 3 | 33% |
| **交易操作** | 6 | 6 | 100% |
| **Streaming 方法** | 3 | 5 | 60% |
| **总计** | **24** | **37** | **65%** |

---

## 👤 1. 账户信息（4 个方法）

### 4/4 个方法使用 ENUM（100%）

| 方法 | ENUM 数量 | 说明 | 输入 ENUM | 输出 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **account_summary** | **[输入: 0，输出: 1]**<br>合计：1 个 ENUM（3 个值） | 一次调用获取全部账户数据（推荐） | - | `MrpcEnumAccountTradeMode`（3 个值）— 账户类型：DEMO、CONTEST、REAL |
| **account_info_double** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（14 个值） | 获取 double 属性（余额、净值、保证金等） | `AccountInfoDoublePropertyType`（14 个值）：ACCOUNT_BALANCE、ACCOUNT_CREDIT、ACCOUNT_PROFIT、ACCOUNT_EQUITY、ACCOUNT_MARGIN、ACCOUNT_MARGIN_FREE、ACCOUNT_MARGIN_LEVEL、ACCOUNT_MARGIN_SO_CALL、ACCOUNT_MARGIN_SO_SO、ACCOUNT_MARGIN_INITIAL、ACCOUNT_MARGIN_MAINTENANCE、ACCOUNT_ASSETS、ACCOUNT_LIABILITIES、ACCOUNT_COMMISSION_BLOCKED | - |
| **account_info_integer** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（11 个值） | 获取 integer 属性（登录号、杠杆等） | `AccountInfoIntegerPropertyType`（11 个值）：ACCOUNT_LOGIN、ACCOUNT_TRADE_MODE、ACCOUNT_LEVERAGE、ACCOUNT_LIMIT_ORDERS、ACCOUNT_MARGIN_SO_MODE、ACCOUNT_TRADE_ALLOWED、ACCOUNT_TRADE_EXPERT、ACCOUNT_MARGIN_MODE、ACCOUNT_CURRENCY_DIGITS、ACCOUNT_FIFO_CLOSE、ACCOUNT_HEDGE_ALLOWED | - |
| **account_info_string** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（4 个值） | 获取 string 属性（货币、公司等） | `AccountInfoStringPropertyType`（4 个值）：ACCOUNT_NAME、ACCOUNT_SERVER、ACCOUNT_CURRENCY、ACCOUNT_COMPANY | - |

---

## 📊 2. Symbol 信息（13 个方法）

### 7/13 个方法使用 ENUM（54%）

| 方法 | ENUM 数量 | 说明 | 输入 ENUM | 输出 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **symbols_total** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 统计全部 symbol 或已选 symbol 的数量 | - | - |
| **symbol_exist** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 检查 symbol 是否存在 | - | - |
| **symbol_name** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 按索引获取 symbol 名称 | - | - |
| **symbol_select** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 在 Market Watch 中添加或移除 symbol | - | - |
| **symbol_is_synchronized** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 检查与服务器的同步状态 | - | - |
| **symbol_info_double** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（60 个值） | 获取 double 属性（Bid、Ask、Point 等） | `SymbolInfoDoubleProperty`（60 个值）— 属性选择器 | - |
| **symbol_info_integer** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（37 个值） | 获取 integer 属性（Digits、Spread 等） | `SymbolInfoIntegerProperty`（37 个值）— 属性选择器 | - |
| **symbol_info_string** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（15 个值） | 获取 string 属性（Description 等） | `SymbolInfoStringProperty`（15 个值）— 属性选择器 | - |
| **symbol_info_margin_rate** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（9 个值） | 获取各订单类型的保证金要求 | `ENUM_ORDER_TYPE`（9 个值）— 订单类型 | - |
| **symbol_info_tick** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 获取最新 tick 数据及时间戳 | - | - |
| **symbol_info_session_quote** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（7 个值） | 获取报价时段的时间 | `BMT5_ENUM_DAY_OF_WEEK`（7 个值）— 星期 | - |
| **symbol_info_session_trade** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（7 个值） | 获取交易时段的时间 | `BMT5_ENUM_DAY_OF_WEEK`（7 个值）— 星期 | - |
| **symbol_params_many** | **[输入: 1，输出: 13]**<br>合计：14 个 ENUM | 获取多个 symbol 的详细参数 | `AH_SYMBOL_PARAMS_MANY_SORT_TYPE`（4 个值）— 排序模式 | **SymbolParameters 中的 13 个 ENUM：** BMT5_ENUM_SYMBOL_SECTOR、BMT5_ENUM_SYMBOL_INDUSTRY、BMT5_ENUM_SYMBOL_CHART_MODE、BMT5_ENUM_SYMBOL_CALC_MODE、BMT5_ENUM_SYMBOL_TRADE_MODE、BMT5_ENUM_SYMBOL_TRADE_EXECUTION、BMT5_ENUM_SYMBOL_SWAP_MODE、BMT5_ENUM_DAY_OF_WEEK、BMT5_ENUM_ORDER_TYPE_FILLING、BMT5_ENUM_ORDER_TYPE、BMT5_ENUM_SYMBOL_ORDER_GTC_MODE、BMT5_ENUM_SYMBOL_OPTION_MODE、BMT5_ENUM_SYMBOL_OPTION_RIGHT |

---

## 📋 3. 持仓与订单信息（6 个方法）

### 3/6 个方法使用 ENUM（50%）

| 方法 | ENUM 数量 | 说明 | 输入 ENUM | 输出 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **positions_total** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 统计当前持仓数量 | - | - |
| **opened_orders** | **[输入: 1，输出: 6]**<br>合计：7 个 ENUM | 获取所有未平仓订单和持仓 | `BMT5_ENUM_OPENED_ORDER_SORT_TYPE`（4 个值）— 排序模式 | **6 个 ENUM：**<br>**PositionInfo 中：** BMT5_ENUM_POSITION_TYPE、BMT5_ENUM_POSITION_REASON<br>**OpenedOrderInfo 中：** BMT5_ENUM_ORDER_TYPE、BMT5_ENUM_ORDER_STATE、BMT5_ENUM_ORDER_TYPE_FILLING、BMT5_ENUM_ORDER_TYPE_TIME |
| **opened_orders_tickets** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 只获取 ticket 编号（轻量调用） | - | - |
| **order_history** | **[输入: 1，输出: 7]**<br>合计：8 个 ENUM | 分页获取历史订单 | `BMT5_ENUM_ORDER_HISTORY_SORT_TYPE`（6 个值）— 排序模式 | **7 个 ENUM：**<br>**OrderHistoryData 中：** BMT5_ENUM_ORDER_STATE、BMT5_ENUM_ORDER_TYPE、BMT5_ENUM_ORDER_TYPE_FILLING、BMT5_ENUM_ORDER_TYPE_TIME<br>**DealHistoryData 中：** BMT5_ENUM_DEAL_ENTRY_TYPE、BMT5_ENUM_DEAL_TYPE、BMT5_ENUM_DEAL_REASON |
| **positions_history** | **[输入: 1，输出: 1]**<br>合计：2 个 ENUM | 获取带有盈亏信息的历史持仓 | `AH_ENUM_POSITIONS_HISTORY_SORT_TYPE`（4 个值）— 排序模式 | `AH_ENUM_POSITIONS_HISTORY_ORDER_TYPE`（9 个值）— 订单类型 |
| **tick_value_with_size** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 获取 symbol 的 tick value 和 tick size | - | - |

---

## 📚 4. 市场深度 / DOM（3 个方法）

### 1/3 个方法使用 ENUM（33%）

| 方法 | ENUM 数量 | 说明 | 输入 ENUM | 输出 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **market_book_add** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 订阅 Depth of Market 更新 | - | - |
| **market_book_release** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | 取消 DOM 订阅 | - | - |
| **market_book_get** | **[输入: 0，输出: 1]**<br>合计：1 个 ENUM（4 个值） | 获取当前市场深度快照 | - | `BookType`（4 个值）— 订单簿中的订单类型：BOOK_TYPE_SELL、BOOK_TYPE_BUY、BOOK_TYPE_SELL_MARKET、BOOK_TYPE_BUY_MARKET |

---

## 💰 5. 交易操作（6 个方法）

### 6/6 个方法使用 ENUM（100%）

| 方法 | ENUM 数量 | 说明 | 输入 ENUM | 输出 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **order_send** | **[输入: 2，输出: 0]**<br>合计：2 个 ENUM（13 个值） | 发送市价单或挂单 | **2 个 ENUM：**<br>`TMT5_ENUM_ORDER_TYPE`（9 个值）— 订单类型<br>`TMT5_ENUM_ORDER_TYPE_TIME`（4 个值）— 订单有效期 | - |
| **order_modify** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（4 个值） | 修改现有订单的参数 | `TMT5_ENUM_ORDER_TYPE_TIME`（4 个值）— 订单有效期 | - |
| **order_close** | **[输入: 0，输出: 1]**<br>合计：1 个 ENUM（3 个值） | 平仓或移除挂单 | - | `MRPC_ORDER_CLOSE_MODE`（3 个值）：MRPC_MARKET_ORDER_CLOSE、MRPC_MARKET_ORDER_PARTIAL_CLOSE、MRPC_PENDING_ORDER_REMOVE |
| **order_check** | **[输入: 4，输出: 0]**<br>合计：4 个 ENUM（23 个值） | 发送前检查订单 | **MrpcMqlTradeRequest 中的 4 个 ENUM：**<br>`MRPC_ENUM_TRADE_REQUEST_ACTIONS`（6 个值）— 交易操作类型<br>`ENUM_ORDER_TYPE_TF`（9 个值）— 订单类型<br>`MRPC_ENUM_ORDER_TYPE_FILLING`（4 个值）— 订单成交方式<br>`MRPC_ENUM_ORDER_TYPE_TIME`（4 个值）— 订单有效期 | - |
| **order_calc_margin** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（9 个值） | 计算所需保证金 | `ENUM_ORDER_TYPE_TF`（9 个值）— 订单类型 | - |
| **order_calc_profit** | **[输入: 1，输出: 0]**<br>合计：1 个 ENUM（9 个值） | 计算预期盈亏 | `ENUM_ORDER_TYPE_TF`（9 个值）— 订单类型 | - |

---

## 📡 6. Streaming 方法（5 个方法）

### 3/5 个方法使用 ENUM（60%）

| 方法 | ENUM 数量 | 说明 | 输入 ENUM | 输出 ENUM |
|--------|-------------|-------------|-------------|--------------|
| **on_symbol_tick** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | streaming 传输 tick 数据（Bid / Ask 更新） | - | - |
| **on_trade** | **[输入: 0，输出: 1]**<br>合计：11 个 ENUM（75 个值） | streaming 传输交易事件 | - | **1 个直接 ENUM + 10 个嵌套结构中的 ENUM：**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE`（2 个值）— `OnTradeData.type`<br>2–11. **`event_data` 嵌套结构中：** SUB_ENUM_POSITION_TYPE（2）、SUB_ENUM_POSITION_REASON（4）、SUB_ENUM_ORDER_TYPE（9）、SUB_ENUM_ORDER_STATE（10）、SUB_ENUM_DEAL_TYPE（18）、SUB_ENUM_ORDER_TYPE_TIME（4）、SUB_ENUM_ORDER_TYPE_FILLING（4）、SUB_ENUM_ORDER_REASON（7）、SUB_ENUM_DEAL_ENTRY（4）、SUB_ENUM_DEAL_REASON（11） |
| **on_position_profit** | **[输入: 0，输出: 1]**<br>合计：1 个 ENUM（2 个值） | streaming 传输持仓盈亏更新 | - | `MT5_SUB_ENUM_EVENT_GROUP_TYPE`（2 个值）— `OnPositionProfitData.type` 字段中的事件类型 |
| **on_positions_and_pending_orders_tickets** | **[输入: 0，输出: 0]**<br>合计：0 个 ENUM | streaming 传输 ticket 变更 | - | - |
| **on_trade_transaction** | **[输入: 0，输出: 9]**<br>合计：9 个 ENUM（107 个值） | streaming 传输交易事务事件 | - | **9 种类型中的 11 个 ENUM 字段：**<br>1. `MT5_SUB_ENUM_EVENT_GROUP_TYPE`（2 个值）— `OnTradeTransactionData.type`<br>2–6. **`MqlTradeTransaction` 中：** SUB_ENUM_TRADE_TRANSACTION_TYPE（11 个值）、SUB_ENUM_ORDER_TYPE（9 个值）、SUB_ENUM_ORDER_STATE（10 个值）、SUB_ENUM_DEAL_TYPE（18 个值）、SUB_ENUM_ORDER_TYPE_TIME（4 个值）<br>7–10. **`MqlTradeRequest` 中：** SUB_ENUM_TRADE_REQUEST_ACTIONS（7 个值）、SUB_ENUM_ORDER_TYPE（9 个值）、SUB_ENUM_ORDER_TYPE_FILLING（4 个值）、SUB_ENUM_ORDER_TYPE_TIME（4 个值）<br>11. **`MqlTradeResult` 中：** MqlErrorTradeCode（42 个值） |

---

## 重要说明

### 在 Python 中访问 ENUM

Python 通过 protobuf 模块访问 ENUM：

**正确写法：**
```python
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

# 使用 ENUM
property_id = account_info_pb2.AccountInfoDoublePropertyType.ACCOUNT_BALANCE
```

**错误写法：**
```python
ACCOUNT_BALANCE  # NameError: name 'ACCOUNT_BALANCE' is not defined
```

### 特殊情况

**1. AccountInfoInteger 和 SymbolInfoInteger：**

- 某些属性返回的值**代表 ENUM**，但实际类型为 `int64`。

- 它们**不是带类型的 ENUM**，只是数字！

**2. ReturnedCode：**

- 交易操作中的 `ReturnedCode` 字段**不是 ENUM**。

- 它是普通的 `uint32` 操作返回码。

---

## 另请参阅

- [MT5Account — 总览](../MT5Account/MT5Account.Master.Overview.md) — 所有底层方法及其分组（账户、Symbol、持仓与订单、市场深度、交易、Streaming）。
- [返回码参考](RETURN_CODES_REFERENCE.md) — 交易返回码说明（这些返回码不是 ENUM）。
- [术语表 → Enums](GLOSSARY.md) — 如何通过 protobuf 模块访问 enums。
