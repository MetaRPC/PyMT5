# 取得商品 String 屬性

> **請求:** 取得商品的 string 類型屬性值。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_info_string(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolInfoString`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolInfoString(SymbolInfoStringRequest) -> SymbolInfoStringReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolInfoString(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 取得商品的單一 string 類型屬性值(DESCRIPTION、CURRENCY_BASE、PATH 等)。
* **為何需要它。** 取得特定的文字商品屬性,例如貨幣代碼、說明與中繼資料。
* **何時使用。** 多個屬性請使用 `symbol_params_many()`。單一屬性查詢請使用此方法。

---

## 🎯 用途

用它來查詢特定的 string 商品屬性:

* 取得商品說明與顯示名稱
* 取得貨幣代碼(基礎、獲利、保證金)
* 檢查商品路徑與分類
* 取得交易所與 ISIN 資訊
* 查詢商品公式與中繼資料
* 檢查銀行與國家資訊

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_info_string - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_info_string_HOW.md)**

---

## 方法簽章

```python
async def symbol_info_string(
    self,
    symbol: str,
    property: market_info_pb2.SymbolInfoStringProperty,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
) -> market_info_pb2.SymbolInfoStringData
```

**請求訊息:**

```protobuf
message SymbolInfoStringRequest {
  string symbol = 1;
  SymbolInfoStringProperty type = 2;
}
```

**回覆訊息:**

```protobuf
message SymbolInfoStringReply {
  oneof response {
    SymbolInfoStringData data = 1;
    Error error = 2;
  }
}

message SymbolInfoStringData {
  string value = 1;
}
```

---

## 🔽 輸入

| 參數        | 類型                             | 說明                                           |
| ----------- | -------------------------------- | ---------------------------------------------- |
| `symbol`    | `str`(必填)                 | 商品名稱                                    |
| `property`  | `SymbolInfoStringProperty` (enum) | 要取得的屬性(DESCRIPTION、PATH 等) |
| `deadline`    | `datetime`(選用)             | gRPC 呼叫的 deadline(UTC datetime) |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event |

---

## ⬆️ 輸出

| 欄位    | 類型     | Python 類型 | 說明                        |
| ------- | -------- | ----------- | ---------------------------------- |
| `value` | `string` | `str`       | 屬性的 string 值   |

**回傳值:** 此方法回傳 `SymbolInfoStringData` 物件,其 `value` 欄位包含所請求的屬性。

---

## 🧱 相關 enum(來自 proto)

> **備註:** 在 Python 程式碼中,請使用來自 market_info 模組的完整 enum 路徑。

### `SymbolInfoStringProperty`

定義於 `mt5-term-api-market-info.proto`。

| 常數 | 值 | 說明 |
|----------|-------|-------------|
| `SYMBOL_BASIS` | 0 | 商品基礎 |
| `SYMBOL_CATEGORY` | 1 | 商品類別 |
| `SYMBOL_COUNTRY` | 2 | 商品國家 |
| `SYMBOL_SECTOR_NAME` | 3 | 類股名稱 |
| `SYMBOL_INDUSTRY_NAME` | 4 | 產業名稱 |
| `SYMBOL_CURRENCY_BASE` | 5 | 基礎貨幣 |
| `SYMBOL_CURRENCY_PROFIT` | 6 | 獲利貨幣 |
| `SYMBOL_CURRENCY_MARGIN` | 7 | 保證金貨幣 |
| `SYMBOL_BANK` | 8 | 報價來源銀行 |
| `SYMBOL_DESCRIPTION` | 9 | 商品說明 |
| `SYMBOL_EXCHANGE` | 10 | 交易所名稱 |
| `SYMBOL_FORMULA` | 11 | Custom 商品的公式 |
| `SYMBOL_ISIN` | 12 | ISIN 代碼 |
| `SYMBOL_PAGE` | 13 | 網頁 URL |
| `SYMBOL_PATH` | 14 | 商品在商品樹中的路徑 |

**在 Python 中的用法:**
```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得商品說明
desc = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_DESCRIPTION)
print(f"說明: {desc.value}")

