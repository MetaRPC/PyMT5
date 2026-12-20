# MT5Service - 中階 API 總覽

---

## ⚠️ 關鍵認知

**MT5Service 是一個架構中介層** - 它位於 MT5Account（gRPC protobuf）與 MT5Sugar（商業邏輯）之間。

### 三層架構：

```text
┌──────────────────────────────────────────────────────────┐
│ MT5Sugar  —  HIGH                                        │
│ 商業邏輯、現成模式、一行式操作                            │
└────────────────────┬─────────────────────────────────────┘
                     │  使用 Service 方法
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Service  —  MID     ← 你在這裡                        │
│ 將 protobuf 解開為 dataclass                             │
│ （有些方法增加價值，有些是直通）                         │
└────────────────────┬─────────────────────────────────────┘
                     │  呼叫 Account 方法
                     ▼
┌──────────────────────────────────────────────────────────┐
│ MT5Account  —  LOW                                       │
│ 直接 gRPC 呼叫，回傳 protobuf Data 物件                  │
└────────────────────┬─────────────────────────────────────┘
                     │  gRPC
                     ▼
                     MT5 終端機
```

### 價值現實檢視

**並非所有 MT5Service 方法都增加相同的價值：**

- ✅ **高/極高價值** - 複雜的 protobuf 解開 + dataclass 轉換

- ⚪ **中/低價值** - 簡單的 protobuf 欄位取出

- ⚪ **無價值** - 直接直通（`return await account.method()` 或 `yield data`）

**關鍵洞見：** MT5Service 主要是為了 **MT5Sugar 的架構需求**而存在。至於直接使用，請評估每個方法實際的處理價值。

---

## 快速導覽 - 各章節總覽

### [1. 帳戶資訊](./1.%20Account_Information.md)

**4 個方法** - 帳戶餘額/equity/保證金/槓桿

- ✅ 1 個高價值：`get_account_summary()` - 彙整 5 次 RPC 呼叫 + datetime 轉換

- ⚪ 3 個無價值：為架構一致性而設的簡單直通包裝器

### [2. 商品資訊](./2.%20Symbol_Information.md)

**13 個方法** - 商品屬性、報價、交易條件

- ✅ 9 個方法有價值 - MT5Account 回傳需要解開的 protobuf Data（極高到低）
- ⚪ 4 個方法無價值 - 為架構一致性而設的直接直通

### [3. 部位與訂單](./3.%20Positions_Orders.md)

**5 個方法** - 未平倉部位、掛單、歷史

- ✅ 1 個中價值：`get_opened_tickets()` - 將 protobuf repeated 轉換為 Python 清單

- ⚪ 1 個低價值：簡單解開

- ⚪ 3 個無價值：直接直通

### [4. 市場深度](./4.%20Market_Depth.md)

**3 個方法** - Level II 報價、委託簿（DOM）

- ✅ 1 個高價值：`get_market_depth()` - 將 protobuf repeated 轉換為 List[BookInfo]

- ⚪ 2 個中價值：簡單的 bool 解開

### [5. 交易操作](./5.%20Trading_Operations.md)

**6 個方法** - 訂單執行、保證金計算

- ✅ 1 個極高價值：`check_order()` - 取出深層巢狀的 protobuf 結構

- ✅ 2 個高價值：`place_order()`、`modify_order()` - 將 10 個欄位攤平 → dataclass

- ⚪ 3 個低價值：簡單的單欄位取出

### [6. 串流方法](./6.%20Streaming_Methods.md)

**5 個非同步產生器** - 即時 tick、交易、獲利

- ✅ 1 個高價值：`stream_ticks()` - datetime 轉換 + 建立 dataclass

- ⚪ 4 個無價值：直接直通（`yield data`）

---

## 全部 36 個方法 - 依價值分組

### ✅ 值得直接使用的方法

**極高價值**（1 個方法）：

- `check_order()` - 取出深層巢狀的 `mql_trade_check_result` → OrderCheckResult

