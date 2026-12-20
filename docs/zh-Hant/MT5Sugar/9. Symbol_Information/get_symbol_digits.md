# 取得商品小數位數 (`get_symbol_digits`)

> **Sugar 方法：** 回傳商品價格的小數位數。

**API 資訊：**

* **方法：** `sugar.get_symbol_digits(symbol)`
* **回傳：** 小數點後的位數（整數）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_symbol_digits(self, symbol: str) -> int
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `int` | 小數位數（例如 EURUSD 為 5、USDJPY 為 3、XAUUSD 為 2） |

---

## 🏛️ 要點

**它的功能：**

- 取得商品價格的小數精度
- 對價格格式化不可或缺
- 用於價格計算
- 經紀商特定的值

**關鍵行為：**

- 外匯主要貨幣對通常為 5 位 (EURUSD: 1.08432)
- JPY 貨幣對通常為 3 位 (USDJPY: 149.385)
- 貴金屬通常為 2 位 (XAUUSD: 2043.50)
- 正確顯示價格所必需
- 用於四捨五入計算

---

## ⚡ 幕後原理

```
MT5Sugar.get_symbol_digits()
    ↓ 呼叫
MT5Service.get_symbol_integer(symbol, SYMBOL_DIGITS)
    ↓ 呼叫
MT5Account.symbol_info_integer()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoInteger(property=SYMBOL_DIGITS)
    ↓ MT5 終端機
    ↓ 回傳 digits 值
```

**呼叫鏈：**

1. Sugar 以 SYMBOL_DIGITS 屬性呼叫 Service.get_symbol_integer()
2. Service 轉發給 Account.symbol_info_integer()
3. Account 以 property enum 傳送 gRPC 請求
4. 終端機擷取該商品的 digits 值
5. 回傳整數（小數位數）

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1697`
- Service: `src/pymt5/mt5_service.py:497`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:951`

---

## 使用時機

**在以下情況使用 `get_symbol_digits()`：**

- 格式化價格以供顯示
- 將價格四捨五入至有效精度
- 計算價格差異
- 記錄價格值
- 建立價格輸入驗證

**不要在以下情況使用：**

- 已有 SymbolInfo（使用 info.digits）
- 已知位數的寫死商品
- 不需要精確格式化
- 處理交易量（而非價格）

---

## 🔗 範例

### 範例 1：正確格式化價格

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def format_prices():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "USDJPY", "XAUUSD"]

    for symbol in symbols:
        # 取得位數
        digits = await sugar.get_symbol_digits(symbol)

        # 取得目前價格
        bid = await sugar.get_bid(symbol)

        # 以正確精度格式化
        formatted = f"{bid:.{digits}f}"

        print(f"{symbol}: {formatted} ({digits} 位)")

# 輸出:
# EURUSD: 1.08432 (5 位)
# USDJPY: 149.385 (3 位)
# XAUUSD: 2043.50 (2 位)
```

### 範例 2：將價格四捨五入至有效精度

```python
async def round_price():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 使用者計算出自訂價格
    calculated_price = 1.084567890123  # 小數太多

    # 取得有效精度
    digits = await sugar.get_symbol_digits(symbol)

    # 四捨五入至有效精度
    valid_price = round(calculated_price, digits)

    print(f"計算值: {calculated_price}")
    print(f"已四捨五入 ({digits} 位): {valid_price:.{digits}f}")

    # 現在可以安全地用於訂單
    ticket = await sugar.buy_limit(
        symbol,
        volume=0.1,
        price=valid_price
    )

# 輸出:
# 計算值: 1.084567890123
# 已四捨五入 (5 位): 1.08457
```

### 範例 3：計算 pip 值

```python
async def calculate_pips():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 取得兩個價格
    price1 = 1.08432
    price2 = 1.08567

    # 取得位數以判斷 pip 大小
    digits = await sugar.get_symbol_digits(symbol)

    # 計算差異
    diff = abs(price2 - price1)

    # 依位數轉換為 pips
    if digits == 5 or digits == 3:
        # 5 位報價: 1 pip = 10 points
        pips = diff * (10 ** (digits - 1)) / 10
    elif digits == 4 or digits == 2:
        # 4 位報價: 1 pip = 1 point
        pips = diff * (10 ** digits)
    else:
        pips = 0

    print(f"{symbol} ({digits} 位):")
    print(f"價格 1: {price1:.{digits}f}")
    print(f"價格 2: {price2:.{digits}f}")
    print(f"差異: {pips:.1f} pips")

