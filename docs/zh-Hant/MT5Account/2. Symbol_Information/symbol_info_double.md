# 取得商品 Double 屬性

> **請求:** 取得商品的 double 類型屬性值。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_double(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoDouble`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoDouble(SymbolInfoDoubleRequest) -> SymbolInfoDoubleReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoDouble(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得商品的單一 double 類型屬性值(BID、ASK、VOLUME 等)。
* **為何需要它。** 取得特定的數值商品屬性而不必抓取所有商品資料。
* **何時使用。** 多個屬性請使用 `symbol_params_many()`。單一屬性查詢請使用此方法。

---

## 🎯 用途

用它來查詢特定的 double 商品屬性:

* 取得目前的 BID/ASK 價格
* 檢查交易量
* 取得保證金需求
* 取得 swap 值
* 查詢 tick 值與合約大小
* 監控工作階段價格與限制

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_double - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_double_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_double(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoDoubleProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**請求訊息:**

```protobuf
message SymbolInfoDoubleRequest {
  string symbol = 1;
  SymbolInfoDoubleProperty type = 2;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoDoubleReply {
  oneof response {
    SymbolInfoDoubleData data = 1;
    Error error = 2;
  }
}

message SymbolInfoDoubleData {
  double value = 1;
}
```

---

## 🔽 輸入

| 參數        | 類型                            | 說明                                 |
| ----------- | ------------------------------- | ------------------------------------ |
| `symbol`    | `str`(必填)                | 商品名稱                          |
| `property`  | `SymbolInfoDoubleProperty` (enum) | 要取得的屬性(BID、ASK 等) |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

---

## ⬆️ 輸出 - `SymbolInfoDoubleData`

| 欄位    | 類型     | Python 類型 | 說明                                 |
| ------- | -------- | ----------- | ------------------------------------ |
| `value` | `double` | `float`     | 所請求屬性的值  |

**回傳值:** 此方法回傳 `SymbolInfoDoubleData` 物件。透過 `.value` 屬性存取數值。

## 🧱 相關 enum(來自 proto)

> **備註:** 在 Python 程式碼中,請使用來自 market_info 模組的完整 enum 路徑。

### `SymbolInfoDoubleProperty`

定義於 `mt5-term-api-market-info.proto`。

### 價格屬性

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_BID` | 0 | 目前的 Bid 價格 |
| `SYMBOL_BIDHIGH` | 1 | 當日最高 Bid |
| `SYMBOL_BIDLOW` | 2 | 當日最低 Bid |
| `SYMBOL_ASK` | 3 | 目前的 Ask 價格 |
| `SYMBOL_ASKHIGH` | 4 | 當日最高 Ask |
| `SYMBOL_ASKLOW` | 5 | 當日最低 Ask |
| `SYMBOL_LAST` | 6 | 最後成交價格 |
| `SYMBOL_LASTHIGH` | 7 | 當日最高 Last |
| `SYMBOL_LASTLOW` | 8 | 當日最低 Last |

### Volume 屬性

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_VOLUME_REAL` | 9 | 當日真實 volume |
| `SYMBOL_VOLUMEHIGH_REAL` | 10 | 當日最大真實 volume |
| `SYMBOL_VOLUMELOW_REAL` | 11 | 當日最小真實 volume |
| `SYMBOL_VOLUME_MIN` | 22 | 單筆成交的最小 volume |
| `SYMBOL_VOLUME_MAX` | 23 | 單筆成交的最大 volume |
| `SYMBOL_VOLUME_STEP` | 24 | 最小 volume 變動步進 |
| `SYMBOL_VOLUME_LIMIT` | 25 | 允許的最大總計 volume |

### 交易屬性

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_POINT` | 13 | 商品 point 值 |
| `SYMBOL_TRADE_TICK_VALUE` | 14 | 為部位計算的 tick 價格 |
| `SYMBOL_TRADE_TICK_VALUE_PROFIT` | 15 | 為獲利計算的 tick 價格 |
| `SYMBOL_TRADE_TICK_VALUE_LOSS` | 16 | 為虧損計算的 tick 價格 |
| `SYMBOL_TRADE_TICK_SIZE` | 17 | 最小價格變動 |
| `SYMBOL_TRADE_CONTRACT_SIZE` | 18 | 交易合約大小 |
| `SYMBOL_TRADE_ACCRUED_INTEREST` | 19 | 應計利息 |
| `SYMBOL_TRADE_FACE_VALUE` | 20 | 面值 |
| `SYMBOL_TRADE_LIQUIDITY_RATE` | 21 | 流動性比率 |

### Swap 值

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_SWAP_LONG` | 26 | 多頭 swap 值 |
| `SYMBOL_SWAP_SHORT` | 27 | 空頭 swap 值 |
| `SYMBOL_SWAP_SUNDAY` | 28 | 星期日的 swap 值 |
| `SYMBOL_SWAP_MONDAY` | 29 | 星期一的 swap 值 |
| `SYMBOL_SWAP_TUESDAY` | 30 | 星期二的 swap 值 |
| `SYMBOL_SWAP_WEDNESDAY` | 31 | 星期三的 swap 值 |
| `SYMBOL_SWAP_THURSDAY` | 32 | 星期四的 swap 值 |
| `SYMBOL_SWAP_FRIDAY` | 33 | 星期五的 swap 值 |
| `SYMBOL_SWAP_SATURDAY` | 34 | 星期六的 swap 值 |

### 保證金需求

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_MARGIN_INITIAL` | 35 | 起始保證金 |
| `SYMBOL_MARGIN_MAINTENANCE` | 36 | 維持保證金 |
| `SYMBOL_MARGIN_HEDGED` | 48 | 對沖保證金 |

### 工作階段屬性

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_SESSION_VOLUME` | 37 | 目前工作階段的總計 volume |
| `SYMBOL_SESSION_TURNOVER` | 38 | 目前工作階段的總計成交金額 |
| `SYMBOL_SESSION_INTEREST` | 39 | 總計未平倉量 |
| `SYMBOL_SESSION_BUY_ORDERS_VOLUME` | 40 | 目前的買單 volume |
| `SYMBOL_SESSION_SELL_ORDERS_VOLUME` | 41 | 目前的賣單 volume |
| `SYMBOL_SESSION_OPEN` | 42 | 目前工作階段的開盤價 |
| `SYMBOL_SESSION_CLOSE` | 43 | 目前工作階段的收盤價 |
| `SYMBOL_SESSION_AW` | 44 | 加權平均價格 |
| `SYMBOL_SESSION_PRICE_SETTLEMENT` | 45 | 目前工作階段的結算價 |
| `SYMBOL_SESSION_PRICE_LIMIT_MIN` | 46 | 目前工作階段的最低價格 |
| `SYMBOL_SESSION_PRICE_LIMIT_MAX` | 47 | 目前工作階段的最高價格 |

### 價格分析與選擇權

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_OPTION_STRIKE` | 12 | 選擇權履約價 |
| `SYMBOL_PRICE_CHANGE` | 49 | 價格變化百分比 |
| `SYMBOL_PRICE_VOLATILITY` | 50 | 價格波動度百分比 |
| `SYMBOL_PRICE_THEORETICAL` | 51 | 選擇權理論價格 |
| `SYMBOL_PRICE_DELTA` | 52 | 選擇權/權證 delta |
| `SYMBOL_PRICE_THETA` | 53 | 選擇權/權證 theta |
| `SYMBOL_PRICE_GAMMA` | 54 | 選擇權/權證 gamma |
| `SYMBOL_PRICE_VEGA` | 55 | 選擇權/權證 vega |
| `SYMBOL_PRICE_RHO` | 56 | 選擇權/權證 rho |
| `SYMBOL_PRICE_OMEGA` | 57 | 選擇權/權證 omega |
| `SYMBOL_PRICE_SENSITIVITY` | 58 | 選擇權/權證敏感度 |
| `SYMBOL_COUNT` | 59 | 屬性的總數 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 存取價格常數
bid_property = market_info_pb2.SYMBOL_BID  # = 0
ask_property = market_info_pb2.SYMBOL_ASK  # = 3

# 在方法呼叫中使用
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")
```

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **屬性可用性:** 並非所有屬性都適用於所有商品。商品專屬的屬性請查閱經紀商文件。
* **Tick 值:** 為求精確的獲利/虧損計算,請使用 `SYMBOL_TRADE_TICK_VALUE` 屬性。
* **Volume 限制:** 下單前務必檢查 `SYMBOL_VOLUME_MIN`、`SYMBOL_VOLUME_MAX` 與 `SYMBOL_VOLUME_STEP`。

---

## 🔗 使用範例

### 1) 取得 BID 與 ASK 價格

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得 BID 價格(簡短格式 - 建議做法)
bid_data = await account.symbol_info_double("EURUSD", market_info_pb2.SYMBOL_BID)
print(f"BID: {bid_data.value}")

# 取得 ASK 價格
ask_data = await account.symbol_info_double(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_ASK
)
print(f"ASK: {ask_data.value}")

# 計算 spread
spread = ask_data.value - bid_data.value
print(f"Spread: {spread:.5f}")
```

### 2) 取得交易的 volume 限制

```python
async def get_volume_limits(account: MT5Account, symbol: str):
    """取得商品的 volume 限制條件"""

    # 取得最小 volume
    min_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MIN
    )

    # 取得最大 volume
    max_vol_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_MAX
    )

    # 取得 volume 步進
    step_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_VOLUME_STEP
    )

    print(f"{symbol} 的 volume 限制:")
    print(f"  最小: {min_vol_data.value:.2f} lots")
    print(f"  最大: {max_vol_data.value:.2f} lots")
    print(f"  步進: {step_data.value:.2f} lots")

    return {
        "min": min_vol_data.value,
        "max": max_vol_data.value,
        "step": step_data.value
    }

# 用法:
limits = await get_volume_limits(account, "EURUSD")
```

### 3) 取得 swap 值

```python
async def get_swap_info(account: MT5Account, symbol: str):
    """取得多頭與空頭的 swap 值"""

    # 取得多頭 swap
    long_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_LONG
    )

    # 取得空頭 swap
    short_swap_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SWAP_SHORT
    )

    print(f"{symbol} 的 swap:")
    print(f"  多頭: {long_swap_data.value:.2f}")
    print(f"  空頭: {short_swap_data.value:.2f}")

    return {
        "long": long_swap_data.value,
        "short": short_swap_data.value
    }

# 用法:
swaps = await get_swap_info(account, "GBPUSD")
```

### 4) 取得 tick size 與合約大小

```python
async def get_trading_specs(account: MT5Account, symbol: str):
    """取得 tick size 與合約大小以供精確計算"""

    # 取得 tick size(最小價格變動)
    tick_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_TICK_SIZE
    )

    # 取得合約大小
    contract_size_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_TRADE_CONTRACT_SIZE
    )

    # 取得 point 值
    point_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_POINT
    )

    print(f"{symbol} 的交易規格:")
    print(f"  Tick size: {tick_size_data.value}")
    print(f"  合約大小: {contract_size_data.value}")
    print(f"  Point 值: {point_data.value}")

    return {
        "tick_size": tick_size_data.value,
        "contract_size": contract_size_data.value,
        "point": point_data.value
    }

# 用法:
specs = await get_trading_specs(account, "EURUSD")
```

### 5) 檢查價格是否在工作階段限制內

```python
async def check_price_limits(account: MT5Account, symbol: str, price: float) -> bool:
    """檢查價格是否在目前工作階段的限制內"""

    # 取得工作階段價格限制
    min_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MIN
    )

    max_price_data = await account.symbol_info_double(
        symbol,
        market_info_pb2.SYMBOL_SESSION_PRICE_LIMIT_MAX
    )

    min_price = min_price_data.value
    max_price = max_price_data.value

    if min_price <= price <= max_price:
        print(f"[OK] 價格 {price} 在限制範圍 [{min_price}, {max_price}] 內")
        return True
    else:
        print(f"[ERROR] 價格 {price} 在限制範圍 [{min_price}, {max_price}] 之外")
        return False

# 用法:
is_valid = await check_price_limits(account, "EURUSD", 1.08500)
```

---

## 常見模式

### 下單前驗證 volume

```python
async def validate_volume(account: MT5Account, symbol: str, volume: float) -> bool:
    """驗證 volume 符合商品需求"""

    min_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MIN)
    max_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_MAX)
    step_data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_VOLUME_STEP)

    min_vol = min_data.value
    max_vol = max_data.value
    step = step_data.value

    # 檢查範圍
    if volume < min_vol or volume > max_vol:
        print(f"[ERROR] Volume {volume} 在範圍 [{min_vol}, {max_vol}] 之外")
        return False

    # 檢查步進
    if (volume - min_vol) % step != 0:
        print(f"[ERROR] Volume {volume} 不符合步進 {step}")
        return False

    return True
```

### 取得目前市場價格

```python
async def get_market_price(account: MT5Account, symbol: str, side: str) -> float:
    """取得買入或賣出的目前市場價格"""

    if side.upper() == "BUY":
        # 買單使用 ASK 價格
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_ASK)
    else:
        # 賣單使用 BID 價格
        data = await account.symbol_info_double(symbol, market_info_pb2.SYMBOL_BID)

    return data.value
```

---

## 📚 另請參閱

* [symbol_info_integer](./symbol_info_integer.md) - 取得 integer 屬性
* [symbol_info_string](./symbol_info_string.md) - 取得 string 屬性
* [symbol_params_many](./symbol_params_many.md) - 一次取得所有商品參數