**高價值**（7 個方法）：

- `get_account_summary()` - 彙整 5 次 RPC 呼叫 + datetime 轉換
- `get_symbol_params_many()` - 彙整 17 個欄位 + 解開 protobuf 清單
- `get_symbol_tick()` - Unix timestamp → datetime + 解開 8 個欄位
- `get_symbol_session_quote()` - 2 個 protobuf Timestamp → datetime
- `get_symbol_session_trade()` - 2 個 protobuf Timestamp → datetime
- `place_order()` - 將 10 個 protobuf 欄位攤平 → OrderResult dataclass
- `modify_order()` - 將 10 個 protobuf 欄位攤平 → OrderResult dataclass
- `get_market_depth()` - 將 protobuf repeated 轉換為 List[BookInfo] dataclass
- `stream_ticks()` - 將 protobuf Timestamp 轉換為 datetime + SymbolTick dataclass

**中價值**（3 個方法）：

- `get_symbol_margin_rate()` - 解開 protobuf + 建立 dataclass
- `get_opened_tickets()` - 將 protobuf repeated 轉換為 Python 清單
- `subscribe_market_depth()` - 從 protobuf 解出 `data.opened_successfully`
- `unsubscribe_market_depth()` - 從 protobuf 解出 `data.closed_successfully`

### ⚪ 價值極小/沒有價值的方法

**低價值**（8 個方法）- 簡單的單欄位取出：

- `get_symbols_total()` - 解開 `data.total`
- `get_symbol_double()` - 解開 `data.value`
- `get_symbol_integer()` - 解開 `data.value`
- `get_symbol_string()` - 解開 `data.value`
- `get_positions_total()` - 解開 `data.total_positions`
- `close_order()` - 解開 `data.returned_code`
- `calculate_margin()` - 解開 `data.margin`
- `calculate_profit()` - 解開 `data.profit`

**無價值**（18 個方法）- 直接直通：

- `get_account_double()` - 僅呼叫 `account.account_info_double()`
- `get_account_integer()` - 僅呼叫 `account.account_info_integer()`
- `get_account_string()` - 僅呼叫 `account.account_info_string()`
- `symbol_exist()` - 僅呼叫 `account.symbol_exist()`
- `get_symbol_name()` - 僅呼叫 `account.symbol_name()`
- `symbol_select()` - 僅呼叫 `account.symbol_select()`
- `is_symbol_synchronized()` - 僅呼叫 `account.symbol_is_synchronized()`
- `get_opened_orders()` - 僅呼叫 `account.opened_orders()`
- `get_order_history()` - 僅呼叫 `account.order_history()`
- `get_positions_history()` - 僅呼叫 `account.positions_history()`
- `stream_trade_updates()` - 僅 `yield data`
- `stream_position_profits()` - 僅 `yield data`
- `stream_opened_tickets()` - 僅 `yield data`
- `stream_transactions()` - 僅 `yield data`

---

## 何時使用 MT5Service vs MT5Account

### 在以下情況使用 MT5Service：

- ✅ 方法增加顯著的價值（上述清單中的高/極高）
- ✅ 你需要比 protobuf 更乾淨的 API（datetime 轉換、dataclass）
- ✅ 與 MT5Sugar 搭配使用（架構需求）

### 在以下情況直接使用 MT5Account：

- 方法為無/低價值（直接直通或簡單解開）
- 需要對 protobuf 結構的完全掌控
- 效能至關重要（避免額外一層）
- MT5Service 中沒有該方法

**從 MT5Service 存取 MT5Account：**

```python
account = service.get_account()
# 現在直接呼叫低階方法
```

---

## 使用模式

