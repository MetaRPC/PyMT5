# 取得商品資訊 (`get_symbol_info`)

> **Sugar 方法：** 回傳商品的完整交易參數。

**API 資訊：**

* **方法：** `sugar.get_symbol_info(symbol)`
* **回傳：** 含交易參數的 `SymbolInfo` dataclass
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_symbol_info(self, symbol: str) -> SymbolInfo
```

---

## 🔽 輸入參數

| 參數 | 型別 | 必填 | 預設 | 說明 |
|-----------|------|----------|---------|-------------|
| `symbol` | `str` | 是 | - | 交易商品（例如 "EURUSD"） |

---

## 回傳值

含以下欄位的 `SymbolInfo` dataclass：

| 欄位 | 型別 | 說明 |
|-------|------|-------------|
| `name` | `str` | 商品名稱 |
| `bid` | `float` | 目前 BID 價格 |
| `ask` | `float` | 目前 ASK 價格 |
| `spread` | `int` | 目前以 points 計的 Spread |
| `digits` | `int` | 價格的小數位數 |
| `point` | `float` | 最小價格變動 (EURUSD 為 0.00001) |
| `volume_min` | `float` | 以手數計的最小交易量 |
| `volume_max` | `float` | 以手數計的最大交易量 |
| `volume_step` | `float` | 交易量級距（例如 0.01） |
| `contract_size` | `float` | 合約規模（標準外匯為 100,000） |

**丟出例外：**

- 若找不到商品則丟出 `ValueError`

---

## 🏛️ 要點

**它的功能：**

- 一次呼叫即取得完整商品參數
- 回傳結構化的 SymbolInfo 物件
- 比多次個別呼叫更有效率
- 包含目前價格與交易限制

**關鍵行為：**

- 若商品不存在則丟出 ValueError
- 回傳目前價格 (bid/ask)
- 包含用於驗證的交易量限制
- 用於保證金/pip 計算的合約規模

---

## ⚡ 幕後原理

```
MT5Sugar.get_symbol_info()
    ↓ 呼叫
MT5Service.get_symbol_params_many(name_filter=symbol)
    ↓ 呼叫
MT5Account.symbol_params_many()
    ↓ gRPC protobuf
MarketInfoService.SymbolParamsMany()
    ↓ MT5 終端機
    ↓ 將 10 個關鍵欄位擷取至 SymbolInfo
```

**呼叫鏈：**

1. Sugar 以 symbol 篩選呼叫 Service.get_symbol_params_many()
2. Service 轉發給 Account.symbol_params_many()
3. Account 傳送 gRPC 請求至終端機
4. Sugar 從 SymbolParams 擷取 10 個關鍵欄位
5. 回傳 SymbolInfo dataclass

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1615`
- SymbolInfo dataclass: `src/pymt5/mt5_sugar.py:179`
- Service: `src/pymt5/mt5_service.py:658`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:1221`

---

## 使用時機

**在以下情況使用 `get_symbol_info()`：**

- 需要多個商品參數
- 交易前驗證交易量
- 計算 pip 值
- 以正確位數格式化價格
- 檢查交易限制

**不要在以下情況使用：**

- 只需要目前價格（使用 `get_bid()`/`get_ask()`）
- 只需要一個參數（使用特定方法）
- 需要所有商品（使用 `get_all_symbols()`）

---

## 🔗 範例

### 範例 1：基本商品資訊

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def symbol_details():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    # 取得 EURUSD 資訊
    info = await sugar.get_symbol_info("EURUSD")

    print(f"商品: {info.name}")
    print(f"BID: {info.bid:.{info.digits}f}")
    print(f"ASK: {info.ask:.{info.digits}f}")
    print(f"Spread: {info.spread} points")
    print(f"位數: {info.digits}")
    print(f"Point: {info.point}")
    print(f"交易量限制: {info.volume_min} - {info.volume_max}")
    print(f"交易量級距: {info.volume_step}")
    print(f"合約規模: {info.contract_size}")

# 輸出:
# 商品: EURUSD
# BID: 1.08432
# ASK: 1.08445
# Spread: 13 points
# 位數: 5
# Point: 0.00001
# 交易量限制: 0.01 - 100.0
# 交易量級距: 0.01
# 合約規模: 100000.0
```

### 範例 2：交易量驗證

