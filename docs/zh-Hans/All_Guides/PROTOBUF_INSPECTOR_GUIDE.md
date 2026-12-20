# Protobuf Inspector — 交互式类型浏览工具

> **交互式开发工具，用于浏览 MT5 gRPC API 中的 protobuf 类型、字段、enums 和数据结构。**

---

## 🏛️ 工具功能

Protobuf Inspector 是一个**交互式命令行工具**，帮助你了解 MT5 gRPC API 的结构：

- 交互式搜索类型、字段和 enums
- 实时查看 protobuf 消息结构
- 按字段查找类型 — 找出哪些类型包含指定字段
- 按字段类型查找 — 查找 double、string、enum 等类型的字段
- 浏览 enum 值 — 查看所有可用值
- 跟踪 enum 的使用位置 — 查找特定 enum 在哪些地方使用
- 使用筛选条件浏览类型 — 按类别列出类型
- 导出 JSON — 将类型结构导出为文档
- 统计分析 — 查看字段类型、enum 数量和综合指标

!!! note "本指南中的数字是当前快照"
    以下统计数量和示例输出取自当前 `MetaRpcMT5` protobuf 包。随着 API 演进，数量**可能增加**，因此你运行时看到的总数可能不同 — 请运行 `stats` 和相应命令查看当前数据。命令和使用流程保持不变。

---

## 🏁 开始使用

### 运行 Inspector

```bash
cd examples
python main.py inspect
```

随后会显示交互式提示符：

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

## 🧰 可用命令

| 命令 | 说明 | 示例 |
|---------|-------------|---------|
| `list` 或 `ls` | 显示所有可用的 protobuf 类型 | `list` |
| `list --request` | 只显示 Request 类型 | `list --request` |
| `list --reply` | 只显示 Reply 类型 | `list --reply` |
| `list --data` | 只显示 Data 类型 | `list --data` |
| `list --info` | 只显示 Info 类型 | `list --info` |
| `<TypeName>` | 查看指定类型的结构 | `PositionInfo` |
| `search <text>` 或 `find <text>` | 搜索名称中包含指定文本的类型 | `search Order` |
| `field <name>` | 查找包含指定字段的所有类型 | `field ticket` |
| `findtype <type>` | 查找指定类型的所有字段 | `findtype double` |
| `enum <name>` | 显示所有 enum 值 | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | 查找 enum 的使用位置 | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | 将类型结构导出为 JSON | `export PositionInfo` |
| `stats` | 显示详细统计信息 | `stats` |
| `help` 或 `?` | 显示帮助信息 | `help` |
| `exit` 或 `quit` | 退出 Inspector | `exit` |

---

## 实用示例

### 示例 1：查看 PositionInfo 包含哪些字段

**命令：**
```
> PositionInfo
```

**输出：**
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

### 示例 2：查找哪些类型含有 `ticket` 字段

**命令：**
```
> field ticket
```

**输出：**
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

### 示例 3：查看 ORDER_TYPE 的所有 enum 值

**命令：**
```
> enum ENUM_ORDER_TYPE_TF
```

**输出：**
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

### 示例 3a：查看 streaming 事件中的 ORDER_TYPE enum

**命令：**
```
> enum SUB_ENUM_ORDER_TYPE
```

**输出：**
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

**注意：** streaming 事件（`on_trade`、`on_trade_transaction` 等）使用 `SUB_ENUM_*` enums；交易方法（`order_send`、`order_modify` 等）使用 `ENUM_*_TF` enums。

---

### 示例 4：查找所有与 `Position` 相关的类型

**命令：**
```
> search Position
```

**输出：**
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

### 示例 5：显示所有可用类型

**命令：**
```
> list
```

**输出：**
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

### 示例 6：查找所有 double 字段

**命令：**
```
> findtype double
```

**输出：**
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

### 示例 7：查找 enum 的使用位置

**命令：**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**输出：**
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

### 示例 8：将类型导出为 JSON

**命令：**
```
> export PositionInfo
```

**输出：**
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

### 示例 9：查看统计信息