# 取得貨幣對
base = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_BASE)
profit = await account.symbol_info_string("EURUSD", market_info_pb2.SYMBOL_CURRENCY_PROFIT)
print(f"貨幣對: {base.value}/{profit.value}")
```

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護,可透過 `execute_with_reconnect` 自動重新連線以對抗暫時性的 gRPC 錯誤。
* **預設逾時:** 若 `deadline` 為 `None`,此方法將無限期等待(或直到伺服器逾時)。
* **存取該值:** 回傳的 `SymbolInfoStringData` 物件有一個 `.value` 欄位,包含該 string。
* **貨幣屬性:** CURRENCY_BASE、CURRENCY_PROFIT 與 CURRENCY_MARGIN 對於保證金與獲利計算至關重要。
* **路徑格式:** SYMBOL_PATH 使用反斜線分隔(例如 "Forex\\Majors\\EURUSD")。
* **空值:** 若經紀商未設定,某些屬性可能回傳空字串。
* **ISIN 代碼:** 僅適用於股票與債券等證券。

---

## 🔗 使用範例

### 1) 取得商品說明

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得商品說明
result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_DESCRIPTION
)
print(f"說明: {result.value}")  # 輸出: 說明: Euro vs US Dollar
```

### 2) 取得貨幣三元組(基礎、獲利、保證金)

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

# 取得全部三種貨幣代碼
base = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_BASE
)

profit = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
)

margin = await account.symbol_info_string(
    symbol="XAUUSD",
    property=market_info_pb2.SYMBOL_CURRENCY_MARGIN
)

print(f"XAUUSD 貨幣:")
print(f"  基礎: {base.value}")      # XAU (黃金)
print(f"  獲利: {profit.value}")  # USD
print(f"  保證金: {margin.value}")  # USD
```

### 3) 取得商品路徑並解析階層

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="EURUSD",
    property=market_info_pb2.SYMBOL_PATH
)

# 解析路徑階層
path = result.value
folders = path.split("\\")

print(f"商品路徑: {path}")
print(f"階層: {' > '.join(folders)}")
# 輸出: 階層: Forex > Majors > EURUSD
```

### 4) 取得股票的 ISIN 代碼

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="AAPL",
    property=market_info_pb2.SYMBOL_ISIN
)

if result.value:
    print(f"AAPL ISIN: {result.value}")
else:
    print("ISIN 不可用")
```

### 5) 取得交易所名稱

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

result = await account.symbol_info_string(
    symbol="BTCUSD",
    property=market_info_pb2.SYMBOL_EXCHANGE
)

print(f"交易所: {result.value}")
```

### 6) 顯示商品中繼資料

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2

async def display_symbol_metadata(account, symbol: str):
    """顯示商品的完整 string 中繼資料"""

    # 取得說明
    desc = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_DESCRIPTION
    )

    # 取得路徑
    path = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_PATH
    )

    # 取得貨幣
    base_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_BASE
    )

    profit_curr = await account.symbol_info_string(
        symbol=symbol,
        property=market_info_pb2.SYMBOL_CURRENCY_PROFIT
    )

    print(f"商品中繼資料: {symbol}")
    print(f"  說明: {desc.value}")
    print(f"  路徑: {path.value}")
    print(f"  基礎貨幣: {base_curr.value}")
    print(f"  獲利貨幣: {profit_curr.value}")

# 用法
await display_symbol_metadata(account, "EURUSD")
```

### 7) 取得商品並設定逾時

```python
import MetaRpcMT5.mt5_term_api_market_info_pb2 as market_info_pb2
from datetime import datetime, timedelta, timezone

deadline = datetime.now(timezone.utc) + timedelta(seconds=3)

try:
    result = await account.symbol_info_string(
        symbol="GBPUSD",
        property=market_info_pb2.SYMBOL_DESCRIPTION,
        deadline=deadline
    )
    print(f"說明: {result.value}")
except Exception as e:
    print(f"逾時或錯誤: {e}")
```

---

## 📚 另請參閱

* [symbol_info_double](./symbol_info_double.md) - 取得 double 屬性
* [symbol_info_integer](./symbol_info_integer.md) - 取得 integer 屬性
* [symbol_params_many](./symbol_params_many.md) - 一次取得所有商品參數
