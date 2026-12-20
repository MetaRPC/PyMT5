# 商品是否可用 (`is_symbol_available`)

> **Sugar 方法：** 檢查交易商品是否存在且可用。

**API 資訊：**

* **方法：** `sugar.is_symbol_available(symbol)`
* **回傳：** 表示商品是否存在的布林值
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def is_symbol_available(self, symbol: str) -> bool
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 要檢查的交易商品（例如 "EURUSD"） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `bool` | 商品存在且可用則為 `True`，否則為 `False` |

---

## 🏛️ 要點

**它的功能：**

- 檢查商品是否存在於經紀商
- 驗證商品目前是否可用
- 交易前的快速驗證
- 回傳布林值 (True/False)

**關鍵行為：**

- 若商品不存在則回傳 False
- 若商品被停用則回傳 False
- 商品名稱區分大小寫
- 快速的單一查詢（非批次）
- 不檢查商品是否可交易（只檢查是否存在）

---

## ⚡ 幕後原理

```
MT5Sugar.is_symbol_available()
    ↓ 呼叫
MT5Service.symbol_exist(symbol)
    ↓ 呼叫
MT5Account.symbol_exist()
    ↓ gRPC protobuf
MarketInfoService.SymbolExist()
    ↓ MT5 終端機
    ↓ 回傳 (exists: bool, _)
```

**呼叫鏈：**

1. Sugar 以商品名稱呼叫 Service.symbol_exist()
2. Service 轉發給 Account.symbol_exist()
3. Account 傳送 gRPC 請求至終端機
4. 終端機檢查商品是否存在
5. 回傳 tuple (exists: bool, unknown)
6. Sugar 擷取並回傳 exists 布林值

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1672`
- Service: `src/pymt5/mt5_service.py:567`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:730`

---

## 使用時機

**在以下情況使用 `is_symbol_available()`：**

- 交易前驗證使用者輸入
- 取得資訊前檢查商品是否存在
- 交易迴圈中的錯誤預防
- 設定中的商品驗證
- 建立安全的交易應用程式

**不要在以下情況使用：**

- 已知商品存在（略過檢查）
- 需要完整商品資訊（使用 `get_symbol_info()`）
- 列出所有商品（使用 `get_all_symbols()`）
- 商品已寫死且已知有效

---

## 🔗 範例

### 範例 1：交易前驗證商品

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def safe_trade():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 檢查商品是否存在
    if await sugar.is_symbol_available(symbol):
        print(f"{symbol} 可用")

        # 可以安全交易
        ticket = await sugar.buy_market(symbol, volume=0.1)
        print(f"訂單已下: {ticket}")
    else:
        print(f"{symbol} 在此經紀商無法使用")

# 輸出:
# EURUSD 可用
# 訂單已下: 123456789
```

### 範例 2：驗證使用者輸入

```python
async def validate_user_symbol():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 使用者提供商品
    user_symbol = input("輸入商品: ").upper()

    # 驗證
    if not await sugar.is_symbol_available(user_symbol):
        print(f"錯誤: '{user_symbol}' 無法使用")
        print("請檢查商品名稱後再試一次")
        return

    # 以有效商品繼續
    info = await sugar.get_symbol_info(user_symbol)
    print(f"{user_symbol}: BID={info.bid}, ASK={info.ask}")

# 範例互動:
# 輸入商品: FAKEUSD
# 錯誤: 'FAKEUSD' 無法使用
# 請檢查商品名稱後再試一次
```

### 範例 3：驗證商品清單

```python
async def validate_watchlist():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 使用者的關注清單
    watchlist = ["EURUSD", "GBPUSD", "FAKEUSD", "USDJPY", "XAUUSD"]

    # 驗證所有商品
    valid_symbols = []
    invalid_symbols = []

    for symbol in watchlist:
        if await sugar.is_symbol_available(symbol):
            valid_symbols.append(symbol)
        else:
            invalid_symbols.append(symbol)

    print(f"有效商品 ({len(valid_symbols)}): {valid_symbols}")
    print(f"無效商品 ({len(invalid_symbols)}): {invalid_symbols}")

