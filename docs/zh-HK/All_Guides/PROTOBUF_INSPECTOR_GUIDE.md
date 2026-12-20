# Protobuf 檢視器 — 互動式型別瀏覽器

> **互動式開發者工具，用嚟探索來自 MT5 gRPC API 嘅 MT5 protobuf 型別、欄位、enum 同資料結構**

---

## 🏛️ 呢個工具有咩用

Protobuf 檢視器係一個**互動式命令列工具**，幫你探索 MT5 gRPC API 嘅結構：

- 互動式搜尋型別、欄位同 enum
- 即時檢視 protobuf message 結構
- 欄位層級探索 — 搵邊啲型別包含特定欄位
- 欄位型別探索 — 按資料型別（double、string、enum 等）搵欄位
- enum 值探索 — 睇晒所有可能嘅 enum 值
- enum 使用追蹤 — 搵特定 enum 喺邊度用緊
- 有型別篩選嘅瀏覽 — 按類別列出型別
- JSON 匯出 — 匯出型別結構做文件
- 統計分析 — 欄位型別、enum 數量、完整度量

!!! note "本指南入面嘅數字係即時快照"
    下面嘅計數同範例輸出係從目前嘅 `MetaRpcMT5` protobuf 套件擷取而嚟。佢哋會**隨住 API 演進而增加**，所以你執行時顯示嘅總數可能唔同——自己執行 `stats` 同各指令攞即時數值。指令同工作流程唔變。

---

## 🏁 入門

### 執行檢視器

```bash
cd examples
python main.py inspect
```

你會看到一個互動式提示字元：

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

## 🧰 可用指令

| 指令 | 說明 | 範例 |
|---------|-------------|---------|
| `list` or `ls` | 顯示所有可用嘅 protobuf 型別 | `list` |
| `list --request` | 淨係顯示 Request 型別 | `list --request` |
| `list --reply` | 淨係顯示 Reply 型別 | `list --reply` |
| `list --data` | 淨係顯示 Data 型別 | `list --data` |
| `list --info` | 淨係顯示 Info 型別 | `list --info` |
| `<TypeName>` | 檢視特定型別嘅結構 | `PositionInfo` |
| `search <text>` or `find <text>` | 搜尋包含該文字嘅型別 | `search Order` |
| `field <name>` | 搵包含特定欄位嘅所有型別 | `field ticket` |
| `findtype <type>` | 搵出特定型別嘅所有欄位 | `findtype double` |
| `enum <name>` | 顯示所有 enum 值 | `enum ENUM_ORDER_TYPE_TF` |
| `whereenum <name>` | 搵 enum 喺邊度用緊 | `whereenum ENUM_ORDER_TYPE_TF` |
| `export <TypeName>` | 將型別結構匯出做 JSON | `export PositionInfo` |
| `stats` | 顯示詳細統計 | `stats` |
| `help` or `?` | 顯示說明訊息 | `help` |
| `exit` or `quit` | 退出檢視器 | `exit` |

---

## 實用範例

### 範例 1：搵 PositionInfo 有咩欄位

**指令：**
```
> PositionInfo
```

**輸出：**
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

### 範例 2：搵邊啲型別有 "ticket" 欄位

**指令：**
```
> field ticket
```

**輸出：**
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

### 範例 3：查看所有 ORDER_TYPE enum 值

**指令：**
```
> enum ENUM_ORDER_TYPE_TF
```

**輸出：**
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

### 範例 3a：查看串流事件嘅 ORDER_TYPE enum

**指令：**
```
> enum SUB_ENUM_ORDER_TYPE
```

**輸出：**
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

**備註：** 串流事件（on_trade、on_trade_transaction 等）用 `SUB_ENUM_*` enum，而交易函式（order_send、order_modify 等）用 `ENUM_*_TF` enum。

---

### 範例 4：搵出所有同 "Position" 有關嘅型別

**指令：**
```
> search Position
```

**輸出：**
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

### 範例 5：顯示所有可用嘅型別

**指令：**
```
> list
```

**輸出：**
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

### 範例 6：搵出所有 double 欄位

**指令：**
```
> findtype double
```

**輸出：**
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

### 範例 7：搵出 enum 在何處使用

**指令：**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**輸出：**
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

### 範例 8：將型別匯出為 JSON

**指令：**
```
> export PositionInfo
```

**輸出：**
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

### 範例 9：顯示統計

**指令：**
```
> stats
```

**輸出：**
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

### 範例 10：只列出 Request 型別

**指令：**
```
> list --request
```

**輸出：**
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

## 📦 常見使用情境