**命令：**
```
> stats
```

**输出：**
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

### 示例 10：只列出 Request 类型

**命令：**
```
> list --request
```

**输出：**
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

## 📦 常见使用场景

### 场景 1：“找不到字段”错误

**问题：** 代码读取 `position.balance`，但无法正常工作。

**解决方法：**
```
> field balance
```

**结果：** 显示哪些类型实际包含 balance 字段：
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**修正方法：** Balance 属于账户，不属于持仓 — 请读取 `AccountSummaryData.account_balance`（通过 `MT5Service.get_account_summary()` 或 `MT5Sugar.balance`）。

---

### 场景 2：“X 有哪些字段？”

**问题：** 不清楚 `PositionInfo` 包含哪些数据。

**解决方法：**
```
> PositionInfo
```

**结果：** 显示全部 20 个字段（ticket、type、symbol、profit 等）。

---

### 场景 3：“哪些 enum 值有效？”

**问题：** 不清楚 `order_type` 应该使用什么值。

**解决方法：**
```
> enum ENUM_ORDER_TYPE_TF
```

**结果：** 显示所有可用值：
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### 场景 4：“需要查找所有与持仓相关的类型”

**问题：** 正在了解 API，想查看所有持仓相关结构。

**解决方法：**
```
> search Position
```

**结果：** 显示名称中包含 “Position” 的 16 个类型。

---

### 场景 5：“想浏览有哪些内容”

**问题：** 刚接触 API，想先了解可用内容。

**解决方法：**
```
> list
```

**结果：** 按类别分组显示所有可用类型。

---

### 场景 6：“需要查找所有价格字段”

**问题：** 想找出 API 中所有与价格相关的字段。

**解决方法：**
```
> findtype double
```

**结果：** 按类型分组显示所有 double 字段（价格、交易量、盈亏等）。

---

### 场景 7：“这个 enum 在哪里使用？”

**问题：** 已知某个 enum，想知道哪些类型使用了它。

**解决方法：**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**结果：** 显示使用该 enum 的所有类型和字段。

---

### 场景 8：“生成文档”

**问题：** 需要为团队或外部工具记录类型结构。

**解决方法：**
```
> export PositionInfo
```

**结果：** 导出完整 JSON 结构，包含字段编号、类型和 enum 值。

---

## ℹ️ 统计信息

运行 Inspector 时，它会统计当前 protobuf 包的完整情况：

- **消息类型总数：** 216（MT5 gRPC protobuf 消息类型）
- **Enum 总数：** 60（共 644 个 enum 值）
- **字段总数：** 945（分布在所有类型中）
- **字段类型：** 167 种不同的 protobuf 类型
- **覆盖范围：** 扫描到的 MT5 gRPC 模块覆盖率为 100%

---

## 常用的重要 Enums

| Enum 名称 | 说明 | 常见值 |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | 订单类型（交易函数） | BUY、SELL、BUY_LIMIT、SELL_LIMIT、BUY_STOP、SELL_STOP（9 个值） |
| `TMT5_ENUM_ORDER_TYPE` | 订单类型（order_send） | TMT5_ORDER_TYPE_BUY、…_SELL、…_BUY_LIMIT 等（9 个值） |
| `SUB_ENUM_ORDER_TYPE` | 订单类型（streaming 事件） | SUB_ORDER_TYPE_BUY、SUB_ORDER_TYPE_SELL 等（9 个值） |
| `BMT5_ENUM_POSITION_TYPE` | 持仓方向 | BMT5_POSITION_TYPE_BUY、…_SELL（2 个值） |
| `BMT5_ENUM_ORDER_STATE` | 订单状态 | STARTED、PLACED、CANCELED、PARTIAL、FILLED、REJECTED（10 个值） |
| `SUB_ENUM_DEAL_TYPE` | 成交类型（streaming） | SUB_DEAL_TYPE_BUY、SUB_DEAL_TYPE_SELL 等（18 个值） |
| `BMT5_ENUM_DEAL_REASON` | 成交原因 | Client、Expert、SL、TP、Mobile（11 个值） |
| `BMT5_ENUM_POSITION_REASON` | 开立持仓的原因 | Client、Mobile、Web、Expert、SL、TP、SO（7 个值） |
| `SymbolInfoDoubleProperty` | Symbol 价格属性 | BID、ASK、POINT、SWAP_LONG、SWAP_SHORT（60 个值） |
| `SymbolInfoIntegerProperty` | Symbol integer 属性 | DIGITS、SPREAD、TRADE_MODE 等（37 个值） |
| `AccountInfoDoublePropertyType` | Account double 属性 | BALANCE、EQUITY、MARGIN 等（14 个值） |