# 輸出:
# EURUSD (5 位):
# 價格 1: 1.08432
# 價格 2: 1.08567
# 差異: 13.5 pips
```

---

## 常見陷阱

**陷阱 1：寫死位數**
```python
# 錯誤: 位數可能因經紀商而異
price = 1.08432
formatted = f"{price:.5f}"  # 假設為 5 位

# 對某些經紀商可行，對其他則失敗
```

**解法：** 務必動態取得
```python
digits = await sugar.get_symbol_digits(symbol)
formatted = f"{price:.{digits}f}"
```

**陷阱 2：混淆 digits 與 point**
```python
# 錯誤: digits != point 值
digits = await sugar.get_symbol_digits("EURUSD")  # 回傳 5

# 這與 point (0.00001) 不同
point = 10 ** -digits  # 0.00001 ✓
```

**解法：** 使用 SymbolInfo 取得 point
```python
info = await sugar.get_symbol_info("EURUSD")
digits = info.digits  # 5
point = info.point    # 0.00001
```

**陷阱 3：使用錯誤的小數分隔符號**
```python
# 系統地區設定可能使用逗號
import locale
locale.setlocale(locale.LC_ALL, 'de_DE')

price = 1.08432
formatted = f"{price:.5f}"  # 在某些地區設定可能印出 "1,08432"

# MT5 預期句點，而非逗號
```

**解法：** 強制使用句點分隔符號
```python
# MT5 一律使用句點
formatted = f"{price:.{digits}f}".replace(',', '.')

# 或使用明確格式化
formatted = "{:.{}f}".format(price, digits)
```

---

## 專業提示

**提示 1：價格格式化輔助函式**
```python
async def format_price(sugar, symbol, price):
    """以商品的正確精度格式化價格。"""
    digits = await sugar.get_symbol_digits(symbol)
    return f"{price:.{digits}f}"

# 用法
bid = await sugar.get_bid("EURUSD")
formatted = await format_price(sugar, "EURUSD", bid)
print(f"BID: {formatted}")
```

**提示 2：價格驗證器**
```python
async def validate_price_precision(sugar, symbol, price):
    """檢查價格是否具有有效精度。"""
    digits = await sugar.get_symbol_digits(symbol)

    # 四捨五入至有效精度
    rounded = round(price, digits)

    # 檢查是否改變
    if rounded != price:
        print(f"警告: 價格 {price} 已四捨五入為 {rounded:.{digits}f}")
        return rounded

    return price

# 用法
price = 1.084567890  # 小數太多
valid_price = await validate_price_precision(sugar, "EURUSD", price)
```

**提示 3：多商品價格表**
```python
async def price_table(sugar, symbols):
    """顯示多個商品的格式化價格。"""
    print(f"{'Symbol':<10} {'BID':<12} {'ASK':<12} {'Spread'}")
    print("-" * 50)

    for symbol in symbols:
        digits = await sugar.get_symbol_digits(symbol)
        bid = await sugar.get_bid(symbol)
        ask = await sugar.get_ask(symbol)
        spread = ask - bid

        print(f"{symbol:<10} "
              f"{bid:<12.{digits}f} "
              f"{ask:<12.{digits}f} "
              f"{spread:.{digits}f}")

# 用法
await price_table(sugar, ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD"])

# 輸出:
# Symbol     BID          ASK          Spread
# --------------------------------------------------
# EURUSD     1.08432      1.08445      0.00013
# GBPUSD     1.26789      1.26805      0.00016
# USDJPY     149.385      149.398      0.013
# XAUUSD     2043.50      2043.80      0.30
```

---

## 📚 另請參閱

- [get_symbol_info](get_symbol_info.md) - 取得完整商品資訊（含 digits）
- [get_bid](../3.%20Prices_Quotes/get_bid.md) - 取得目前 BID 價格
- [get_ask](../3.%20Prices_Quotes/get_ask.md) - 取得目前 ASK 價格