```python
import asyncio
from uuid import uuid4
from MetaRpcMT5 import MT5Account  # 低階 gRPC client
from pymt5.mt5_service import MT5Service  # 中階包裝器
from MetaRpcMT5 import mt5_term_api_account_information_pb2 as account_info_pb2

async def main():
    # 1. 建立 MT5Account（低階 gRPC client）
    account = MT5Account(
        user=12345678,  # MT5 登入號碼
        password="password",
        grpc_server="mt5.mrpc.pro:443",  # 預設 "mt5.mrpc.pro:443"
        id_=uuid4()  # 終端機實例的選填 UUID
    )

    # 2. 連線至 MT5 伺服器
    await account.connect_by_server_name(
        server_name="MetaQuotes-Demo",  # MT5 經紀商伺服器/叢集名稱
        base_chart_symbol="EURUSD",  # 圖表初始化用的商品
        timeout_seconds=120
    )

    # 3. 以 MT5Service 包裝（中階）
    service = MT5Service(account)

    # 4. 使用高價值方法
    summary = await service.get_account_summary()
    print(f"餘額: ${summary.balance:.2f}, Equity: ${summary.equity:.2f}")

    # 5. 對於無價值方法，可考慮直接呼叫 Account
    # 不要用：balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
    # 改直接呼叫：balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)

    # 6. 完成後關閉連線
    await account.disconnect()

asyncio.run(main())
```

---

## 完整方法索引

### 1. 帳戶資訊（4 個方法）

**總覽：** [Account_Information.md](./1.%20Account_Information.md)

| 方法 | 價值 | 它做什麼 |
|--------|-------|--------------|
| `get_account_summary()` | ✅ 高 | 彙整 5 次 RPC 呼叫 + datetime 轉換 |
| `get_account_double()` | ⚪ 無 | 直通：`return await account.account_info_double()` |
| `get_account_integer()` | ⚪ 無 | 直通：`return await account.account_info_integer()` |
| `get_account_string()` | ⚪ 無 | 直通：`return await account.account_info_string()` |

---

### 2. 商品資訊（13 個方法）

**總覽：** [Symbol_Information.md](./2.%20Symbol_Information.md)

| 方法 | 價值 | 它做什麼 |
|--------|-------|--------------|
| `get_symbol_params_many()` | ✅ 極高 | 彙整 17 個欄位 + 解開 protobuf 清單 |
| `get_symbol_tick()` | ✅ 高 | Unix timestamp → datetime + 解開 8 個欄位 |
| `get_symbol_session_quote()` | ✅ 高 | 2 個 protobuf Timestamp → datetime |
| `get_symbol_session_trade()` | ✅ 高 | 2 個 protobuf Timestamp → datetime |
| `get_symbol_margin_rate()` | ⚪ 中 | 解開 protobuf + 建立 dataclass |
| `get_symbols_total()` | ⚪ 低 | 從 protobuf 解開 `data.total` |
| `get_symbol_double()` | ⚪ 低 | 從 protobuf 解開 `data.value` |
| `get_symbol_integer()` | ⚪ 低 | 從 protobuf 解開 `data.value` |
| `get_symbol_string()` | ⚪ 低 | 從 protobuf 解開 `data.value` |
| `symbol_exist()` | ⚪ 無 | 直通：`return await account.symbol_exist()` |
| `get_symbol_name()` | ⚪ 無 | 直通：`return await account.symbol_name()` |
| `symbol_select()` | ⚪ 無 | 直通：`return await account.symbol_select()` |
| `is_symbol_synchronized()` | ⚪ 無 | 直通：`return await account.symbol_is_synchronized()` |

---

### 3. 部位與訂單（5 個方法）

**總覽：** [Positions_Orders.md](./3.%20Positions_Orders.md)

| 方法 | 價值 | 它做什麼 |
|--------|-------|--------------|
| `get_opened_tickets()` | ✅ 中 | 將 protobuf repeated 轉換為 Python 清單 |
| `get_positions_total()` | ⚪ 低 | 從 protobuf 解開 `data.total_positions` |
| `get_opened_orders()` | ⚪ 無 | 直通：`return await account.opened_orders()` |
| `get_order_history()` | ⚪ 無 | 直通：`return await account.order_history()` |
| `get_positions_history()` | ⚪ 無 | 直通：`return await account.positions_history()` |

