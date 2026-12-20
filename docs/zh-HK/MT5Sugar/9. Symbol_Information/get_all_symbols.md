# 攞所有商品 (`get_all_symbols`)

> **Sugar 方法：** 回傳所有可用交易商品的完整清單。

**API 資訊：**

* **方法：** `sugar.get_all_symbols()`
* **回傳：** 商品名稱清單（字串）
* **層級：** HIGH (MT5Sugar)

---

## 方法簽名

```python
async def get_all_symbols(self) -> List[str]
```

---

## 🔽 輸入參數

唔使參數。

---

## 回傳值

| 型別 | 說明 |
|------|-------------|
| `List[str]` | 所有可用商品名稱的清單（例如 ["EURUSD", "GBPUSD", ...]） |

---

## 🏛️ 重點

**佢做啲咩：**

- 取得券商上所有可用商品的完整清單
- 用具分頁的優化批次取得
- 每頁回傳 100 個商品
- 比逐個商品查詢更有效率

**重點行為：**

- 自動處理分頁
- 回傳所有商品（不只是可見嘅）
- 每次請求攞 100 個商品
- 可能回傳數百個商品
- 淨係回傳商品名稱（非完整資訊）

---

## ⚡ 背後原理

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
2. Sugar 以冇篩選呼叫 Service.get_symbol_params_many()
3. Service 轉發畀 Account.symbol_params_many()
4. Account 傳送 gRPC 請求至終端機
5. Sugar 從每個 SymbolParams 提取 name
6. 持續分頁直到攞晒所有商品
7. 回傳商品名稱的完整清單

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1642`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 幾時用

**以下情況適合用 `get_all_symbols()`：**

- 建立商品選擇 UI
- 掃描所有商品尋找機會
- 驗證商品清單
- 探索可用的交易品種
- 商品自動完成功能

**以下情況唔好用：**

- 只需要指定商品（直接寫死）
- 只需要外匯對（用篩選方式）
- 需要完整商品資料（用 `get_symbol_info()`）
- 檢查單一商品是否存在（用 `is_symbol_available()`）

---

## 🔗 例子

### 例子 1：列出所有可用商品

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

    # 攞所有商品
    symbols = await sugar.get_all_symbols()

    print(f"可用商品總數: {len(symbols)}")
    print(f"前 10 個商品: {symbols[:10]}")

# 輸出：
# 可用商品總數: 358
# 前 10 個商品: ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', 'CADCHF', 'CADJPY', 'CHFJPY', 'EURAUD', 'EURCAD']
```

### 例子 2：只尋找外匯對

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

    # 攞所有商品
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

# 輸出：
# 外匯對: 28
# ['AUDCAD', 'AUDCHF', 'AUDJPY', 'AUDNZD', 'AUDUSD', ...]
```

### 例子 3：搜尋指定商品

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

    # 攞所有商品
    all_symbols = await sugar.get_all_symbols()

    # 搵黃金商品
    gold_symbols = [s for s in all_symbols if 'XAU' in s or 'GOLD' in s]
    print(f"黃金商品: {gold_symbols}")

    # 搵 EUR 對
    eur_pairs = [s for s in all_symbols if s.startswith('EUR')]
    print(f"EUR 對 ({len(eur_pairs)}): {eur_pairs}")

    # 搵加密貨幣
    crypto = [s for s in all_symbols if 'BTC' in s or 'ETH' in s]
    print(f"加密貨幣: {crypto}")
```

---

## 常見陷阱

**陷阱 1：以為會結果已排序**
```python
# 商品可能不是依字母順序排列
symbols = await sugar.get_all_symbols()
# 順序取決於券商的回應
```

**點搞：** 若需要則手動排序
```python
symbols = await sugar.get_all_symbols()
symbols_sorted = sorted(symbols)
```

**陷阱 2：未快取結果**
```python
# 重複攞晒所有商品很慢
for i in range(10):
    symbols = await sugar.get_all_symbols()  # 慢！
    # 用 symbols 做些事
```

**點搞：** 快取清單
```python
# 攞一次
symbols_cache = await sugar.get_all_symbols()

# 用快取清單
for i in range(10):
    # 用 symbols_cache
    pass
```

**陷阱 3：以為所有商品都可交易**
```python
# 並唔係所有商品而家都可交易
symbols = await sugar.get_all_symbols()

# 有啲可能被停用或受限
for symbol in symbols:
    await sugar.buy_market(symbol, volume=0.01)  # 可能失敗！
```

**點搞：** 先檢查商品是否可交易
```python
symbols = await sugar.get_all_symbols()

for symbol in symbols:
    # 檢查可用性
    is_available = await sugar.is_symbol_available(symbol)

    if is_available:
        # 而家可以安心落單
        pass
```

---

## 實戰貼士

**貼士 1：以 TTL 快取商品**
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

**貼士 2：依類型將商品分組**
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

**貼士 3：建立商品自動完成**
```python
async def autocomplete_symbol(prefix: str):
    """自動完成商品名稱。"""
    all_symbols = await sugar.get_all_symbols()

    # 搵符合項
    matches = [s for s in all_symbols if s.startswith(prefix.upper())]

    return matches[:10]  # 回傳前 10 個符合項

# 用法
matches = await autocomplete_symbol("EUR")
print(matches)  # ['EURAUD', 'EURCAD', 'EURCHF', ...]
```

---

## 📚 可以睇埋

- [get_symbol_info](get_symbol_info.md) - 攞完整商品參數
- [is_symbol_available](is_symbol_available.md) - 檢查商品是否存在
- [get_symbol_digits](get_symbol_digits.md) - 攞商品的小數位數