# 輸出:
# 有效商品 (4): ['EURUSD', 'GBPUSD', 'USDJPY', 'XAUUSD']
# 無效商品 (1): ['FAKEUSD']
```

---

## 常見陷阱

**陷阱 1：區分大小寫**
```python
# 錯誤: 商品大小寫有差
exists = await sugar.is_symbol_available("eurusd")
# 若經紀商使用 "EURUSD" 則回傳 False
```

**解法：** 務必使用大寫
```python
symbol = "eurusd"
exists = await sugar.is_symbol_available(symbol.upper())
```

**陷阱 2：假設可用就等於可交易**
```python
# 商品存在，但現在可能無法交易
if await sugar.is_symbol_available("EURUSD"):
    # 商品存在，但可能是:
    # - 市場關閉
    # - 交易被停用
    # - 保證金不足
    await sugar.buy_market("EURUSD", volume=0.1)  # 仍可能失敗
```

**解法：** 另外處理交易 error
```python
if await sugar.is_symbol_available("EURUSD"):
    try:
        ticket = await sugar.buy_market("EURUSD", volume=0.1)
    except Exception as e:
        print(f"交易失敗: {e}")
```

**陷阱 3：每次操作前都檢查**
```python
# 多餘的檢查
if await sugar.is_symbol_available("EURUSD"):
    info = await sugar.get_symbol_info("EURUSD")  # 本身已驗證

if await sugar.is_symbol_available("EURUSD"):
    bid = await sugar.get_bid("EURUSD")  # 也會驗證
```

**解法：** 檢查一次，然後繼續
```python
# 單次驗證
if await sugar.is_symbol_available("EURUSD"):
    # 所有後續呼叫都會成功
    info = await sugar.get_symbol_info("EURUSD")
    bid = await sugar.get_bid("EURUSD")
```

---

## 專業提示

**提示 1：帶後備的驗證**
```python
async def get_symbol_with_fallback(primary, fallback):
    """嘗試主要商品，若無法使用則改用後備。"""
    if await sugar.is_symbol_available(primary):
        return primary
    elif await sugar.is_symbol_available(fallback):
        print(f"{primary} 無法使用，改用 {fallback}")
        return fallback
    else:
        raise ValueError(f"Neither {primary} nor {fallback} available")

# 用法
symbol = await get_symbol_with_fallback("EURUSD", "EURUSD.a")
```

**提示 2：批次驗證輔助函式**
```python
async def validate_symbols(symbols: List[str]) -> dict:
    """高效地驗證多個商品。"""
    results = {}

    for symbol in symbols:
        results[symbol] = await sugar.is_symbol_available(symbol)

    return results

# 用法
symbols = ["EURUSD", "GBPUSD", "FAKEUSD"]
results = await validate_symbols(symbols)

valid = [s for s, exists in results.items() if exists]
invalid = [s for s, exists in results.items() if not exists]

print(f"有效: {valid}")
print(f"無效: {invalid}")
```

**提示 3：安全的商品取得器**
```python
async def get_symbol_info_safe(symbol: str):
    """以存在性檢查取得商品資訊。"""
    if not await sugar.is_symbol_available(symbol):
        raise ValueError(f"Symbol '{symbol}' not available")

    return await sugar.get_symbol_info(symbol)

# 用法
try:
    info = await get_symbol_info_safe("EURUSD")
    print(f"已取得資訊: {info.name}")
except ValueError as e:
    print(f"錯誤: {e}")
```

---

## 📚 另請參閱

- [get_symbol_info](get_symbol_info.md) - 取得完整商品資訊
- [get_all_symbols](get_all_symbols.md) - 列出所有可用商品
- [get_symbol_digits](get_symbol_digits.md) - 取得小數位數
