# 取得最大手數大小 (`get_max_lot_size`)

> **Sugar 方法：** 回傳交易商品允許的最大部位大小。

**API 資訊：**

* **方法：** `sugar.get_max_lot_size(symbol)`
* **回傳：** 以手數計的最大交易量 (float)
* **層級：** HIGH (MT5Sugar)

---

## 方法簽章

```python
async def get_max_lot_size(self, symbol: str) -> float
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
| `float` | 以手數計的最大交易量（例如多數外匯對為 100.0） |

---

## 🏛️ 要點

**它的功能：**

- 擷取經紀商允許的最大手數大小
- 商品特定的限制
- 對交易量驗證不可或缺
- 商品交易參數的一部分

**關鍵行為：**

- 回傳經紀商定義的最大值
- 外匯主要貨幣對通常為 100.0 lots
- 可能因商品類型而異
- 超過此限制會導致訂單被拒絕
- 等同於 SymbolInfo.volume_max

---

## ⚡ 幕後原理

```
MT5Sugar.get_max_lot_size()
    ↓ 呼叫
MT5Service.get_symbol_double(symbol, SYMBOL_VOLUME_MAX)
    ↓ 呼叫
MT5Account.symbol_info_double()
    ↓ gRPC protobuf
MarketInfoService.SymbolInfoDouble(property=SYMBOL_VOLUME_MAX)
    ↓ MT5 終端機
    ↓ 回傳最大交易量
```

**呼叫鏈：**

1. Sugar 以 SYMBOL_VOLUME_MAX 屬性呼叫 Service.get_symbol_double()
2. Service 轉發給 Account.symbol_info_double()
3. Account 以 property enum 傳送 gRPC 請求
4. 終端機擷取該商品的最大交易量
5. 回傳 float 值（最大手數）

**相關檔案：**

- Sugar: `src/pymt5/mt5_sugar.py:1821`
- Service: `src/pymt5/mt5_service.py:474`
- Account: `package/MetaRpcMT5/helpers/mt5_account.py:906`

---

## 使用時機

**在以下情況使用 `get_max_lot_size()`：**

- 驗證大額部位大小
- 建立部位大小驗證器
- 檢查交易限制
- 限制計算出的交易量
- 建立風險管理系統

**不要在以下情況使用：**

- 已有 SymbolInfo（使用 info.volume_max）
- 交易小額部位（不太可能觸及限制）
- 最大值已寫死且已知
- 未驗證交易量

---

## 🔗 範例

### 範例 1：檢查最大手數大小

```python
from pymt5 import MT5Sugar, MT5Service, MT5Account

async def check_max_lots():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbols = ["EURUSD", "XAUUSD", "BTCUSD"]

    print("最大手數大小:")

    for symbol in symbols:
        max_lots = await sugar.get_max_lot_size(symbol)
        print(f"  {symbol}: {max_lots} lots")

# 輸出:
# 最大手數大小:
#   EURUSD: 100.0 lots
#   XAUUSD: 50.0 lots
#   BTCUSD: 10.0 lots
```

### 範例 2：交易前驗證交易量

```python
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
    desired_volume = 150.0  # 太大

    # 取得最大值
    max_volume = await sugar.get_max_lot_size(symbol)

    if desired_volume > max_volume:
        print(f"錯誤: {desired_volume} lots 超過最大值 {max_volume}")
        print(f"縮減至最大值: {max_volume}")
        desired_volume = max_volume

    # 現在可以安全交易
    ticket = await sugar.buy_market(symbol, volume=desired_volume)
    print(f"訂單已下: {ticket} ({desired_volume} lots)")

# 輸出:
# 錯誤: 150.0 lots 超過最大值 100.0
# 縮減至最大值: 100.0
# 訂單已下: 123456789 (100.0 lots)
```

### 範例 3：限制計算出的交易量

```python
async def calculate_and_clamp():
    account = MT5Account.create(
        user=591129415,
        password="your_password",
        grpc_server="mt5.mrpc.pro:443"
    )
    service = MT5Service(account)
    sugar = MT5Sugar(service)

    await sugar.quick_connect("FxPro-MT5 Demo")

    symbol = "EURUSD"

    # 依風險計算部位大小
    calculated_volume = await sugar.calculate_position_size(
        symbol,
        risk_percent=10.0,  # 高風險
        sl_pips=10  # 緊的 SL
    )

    print(f"計算出的交易量: {calculated_volume} lots")

    # 取得限制
    info = await sugar.get_symbol_info(symbol)
    max_volume = info.volume_max

    # 限制在範圍內
    final_volume = max(info.volume_min, min(calculated_volume, max_volume))

    if final_volume != calculated_volume:
        print(f"交易量已限制至: {final_volume} lots")

    # 以安全交易量交易
    ticket = await sugar.buy_market(symbol, volume=final_volume)
    print(f"訂單已下: {ticket}")

