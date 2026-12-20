# 取得商品 Integer 屬性

> **請求:** 取得商品的 integer 類型屬性值。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_integer(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoInteger`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoInteger(SymbolInfoIntegerRequest) -> SymbolInfoIntegerReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoInteger(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得商品的單一 integer 類型屬性值(DIGITS、SPREAD、TRADE_MODE 等)。
* **為何需要它。** 取得特定的 integer 商品屬性而不必抓取所有商品資料。
* **何時使用。** 多個屬性請使用 `symbol_params_many()`。單一屬性查詢請使用此方法。

---

## 🎯 用途

用它來查詢特定的 integer 商品屬性:

* 取得商品 digits(小數位數)
* 檢查目前以 points 計的 spread
* 查詢交易模式與執行模式
* 取得時間戳記(開始時間、到期)
* 檢查 volume 參數
* 取得交易的 stops 與 freeze 水準
* 查詢 swap 轉倉設定
* 監控訂單與成交模式

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_integer - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_integer_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_integer(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoIntegerProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoIntegerData
```

**請求訊息:**

```protobuf
message SymbolInfoIntegerRequest {
  string symbol = 1;
  SymbolInfoIntegerProperty type = 2;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoIntegerReply {
  oneof response {
    SymbolInfoIntegerData data = 1;
    Error error = 2;
  }
}

message SymbolInfoIntegerData {
  int64 value = 1;
}
```

---

## 🔽 輸入

| 參數        | 類型                              | 說明                                      |
| ----------- | --------------------------------- | ----------------------------------------- |
| `symbol`    | `str`(必填)                  | 商品名稱                               |
| `property`  | `SymbolInfoIntegerProperty` (enum) | 要取得的屬性(DIGITS、SPREAD 等) |
| `deadline`    | `datetime`(選用)             | gRPC 呼叫的 deadline(UTC datetime) |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event |

---

## ⬆️ 輸出

| 欄位    | 類型    | Python 類型 | 說明                        |
| ------- | ------- | ----------- | ---------------------------------- |
| `value` | `int64` | `int`       | 屬性的 integer 值  |

**回傳值:** 此方法回傳 `SymbolInfoIntegerData` 物件,其 `value` 欄位包含所請求的屬性。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 在 Python 程式碼中,請使用來自 market_info 模組的完整 enum 路徑。

### `SymbolInfoIntegerProperty`

定義於 `mt5-term-api-market-info.proto`。

### 商品狀態與顯示

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_EXIST` | 6 | 商品存在旗標 |
| `SYMBOL_SELECT` | 7 | 商品已在 MarketWatch 中選擇 |
| `SYMBOL_VISIBLE` | 8 | 商品在 MarketWatch 中可見 |
| `SYMBOL_SUBSCRIPTION_DELAY` | 0 | 訂閱延遲 |
| `SYMBOL_CUSTOM` | 3 | Custom 商品旗標 |
| `SYMBOL_BACKGROUND_COLOR` | 4 | 背景顏色 |
| `SYMBOL_CHART_MODE` | 5 | 圖表模式 |

### 分類

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_SECTOR` | 1 | 類股 |
| `SYMBOL_INDUSTRY` | 2 | 產業 |

### 時間與精度

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_TIME` | 15 | 最後報價的時間 |
| `SYMBOL_TIME_MSC` | 16 | 最後報價的時間(毫秒) |
| `SYMBOL_DIGITS` | 17 | 小數點後的位數 |
| `SYMBOL_START_TIME` | 23 | 商品開始時間 |
| `SYMBOL_EXPIRATION_TIME` | 24 | 商品到期時間 |

### Spread 與 Volume

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_SPREAD` | 19 | 以 points 計的 spread 值 |
| `SYMBOL_SPREAD_FLOAT` | 18 | 浮動 spread 旗標 |
| `SYMBOL_VOLUME` | 12 | 最後成交的 volume |
| `SYMBOL_VOLUMEHIGH` | 13 | 當日最大 volume |
| `SYMBOL_VOLUMELOW` | 14 | 當日最小 volume |
| `SYMBOL_TICKS_BOOKDEPTH` | 20 | DOM 中顯示的最大請求數 |

### 工作階段資料

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_SESSION_DEALS` | 9 | 目前工作階段的成交數量 |
| `SYMBOL_SESSION_BUY_ORDERS` | 10 | 買單數量 |
| `SYMBOL_SESSION_SELL_ORDERS` | 11 | 賣單數量 |

### 交易屬性

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_TRADE_CALC_MODE` | 21 | 合約價格計算模式 |
| `SYMBOL_TRADE_MODE` | 22 | 商品允許的交易模式 |
| `SYMBOL_TRADE_STOPS_LEVEL` | 25 | Stops 的最小距離 |
| `SYMBOL_TRADE_FREEZE_LEVEL` | 26 | 凍結交易操作的距離 |
| `SYMBOL_TRADE_EXEMODE` | 27 | 成交執行模式 |

### 訂單與到期模式

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_EXPIRATION_MODE` | 31 | 允許的到期模式旗標 |
| `SYMBOL_FILLING_MODE` | 32 | 允許的成交模式旗標 |
| `SYMBOL_ORDER_MODE` | 33 | 允許的訂單類型旗標 |
| `SYMBOL_ORDER_GTC_MODE` | 34 | 掛單 GTC 模式的到期 |

### Swap 與保證金

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_SWAP_MODE` | 28 | Swap 計算模型 |
| `SYMBOL_SWAP_ROLLOVER3DAYS` | 29 | 收取 3 天 swap 的星期幾 |
| `SYMBOL_MARGIN_HEDGED_USE_LEG` | 30 | 使用較大的一邊計算對沖保證金 |

### 選擇權

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_OPTION_MODE` | 35 | 選擇權類型 |
| `SYMBOL_OPTION_RIGHT` | 36 | 選擇權權利(Call/Put) |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得商品 digits
digits_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_DIGITS)
print(f"Digits: {digits_data.value}")

# 檢查 spread
spread_data = await account.symbol_info_integer("EURUSD", market_info_pb2.SYMBOL_SPREAD)
print(f"Spread: {spread_data.value} points")
```

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **存取該值:** 回傳的 `SymbolInfoIntegerData` 物件有一個 `.value` 欄位,包含該 integer。
* **交易模式:** 模式屬性回傳 integer 旗標 - 旗標意義請參閱 MT5 文件。
* **時間戳記:** TIME 與 TIME_MSC 屬性回傳 Unix 時間戳記(秒或毫秒)。
* **Spread 單位:** SYMBOL_SPREAD 回傳以 points 計的 spread,而非 pips。
* **布林旗標:** 像 SYMBOL_EXIST、SYMBOL_SELECT、SYMBOL_VISIBLE 這類屬性回傳 0 或 1。

---

## 🔗 使用範例

### 1) 取得商品 digits 與 spread

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 digits(小數位數)
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DIGITS
)
print(f"Digits: {result.value}")  # 輸出: Digits: 5