```python
async def validate_volume():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    desired_volume = 0.15

    # 取得商品資訊
    info = await sugar.get_symbol_info(symbol)

    # 驗證交易量
    if desired_volume < info.volume_min:
        print(f"交易量太小 (最小: {info.volume_min})")
    elif desired_volume > info.volume_max:
        print(f"交易量太大 (最大: {info.volume_max})")
    elif (desired_volume % info.volume_step) != 0:
        # 四捨五入至最接近的級距
        adjusted = round(desired_volume / info.volume_step) * info.volume_step
        print(f"交易量已調整: {desired_volume} → {adjusted}")
        desired_volume = adjusted

    # 現在可以安全交易
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
```

### 範例 3：計算 pip 值

```python
async def calculate_pip_value():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"
    info = await sugar.get_symbol_info(symbol)

    # 計算 1 lot 的 pip 值
    # 對外匯: pip_value = point * 10 * contract_size
    pip_value = info.point * 10 * info.contract_size

    print(f"{symbol} Pip 值 (1 lot):")
    print(f"  Point: {info.point}")
    print(f"  合約規模: {info.contract_size}")
    print(f"  1 pip = ${pip_value:.2f}")

    # 對 0.1 lot
    pip_value_mini = pip_value * 0.1
    print(f"  0.1 lot: 每 pip ${pip_value_mini:.2f}")

# 輸出:
# EURUSD Pip 值 (1 lot):
#   Point: 1e-05
#   合約規模: 100000.0
#   1 pip = $10.00
#   0.1 lot: 每 pip $1.00
```

---

## 常見陷阱

**陷阱 1：未處理 ValueError**
```python
# 錯誤: 商品不存在
try:
    info = await sugar.get_symbol_info("FAKEUSD")
except ValueError as e:
    print(e)  # "Symbol FAKEUSD not found"
```

**解法：** 以 try-except 包住或先檢查
```python
# 先檢查是否存在
exists = await sugar.is_symbol_available("EURUSD")

if exists:
    info = await sugar.get_symbol_info("EURUSD")
```

**陷阱 2：使用過時的價格**
```python
# SymbolInfo 中的價格是快照
info = await sugar.get_symbol_info("EURUSD")
await asyncio.sleep(60)

# 現在 info.bid 與 info.ask 已是 60 秒前的了！
```

**解法：** 重新整理資訊或使用 get_bid()/get_ask()
```python
# 若要目前價格，使用專用方法
current_bid = await sugar.get_bid("EURUSD")

# 或重新整理商品資訊
info = await sugar.get_symbol_info("EURUSD")
```

**陷阱 3：混淆 point 與 pip**
```python
# Point != Pip
info = await sugar.get_symbol_info("EURUSD")

# Point = 最小價格變動 (0.00001)
# Pip = 10 points (0.0001)

# 由 points 計算 pips
spread_pips = info.spread / 10  # 將 points 轉換為 pips
```

---

## 專業提示

**提示 1：正確格式化價格**
```python
info = await sugar.get_symbol_info("EURUSD")

# 使用 digits 來格式化
price = info.bid
formatted = f"{price:.{info.digits}f}"
print(f"價格: {formatted}")  # 1.08432 (5 位小數)
```

**提示 2：驗證並調整交易量**
```python
def adjust_volume(desired, info):
    """將交易量調整至商品限制。"""
    # 限制在 min/max 之間
    volume = max(info.volume_min, min(desired, info.volume_max))

    # 四捨五入至級距
    volume = round(volume / info.volume_step) * info.volume_step

    return volume

info = await sugar.get_symbol_info("EURUSD")
safe_volume = adjust_volume(0.15, info)
```

**提示 3：快取商品資訊**
```python
# 快取常用商品
symbol_cache = {}

async def get_cached_symbol_info(sugar, symbol):
    """以快取取得商品資訊。"""
    if symbol not in symbol_cache:
        symbol_cache[symbol] = await sugar.get_symbol_info(symbol)

    return symbol_cache[symbol]

# 使用快取的資訊
info = await get_cached_symbol_info(sugar, "EURUSD")
```

---

## 📚 另請參閱

- [get_all_symbols](get_all_symbols.md) - 列出所有可用商品
- [is_symbol_available](is_symbol_available.md) - 檢查商品是否存在
- [get_symbol_digits](get_symbol_digits.md) - 只取得小數位數
- [get_min_stop_level](get_min_stop_level.md) - 取得最小 SL/TP 距離
