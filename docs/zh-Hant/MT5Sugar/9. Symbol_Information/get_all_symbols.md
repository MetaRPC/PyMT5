# 取得所有商品 (`get_all_symbols`)

> **Sugar 方法：** 回傳所有可用交易商品的完整清單。

**API 資訊：**

* **方法：** `sugar.get_all_symbols()`
* **回傳：** 商品名稱清單（字串）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 輸入參數

不需要參數。

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `List[str]` | 所有可用商品名稱的清單（例如 ["EURUSD", "GBPUSD", ...]） |

---

## 🏛️ 要點

**它的功能：**

- 取得經紀商上所有可用商品的完整清單
- 使用具分頁的最佳化批次取得
- 每頁回傳 100 個商品
- 比個別商品查詢更有效率

**關鍵行為：**

- 自動處理分頁
- 回傳所有商品（不只是可見的）
- 每次請求取得 100 個商品
- 可能回傳數百個商品
- 只回傳商品名稱（非完整資訊）

---

## ⚡ 幕後原理

```
MT5Sugar.get_all_symbols()
    ↓ 以分頁迴圈處理（每頁 100 個）
    ↓ 呼叫
MT5Service.get_symbol_params_many(name_filter=None)
    ↓ 呼叫
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 終端機
    ↓ 從 SymbolParams 擷取商品名稱
```

**呼叫鏈：**

1. Sugar 啟動分頁迴圈 (page=1, size=100)
2. Sugar 以無篩選呼叫 Service.get_symbol_params_many()
3. Service 轉發給 Account.symbol_params_many()
4. Account 傳送 gRPC 請求至終端機
5. Sugar 從每個 SymbolParams 擷取 name
6. 持續分頁直到取得所有商品
7. 回傳商品名稱的完整清單

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 使用時機

**在以下情況使用 `get_all_symbols()`：**

- 建立商品選擇 UI
- 掃描所有商品尋找機會
- 驗證商品清單
- 探索可用的金融商品
- 商品自動完成功能

**不要在以下情況使用：**

- 只需要特定商品（直接寫死）
- 只需要外匯對（使用篩選方式）
- 需要完整商品資訊（使用 `get_symbol_info()`）
- 檢查單一商品是否存在（使用 `is_symbol_available()`）

---

## 🔗 範例

### 範例 1：列出所有可用商品

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def list_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得所有商品
    symbols = await sugar.get_all_symbols()

    print(f"可用商品總數: {len(symbols)}")
    print(f"前 10 個商品: {symbols[:10]}")

# 輸出:
# 可用商品總數: 358
# 前 10 個商品: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### 範例 2：只尋找外匯對

```python
async def find_forex_pairs():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得所有商品
    all_symbols = await sugar.get_all_symbols()

    # 常見的外匯貨幣代碼
    currencies = ['EUR', 'USD', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'NZD']

    # 篩選外匯對（兩種貨幣都在常見清單中）
    forex_pairs = [
        s for s in all_symbols
        if len(s) == 6 and s[:3] in currencies and s[3:] in currencies
    ]

    print(f"外匯對: {len(forex_pairs)}")
    print(forex_pairs)

# 輸出:
# 外匯對: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### 範例 3：搜尋特定商品

```python
async def search_symbols():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得所有商品
    all_symbols = await sugar.get_all_symbols()

    # 尋找黃金商品
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"黃金商品: {gold_symbols}")

    # 尋找 EUR 對
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR 對 ({len(eur_pairs)}): {eur_pairs}")

    # 尋找加密貨幣
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"加密貨幣: {crypto}")
```

---

## 常見陷阱

**陷阱 1：預期結果已排序**
```python
# 商品可能不是依字母順序排列
symbols = await sugar.get_all_symbols()
# 順序取決於經紀商的回應
```

**解法：** 若需要則手動排序
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**陷阱 2：未快取結果**
```python
# 重複取得所有商品很慢
for i in range(10):
    symbols = await sugar.get_all_symbols()  # 慢！
    # 用 symbols 做些事
```

**解法：** 快取清單
```python
# 取得一次
symbols_cache = await sugar.get_all_symbols()

# 使用快取清單
for i in range(10):
    # 使用 symbols_cache
    pass
```

**陷阱 3：假設所有商品都可交易**
```python
# 並非所有商品目前都可交易
symbols = await sugar.get_all_symbols()

# 有些可能被停用或受限
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # 可能失敗！
```

**解法：** 先檢查商品是否可交易
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # 檢查可用性
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # 現在可以安全交易
        pass
```

---

## 專業提示

**提示 1：以 TTL 快取商品**
```python
from datetime import datetime, timedelta

class SymbolCache:
    def __init__(self, ttl_minutes=60):
        self.symbols = None
        self.last_fetch = None
        self.ttl = timedelta(minutes=ttl_minutes)

    async def get_symbols(self, sugar):
        """以 1 小時快取取得商品。"""
        now = datetime.now()

        if self.symbols is None or (now - self.last_fetch) > self.ttl:
            self.symbols = await sugar.get_all_symbols()
            self.last_fetch = now

        return self.symbols

# 用法
cache = SymbolCache(ttl_minutes=60)
symbols = await cache.get_symbols(sugar)
```

**提示 2：依類型將商品分組**
```python
from collections import defaultdict

async def group_symbols_by_type():
    """將商品分組為類別。"""
    symbols = await sugar.get_all_symbols()

    groups = defaultdict(list)

    for symbol in symbols:
        if 'XAU' in symbol or 'GOLD' in symbol:
            groups['貴金屬'].append(symbol)
        elif 'BTC' in symbol or 'ETH' in symbol:
            groups['加密貨幣'].append(symbol)
        elif len(symbol) == 6:  # 可能是外匯
            groups['外匯'].append(symbol)
        else:
            groups['其他'].append(symbol)

    for category, syms in groups.items():
        print(f"{category}: {len(syms)} 個商品")
```

**提示 3：建立商品自動完成**
```python
async def autocomplete_symbol(prefix: str):
    """自動完成商品名稱。"""
    all_symbols = await sugar.get_all_symbols()

    # 尋找符合項
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # 回傳前 10 個符合項

# 用法
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 另請參閱

- [get_symbol_info](get_symbol_info.md) - 取得完整商品參數
- [is_symbol_available](is_symbol_available.md) - 檢查商品是否存在
- [get_symbol_digits](get_symbol_digits.md) - 取得商品的小數位數