# 取得以 points 計的 spread
spread_result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_SPREAD
)
print(f"Spread: {spread_result.value} points")  # 輸出: Spread: 10 points
```

### 2) 檢查商品是否已在 MarketWatch 中選擇

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="GBPUSD",
    property=market_info_pb2.SYMBOL_SELECT
)

if result.value:
    print("商品在 MarketWatch 中")
else:
    print("商品不在 MarketWatch 中")
```

### 3) 取得交易模式

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_TRADE_MODE
)

# 對應至交易模式名稱
trade_modes = {
    0: "DISABLED",
    1: "LONG_ONLY",
    2: "SHORT_ONLY",
    3: "CLOSE_ONLY",
    4: "FULL"
}

mode_name = trade_modes.get(result.value, "UNKNOWN")
print(f"交易模式: {mode_name} (value: {result.value})")
```

### 4) 取得最後報價時間戳記

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime

# 取得以秒計的時間戳記
result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME
)

# 轉換為 datetime
quote_time = datetime.utcfromtimestamp(result.value)
print(f"最後報價時間: {quote_time}")

# 或取得以毫秒計的時間戳記
result_msc = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TIME_MSC
)
quote_time_msc = datetime.utcfromtimestamp(result_msc.value / 1000)
print(f"最後報價時間(毫秒精度): {quote_time_msc}")
```

### 5) 下單前檢查 stops level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_STOPS_LEVEL
)

stops_level = result.value
print(f"最小 stops level: {stops_level} points")
print(f"SL/TP 必須距離目前價格至少 {stops_level} points")
```

### 6) 取得 freeze level

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_TRADE_FREEZE_LEVEL
)

freeze_level = result.value
if freeze_level > 0:
    print(f"Freeze level: {freeze_level} points")
    print(f"當價格在 {freeze_level} points 範圍內時,訂單無法修改")
else:
    print("未設定 freeze level")
```

### 7) 檢查允許的訂單類型

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_integer(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_ORDER_MODE
)

# ORDER_MODE 是位元欄位
order_flags = result.value

# 檢查特定訂單類型(範例旗標值)
if order_flags & 1:
    print("允許市價單")
if order_flags & 2:
    print("允許 Limit 訂單")
if order_flags & 4:
    print("允許 Stop 訂單")
if order_flags & 8:
    print("允許 Stop Limit 訂單")
```

---

## 📚 另請參閱

* [symbol_info_double](./symbol_info_double.md) - 取得 double 屬性
* [symbol_info_string](./symbol_info_string.md) - 取得 string 屬性
* [symbol_params_many](./symbol_params_many.md) - 一次取得所有商品參數