---

### 4. 市場深度（3 個方法）

**總覽：** [Market_Depth.md](./4.%20Market_Depth.md)

| 方法 | 價值 | 它做什麼 |
|--------|-------|--------------|
| `get_market_depth()` | ✅ 高 | 將 protobuf repeated 轉換為 List[BookInfo] dataclass |
| `subscribe_market_depth()` | ⚪ 中 | 從 protobuf 解開 `data.opened_successfully` |
| `unsubscribe_market_depth()` | ⚪ 中 | 從 protobuf 解開 `data.closed_successfully` |

---

### 5. 交易操作（6 個方法）

**總覽：** [Trading_Operations.md](./5.%20Trading_Operations.md)

| 方法 | 價值 | 它做什麼 |
|--------|-------|--------------|
| `check_order()` | ✅ 極高 | 取出深層巢狀的 `mql_trade_check_result` → OrderCheckResult（8 個欄位） |
| `place_order()` | ✅ 高 | 將 10 個 protobuf 欄位攤平 → OrderResult dataclass |
| `modify_order()` | ✅ 高 | 將 10 個 protobuf 欄位攤平 → OrderResult dataclass |
| `close_order()` | ⚪ 低 | 從 protobuf 解開 `data.returned_code` → int |
| `calculate_margin()` | ⚪ 低 | 從 protobuf 解開 `data.margin` → float |
| `calculate_profit()` | ⚪ 低 | 從 protobuf 解開 `data.profit` → float |

---

### 6. 串流方法（5 個非同步產生器）

**總覽：** [Streaming_Methods.md](./6.%20Streaming_Methods.md)

| 方法 | 價值 | 它做什麼 |
|--------|-------|--------------|
| `stream_ticks()` | ✅ 高 | 將 protobuf Timestamp 轉換為 datetime + 建立 SymbolTick dataclass（8 個欄位） |
| `stream_trade_updates()` | ⚪ 無 | 直通：`async for data in account.on_trade(): yield data` |
| `stream_position_profits()` | ⚪ 無 | 直通：`async for data in account.on_position_profit(): yield data` |
| `stream_opened_tickets()` | ⚪ 無 | 直通：`async for data in account.on_positions_and_pending_orders_tickets(): yield data` |
| `stream_transactions()` | ⚪ 無 | 直通：`async for data in account.on_trade_transaction(): yield data` |

---

## 最佳實務

### 1. 使用高價值方法

```python
# 良好 - 使用增加真正價值的方法
summary = await service.get_account_summary()  # 彙整 5 次 RPC 呼叫
symbols, _ = await service.get_symbol_params_many("EURUSD")  # 彙整 17 個欄位
result = await service.check_order(request)  # 取出深層巢狀的 protobuf

# 可考慮 - 對於無價值方法，直接呼叫 Account
balance = await account.account_info_double(account_info_pb2.ACCOUNT_BALANCE)
# 不要用：balance = await service.get_account_double(account_info_pb2.ACCOUNT_BALANCE)
```

### 2. 驗證交易操作

```python
# 務必在 place_order() 之前使用 check_order() - 它具極高價值！
check = await service.check_order(request)
if check.returned_code == 0:
    result = await service.place_order(request)
    if result.returned_code == 10009:
        print(f"成功！訂單: {result.order}")
```

### 3. 處理錯誤

```python
try:
    summary = await service.get_account_summary()
except Exception as e:
    print(f"錯誤: {e}")
```

### 4. 對串流使用取消事件

```python
import asyncio

cancel_event = asyncio.Event()

# 使用高價值的 stream_ticks()
async for tick in service.stream_ticks(["EURUSD"], cancel_event):
    print(f"{tick.time}: {tick.bid:.5f}")  # time 已經是 datetime！
    if should_stop:
        cancel_event.set()
```

---


**請依實際的處理價值明智選擇，而不只是看 API 層級！**