### 使用情境 1：「遇到『field not found』error」

**問題：** 你嘅程式碼讀取 `position.balance`，但唔可以運作

**解法：**
```
> field balance
```

**結果：** 顯示邊啲型別真係有 balance 欄位
```
EXACT MATCH: field 'balance' found in:
-----------------------------------------------------------
    1. OnEventAccountInfo

PARTIAL MATCHES (field contains 'balance'):
-----------------------------------------------------------
    1. AccountSummaryData
    2. MrpcMqlTradeCheckResult
```

**修正：** balance 喺帳戶度，唔係喺倉位度 — 應該讀 `AccountSummaryData.account_balance`（經 `MT5Service.get_account_summary()` 或 `MT5Sugar.balance`）。

---

### 使用情境 2：「X 有咩欄位？」

**問題：** 唔知 `PositionInfo` 入面有咩資料

**解法：**
```
> PositionInfo
```

**結果：** 顯示全部 20 個欄位（ticket、type、symbol、profit 等）

---

### 使用情境 3：「有效嘅 enum 值有咩？」

**問題：** 唔知 `order_type` 要用咩值

**解法：**
```
> enum ENUM_ORDER_TYPE_TF
```

**結果：** 顯示所有值：
```
ORDER_TYPE_TF_BUY = 0
ORDER_TYPE_TF_SELL = 1
ORDER_TYPE_TF_BUY_LIMIT = 2
ORDER_TYPE_TF_SELL_LIMIT = 3
...
```

---

### 使用情境 4：「要搵同倉位有關嘅型別」

**問題：** 探索 API，想睇晒同倉位有關嘅結構

**解法：**
```
> search Position
```

**結果：** 顯示名稱包含 "Position" 嘅全部 16 個型別

---

### 使用情境 5：「想瀏覽有咩可用」

**問題：** 剛接觸 API，想探索

**解法：**
```
> list
```

**結果：** 顯示所有可用型別，並按類別分組

---

### 使用情境 6：「需要所有價格欄位」

**問題：** 想喺 API 入面搵晒同價格有關嘅欄位

**解法：**
```
> findtype double
```

**結果：** 顯示所有 double 欄位（價格、數量、獲利等），並按型別分組

---

### 使用情境 7：「呢個 enum 在哪入面使用？」

**問題：** 有個 enum，要知邊啲型別用緊佢

**解法：**
```
> whereenum ENUM_ORDER_TYPE_TF
```

**結果：** 顯示用緊呢個 enum 嘅所有型別同欄位

---

### 使用情境 8：「產生文件」

**問題：** 要為團隊或外部工具記錄型別結構

**解法：**
```
> export PositionInfo
```

**結果：** 攞到完整 JSON 結構，連欄位編號、型別同 enum 值都有

---

## ℹ️ 統計

當你執行檢視器時，佢會提供目前 protobuf 套件嘅完整涵蓋範圍：

- **訊息型別總數：** 216（所有 MT5 gRPC protobuf 訊息型別）
- **enum 總數：** 60（含 644 個 enum 值）
- **欄位總數：** 945（涵蓋所有型別）
- **欄位型別：** 167 種不同嘅 protobuf 型別
- **涵蓋範圍：** 掃描嘅 MT5 gRPC 模組嘅 100%

---

## 重要嘅 Enum（常用）

| Enum 名稱 | 說明 | 常見值 |
|-----------|-------------|---------------|
| `ENUM_ORDER_TYPE_TF` | 訂單類型（交易函式） | BUY, SELL, BUY_LIMIT, SELL_LIMIT, BUY_STOP, SELL_STOP（9 個值） |
| `TMT5_ENUM_ORDER_TYPE` | 訂單類型（order_send） | TMT5_ORDER_TYPE_BUY, …_SELL, …_BUY_LIMIT 等（9 個值） |
| `SUB_ENUM_ORDER_TYPE` | 訂單類型（串流事件） | SUB_ORDER_TYPE_BUY, SUB_ORDER_TYPE_SELL 等（9 個值） |
| `BMT5_ENUM_POSITION_TYPE` | 部位方向 | BMT5_POSITION_TYPE_BUY, …_SELL（2 個值） |
| `BMT5_ENUM_ORDER_STATE` | 訂單狀態 | STARTED, PLACED, CANCELED, PARTIAL, FILLED, REJECTED（10 個值） |
| `SUB_ENUM_DEAL_TYPE` | 成交類型（串流） | SUB_DEAL_TYPE_BUY, SUB_DEAL_TYPE_SELL 等（18 個值） |
| `BMT5_ENUM_DEAL_REASON` | 成交執行原因 | Client, Expert, SL, TP, Mobile（11 個值） |
| `BMT5_ENUM_POSITION_REASON` | 部位開啟嘅原因 | Client, Mobile, Web, Expert, SL, TP, SO（7 個值） |
| `SymbolInfoDoubleProperty` | 商品價格屬性 | BID, ASK, POINT, SWAP_LONG, SWAP_SHORT（60 個值） |
| `SymbolInfoIntegerProperty` | 商品整數屬性 | DIGITS, SPREAD, TRADE_MODE 等（37 個值） |
| `AccountInfoDoublePropertyType` | 帳戶 double 屬性 | BALANCE, EQUITY, MARGIN 等（14 個值） |