**注意：** Enum 名称的前缀表示其使用场景：

- `TMT5_*` / `ENUM_*_TF` — 交易函数使用的 enums（order_send、order_calc_*）
- `BMT5_*` — MT5 基础 enums（持仓、订单、历史数据和原因）
- `SUB_*` — 订阅 / streaming enums（实时事件）

---

## 功能一览

| 功能 | 说明 |
|---------|-------------|
| **不区分大小写的搜索** | `search Order` 与 `search order` 等效 |
| **字段部分匹配** | `field profit` 可同时找到 `profit` 和 `take_profit` |
| **类型分类** | 显示 `[Request]`、`[Reply]`、`[Data]`、`[Info]` 标签 |
| **按类别筛选** | `list --request`、`list --reply` 等 |
| **按字段类型搜索** | `findtype double` 查找所有 double 字段 |
| **跟踪 enum 的使用位置** | `whereenum <name>` 显示 enum 的使用位置 |
| **导出 JSON** | `export <TypeName>` 输出结构化 JSON |
| **详细统计** | `stats` 显示综合指标 |
| **数组标记** | repeated / 数组字段会带有 `[]` 后缀 |
| **Protobuf 字段编号** | 显示每个字段的 `#N` 编号 |
| **智能错误消息** | 找不到类型时建议其他可能的类型 |

---

## 交互会话示例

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

## 实现细节

Protobuf Inspector 使用 Python reflection 执行以下操作：

1. 启动时注册所有 protobuf 类型。
2. 在内存中建立索引：
   - 字段名称 → 类型
   - 字段类型 → 字段
   - Enum 名称 → 使用位置
3. 提供即时搜索和查找。
4. 清晰地格式化结构化输出。
5. 导出包含完整元数据的 JSON。

**源文件：** `examples/0_common/16_protobuf_inspector.py`

**扫描的模块：**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2`（streaming 事件、SUB_ENUM_* enums）
- `mt5_term_api_connection_pb2`（连接管理）

---

## 技术说明

- **无需连接 MT5** — 这是完全离线的工具，只检查类型定义
- **覆盖完整** — 包含扫描到的 MT5 gRPC 模块中的所有类型和 enums
- **即时搜索** — 使用内存索引快速查找
- **仅用于开发** — 不适合生产环境
- **Python reflection** — 使用 protobuf `DESCRIPTOR` API 进行检查
- **JSON 导出** — 可供外部文档工具使用

---

## 什么时候使用此工具

**适合使用 Inspector 的场景：**

- 学习 MT5 gRPC API 的结构
- 调试“找不到字段”错误
- 浏览可用的 protobuf 类型
- 查询 enum 值
- 查找 API 调用所需的 Request / Response 类型
- 编写代码前了解消息结构
- 查找指定类型的全部字段（例如所有 double 字段）
- 跟踪 enum 在整个 API 中的使用位置
- 为类型生成文档
- 分析 API 统计信息

**不适用于：**

- 检查运行时数据（请使用 debugger）
- 生产代码（这是开发工具）
- 测试 API 连通性（请使用 demo 连接）

---

## 使用技巧

1. **先搜索** — 如果知道大致范围，先使用 `search <keyword>`。
2. **使用字段搜索** — 知道字段名但不知道它属于哪个类型时，使用 `field <name>`。
3. **尽早查看 enums** — 了解 enum 值可以减少后续调试时间。
4. **善用 list** — 遇到困难时，使用 `list` 浏览可用类型。
5. **命令不区分大小写** — 输入小写更快。
6. **使用筛选条件** — `list --request` 只显示需要的内容。
7. **按类型查字段** — 使用 `findtype double` 查看所有价格 / 交易量字段。
8. **跟踪 enum 的使用位置** — `whereenum` 会显示类型间的关系。
9. **导出供文档使用** — 使用 `export` 为团队文档生成 JSON。
10. **查看统计信息** — 使用 `stats` 了解 API 结构概况。

---

## 快速上手流程

**浏览 API 的入门流程：**

```bash
# 1. 启动 Inspector
cd examples
python main.py inspect