# 輸出:
# 計算出的交易量: 200.0 lots
# 交易量已限制至: 100.0 lots
# 訂單已下: 123456789
```

---

## 常見陷阱

**陷阱 1：假設所有商品的最大值相同**
```python
# 錯誤: 最大值因商品而異
max_forex = 100.0  # 外匯寫死值

# 加密貨幣可能有不同的最大值
ticket = await sugar.buy_market("BTCUSD", volume=max_forex)  # 可能失敗
```

**解法：** 務必動態取得
```python
max_volume = await sugar.get_max_lot_size("BTCUSD")
ticket = await sugar.buy_market("BTCUSD", volume=max_volume)
```

**陷阱 2：未一併檢查最小值**
```python
# 只檢查最大值
desired = 0.005

max_vol = await sugar.get_max_lot_size("EURUSD")
volume = min(desired, max_vol)  # 0.005

# 但最小值可能為 0.01
await sugar.buy_market("EURUSD", volume=volume)  # 失敗
```

**解法：** 同時檢查 min 與 max
```python
info = await sugar.get_symbol_info("EURUSD")

volume = max(info.volume_min, min(desired, info.volume_max))
```

**陷阱 3：因小數四捨五入誤差而超出**
```python
# 計算結果可能因浮點數而略為超出
calculated = 100.00000001

max_vol = await sugar.get_max_lot_size("EURUSD")  # 100.0

# 嚴格比較會失敗
if calculated > max_vol:
    # 不必要地向下取整
```

**解法：** 先四捨五入至交易量級距
```python
info = await sugar.get_symbol_info("EURUSD")

# 四捨五入至級距
volume = round(calculated / info.volume_step) * info.volume_step

# 然後限制
volume = min(volume, info.volume_max)
```

---

## 專業提示

**提示 1：交易量驗證器輔助函式**
```python
async def validate_volume(sugar, symbol, volume):
    """驗證並將交易量調整至限制。"""
    info = await sugar.get_symbol_info(symbol)

    # 四捨五入至級距
    volume = round(volume / info.volume_step) * info.volume_step

    # 限制在範圍內
    volume = max(info.volume_min, min(volume, info.volume_max))

    return volume

# 用法
desired = 150.0
safe_volume = await validate_volume(sugar, "EURUSD", desired)
print(f"已從 {desired} 調整為 {safe_volume}")
```

**提示 2：取得所有交易量限制**
```python
async def get_volume_constraints(sugar, symbol):
    """取得所有與交易量相關的限制。"""
    info = await sugar.get_symbol_info(symbol)

    return {
        "min": info.volume_min,
        "max": info.volume_max,
        "step": info.volume_step,
        "range": f"{info.volume_min} - {info.volume_max}",
        "step_count": int((info.volume_max - info.volume_min) / info.volume_step) + 1
    }

# 用法
constraints = await get_volume_constraints(sugar, "EURUSD")
print(f"交易量範圍: {constraints['range']}")
print(f"級距: {constraints['step']}")
print(f"可能值: {constraints['step_count']}")

# 輸出:
# 交易量範圍: 0.01 - 100.0
# 級距: 0.01
# 可能值: 9991
```

**提示 3：安全交易量計算器**
```python
async def calculate_safe_volume(sugar, symbol, desired_volume):
    """計算交易量並確保符合所有限制。"""
    info = await sugar.get_symbol_info(symbol)

    # 四捨五入至級距
    volume = round(desired_volume / info.volume_step) * info.volume_step

    # 限制在範圍內
    if volume < info.volume_min:
        print(f"交易量 {desired_volume} 低於最小值 {info.volume_min}，使用最小值")
        volume = info.volume_min
    elif volume > info.volume_max:
        print(f"交易量 {desired_volume} 高於最大值 {info.volume_max}，使用最大值")
        volume = info.volume_max

    # 最終驗證
    if volume != desired_volume:
        print(f"已調整交易量: {desired_volume} → {volume}")

    return volume

# 用法
volume = await calculate_safe_volume(sugar, "EURUSD", 150.0)
# 輸出: 交易量 150.0 高於最大值 100.0，使用最大值
# 輸出: 已調整交易量: 150.0 → 100.0
```

---

## 📚 另請參閱

- [get_symbol_info](../9.%20Symbol_Information/get_symbol_info.md) - 取得完整商品資訊（含 volume_max）
- [calculate_position_size](calculate_position_size.md) - 以風險計算部位大小
- [can_open_position](can_open_position.md) - 驗證是否能開立部位