**備註：** Enum 名稱前綴代表其使用情境：

- `TMT5_*` / `ENUM_*_TF` - 交易函式 enum（order_send、order_calc_*）
- `BMT5_*` - 基礎 MT5 enum（部位、訂單、歷史資料、原因）
- `SUB_*` - 訂閱/串流 enum（即時事件）

---

## 功能

| 功能 | 說明 |
|---------|-------------|
| **不分大小寫嘅搜尋** | `search Order` = `search order` |
| **部分欄位比對** | `field profit` 會同時搵到 `profit` 同 `take_profit` |
| **型別分類** | 顯示 `[Request]`、`[Reply]`、`[Data]`、`[Info]` 標籤 |
| **類別篩選** | `list --request`、`list --reply` 等 |
| **欄位型別搜尋** | `findtype double` 會搵到所有 double 欄位 |
| **enum 使用追蹤** | `whereenum <name>` 會顯示 enum 在何處使用 |
| **JSON 匯出** | `export <TypeName>` 會輸出結構化嘅 JSON |
| **詳細統計** | `stats` 會顯示完整度量 |
| **陣列指示器** | 以 `[]` 後綴表示 repeated/陣列欄位 |
| **Protobuf 欄位編號** | 為每個欄位顯示欄位 `#N` |
| **智慧 error 訊息** | 找不到型別時會建議替代項目 |

---

## 互動式工作階段範例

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

## 實作細節

Protobuf 檢視器使用 Python reflection 來：

1. 啟動時註冊所有 protobuf 型別
2. 建立記憶體內索引，用嚟：
   - 欄位名稱 → 型別嘅對應
   - 欄位型別 → 欄位嘅對應
   - Enum 名稱 → 使用情形嘅對應
3. 提供即時搜尋同查詢
4. 以有結構且清晰嘅方式格式化輸出
5. 匯出為含完整 metadata 嘅 JSON

**原始碼檔案：** `examples/0_common/16_protobuf_inspector.py`

**掃描嘅模組：**

- `mt5_term_api_account_helper_pb2`
- `mt5_term_api_account_information_pb2`
- `mt5_term_api_market_info_pb2`
- `mt5_term_api_trade_functions_pb2`
- `mt5_term_api_trading_helper_pb2`
- `mt5_term_api_subscriptions_pb2`（串流事件、SUB_ENUM_* enum）
- `mt5_term_api_connection_pb2`（連線管理）

---

## 技術備註

- **不需要 MT5 連線** - 呢個係一個純離線工具，用嚟檢視型別定義
- **完整涵蓋** - 來自已掃描 MT5 gRPC 模組嘅所有型別同 enum
- **即時搜尋** - 以記憶體內索引達成快速查詢
- **僅供開發** - 唔適合 production
- **Python reflection** - 用 protobuf DESCRIPTOR API 做 introspection
- **JSON 匯出** - 同外部文件工具相容

---

## 幾時用呢個工具

**適合用呢個檢視器：**

- 學 MT5 gRPC API 結構
- 除錯「field not found」error
- 探索可用 protobuf 型別
- 查 enum 值
- 為 API 呼叫搵啱嘅 request／response 型別
- 寫 code 之前了解 message 結構
- 搵某型別嘅所有欄位嗰陣（例如所有 double 欄位）
- 追蹤 enum 喺成個 API 嘅使用
- 為型別產生文件
- 分析 API 統計

**唔好用嚟：**

- 檢視 runtime 資料（用 debugger）
- 正式環境程式碼（呢個係開發工具）
- 測 API 連線（用 demo 連線）

---

## 貼士同技巧