# 2. 浏览可用内容
> list

# 3. 搜索所需内容
> search Position

# 4. 查看类型结构
> PositionInfo

# 5. 查看 enum 值
> enum ENUM_ORDER_TYPE_TF

# 6. 查找相关类型
> field ticket

# 7. 按类型查找字段
> findtype double

# 8. 查找 enum 的使用位置
> whereenum ENUM_ORDER_TYPE_TF

# 9. 查看详细统计
> stats

# 10. 导出为 JSON
> export PositionInfo
```

---

## 浏览学习示例

**目标：**“我想平掉一个持仓，需要什么？”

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

# 现在你知道了：
# - 使用 OrderCloseRequest 平仓（ticket、可选的部分平仓交易量、slippage）
# - 返回 OrderCloseReply — 检查 returned_code == 10009，以确认成功
#   （参阅 RETURN_CODES_REFERENCE.md）
# - 实际使用时，MT5Sugar.close_position(ticket) 已为你封装好这些操作
```

---

## 故障排查

**问：找不到类型**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**答：** 使用部分名称进行搜索，以查找类似类型。

---

**问：有多个类型匹配**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**答：** 选择你需要的具体类型（例如，实时挂单 / 未平仓订单可使用 `OpenedOrderInfo`）。

---

**问：`OpenedOrderInfo` 和 `OrderSendRequest` 有什么区别？**

**答：** 使用 Inspector 查看：

- `OpenedOrderInfo` — 已有订单的信息（24 个字段：状态、时间、类型等）
- `OrderSendRequest` — 创建新订单的请求（包含 13 个订单参数字段）

规则：

- `*Request` — API 方法的输入（你发送的内容）
- `*Reply` — API 方法的输出（你接收的内容）
- `*Info` — 实体（持仓、订单、成交、symbol）的结构化数据
- `*Data` — 在 reply 中返回的数据载荷结构

---

**问：哪些字段是 double，哪些是 int64？**

**答：** 使用字段类型搜索：

```
> findtype double    # 所有价格 / 交易量 / 盈亏字段
> findtype int64     # 所有 ID / magic / ticket 字段
> findtype string    # 所有文本字段（symbol、comment 等）
```

---

**问：Enum X 在哪里使用？**

**答：** 使用 enum 使用位置搜索：

```
> whereenum ENUM_ORDER_TYPE_TF
# 显示使用此 enum 的所有类型和字段
```

---

## 命令速查

```
BASIC COMMANDS:
  list               - 显示所有类型
  list --request     - 只显示 Request 类型
  <TypeName>         - 查看类型结构
  search <text>      - 按名称查找类型
  field <name>       - 查找包含指定字段的类型
  enum <name>        - 显示 enum 值

MORE COMMANDS:
  findtype <type>    - 按类型查找字段
  whereenum <name>   - 查找 enum 使用位置
  export <TypeName>  - 导出为 JSON
  stats              - 显示统计信息

NAVIGATION:
  help               - 显示帮助
  exit               - 退出 Inspector
```

---

**接下来：**

- 运行 `python main.py inspect` 并开始探索！
- 查看 [MT5Account 总览](../MT5Account/MT5Account.Master.Overview.md)，了解完整 API 文档。
- 试运行 `examples/` 中的 demo 示例。
- 查看 [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md)，了解错误码。
- 查看 [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md)，了解代码示例。

---
