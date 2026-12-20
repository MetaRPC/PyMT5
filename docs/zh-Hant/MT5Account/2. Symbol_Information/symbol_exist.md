# 檢查商品是否存在

> **請求:** 檢查指定名稱的商品是否存在於交易平台。

**API 資訊:**

* **低階 API:** `MT5Account.symbol_exist(...)`(定義於 `package/MetaRpcMT5/mt5_account.py`)
* **gRPC 服務:** `mt5_term_api.MarketInfo`
* **Proto 定義:** `SymbolExist`(定義於 `mt5-term-api-market-info.proto`)

### RPC

* **服務:** `mt5_term_api.MarketInfo`
* **方法:** `SymbolExist(SymbolExistRequest) -> SymbolExistReply`
* **低階用戶端(產生的):** `MarketInfoStub.SymbolExist(request, metadata, timeout)`

## 💬 重點摘要

* **它是什麼。** 檢查商品是否存在,以及它是 standard 還是 custom。
* **為何需要它。** 在交易或查詢資料前驗證商品名稱。
* **何時使用。** 在交易或訂閱商品資料前使用。

---

## 🎯 用途

用它來驗證商品:

* 檢查商品是否存在於平台
* 辨識 standard 與 custom 商品
* 驗證使用者輸入
* 防止查詢不存在的商品時發生錯誤
* 交易前驗證

---

## 📚 教學

如需附帶範例的詳細逐行說明,請參閱:
**-> [symbol_exist - 運作方式](../HOW_IT_WORK/2. Symbol_information_HOW/symbol_exist_HOW.md)**

---

## 方法簽章

```python
async def symbol_exist(
    self,
    symbol: str,
    deadline: Optional[datetime] = None,
    cancellation_event: Optional[asyncio.Event] = None,
)
```

**請求訊息:**

```protobuf
message SymbolExistRequest {
  string name = 1;
}
```

**回覆訊息:**

```protobuf
message SymbolExistReply {
  oneof response {
    SymbolExistData data = 1;
    Error error = 2;
  }
}

message SymbolExistData {
  bool exists = 1;
  bool is_custom = 2;
}
```

---

## 🔽 輸入

| 參數          | 類型                    | 說明                                                    |
| ------------- | ----------------------- | ------------------------------------------------------- |
| `symbol`      | `str`(必填)        | 要檢查的商品名稱                                    |
| `deadline`    | `datetime`(選用)   | gRPC 呼叫的 deadline(UTC datetime)              |
| `cancellation_event` | `asyncio.Event`(選用) | 用於取消操作的 event                    |

---

## ⬆️ 輸出 - `SymbolExistData`

| 欄位        | 類型   | Python 類型 | 說明                                      |
| ----------- | ------ | ----------- | ------------------------------------------------ |
| `exists`    | `bool` | `bool`      | 若商品存在則為 True                            |
| `is_custom` | `bool` | `bool`      | 若商品為 custom(非 standard)則為 True          |

---

## 🧩 備註與提示

* **自動重新連線:** 內建保護以對抗暫時性的 gRPC 錯誤。
* **區分大小寫:** 商品名稱區分大小寫。

---

## 🔗 使用範例

### 1) 檢查商品是否存在

```python
async def main():
    account = MT5Account(...)
    await account.connect_by_server_name("MetaQuotes-Demo")

    data = await account.symbol_exist(symbol="EURUSD")

    if data.exists:
        symbol_type = "custom" if data.is_custom else "standard"
        print(f"[OK] EURUSD 存在 ({symbol_type})")
    else:
        print("[ERROR] EURUSD 不存在")
```

### 2) 交易前驗證商品

```python
async def validate_symbol(account: MT5Account, symbol: str) -> bool:
    """交易前驗證商品存在"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        print(f"[ERROR] 商品 {symbol} 不存在")
        return False

    print(f"[OK] 商品 {symbol} 已驗證")
    return True

# 用法:
if await validate_symbol(account, "EURUSD"):
    # 下單
    pass
```

### 3) 檢查多個商品

```python
async def check_symbols(account: MT5Account, symbols: list[str]):
    """檢查哪些商品存在"""
    results = {}

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        results[symbol] = data.exists

    # 列印結果
    for symbol, exists in results.items():
        status = "[OK]" if exists else "[ERROR]"
        print(f"{status} {symbol}: {'存在' if exists else '找不到'}")

    return results

# 用法:
symbols = ["EURUSD", "GBPUSD", "INVALID"]
await check_symbols(account, symbols)
```

### 4) 過濾有效商品

```python
async def filter_valid_symbols(
    account: MT5Account,
    symbols: list[str]
) -> list[str]:
    """過濾掉不存在的商品"""
    valid_symbols = []

    for symbol in symbols:
        data = await account.symbol_exist(symbol=symbol)
        if data.exists:
            valid_symbols.append(symbol)

    print(f"[OK] {len(symbols)} 個商品中有 {len(valid_symbols)} 個有效")
    return valid_symbols

# 用法:
symbols = ["EURUSD", "GBPUSD", "INVALID_SYMBOL"]
valid = await filter_valid_symbols(account, symbols)
```

### 5) 辨識 custom 商品

```python
async def get_symbol_type(account: MT5Account, symbol: str) -> str:
    """取得商品類型(standard/custom/not found)"""
    data = await account.symbol_exist(symbol=symbol)

    if not data.exists:
        return "not_found"
    return "custom" if data.is_custom else "standard"

# 用法:
symbol_type = await get_symbol_type(account, "EURUSD")
print(f"EURUSD 類型: {symbol_type}")
```

---

## 常見模式

### 快速存在檢查

```python
async def symbol_exists(account: MT5Account, symbol: str) -> bool:
    """快速檢查商品是否存在"""
    data = await account.symbol_exist(symbol=symbol)
    return data.exists
```

---

## 📚 另請參閱

* [symbols_total](./symbols_total.md) - 取得商品總數
* [symbol_name](./symbol_name.md) - 依索引取得商品名稱
* [symbol_select](./symbol_select.md) - 從 Market Watch 新增/移除商品