1. **由搜尋開始** - 如果你大致知道範圍，先用 `search <keyword>`
2. **用欄位搜尋** - 見到欄位名但唔知係邊個型別嗰陣，用 `field <name>`
3. **早啲探索 enum** - 識 enum 值可以慳之後除錯時間
4. **list 好有用** - 卡住嗰陣，用 `list` 瀏覽可用型別
5. **大小寫唔緊要** - 用小寫輸入指令，仲快
6. **用篩選** - `list --request` 淨係顯示你要嘅
7. **按型別搵** - 用 `findtype double` 睇晒所有價格／成交量欄位
8. **追蹤 enum 使用** - `whereenum` 會顯示型別之間嘅關係
9. **匯出做文件** — 用 `export` 為團隊文件產生 JSON
10. **睇統計** — 用 `stats` 了解 API 結構總覽

---

## 快速開始流程

**新手探索 API 流程：**

```bash
# 1. 啟動檢視器
cd examples
python main.py inspect

# 2. 瀏覽有咩可用
> list

# 3. 搜尋你要嘅嘢
> search Position

# 4. 檢視某個型別
> PositionInfo

# 5. 查看 enum 值
> enum ENUM_ORDER_TYPE_TF

# 6. 搵出相關型別
> field ticket

# 7. 依型別搵欄位
> findtype double

# 8. 睇 enum 使用情況
> whereenum ENUM_ORDER_TYPE_TF

# 9. 攞詳細統計
> stats

# 10. 匯出做 JSON
> export PositionInfo
```

---

## 學習環節範例

**目標：**「我想平倉，需要咩？」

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

# 而家你知道：
# - 經 OrderCloseRequest 平倉（ticket、可選部分 volume、slippage）
# - 會收到 OrderCloseReply — 檢查 returned_code == 10009 先算成功
#   （見 RETURN_CODES_REFERENCE.md）
# - 實際上用 MT5Sugar.close_position(ticket) 會幫你包晒
```

---

## 疑難排解

**問：搵唔到型別**

```
> MyType
[!] Type not found: MyType
    Did you mean: MqlTradeRequest, MqlTradeResult, ...
```

**答：** 用部分名稱搜尋，搵類似型別

---

**問：有多個型別符合**

```
> OrderInfo
[!] Multiple types match 'OrderInfo':
    1. HistoryOrderInfo
    2. OnTradeHistoryOrderInfo
    3. OnTradeOrderInfo
    4. OpenedOrderInfo
```

**答：** 揀你要嗰個（例如 live 掛單／開倉訂單用 `OpenedOrderInfo`）。

---

**問：OpenedOrderInfo 同 OrderSendRequest 有咩分別？**

**答：** 用檢視器：

- `OpenedOrderInfo` - 現有訂單資訊（24 個欄位：state、times、type 等）
- `OrderSendRequest` - 開新單嘅 request（13 個訂單參數欄位）

規則：

- `*Request` - API 方法輸入（你 send 嘅嘢）
- `*Reply` - API 方法輸出（你收到嘅嘢）
- `*Info` - 關於實體嘅結構化資料（倉位、訂單、成交、商品）
- `*Data` - Reply 入面嘅 payload 資料結構

---

**問：邊啲欄位係 double、邊啲係 int64？**

**答：** 用欄位型別搜尋：

```
> findtype double    # 所有價格／成交量／利潤欄位
> findtype int64     # 所有 ID/magic/ticket 欄位
> findtype string    # 所有文字欄位（symbol、comment 等）
```

---

**問：enum X 喺邊度用緊？**

**答：** 用 enum 使用搜尋：

```
> whereenum ENUM_ORDER_TYPE_TF
# 顯示用緊呢個 enum 嘅所有型別同欄位
```

---

## 指令速查

```
BASIC COMMANDS:
  list               - 顯示所有型別
  list --request     - 淨係顯示 Request 型別
  <TypeName>         - 檢視型別結構
  search <text>      - 按名稱搵型別
  field <name>       - 搵有該欄位嘅型別
  enum <name>        - 顯示 enum 值

MORE COMMANDS:
  findtype <type>    - 按型別搵欄位
  whereenum <name>   - 搵 enum 使用情況
  export <TypeName>  - 匯出做 JSON
  stats              - 顯示統計

NAVIGATION:
  help               - 顯示說明
  exit               - 退出檢視器
```

---

**下一步：**

- 執行 `python main.py inspect` 開始探索！
- 睇 [MT5Account 主要總覽](../MT5Account/MT5Account.Master.Overview.md) 攞完整 API 文件
- 試下 `examples/` 中嘅 demo 範例
- 見 [RETURN_CODES_REFERENCE.md](RETURN_CODES_REFERENCE.md) 了解 error 代碼
- 見 [USERCODE_SANDBOX_GUIDE.md](USERCODE_SANDBOX_GUIDE.md) 睇 coding 範例
